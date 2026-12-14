ALTER TABLE "audit_logs" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "audit_logs" FORCE ROW LEVEL SECURITY;

CREATE POLICY "audit_logs_school_select" ON "audit_logs"
  FOR SELECT
  USING ("school_id" = NULLIF(current_setting('app.school_id', true), '')::uuid);

CREATE POLICY "audit_logs_school_insert" ON "audit_logs"
  FOR INSERT
  WITH CHECK ("school_id" = NULLIF(current_setting('app.school_id', true), '')::uuid);
