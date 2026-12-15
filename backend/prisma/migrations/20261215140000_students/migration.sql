CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE UNIQUE INDEX "school_classes_id_school_id_academic_year_id_key"
  ON "school_classes"("id", "school_id", "academic_year_id");

CREATE TABLE "students" (
  "id" UUID PRIMARY KEY,
  "school_id" UUID NOT NULL REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "registration_number" TEXT NOT NULL,
  "full_name" TEXT NOT NULL,
  "birth_date" DATE NOT NULL,
  "cpf" TEXT,
  "sex" TEXT,
  "address" TEXT,
  "guardian_contact" TEXT,
  "shift" TEXT,
  "birth_certificate" BOOLEAN NOT NULL DEFAULT false,
  "address_proof" BOOLEAN NOT NULL DEFAULT false,
  "guardian_identity" BOOLEAN NOT NULL DEFAULT false,
  "status" TEXT NOT NULL DEFAULT 'ACTIVE',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  UNIQUE ("id", "school_id"),
  UNIQUE ("school_id", "registration_number")
);
CREATE INDEX "students_school_id_full_name_idx" ON "students"("school_id", "full_name");
ALTER TABLE "audit_logs" ADD COLUMN "target_student_id" UUID;
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_target_student_school_fkey"
  FOREIGN KEY ("target_student_id", "school_id") REFERENCES "students"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "enrollments" (
  "id" UUID PRIMARY KEY,
  "school_id" UUID NOT NULL REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "student_id" UUID NOT NULL,
  "academic_year_id" UUID NOT NULL,
  "grade_level_id" UUID NOT NULL,
  "enrollment_number" TEXT NOT NULL,
  "enrollment_date" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "end_date" DATE,
  "status" TEXT NOT NULL DEFAULT 'ACTIVE',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  UNIQUE ("id", "school_id", "academic_year_id"),
  UNIQUE ("school_id", "student_id", "academic_year_id"),
  FOREIGN KEY ("student_id", "school_id") REFERENCES "students"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY ("academic_year_id", "school_id") REFERENCES "academic_years"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY ("grade_level_id", "school_id") REFERENCES "grade_levels"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE "class_enrollments" (
  "id" UUID PRIMARY KEY,
  "school_id" UUID NOT NULL REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "enrollment_id" UUID NOT NULL,
  "academic_year_id" UUID NOT NULL,
  "class_id" UUID NOT NULL,
  "start_date" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "end_date" DATE,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CHECK ("end_date" IS NULL OR "end_date" > "start_date"),
  FOREIGN KEY ("enrollment_id", "school_id", "academic_year_id") REFERENCES "enrollments"("id", "school_id", "academic_year_id") ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY ("class_id", "school_id", "academic_year_id") REFERENCES "school_classes"("id", "school_id", "academic_year_id") ON DELETE RESTRICT ON UPDATE CASCADE,
  EXCLUDE USING gist ("enrollment_id" WITH =, daterange("start_date", "end_date", '[)') WITH &&)
);
CREATE INDEX "class_enrollments_school_id_enrollment_id_idx" ON "class_enrollments"("school_id", "enrollment_id");

DO $$
DECLARE table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['students', 'enrollments', 'class_enrollments']
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', table_name);
    EXECUTE format(
      'CREATE POLICY school_isolation ON %I USING (school_id = NULLIF(current_setting(''app.school_id'', true), '''')::uuid) WITH CHECK (school_id = NULLIF(current_setting(''app.school_id'', true), '''')::uuid)',
      table_name
    );
  END LOOP;
END $$;
