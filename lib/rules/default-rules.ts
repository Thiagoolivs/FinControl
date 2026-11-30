import "server-only";
import { DEFAULT_RULE_PRIORITY, DEFAULT_RULES, DEFAULT_RULES_VERSION } from "@/lib/categorization/default-rules";
import { db } from "@/lib/db";
import { applyRules } from "./apply";

/**
 * Cria as regras prontas que o usuário ainda não recebeu (só as de versão nova; apagada não volta). Regra
 * cuja categoria não existe mais pelo nome é pulada; padrão + categoria que já existe em qualquer regra
 * também. Seguro com chamadas simultâneas. Devolve quantas criou (e, se criou, já aplica no que está sem
 * categoria).
 */
export async function ensureDefaultRules(userId: string): Promise<number> {
  const user = await db().user.findUniqueOrThrow({ where: { id: userId }, select: { defaultRulesVersion: true } });
  if (user.defaultRulesVersion >= DEFAULT_RULES_VERSION) return 0;
  const created = await db().$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`regras-prontas:${userId}`}))`;
    const current = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { defaultRulesVersion: true } });
    if (current.defaultRulesVersion >= DEFAULT_RULES_VERSION) return 0;

    const categories = await tx.category.findMany({ where: { userId }, select: { id: true, name: true, parentId: true } });
    // Sem categorias ainda (antes do primeiro sync), não marca a versão: as regras vêm quando elas existirem.
    if (categories.length === 0) return 0;
    const names = new Map(categories.map((category) => [category.id, category.name]));
    const byPath = new Map(
      categories.map((category) => [category.parentId ? `${names.get(category.parentId) ?? ""} › ${category.name}` : category.name, category.id]),
    );
    const existing = await tx.rule.findMany({ where: { userId }, select: { pattern: true, matchType: true, categoryId: true } });
    const taken = new Set(existing.map((rule) => `${rule.matchType}|${rule.pattern}|${rule.categoryId}`));

    const data = DEFAULT_RULES.map((rule, index) => ({ rule, index, categoryId: byPath.get(rule.category) }))
      .filter(({ rule, categoryId }) => rule.since > current.defaultRulesVersion && categoryId !== undefined && !taken.has(`${rule.matchType}|${rule.pattern}|${categoryId}`))
      .map(({ rule, index, categoryId }) => ({
        userId,
        pattern: rule.pattern,
        matchType: rule.matchType,
        direction: "SAIDA" as const,
        scope: null,
        categoryId: categoryId ?? null,
        priority: DEFAULT_RULE_PRIORITY + index,
        origin: "PADRAO" as const,
      }));
    if (data.length > 0) await tx.rule.createMany({ data });
    await tx.user.update({ where: { id: userId }, data: { defaultRulesVersion: DEFAULT_RULES_VERSION } });
    return data.length;
  });
  if (created > 0) await applyRules(userId, "sem-categoria");
  return created;
}
