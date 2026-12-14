'use server';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import type { Database } from '@/lib/supabase/types';
import { redirect } from 'next/navigation';

type Chat = Database['public']['Tables']['chats']['Row'];
type Message = Database['public']['Tables']['messages']['Row'];
type Upload = Database['public']['Tables']['uploads']['Row'];
type ActionPlan = Database['public']['Tables']['action_plans']['Row'];
type Task = Database['public']['Tables']['tasks']['Row'];

// ==========================================
// CHATS
// ==========================================

// Get Chats — scoped to the authenticated user (CWE-862)
export async function getChats() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };
  const { data, error } = await supabase
    .from('chats')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });
  if (error) return { error: error.message };
  return { data };
}

// Get Chat ID
export async function getChat(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: 'Unauthorized' };

  const { data, error } = await supabase
    .from('chats')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single();

  if (error) return { error: error.message };

  return { data };
}

// Create Chat
export async function createChat(title?: string, model?: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const { data, error } = await supabase
    .from('chats')
    .insert({ user_id: user.id, title: title ?? 'New Chat', model })
    .select()
    .single();
  if (error) return { error: error.message };
  revalidatePath('/chat', 'layout');
  return { data };
}

// Update Chat Title
export async function updateChatTitle(id: string, title: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };
  const { error } = await supabase
    .from('chats')
    .update({ title })
    .eq('id', id)
    .eq('user_id', user.id);
  if (error) return { error: error.message };
  revalidatePath('/chat', 'layout');
  return { success: true };
}

// Delete Chat
export async function deleteChat(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };
  const { error } = await supabase
    .from('chats')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);
  if (error) return { error: error.message };
  revalidatePath('/chat', 'layout');
  return { success: true };
}

// ==========================================
// MESSAGES
// ==========================================

// Get Messages — ownership enforced via chat_id + user_id
export async function getMessages(chatId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('chat_id', chatId)
    .eq('user_id', user.id)
    .order('created_at', { ascending: true });
  if (error) return { error: error.message };
  return { data };
}

// Create Message
export async function createMessage({
  chatId,
  role,
  content,
  model,
  tokens,
  attachments,
}: {
  chatId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  model?: string;
  tokens?: number;
  attachments?: { filename: string; mediaType: string; storageUrl?: string }[];
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const { data, error } = await supabase
    .from('messages')
    .insert({
      chat_id: chatId,
      user_id: user.id,
      role,
      content,
      model,
      tokens,
      attachments: attachments ?? null,
    })
    .select()
    .single();
  if (error) return { error: error.message };
  return { data };
}

// Delete Message
export async function deleteMessage(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };
  const { error } = await supabase
    .from('messages')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);
  if (error) return { error: error.message };
  return { success: true };
}

// Delete messages from a given timestamp onward
export async function deleteMessagesFrom(chatId: string, createdAt: string) {
  const timestamp = new Date(createdAt);

  if (Number.isNaN(timestamp.getTime())) {
    return { error: 'Invalid timestamp' };
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: 'Unauthorized' };

  const { error } = await supabase
    .from('messages')
    .delete()
    .eq('chat_id', chatId)
    .eq('user_id', user.id)
    .gte('created_at', timestamp.toISOString());

  if (error) return { error: error.message };

  return { success: true };
}

// ==========================================
// UPLOADS
// ==========================================

// Get Uploads
export async function getUploads(chatId?: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: 'Unauthorized' };

  let query = supabase
    .from('uploads')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (chatId) {
    query = query.eq('chat_id', chatId);
  }

  const { data, error } = await query;

  if (error) return { error: error.message };

  return { data };
}

// Craete Upload
export async function createUpload({
  chatId,
  fileName,
  fileType,
  fileSize,
  filePath,
  extractedText,
}: {
  chatId?: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  filePath: string;
  extractedText?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const { data, error } = await supabase
    .from('uploads')
    .insert({
      user_id: user.id,
      chat_id: chatId,
      file_name: fileName,
      file_type: fileType,
      file_size: fileSize,
      file_path: filePath,
      extracted_text: extractedText,
    })
    .select()
    .single();
  if (error) return { error: error.message };
  return { data };
}

// Delete Upload
export async function deleteUpload(id: string, filePath: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };
  const bucket = filePath.startsWith('images/') ? 'images' : 'documents';
  await supabase.storage.from(bucket).remove([filePath]);
  const { error } = await supabase
    .from('uploads')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);
  if (error) return { error: error.message };
  return { success: true };
}

// ==========================================
// SEARCH CHATS
// ==========================================

export type ChatSearchResult = {
  chatId: string;
  chatTitle: string;
  snippet: string;
  matchType: 'title' | 'message';
  createdAt: string;
};

// search chats
export async function searchChats(
  query: string,
): Promise<{ data?: ChatSearchResult[]; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return { error: 'Unauthorized' };

  const q = query.trim();
  if (q.length < 2) return { data: [] };

  const [{ data: chatRows }, { data: msgRows }] = await Promise.all([
    supabase
      .from('chats')
      .select('id, title, created_at')
      .eq('user_id', user.id)
      .ilike('title', `%${q}%`)
      .order('created_at', { ascending: false })
      .limit(15),
    supabase
      .from('messages')
      .select('chat_id, content, created_at')
      .eq('user_id', user.id)
      .eq('role', 'user')
      .ilike('content', `%${q}%`)
      .order('created_at', { ascending: false })
      .limit(20),
  ]);

  const extractSnippet = (content: string, term: string): string => {
    const idx = content.toLowerCase().indexOf(term.toLowerCase());
    if (idx === -1)
      return content.slice(0, 100) + (content.length > 100 ? '…' : '');
    const start = Math.max(0, idx - 40);
    const end = Math.min(content.length, idx + term.length + 60);
    return (
      (start > 0 ? '…' : '') +
      content.slice(start, end) +
      (end < content.length ? '…' : '')
    );
  };

  const results: ChatSearchResult[] = [];
  const seenChatIds = new Set<string>();

  // Title matches first
  for (const chat of chatRows ?? []) {
    seenChatIds.add(chat.id);
    results.push({
      chatId: chat.id,
      chatTitle: chat.title,
      snippet: '',
      matchType: 'title',
      createdAt: chat.created_at,
    });
  }

  // Resolve chat titles for message matches not already in chatRows
  const newChatIds = [
    ...new Set(
      (msgRows ?? [])
        .map((m) => m.chat_id)
        .filter((id) => !seenChatIds.has(id)),
    ),
  ];

  const chatLookup = new Map<string, { title: string; created_at: string }>(
    (chatRows ?? []).map((c) => [
      c.id,
      { title: c.title, created_at: c.created_at },
    ]),
  );

  if (newChatIds.length > 0) {
    const { data: extra } = await supabase
      .from('chats')
      .select('id, title, created_at')
      .in('id', newChatIds);
    for (const c of extra ?? [])
      chatLookup.set(c.id, { title: c.title, created_at: c.created_at });
  }

  // Message matches — one result per unique chat
  const seenMsgChats = new Set<string>();
  for (const msg of msgRows ?? []) {
    if (seenChatIds.has(msg.chat_id) || seenMsgChats.has(msg.chat_id)) continue;
    const chat = chatLookup.get(msg.chat_id);
    if (!chat) continue;
    seenMsgChats.add(msg.chat_id);
    results.push({
      chatId: msg.chat_id,
      chatTitle: chat.title,
      snippet: extractSnippet(msg.content, q),
      matchType: 'message',
      createdAt: msg.created_at,
    });
  }

  return { data: results };
}

// ==========================================
// ACTION PLANS
// ==========================================

// Get Action Plans — ownership enforced via chat_id + user_id
export async function getActionPlans(chatId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };
  const { data, error } = await supabase
    .from('action_plans')
    .select('*, tasks(*)')
    .eq('chat_id', chatId)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });
  if (error) return { error: error.message };
  return { data };
}

// Create Action Plan
export async function createActionPlan({
  chatId,
  title,
  summary,
}: {
  chatId: string;
  title: string;
  summary?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const { data, error } = await supabase
    .from('action_plans')
    .insert({ user_id: user.id, chat_id: chatId, title, summary })
    .select()
    .single();
  if (error) return { error: error.message };
  return { data };
}

// Delete Action Item
export async function deleteActionPlan(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };
  const { error } = await supabase
    .from('action_plans')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);
  if (error) return { error: error.message };
  return { success: true };
}

// ==========================================
// TASKS
// ==========================================

// Get Tasks — ownership enforced via action_plan_id + user_id
export async function getTasks(actionPlanId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('action_plan_id', actionPlanId)
    .eq('user_id', user.id)
    .order('created_at', { ascending: true });
  if (error) return { error: error.message };
  return { data };
}

// Create Task
export async function createTask({
  actionPlanId,
  title,
  description,
  dueDate,
}: {
  actionPlanId: string;
  title: string;
  description?: string;
  dueDate?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };

  const { data, error } = await supabase
    .from('tasks')
    .insert({
      user_id: user.id,
      action_plan_id: actionPlanId,
      title,
      description,
      due_date: dueDate,
    })
    .select()
    .single();
  if (error) return { error: error.message };
  return { data };
}

// Update Task Status
export async function updateTaskStatus(
  id: string,
  status: 'pending' | 'in_progress' | 'completed',
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };
  const { error } = await supabase
    .from('tasks')
    .update({ status })
    .eq('id', id)
    .eq('user_id', user.id);
  if (error) return { error: error.message };
  return { success: true };
}

// Delete Task
export async function deleteTask(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Unauthorized' };
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);
  if (error) return { error: error.message };
  return { success: true };
}

// ==========================================
// AUTH
// ==========================================
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/sign-in');
}
