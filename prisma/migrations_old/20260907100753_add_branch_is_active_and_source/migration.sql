-- AlterTable
ALTER TABLE `branches` ADD COLUMN `isActive` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `sourceBranchId` VARCHAR(191) NULL;

-- AddForeignKey
ALTER TABLE `branches` ADD CONSTRAINT `branches_sourceBranchId_fkey` FOREIGN KEY (`sourceBranchId`) REFERENCES `branches`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
