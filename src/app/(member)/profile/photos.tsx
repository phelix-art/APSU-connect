import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FormScreen } from '@/components/layout/FormScreen';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { Icon } from '@/components/ui/Icon';
import { QueryState } from '@/components/ui/QueryState';
import { useMyProfile } from '@/features/members/queries';
import { useProfileUpdate } from '@/features/profile/useProfileUpdate';
import { usePhotoSource } from '@/hooks/usePhotoSource';
import { errorMessage } from '@/services/errors';
import type { Member } from '@/services/memberService';
import { deletePhoto, pickPhoto, uploadPhoto } from '@/services/photoService';
import { updateProfile } from '@/services/profileService';
import { colors } from '@/theme';

const MAX_PHOTOS = 4;

export default function PhotosScreen() {
  const profile = useMyProfile();
  return (
    <FormScreen title="Photos">
      {profile.data ? <PhotoEditor profile={profile.data} /> : <QueryState query={profile} />}
    </FormScreen>
  );
}

function PhotoEditor({ profile }: { profile: Member }) {
  const { id, avatar_url: avatar, photos } = profile;

  const changeAvatar = useProfileUpdate(async () => {
    const photo = await pickPhoto([1, 1]);
    if (!photo) return;
    await updateProfile(id, { avatar_url: await uploadPhoto('avatars', id, photo) });
    if (avatar) await deletePhoto('avatars', avatar);
  });
  const removeAvatar = useProfileUpdate(async (path: string) => {
    await updateProfile(id, { avatar_url: null });
    await deletePhoto('avatars', path);
  });
  const addPhoto = useProfileUpdate(async () => {
    const photo = await pickPhoto([16, 9]);
    if (!photo) return;
    await updateProfile(id, { photos: [...photos, await uploadPhoto('avatars', id, photo)] });
  });
  const removePhoto = useProfileUpdate(async (path: string) => {
    await updateProfile(id, { photos: photos.filter((photo) => photo !== path) });
    await deletePhoto('avatars', path);
  });

  const isBusy = [changeAvatar, removeAvatar, addPhoto, removePhoto].some((item) => item.isPending);
  const error = changeAvatar.error ?? removeAvatar.error ?? addPhoto.error ?? removePhoto.error;

  return (
    <>
      {error && <ErrorMessage>{errorMessage(error)}</ErrorMessage>}

      <Text style={styles.label}>Profile picture</Text>
      <View style={styles.avatarRow}>
        <Avatar name={profile.full_name} photo={avatar} size={88} />
        <View style={styles.avatarButtons}>
          <Button
            compact
            title={avatar ? 'Change picture' : 'Add picture'}
            loading={changeAvatar.isPending}
            disabled={isBusy && !changeAvatar.isPending}
            onPress={() => changeAvatar.mutate(undefined)}
          />
          {avatar && (
            <Button
              compact
              variant="outline"
              title="Remove"
              loading={removeAvatar.isPending}
              disabled={isBusy && !removeAvatar.isPending}
              onPress={() => removeAvatar.mutate(avatar)}
            />
          )}
        </View>
      </View>

      <Text style={styles.label}>
        Photos at the top of your profile ({photos.length} of {MAX_PHOTOS})
      </Text>
      {photos.map((path) => (
        <Photo key={path} path={path} disabled={isBusy} onRemove={() => removePhoto.mutate(path)} />
      ))}
      {photos.length < MAX_PHOTOS && (
        <Button
          variant="outline"
          title="Add photo"
          loading={addPhoto.isPending}
          disabled={isBusy && !addPhoto.isPending}
          onPress={() => addPhoto.mutate(undefined)}
        />
      )}
    </>
  );
}

type PhotoProps = { path: string; disabled: boolean; onRemove: () => void };

function Photo({ path, disabled, onRemove }: PhotoProps) {
  const source = usePhotoSource(path);
  return (
    <View>
      <Image source={source} contentFit="cover" style={styles.photo} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Remove photo"
        hitSlop={8}
        disabled={disabled}
        onPress={onRemove}
        style={styles.remove}>
        <Icon name="close" size={16} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  avatarButtons: { flex: 1, gap: 8 },
  photo: { width: '100%', height: 170, borderRadius: 16, backgroundColor: colors.tint },
  remove: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
});
