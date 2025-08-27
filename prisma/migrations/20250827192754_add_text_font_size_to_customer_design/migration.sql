/*
  Warnings:

  - Added the required column `textFontSize` to the `CustomerDesign` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `CustomerDesign` ADD COLUMN `textFontSize` INTEGER NOT NULL;
