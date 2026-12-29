/*
  Warnings:

  - A unique constraint covering the columns `[classId,rollNumber]` on the table `students` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX `students_classId_admissionNo_key` ON `students`;

-- CreateIndex
CREATE UNIQUE INDEX `students_classId_rollNumber_key` ON `students`(`classId`, `rollNumber`);
