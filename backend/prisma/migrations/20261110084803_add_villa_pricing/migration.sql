/*
  Warnings:

  - You are about to drop the column `price` on the `Villa` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "DayType" AS ENUM ('WEEKDAY', 'FRIDAY', 'SATURDAY');

-- AlterTable
ALTER TABLE "Villa" DROP COLUMN "price",
ALTER COLUMN "location" SET DEFAULT '';

-- CreateTable
CREATE TABLE "VillaPrice" (
    "id" TEXT NOT NULL,
    "villaId" TEXT NOT NULL,
    "dayType" "DayType" NOT NULL,
    "price" INTEGER NOT NULL,

    CONSTRAINT "VillaPrice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VillaPrice_villaId_idx" ON "VillaPrice"("villaId");

-- CreateIndex
CREATE UNIQUE INDEX "VillaPrice_villaId_dayType_key" ON "VillaPrice"("villaId", "dayType");

-- AddForeignKey
ALTER TABLE "VillaPrice" ADD CONSTRAINT "VillaPrice_villaId_fkey" FOREIGN KEY ("villaId") REFERENCES "Villa"("id") ON DELETE CASCADE ON UPDATE CASCADE;
