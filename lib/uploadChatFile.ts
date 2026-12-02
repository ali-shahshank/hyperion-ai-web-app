import { createClient } from '@/lib/supabase/client';

export async function uploadChatFile(
  file: File,
  userId: string,
  chatId: string,
): Promise<string> {
  const supabase = createClient();
  const ext = file.name.split('.').pop() ?? 'bin';
  const uuid = crypto.randomUUID();
  const path = `${userId}/${chatId}/${uuid}.${ext}`;

  const { error } = await supabase.storage
    .from('chat-attachments')
    .upload(path, file, { contentType: file.type, upsert: false });

  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from('chat-attachments').getPublicUrl(path);

  return data.publicUrl;
}
