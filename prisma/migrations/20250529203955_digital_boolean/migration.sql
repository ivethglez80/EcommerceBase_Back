/*
  Warnings:

  - You are about to drop the column `format` on the `Product` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `Product` DROP COLUMN `format`,
    ADD COLUMN `digital` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `User` MODIFY `receiveNews` BOOLEAN NOT NULL DEFAULT true;
