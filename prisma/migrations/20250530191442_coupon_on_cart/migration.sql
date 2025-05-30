/*
  Warnings:

  - You are about to alter the column `status` on the `Cart` table. The data in that column could be lost. The data in that column will be cast from `TinyInt` to `Enum(EnumId(1))`.
  - You are about to drop the column `couponId` on the `Payment` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE `Payment` DROP FOREIGN KEY `Payment_couponId_fkey`;

-- DropIndex
DROP INDEX `Payment_couponId_fkey` ON `Payment`;

-- AlterTable
ALTER TABLE `Cart` ADD COLUMN `couponId` INTEGER NULL,
    MODIFY `status` ENUM('PENDING', 'PAID', 'PARTIALLY_REFUNDED', 'REFUNDED', 'CANCELLED') NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE `Payment` DROP COLUMN `couponId`;

-- AddForeignKey
ALTER TABLE `Cart` ADD CONSTRAINT `Cart_couponId_fkey` FOREIGN KEY (`couponId`) REFERENCES `Coupon`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
