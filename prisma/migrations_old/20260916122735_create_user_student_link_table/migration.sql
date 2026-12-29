-- CreateTable
CREATE TABLE `user_student_links` (
    `id` CHAR(36) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `studentId` VARCHAR(191) NOT NULL,

    INDEX `user_student_links_userId_idx`(`userId`),
    INDEX `user_student_links_studentId_idx`(`studentId`),
    UNIQUE INDEX `user_student_links_userId_studentId_key`(`userId`, `studentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `user_student_links` ADD CONSTRAINT `user_student_links_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
