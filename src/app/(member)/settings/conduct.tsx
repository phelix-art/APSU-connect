import { FormScreen } from '@/components/layout/FormScreen';
import { ConductCard } from '@/features/auth/ConductCard';

export default function ConductScreen() {
  return (
    <FormScreen title="Code of conduct">
      <ConductCard />
    </FormScreen>
  );
}
