-- AlterEnum
ALTER TYPE "TrackedPage" ADD VALUE 'HOME';

-- CreateTable
CREATE TABLE "DemoLogin" (
    "id" TEXT NOT NULL,
    "visitorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DemoLogin_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DemoLogin_createdAt_idx" ON "DemoLogin"("createdAt");

-- CreateIndex
CREATE INDEX "DemoLogin_visitorId_createdAt_idx" ON "DemoLogin"("visitorId", "createdAt");
