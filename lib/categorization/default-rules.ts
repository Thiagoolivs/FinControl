import type { MatchType } from "./match";

/**
 * Regras prontas para estabelecimentos comuns: o app classifica sozinho o que é óbvio. Ficam depois de todas
 * as regras do usuário (prioridade a partir de `DEFAULT_RULE_PRIORITY`), só valem para saída e apontam para a
 * categoria pelo caminho da árvore inicial ("Mãe › Filha"); se o usuário renomeou ou apagou a categoria, a
 * regra não é criada. Mais específica antes (Uber Eats antes de Uber, Amazon Prime antes de Amazon).
 * `since`: versão em que entrou; versão nova só cria as regras novas (apagada pelo usuário não volta).
 */
export type DefaultRule = { pattern: string; matchType: MatchType; category: string; since: number };

export const DEFAULT_RULES_VERSION = 1;
export const DEFAULT_RULE_PRIORITY = 10_000;

const contains = (category: string, ...patterns: string[]): DefaultRule[] => patterns.map((pattern) => ({ pattern, matchType: "CONTAINS", category, since: 1 }));
const regex = (category: string, pattern: string): DefaultRule => ({ pattern, matchType: "REGEX", category, since: 1 });

export const DEFAULT_RULES: readonly DefaultRule[] = [
  regex("Alimentação fora › Delivery", "UBER\\s?\\*?\\s?EATS"),
  ...contains("Alimentação fora › Delivery", "IFOOD", "RAPPI", "ZE DELIVERY", "AIQFOME"),
  regex("Transporte › App de transporte", "\\bUBER\\b"),
  regex("Transporte › App de transporte", "\\b99\\s?(APP|POP|TAXI|TECNOLOGIA)"),
  ...contains("Transporte › App de transporte", "CABIFY", "INDRIVE"),
  regex("Transporte › Combustível", "\\bPOSTO\\b"),
  ...contains("Transporte › Combustível", "SHELL", "IPIRANGA", "PETROBRAS"),
  ...contains("Transporte › Estacionamento e pedágio", "SEM PARAR", "CONECTCAR", "VELOE", "ESTAPAR", "ESTACIONAMENTO", "PEDAGIO"),
  ...contains("Transporte › Transporte público", "BILHETE UNICO", "SPTRANS", "RIOCARD", "CPTM"),
  regex("Mercado", "\\bSUPERMERCADO|\\bMERCADO\\b(?!\\s?(LIVRE|PAGO))"),
  ...contains("Mercado", "CARREFOUR", "PAO DE ACUCAR", "ASSAI", "ATACADAO", "SAMS CLUB", "HORTIFRUTI"),
  ...contains("Alimentação fora › Padaria e café", "STARBUCKS", "PADARIA", "PANIFICADORA", "CONFEITARIA"),
  regex("Alimentação fora › Padaria e café", "\\bCAFE(TERIA)?\\b"),
  regex("Alimentação fora › Restaurantes", "\\bRESTAURANTE|\\bCHURRASCARIA|\\bPIZZARIA|\\bLANCHONETE|\\bBAR\\b|\\bBOTECO"),
  ...contains("Alimentação fora › Restaurantes", "OUTBACK", "MCDONALDS", "MC DONALDS", "BURGER KING", "SUBWAY", "MADERO", "COCO BAMBU", "HABIBS", "SPOLETO", "GIRAFFAS"),
  ...contains("Assinaturas", "NETFLIX", "SPOTIFY", "DISNEY", "HBO", "PRIME VIDEO", "AMAZON PRIME", "AMAZONPRIME", "YOUTUBE", "GLOBOPLAY", "DEEZER", "PARAMOUNT", "CRUNCHYROLL", "APPLE.COM", "GOOGLE ONE", "OPENAI", "CHATGPT"),
  ...contains("Lazer", "CINEMARK", "KINOPLEX", "INGRESSO", "SYMPLA", "EVENTIM", "TICKETMASTER", "STEAM", "PLAYSTATION", "NINTENDO"),
  ...contains("Compras", "AMAZON", "AMZN", "MERCADOLIVRE", "MERCADO LIVRE", "SHEIN", "SHOPEE", "MAGALU", "MAGAZINE LUIZA", "AMERICANAS", "ALIEXPRESS", "TEMU", "RENNER", "RIACHUELO", "ZARA", "CENTAURO", "KABUM", "CASAS BAHIA", "LEROY MERLIN"),
  ...contains("Saúde › Farmácia", "DROGASIL", "DROGA RAIA", "DROGARIA", "FARMACIA", "PAGUE MENOS", "PANVEL", "ULTRAFARMA"),
  ...contains("Saúde › Plano de saúde", "UNIMED", "AMIL", "BRADESCO SAUDE", "SULAMERICA", "HAPVIDA", "NOTREDAME"),
  ...contains("Saúde › Consultas e exames", "FLEURY", "HOSPITAL", "CLINICA", "ODONTO", "LABORATORIO"),
  ...contains("Cuidados pessoais", "SMART FIT", "SMARTFIT", "BLUEFIT", "GYMPASS", "WELLHUB", "BARBEARIA", "BOTICARIO", "NATURA", "SEPHORA"),
  ...contains("Moradia › Luz, água e gás", "ENEL", "CPFL", "CEMIG", "COPEL", "CELESC", "EQUATORIAL", "NEOENERGIA", "ENERGISA", "SABESP", "CEDAE", "COPASA", "SANEPAR", "COMGAS", "NATURGY", "ULTRAGAZ", "LIQUIGAS"),
  ...contains("Moradia › Internet e celular", "VIVO", "CLARO", "TELEFONICA", "NET SERVICOS"),
  regex("Moradia › Internet e celular", "\\bTIM\\b"),
  regex("Impostos e tarifas › Tarifas bancárias", "\\bTARIFA|\\bANUIDADE|PACOTE DE SERVICOS"),
  regex("Impostos e tarifas › Juros e IOF", "\\bIOF\\b|\\bJUROS\\b|\\bENCARGOS\\b"),
  ...contains("Impostos e tarifas › Outros impostos", "IPVA", "IPTU", "DARF", "LICENCIAMENTO", "DETRAN"),
  ...contains("Educação", "UDEMY", "ALURA", "COURSERA", "FACULDADE", "UNIVERSIDADE", "COLEGIO"),
  ...contains("Viagem", "LATAM", "GOL LINHAS", "AZUL LINHAS", "AIRBNB", "BOOKING", "DECOLAR", "HOTEL", "123MILHAS", "SMILES"),
  ...contains("Investimentos › Aplicações", "APLICACAO", "TESOURO DIRETO"),
  ...contains("Presentes e doações", "VAKINHA", "DOACAO"),
];
