/*
  Warnings:

  - A unique constraint covering the columns `[classId,admissionNo]` on the table `students` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX `students_classId_admissionNo_key` ON `students`(`classId`, `admissionNo`);
