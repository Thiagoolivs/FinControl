-- Dados do cartão que a Pluggy já mandava (creditData): fechamento, vencimento, mínimo e bandeira.

-- AlterTable
ALTER TABLE "Account" ADD COLUMN     "billCloseDate" DATE,
ADD COLUMN     "billDueDate" DATE,
ADD COLUMN     "cardBrand" TEXT,
ADD COLUMN     "minimumPaymentCents" INTEGER;

