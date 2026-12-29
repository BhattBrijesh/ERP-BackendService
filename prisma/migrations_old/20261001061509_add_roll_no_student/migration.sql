/*
  Warnings:

  - Added the required column `rollNumber` to the `students` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `students` ADD COLUMN `rollNumber` VARCHAR(191) DEFAULT NULL AFTER `admissionNo`;
