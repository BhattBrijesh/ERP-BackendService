/*
  Warnings:

  - You are about to drop the column `staffId` on the `Classes` table. All the data in the column will be lost.
  - You are about to drop the `staff` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `user_staff_links` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `employeeId` to the `Classes` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `Classes` DROP FOREIGN KEY `Classes_staffId_fkey`;

-- DropForeignKey
ALTER TABLE `staff` DROP FOREIGN KEY `staff_branchId_fkey`;

-- DropForeignKey
ALTER TABLE `staff` DROP FOREIGN KEY `staff_institutionId_fkey`;

-- DropForeignKey
ALTER TABLE `user_staff_links` DROP FOREIGN KEY `user_staff_links_staffId_fkey`;

-- AlterTable
ALTER TABLE `Classes` DROP COLUMN `staffId`,
    ADD COLUMN `employeeId` VARCHAR(191) NOT NULL;

-- DropTable
DROP TABLE `staff`;

-- DropTable
DROP TABLE `user_staff_links`;

-- CreateTable
CREATE TABLE `employee` (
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
    `aadhaarNumber` VARCHAR(191) NOT NULL,
    `panNumber` VARCHAR(191) NOT NULL,
    `uanNumber` VARCHAR(191) NOT NULL,
    `epfNumber` VARCHAR(191) NOT NULL,
    `bankAccountHolderName` VARCHAR(150) NULL,
    `bankName` VARCHAR(150) NULL,
    `bankAccountNumber` VARCHAR(30) NULL,
    `bankIfscCode` VARCHAR(11) NULL,
    `bankBranchName` VARCHAR(150) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system',

    UNIQUE INDEX `employee_bankAccountNumber_key`(`bankAccountNumber`),
    INDEX `employee_institutionId_idx`(`institutionId`),
    INDEX `employee_type_idx`(`type`),
    UNIQUE INDEX `employee_employeeCode_key`(`employeeCode`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_employee_links` (
    `id` CHAR(36) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `employeeId` VARCHAR(191) NOT NULL,
    `status` ENUM('ACTIVE', 'INACTIVE', 'ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
    `relationshipType` VARCHAR(50) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system',

    INDEX `user_employee_links_userId_idx`(`userId`),
    INDEX `user_employee_links_employeeId_fkey`(`employeeId`),
    UNIQUE INDEX `user_employee_links_userId_employeeId_key`(`userId`, `employeeId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `student_fee_items` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `studentId` CHAR(36) NOT NULL,
    `feeStructureItemId` INTEGER NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `paidAmount` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `status` VARCHAR(191) NOT NULL,
    `dueDate` DATETIME(3) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `student_fee_items_studentId_idx`(`studentId`),
    INDEX `student_fee_items_feeStructureItemId_idx`(`feeStructureItemId`),
    INDEX `student_fee_items_studentId_status_idx`(`studentId`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Classes` ADD CONSTRAINT `Classes_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employee`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `employee` ADD CONSTRAINT `employee_institutionId_fkey` FOREIGN KEY (`institutionId`) REFERENCES `institutions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `employee` ADD CONSTRAINT `employee_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_employee_links` ADD CONSTRAINT `user_employee_links_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employee`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `student_fee_items` ADD CONSTRAINT `student_fee_items_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `student_fee_items` ADD CONSTRAINT `student_fee_items_feeStructureItemId_fkey` FOREIGN KEY (`feeStructureItemId`) REFERENCES `fee_structure_items`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
