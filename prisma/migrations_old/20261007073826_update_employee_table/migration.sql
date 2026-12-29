/*
  Warnings:

  - A unique constraint covering the columns `[institutionId,employeeCode]` on the table `employee` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[institutionId,biometricCode]` on the table `employee` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX `employee_biometricCode_key` ON `employee`;

-- DropIndex
DROP INDEX `employee_employeeCode_key` ON `employee`;

-- AlterTable
ALTER TABLE `Classes` MODIFY `streamId` VARCHAR(191) NULL,
    MODIFY `streamName` VARCHAR(100) NULL,
    MODIFY `semesterId` VARCHAR(191) NULL,
    MODIFY `semesterName` VARCHAR(100) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `employee_institutionId_employeeCode_key` ON `employee`(`institutionId`, `employeeCode`);

-- CreateIndex
CREATE UNIQUE INDEX `employee_institutionId_biometricCode_key` ON `employee`(`institutionId`, `biometricCode`);
