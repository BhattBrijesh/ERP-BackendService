/*
  Warnings:

  - A unique constraint covering the columns `[classId,fullName,parentContact,parentName]` on the table `students` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX `students_classId_fullName_parentContact_parentName_key` ON `students`(`classId`, `fullName`, `parentContact`, `parentName`);
