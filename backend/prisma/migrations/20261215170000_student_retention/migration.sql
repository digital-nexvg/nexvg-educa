ALTER TABLE "students" ADD COLUMN "departure_date" DATE;
ALTER TABLE "students" ADD CONSTRAINT "students_departure_check"
  CHECK ("departure_date" IS NULL OR ("departure_date" >= "birth_date" AND "status" = 'INACTIVE'));

CREATE TABLE "student_erasure_requests" (
  "id" UUID PRIMARY KEY,
  "school_id" UUID NOT NULL REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "student_id" UUID NOT NULL,
  "requested_by_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "status" TEXT NOT NULL DEFAULT 'PENDING' CHECK ("status" = 'PENDING'),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("student_id", "school_id") REFERENCES "students"("id", "school_id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "student_erasure_requests_school_id_student_id_idx" ON "student_erasure_requests"("school_id", "student_id");
CREATE UNIQUE INDEX "student_erasure_requests_one_pending_per_student"
  ON "student_erasure_requests"("school_id", "student_id") WHERE "status" = 'PENDING';

ALTER TABLE "student_erasure_requests" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "student_erasure_requests" FORCE ROW LEVEL SECURITY;
CREATE POLICY school_isolation ON "student_erasure_requests"
  USING (school_id = NULLIF(current_setting('app.school_id', true), '')::uuid)
  WITH CHECK (school_id = NULLIF(current_setting('app.school_id', true), '')::uuid);
