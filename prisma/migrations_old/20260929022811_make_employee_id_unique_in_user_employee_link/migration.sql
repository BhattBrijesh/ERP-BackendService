/*
  Warnings:

  - A unique constraint covering the columns `[biometricCode]` on the table `employee` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[employeeId]` on the table `user_employee_links` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX `user_employee_links_userId_employeeId_key` ON `user_employee_links`;

-- CreateIndex
CREATE UNIQUE INDEX `employee_biometricCode_key` ON `employee`(`biometricCode`);

-- CreateIndex
CREATE UNIQUE INDEX `user_employee_links_employeeId_key` ON `user_employee_links`(`employeeId`);
