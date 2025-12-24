import { supabase } from "@/config/supabase";

export async function uploadRawImage(file) {
  if (!file) throw new Error("No file provided");

  const fileName = `${Date.now()}_raw.png`;
  const filePath = `room-redesign/${fileName}`;

  const { error } = await supabase.storage
    .from("room-images") // 👈 your bucket name
    .upload(filePath, file, {
      contentType: "image/png",
      upsert: false,
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from("room-images")
    .getPublicUrl(filePath);

  return data.publicUrl;
}
