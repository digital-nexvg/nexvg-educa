ALTER TYPE "SchoolRole" ADD VALUE 'TEACHER';

CREATE UNIQUE INDEX "memberships_id_school_id_key" ON "memberships"("id", "school_id");

CREATE TABLE "academic_years" (
  "id" UUID PRIMARY KEY,
  "school_id" UUID NOT NULL REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "name" TEXT NOT NULL,
  "start_date" DATE NOT NULL,
  "end_date" DATE NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "academic_year_dates_check" CHECK ("end_date" >= "start_date"),
  UNIQUE ("school_id", "name"),
  UNIQUE ("id", "school_id")
);

CREATE TABLE "grade_levels" (
  "id" UUID PRIMARY KEY,
  "school_id" UUID NOT NULL REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "name" TEXT NOT NULL,
  UNIQUE ("school_id", "name"),
  UNIQUE ("id", "school_id")
);

CREATE TABLE "school_classes" (
  "id" UUID PRIMARY KEY,
  "school_id" UUID NOT NULL REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "academic_year_id" UUID NOT NULL,
  "grade_level_id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  UNIQUE ("id", "school_id"),
  UNIQUE ("school_id", "academic_year_id", "name"),
  FOREIGN KEY ("academic_year_id", "school_id") REFERENCES "academic_years"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY ("grade_level_id", "school_id") REFERENCES "grade_levels"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE "subjects" (
  "id" UUID PRIMARY KEY,
  "school_id" UUID NOT NULL REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "name" TEXT NOT NULL,
  UNIQUE ("id", "school_id"),
  UNIQUE ("school_id", "name")
);

CREATE TABLE "teachers" (
  "id" UUID PRIMARY KEY,
  "school_id" UUID NOT NULL REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "membership_id" UUID NOT NULL UNIQUE,
  "subject_id" UUID NOT NULL,
  "contact" TEXT NOT NULL,
  UNIQUE ("membership_id", "school_id"),
  UNIQUE ("id", "school_id"),
  FOREIGN KEY ("membership_id", "school_id") REFERENCES "memberships"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY ("subject_id", "school_id") REFERENCES "subjects"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE "teaching_assignments" (
  "id" UUID PRIMARY KEY,
  "school_id" UUID NOT NULL REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "teacher_id" UUID NOT NULL,
  "class_id" UUID NOT NULL,
  "subject_id" UUID NOT NULL,
  UNIQUE ("school_id", "teacher_id", "class_id", "subject_id"),
  FOREIGN KEY ("teacher_id", "school_id") REFERENCES "teachers"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY ("class_id", "school_id") REFERENCES "school_classes"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE,
  FOREIGN KEY ("subject_id", "school_id") REFERENCES "subjects"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE
);

DO $$
DECLARE table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['academic_years', 'grade_levels', 'school_classes', 'subjects', 'teachers', 'teaching_assignments']
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', table_name);
    EXECUTE format(
      'CREATE POLICY school_isolation ON %I USING (school_id = NULLIF(current_setting(''app.school_id'', true), '''')::uuid) WITH CHECK (school_id = NULLIF(current_setting(''app.school_id'', true), '''')::uuid)',
      table_name
    );
  END LOOP;
END $$;
