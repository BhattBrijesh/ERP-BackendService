/*
  Warnings:

  - Added the required column `status` to the `user_student_links` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `user_student_links` ADD COLUMN `status` ENUM('ACTIVE', 'INACTIVE', 'ARCHIVED') NOT NULL DEFAULT 'ACTIVE';