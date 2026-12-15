ALTER TYPE "SchoolRole" ADD VALUE IF NOT EXISTS 'STUDENT';
ALTER TYPE "SchoolRole" ADD VALUE IF NOT EXISTS 'GUARDIAN';

ALTER TABLE "users" ALTER COLUMN "email" DROP NOT NULL;
ALTER TABLE "students" ADD COLUMN "membership_id" UUID;
CREATE UNIQUE INDEX "students_membership_id_key" ON "students"("membership_id");
CREATE UNIQUE INDEX "students_membership_id_school_id_key" ON "students"("membership_id", "school_id");
ALTER TABLE "students" ADD CONSTRAINT "students_membership_school_fkey"
  FOREIGN KEY ("membership_id", "school_id") REFERENCES "memberships"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "student_guardians" (
  "id" UUID PRIMARY KEY,
  "school_id" UUID NOT NULL REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "student_id" UUID NOT NULL,
  "membership_id" UUID NOT NULL,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("student_id", "school_id") REFERENCES "students"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY ("membership_id", "school_id") REFERENCES "memberships"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE,
  UNIQUE ("student_id", "membership_id")
);
CREATE INDEX "student_guardians_school_id_membership_id_idx" ON "student_guardians"("school_id", "membership_id");
ALTER TABLE "student_guardians" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "student_guardians" FORCE ROW LEVEL SECURITY;
CREATE POLICY school_isolation ON "student_guardians"
  USING (school_id = NULLIF(current_setting('app.school_id', true), '')::uuid)
  WITH CHECK (school_id = NULLIF(current_setting('app.school_id', true), '')::uuid);
