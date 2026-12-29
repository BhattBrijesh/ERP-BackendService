-- AlterTable
ALTER TABLE `Classes` ADD COLUMN `academicSessionId` VARCHAR(191) NULL;

-- CreateIndex
CREATE INDEX `Classes_academicSessionId_idx` ON `Classes`(`academicSessionId`);

-- AddForeignKey
ALTER TABLE `Classes` ADD CONSTRAINT `Classes_academicSessionId_fkey` FOREIGN KEY (`academicSessionId`) REFERENCES `academic_sessions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
