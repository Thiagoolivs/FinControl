-- Cor de identidade por categoria (paleta categórica validada). Só pinta o que ainda está cinza e tem o nome
-- da árvore inicial; subcategoria herda a cor da mãe.
UPDATE "Category" AS c SET "color" = v.color FROM (VALUES
  ('Moradia', 'blue'),
  ('Mercado', 'green'),
  ('Saúde', 'red'),
  ('Transporte', 'aqua'),
  ('Educação', 'violet'),
  ('Impostos e tarifas', 'yellow'),
  ('Alimentação fora', 'orange'),
  ('Lazer', 'yellow'),
  ('Compras', 'magenta'),
  ('Assinaturas', 'violet'),
  ('Trabalho', 'aqua'),
  ('Viagem', 'blue'),
  ('Cuidados pessoais', 'magenta'),
  ('Presentes e doações', 'orange'),
  ('Investimentos', 'green'),
  ('Entradas', 'green')
) AS v(name, color) WHERE c."parentId" IS NULL AND c."color" = 'neutral' AND c."name" = v.name;
UPDATE "Category" AS child SET "color" = parent."color" FROM "Category" AS parent WHERE child."parentId" = parent."id" AND child."color" = 'neutral';
