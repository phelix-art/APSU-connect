import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { supabase } from '@/lib/supabase';

const BUCKET = 'avatars';
const MAX_WIDTH = 1000;

export function photoUrl(path: string) {
  return `${process.env.EXPO_PUBLIC_SUPABASE_URL}/storage/v1/object/authenticated/${BUCKET}/${path}`;
}

/** Opens the photo library. Returns null when the member closes it without choosing. */
export async function pickPhoto(aspect: [number, number]) {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect,
  });
  return result.canceled ? null : result.assets[0];
}

/** Shrinks the photo, uploads it to the member's own folder and returns its path. */
export async function uploadPhoto(userId: string, photo: { uri: string; width: number }) {
  const editor = ImageManipulator.manipulate(photo.uri);
  if (photo.width > MAX_WIDTH) editor.resize({ width: MAX_WIDTH });
  const image = await editor.renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.75 });

  const file = await fetch(saved.uri).then((response) => response.arrayBuffer());
  const path = `${userId}/${Date.now()}.jpg`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: 'image/jpeg' });
  if (error) throw error;
  return path;
}

/** Best effort: a leftover file is harmless, so a failure here is not shown. */
export async function deletePhoto(path: string) {
  await supabase.storage.from(BUCKET).remove([path]);
}
