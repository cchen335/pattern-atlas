"use client";

import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export const mediaBucketName = "pattern-atlas-media";

export type StoredImage = {
  url: string;
  fileName: string;
};

export async function storeImageFile(file: File, nodeId: string) {
  if (!isSupabaseConfigured || !supabase) {
    return {
      url: await fileToDataUrl(file),
      fileName: file.name,
    } satisfies StoredImage;
  }

  const extension = file.name.split(".").pop()?.toLowerCase() || "image";
  const path = `${nodeId}/${Date.now()}.${extension}`;

  const { error } = await supabase.storage
    .from(mediaBucketName)
    .upload(path, file, {
      cacheControl: "31536000",
      upsert: true,
    });

  if (error) {
    console.warn("Falling back to local image data URL.", error);
    return {
      url: await fileToDataUrl(file),
      fileName: file.name,
    } satisfies StoredImage;
  }

  const { data } = supabase.storage.from(mediaBucketName).getPublicUrl(path);

  return {
    url: data.publicUrl,
    fileName: file.name,
  } satisfies StoredImage;
}

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
