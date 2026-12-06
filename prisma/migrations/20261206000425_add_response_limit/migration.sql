-- AlterTable
ALTER TABLE "Form" ADD COLUMN     "limitOneResponse" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Submission" ADD COLUMN     "respondentHash" TEXT;

-- CreateIndex
CREATE INDEX "Submission_formId_respondentHash_idx" ON "Submission"("formId", "respondentHash");
