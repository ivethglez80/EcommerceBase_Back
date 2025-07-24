/*
  Warnings:

  - The values [PAID,PARTIALLY_REFUNDED,REFUNDED] on the enum `Cart_status` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterTable
ALTER TABLE `Cart` MODIFY `status` ENUM('PENDING', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE `Delivery` ADD COLUMN `deliveryDigital` BOOLEAN NULL DEFAULT false,
    ADD COLUMN `digitalUrl` VARCHAR(191) NULL;
