-- Regras prontas do app para estabelecimentos comuns: origem PADRAO e a versão já criada por usuário.

-- AlterEnum
ALTER TYPE "RuleOrigin" ADD VALUE 'PADRAO';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "defaultRulesVersion" INTEGER NOT NULL DEFAULT 0;

