-- Enable RLS and enforce ownership on all user-scoped tables.
-- Every policy requires auth.uid() = user_id so the database enforces
-- ownership independently of application-layer filters.

-- ── chats ──────────────────────────────────────────────────────────────────
ALTER TABLE chats ENABLE ROW LEVEL SECURITY;

CREATE POLICY chats_select ON chats
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY chats_insert ON chats
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY chats_update ON chats
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY chats_delete ON chats
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- ── messages ───────────────────────────────────────────────────────────────
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY messages_select ON messages
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY messages_insert ON messages
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY messages_update ON messages
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY messages_delete ON messages
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- ── uploads ────────────────────────────────────────────────────────────────
ALTER TABLE uploads ENABLE ROW LEVEL SECURITY;

CREATE POLICY uploads_select ON uploads
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY uploads_insert ON uploads
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY uploads_delete ON uploads
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- ── action_plans ───────────────────────────────────────────────────────────
ALTER TABLE action_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY action_plans_select ON action_plans
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY action_plans_insert ON action_plans
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY action_plans_update ON action_plans
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY action_plans_delete ON action_plans
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- ── tasks ──────────────────────────────────────────────────────────────────
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY tasks_select ON tasks
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY tasks_insert ON tasks
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY tasks_update ON tasks
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY tasks_delete ON tasks
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);