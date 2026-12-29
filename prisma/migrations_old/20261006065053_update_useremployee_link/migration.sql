/*
  Warnings:

  - A unique constraint covering the columns `[userId,employeeId]` on the table `user_employee_links` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX `user_employee_links_employeeId_key` ON `user_employee_links`;

-- AlterTable
ALTER TABLE `user_employee_links` MODIFY `employeeId` VARCHAR(191) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `user_employee_links_userId_employeeId_key` ON `user_employee_links`(`userId`, `employeeId`);
