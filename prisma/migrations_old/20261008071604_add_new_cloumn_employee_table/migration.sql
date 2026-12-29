/*
  Warnings:

  - You are about to alter the column `type` on the `employee` table. The data in that column could be lost. The data in that column will be cast from `Enum(EnumId(3))` to `VarChar(191)`.

*/
-- AlterTable
ALTER TABLE `employee` ADD COLUMN `terminationDate` DATETIME(3) NULL AFTER `epfNumber` ,
    ADD COLUMN `terminationReason` VARCHAR(500) NULL AFTER `terminationDate`,
    MODIFY `type` VARCHAR(191) NOT NULL;
