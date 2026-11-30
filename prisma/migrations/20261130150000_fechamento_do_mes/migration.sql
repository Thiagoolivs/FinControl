-- Fechamento do mês: alerta novo e escopo opcional no alerta (null = PF e PJ juntos).

-- AlterEnum
ALTER TYPE "AlertType" ADD VALUE 'MES_FECHADO';

-- AlterTable
ALTER TABLE "Alert" ALTER COLUMN "scope" DROP NOT NULL;

