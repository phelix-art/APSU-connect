import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { supabase } from '@/lib/supabase';

export type PhotoBucket = 'avatars' | 'event-images';
export type PickedPhoto = { uri: string; width: number };

const MAX_WIDTH = 1000;

export function photoUrl(bucket: PhotoBucket, path: string) {
  return `${process.env.EXPO_PUBLIC_SUPABASE_URL}/storage/v1/object/authenticated/${bucket}/${path}`;
}

/** Opens the photo library. Returns null when the member closes it without choosing. */
export async function pickPhoto(aspect: [number, number]): Promise<PickedPhoto | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect,
  });
  return result.canceled ? null : result.assets[0];
}

/** Shrinks the photo, uploads it and returns its path. Members can only use a folder named after their id. */
export async function uploadPhoto(bucket: PhotoBucket, folder: string, photo: PickedPhoto) {
  const editor = ImageManipulator.manipulate(photo.uri);
  if (photo.width > MAX_WIDTH) editor.resize({ width: MAX_WIDTH });
  const image = await editor.renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.75 });

  const file = await fetch(saved.uri).then((response) => response.arrayBuffer());
  const path = `${folder}/${Date.now()}.jpg`;
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { contentType: 'image/jpeg' });
  if (error) throw error;
  return path;
}

/** Best effort: a leftover file is harmless, so a failure here is not shown. */
export async function deletePhoto(bucket: PhotoBucket, path: string) {
  await supabase.storage.from(bucket).remove([path]);
}
