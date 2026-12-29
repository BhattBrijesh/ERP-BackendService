/*
  Warnings:

  - You are about to drop the column `contactPersonUserId` on the `institutions` table. All the data in the column will be lost.
  - Added the required column `staffId` to the `Classes` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX `institutions_contactPersonUserId_key` ON `institutions`;

-- AlterTable
ALTER TABLE `Classes` ADD COLUMN `staffId` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `institutions` DROP COLUMN `contactPersonUserId`;

-- CreateTable
CREATE TABLE `staff` (
    `id` CHAR(36) NOT NULL,
    `institutionId` VARCHAR(191) NOT NULL,
    `branchId` VARCHAR(191) NOT NULL,
    `employeeCode` VARCHAR(30) NOT NULL,
    `fullName` VARCHAR(150) NOT NULL,
    `type` ENUM('BRANCH_HEAD', 'PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'ADMIN_STAFF', 'ACCOUNTANT', 'LIBRARIAN', 'LAB_ASSISTANT', 'COUNSELOR', 'SUPPORT_STAFF', 'OTHER') NOT NULL,
    `designation` VARCHAR(100) NOT NULL,
    `department` VARCHAR(100) NULL,
    `email` VARCHAR(191) NOT NULL,
    `contactNumber` VARCHAR(191) NOT NULL,
    `gender` ENUM('MALE', 'FEMALE', 'OTHER') NOT NULL,
    `dateOfBirth` DATETIME(3) NULL,
    `dateOfJoining` DATETIME(3) NULL,
    `photoUrl` VARCHAR(191) NULL,
    `status` ENUM('ACTIVE', 'INACTIVE', 'ON_LEAVE', 'TERMINATED') NOT NULL DEFAULT 'ACTIVE',
    `addressLine1` VARCHAR(191) NOT NULL,
    `city` VARCHAR(191) NOT NULL,
    `state` VARCHAR(191) NOT NULL,
    `pinCode` VARCHAR(191) NOT NULL,
    `bankAccountHolderName` VARCHAR(150) NULL,
    `bankName` VARCHAR(150) NULL,
    `bankAccountNumber` VARCHAR(30) NULL,
    `bankIfscCode` VARCHAR(11) NULL,
    `bankBranchName` VARCHAR(150) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system',

    INDEX `staff_institutionId_idx`(`institutionId`),
    INDEX `staff_branchId_idx`(`branchId`),
    INDEX `staff_type_idx`(`type`),
    UNIQUE INDEX `staff_branchId_employeeCode_key`(`branchId`, `employeeCode`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_staff_links` (
    `id` CHAR(36) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `staffId` VARCHAR(191) NOT NULL,
    `status` ENUM('ACTIVE', 'INACTIVE', 'ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
    `relationshipType` VARCHAR(50) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system',

    INDEX `user_staff_links_userId_idx`(`userId`),
    INDEX `user_staff_links_staffId_idx`(`staffId`),
    UNIQUE INDEX `user_staff_links_userId_staffId_key`(`userId`, `staffId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Classes` ADD CONSTRAINT `Classes_staffId_fkey` FOREIGN KEY (`staffId`) REFERENCES `staff`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `staff` ADD CONSTRAINT `staff_institutionId_fkey` FOREIGN KEY (`institutionId`) REFERENCES `institutions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `staff` ADD CONSTRAINT `staff_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_staff_links` ADD CONSTRAINT `user_staff_links_staffId_fkey` FOREIGN KEY (`staffId`) REFERENCES `staff`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
