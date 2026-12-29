/*
  Warnings:

  - Added the required column `institutionId` to the `user_employee_links` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `user_employee_links` ADD COLUMN `institutionId` VARCHAR(191) NOT NULL;
