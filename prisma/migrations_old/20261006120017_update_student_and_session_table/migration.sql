-- AlterTable
ALTER TABLE `academic_sessions` ADD COLUMN `institutionId` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `students` ADD COLUMN `institutionId` VARCHAR(191) NULL;

-- AddForeignKey
ALTER TABLE `academic_sessions` ADD CONSTRAINT `academic_sessions_institutionId_fkey` FOREIGN KEY (`institutionId`) REFERENCES `institutions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `students` ADD CONSTRAINT `students_institutionId_fkey` FOREIGN KEY (`institutionId`) REFERENCES `institutions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
