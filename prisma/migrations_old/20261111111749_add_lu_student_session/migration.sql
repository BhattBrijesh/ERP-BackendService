-- CreateTable
CREATE TABLE `LUStudentSessionId` (
    `id` CHAR(36) NOT NULL,
    `studentId` CHAR(36) NOT NULL,
    `classId` CHAR(36) NOT NULL,
    `branchId` CHAR(36) NOT NULL,
    `institutionId` CHAR(36) NOT NULL,
    `academicSessionId` CHAR(36) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system',

    INDEX `LUStudentSessionId_classId_idx`(`classId`),
    INDEX `LUStudentSessionId_branchId_idx`(`branchId`),
    INDEX `LUStudentSessionId_institutionId_idx`(`institutionId`),
    INDEX `LUStudentSessionId_academicSessionId_idx`(`academicSessionId`),
    UNIQUE INDEX `LUStudentSessionId_studentId_academicSessionId_key`(`studentId`, `academicSessionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `LUStudentSessionId` ADD CONSTRAINT `LUStudentSessionId_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LUStudentSessionId` ADD CONSTRAINT `LUStudentSessionId_classId_fkey` FOREIGN KEY (`classId`) REFERENCES `Classes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LUStudentSessionId` ADD CONSTRAINT `LUStudentSessionId_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LUStudentSessionId` ADD CONSTRAINT `LUStudentSessionId_institutionId_fkey` FOREIGN KEY (`institutionId`) REFERENCES `institutions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LUStudentSessionId` ADD CONSTRAINT `LUStudentSessionId_academicSessionId_fkey` FOREIGN KEY (`academicSessionId`) REFERENCES `academic_sessions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
