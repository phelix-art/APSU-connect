// Checks a year group access code, and creates the account when it is right.
//
//   { action: 'verify', yearGroupId, code }
//   { action: 'register', yearGroupId, code, fullName, email, password, acceptedConduct, redirectTo }
//
// The app only learns "ok" or an error name. Codes never leave the server.
import { withSupabase } from '@supabase/server';
import { z } from 'zod';

const codeFields = {
  yearGroupId: z.uuid(),
  code: z.string().min(1).max(64),
};

const requestSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('verify'), ...codeFields }),
  z.object({
    action: z.literal('register'),
    ...codeFields,
    fullName: z.string().trim().min(2).max(100),
    email: z.email().max(254),
    password: z.string().min(8).max(72),
    acceptedConduct: z.literal(true),
    redirectTo: z.string().max(500).optional(),
  }),
]);

function fail(error: string, status: number) {
  return Response.json({ error }, { status });
}

export default {
  fetch: withSupabase({ auth: 'publishable' }, async (req, ctx) => {
    const parsed = requestSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail('invalid_request', 400);
    const body = parsed.data;

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown';

    const { data: check, error: checkError } = await ctx.supabaseAdmin
      .rpc('check_year_group_code', {
        p_year_group_id: body.yearGroupId,
        p_code: body.code,
        p_ip: ip,
        p_email: body.action === 'register' ? body.email : null,
      })
      .single<{ result: 'ok' | 'invalid' | 'rate_limited'; ticket: string | null }>();

    if (checkError) {
      console.error('check_year_group_code failed', checkError);
      return fail('server_error', 500);
    }
    if (check.result === 'rate_limited') return fail('rate_limited', 429);
    if (check.result === 'invalid') return fail('invalid_code', 403);

    if (body.action === 'verify') return Response.json({ ok: true });

    // signUp also sends the verification email. The database trigger uses up the
    // ticket and creates the profile in the same step as the account.
    const { data, error } = await ctx.supabase.auth.signUp({
      email: body.email,
      password: body.password,
      options: {
        data: { full_name: body.fullName, signup_ticket: check.ticket },
        emailRedirectTo: body.redirectTo,
      },
    });

    if (error) {
      console.error('signUp failed', error.code, error.message);
      switch (error.code) {
        case 'weak_password':
          return fail('weak_password', 422);
        case 'over_email_send_rate_limit':
        case 'over_request_rate_limit':
          return fail('email_rate_limited', 429);
        case 'email_address_not_authorized':
        case 'email_address_invalid':
          return fail('email_not_allowed', 422);
        case 'user_already_exists':
        case 'email_exists':
          // Same answer as a new account, so nobody can test who is a member.
          return Response.json({ ok: true, needsEmailVerification: true });
        default:
          return fail('server_error', 500);
      }
    }

    return Response.json({ ok: true, needsEmailVerification: !data.session });
  }),
};
