-- AlterTable
ALTER TABLE `Classes` MODIFY `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    MODIFY `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system';

-- AlterTable
ALTER TABLE `academic_sessions` MODIFY `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    MODIFY `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system';

-- AlterTable
ALTER TABLE `branches` ADD COLUMN `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    ADD COLUMN `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system';

-- AlterTable
ALTER TABLE `institutions` MODIFY `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    MODIFY `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system';

-- AlterTable
ALTER TABLE `students` MODIFY `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    MODIFY `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system';
