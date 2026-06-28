import { supabase } from './supabase';

export async function uploadImage(
  bucket: 'review-images' | 'report-images',
  userId: string,
  uri: string
): Promise<string | null> {
  const ext = uri.split('.').pop()?.toLowerCase() ?? 'jpg';
  const mimeType = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
  const path = `${userId}/${Date.now()}.${ext}`;

  const response = await fetch(uri);
  const blob = await response.blob();

  const { error } = await supabase.storage.from(bucket).upload(path, blob, {
    contentType: mimeType,
    upsert: false,
  });

  if (error) {
    console.error('Upload error:', error.message);
    return null;
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

export async function uploadImages(
  bucket: 'review-images' | 'report-images',
  userId: string,
  uris: string[]
): Promise<string[]> {
  const results = await Promise.all(uris.map((uri) => uploadImage(bucket, userId, uri)));
  return results.filter((url): url is string => url !== null);
}
