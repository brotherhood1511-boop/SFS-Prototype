-- CreateTable
CREATE TABLE "ApprovalStage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "approvalRequestId" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    "role" TEXT NOT NULL,
    "approverMemberId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "decidedByUserId" TEXT,
    "decidedAt" DATETIME,
    "reason" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ApprovalStage_approvalRequestId_fkey" FOREIGN KEY ("approvalRequestId") REFERENCES "ApprovalRequest" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ApprovalStage_approverMemberId_fkey" FOREIGN KEY ("approverMemberId") REFERENCES "Member" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "ApprovalStage_approverMemberId_status_idx" ON "ApprovalStage"("approverMemberId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "ApprovalStage_approvalRequestId_sequence_key" ON "ApprovalStage"("approvalRequestId", "sequence");
