-- CreateTable
CREATE TABLE "VillaBlockedDates" (
    "id" TEXT NOT NULL,
    "villaId" TEXT NOT NULL,
    "startDate" DATE NOT NULL,
    "endDate" DATE NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VillaBlockedDates_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VillaBlockedDates_villaId_startDate_endDate_idx" ON "VillaBlockedDates"("villaId", "startDate", "endDate");

-- AddForeignKey
ALTER TABLE "VillaBlockedDates" ADD CONSTRAINT "VillaBlockedDates_villaId_fkey" FOREIGN KEY ("villaId") REFERENCES "Villa"("id") ON DELETE CASCADE ON UPDATE CASCADE;
