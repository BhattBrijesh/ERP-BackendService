/*
  Warnings:

  - Made the column `paymentMode` on table `applications` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE `applications` MODIFY `paymentMode` VARCHAR(20) NOT NULL;
