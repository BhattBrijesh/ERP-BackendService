/*
  Warnings:

  - Added the required column `createdBy` to the `user_student_links` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedBy` to the `user_student_links` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `user_student_links` ADD COLUMN `createdBy` VARCHAR(191) NOT NULL,
    ADD COLUMN `updatedBy` VARCHAR(191) NOT NULL;
