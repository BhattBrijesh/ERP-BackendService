/*
  Warnings:

  - You are about to drop the column `createdByUserId` on the `institutions` table. All the data in the column will be lost.
  - You are about to drop the column `updatedByUserId` on the `institutions` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `institutions` DROP COLUMN `createdByUserId`,
    DROP COLUMN `updatedByUserId`,
    MODIFY `address` VARCHAR(191) NULL,
    MODIFY `state` VARCHAR(191) NULL,
    MODIFY `city` VARCHAR(191) NULL,
    MODIFY `pinCode` VARCHAR(191) NULL,
    MODIFY `contactPersonName` VARCHAR(191) NULL,
    MODIFY `contactPersonEmail` VARCHAR(191) NULL;
