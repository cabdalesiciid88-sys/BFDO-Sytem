-- Unified member identity (Phase 2).
-- Safe on a database that already has users: the two ID columns are added
-- as NULL, every existing user is numbered in account-creation order
-- (BFDO-001, BFDO-002, ...), and only then are the columns made NOT NULL
-- and UNIQUE. No existing row or column is removed or changed in meaning.

-- AlterTable
ALTER TABLE `users` ADD COLUMN `archivedAt` DATETIME(3) NULL,
    ADD COLUMN `bfdoId` VARCHAR(191) NULL,
    ADD COLUMN `category` ENUM('FULL_TIME_STAFF', 'PART_TIME_STAFF', 'VOLUNTEER', 'INTERN', 'CONSULTANT', 'TEMPORARY_PROJECT_WORKER') NULL,
    ADD COLUMN `joinedAt` DATETIME(3) NULL,
    ADD COLUMN `location` VARCHAR(191) NULL,
    ADD COLUMN `memberNumber` INTEGER NULL,
    ADD COLUMN `positionId` VARCHAR(191) NULL,
    ADD COLUMN `supervisorId` VARCHAR(191) NULL,
    MODIFY `status` ENUM('INVITED', 'ACTIVE', 'DEACTIVATED', 'ARCHIVED') NOT NULL DEFAULT 'INVITED';

-- Backfill permanent IDs for existing users, oldest account first.
UPDATE `users` u
JOIN (SELECT `id`, ROW_NUMBER() OVER (ORDER BY `createdAt`, `id`) AS rn FROM `users`) numbered
  ON u.`id` = numbered.`id`
SET u.`memberNumber` = numbered.rn;

UPDATE `users`
SET `bfdoId` = CONCAT('BFDO-', IF(`memberNumber` < 1000, LPAD(`memberNumber`, 3, '0'), `memberNumber`));

ALTER TABLE `users` MODIFY `memberNumber` INTEGER NOT NULL,
    MODIFY `bfdoId` VARCHAR(191) NOT NULL;

-- CreateTable
CREATE TABLE `member_profiles` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `skills` TEXT NULL,
    `qualifications` TEXT NULL,
    `areasOfInterest` TEXT NULL,
    `responsibilities` TEXT NULL,
    `emergencyContactName` VARCHAR(191) NULL,
    `emergencyContactPhone` VARCHAR(191) NULL,
    `emergencyContactRelationship` VARCHAR(191) NULL,
    `adminNotes` TEXT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `member_profiles_userId_key`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `member_history` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `changeType` ENUM('JOINED', 'CATEGORY', 'POSITION', 'DEPARTMENT', 'SUPERVISOR', 'ROLE', 'STATUS') NOT NULL,
    `fromValue` VARCHAR(191) NULL,
    `toValue` VARCHAR(191) NULL,
    `note` TEXT NULL,
    `changedById` VARCHAR(191) NULL,
    `effectiveAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `member_history_userId_effectiveAt_idx`(`userId`, `effectiveAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `id_sequences` (
    `name` VARCHAR(191) NOT NULL,
    `lastValue` INTEGER NOT NULL DEFAULT 0,

    PRIMARY KEY (`name`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `positions` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `departmentId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `positions_isActive_idx`(`isActive`),
    UNIQUE INDEX `positions_departmentId_title_key`(`departmentId`, `title`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `users_memberNumber_key` ON `users`(`memberNumber`);

-- CreateIndex
CREATE UNIQUE INDEX `users_bfdoId_key` ON `users`(`bfdoId`);

-- CreateIndex
CREATE INDEX `users_category_idx` ON `users`(`category`);

-- CreateIndex
CREATE INDEX `users_positionId_idx` ON `users`(`positionId`);

-- CreateIndex
CREATE INDEX `users_supervisorId_idx` ON `users`(`supervisorId`);

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_positionId_fkey` FOREIGN KEY (`positionId`) REFERENCES `positions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_supervisorId_fkey` FOREIGN KEY (`supervisorId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `member_profiles` ADD CONSTRAINT `member_profiles_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `member_history` ADD CONSTRAINT `member_history_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `member_history` ADD CONSTRAINT `member_history_changedById_fkey` FOREIGN KEY (`changedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `positions` ADD CONSTRAINT `positions_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `departments`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;


-- Start the member counter after the highest number handed out above.
INSERT INTO `id_sequences` (`name`, `lastValue`)
SELECT 'member', COALESCE(MAX(`memberNumber`), 0) FROM `users`;

-- Give every existing member the first entry of their history.
INSERT INTO `member_history` (`id`, `userId`, `changeType`, `toValue`, `effectiveAt`)
SELECT UUID(), `id`, 'JOINED', `bfdoId`, `createdAt` FROM `users`;
