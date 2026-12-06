-- AlterEnum
ALTER TYPE "TrackedPage" ADD VALUE 'PUBLIC_FORM';

-- AlterTable
ALTER TABLE "PageView" ADD COLUMN     "formId" TEXT;

-- CreateIndex
CREATE INDEX "PageView_formId_createdAt_idx" ON "PageView"("formId", "createdAt");

-- AddForeignKey
ALTER TABLE "PageView" ADD CONSTRAINT "PageView_formId_fkey" FOREIGN KEY ("formId") REFERENCES "Form"("id") ON DELETE CASCADE ON UPDATE CASCADE;
