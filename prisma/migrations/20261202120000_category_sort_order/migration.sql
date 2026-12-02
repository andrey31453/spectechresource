-- Порядок категорий по макету STR_site.ai: корни 10–50, подкатегории 10–170.
-- Меняются только значения sortOrder; строки и связи не затрагиваются.
-- Тот же порядок задаёт вкладки и общий список каталога на главной.

BEGIN;

UPDATE "categories" SET "sortOrder" = CASE "slug"
  WHEN 'uborka-snega' THEN 10
  WHEN 'kommunalnaya' THEN 20
  WHEN 'stroitelnaya' THEN 30
  WHEN 'perevozki' THEN 40
  WHEN 'podemnaya' THEN 50
END
WHERE "slug" IN ('uborka-snega', 'kommunalnaya', 'stroitelnaya', 'perevozki', 'podemnaya');

UPDATE "categories" SET "sortOrder" = CASE "slug"
  WHEN 'samosval' THEN 10
  WHEN 'frontalnyy-pogruzchik' THEN 20
  WHEN 'mini-pogruzchik' THEN 30
  WHEN 'ilosos' THEN 40
  WHEN 'kanalopromyvochnaya-mashina' THEN 50
  WHEN 'assenizator' THEN 60
  WHEN 'podmetalnaya-mashina' THEN 70
  WHEN 'polivomoechnaya-mashina' THEN 80
  WHEN 'snegouborochnaya-mashina' THEN 90
  WHEN 'ekskavator' THEN 100
  WHEN 'ekskavator-pogruzchik' THEN 110
  WHEN 'kran-manipulyator' THEN 120
  WHEN 'avtokran' THEN 130
  WHEN 'avtogidropodyomnik-agp' THEN 140
  WHEN 'samohodnyy-podyomnik' THEN 150
  WHEN 'avtobus-paz' THEN 160
  WHEN 'mashina-prikrytiya' THEN 170
END
WHERE "slug" IN (
  'samosval', 'frontalnyy-pogruzchik', 'mini-pogruzchik', 'ilosos',
  'kanalopromyvochnaya-mashina', 'assenizator', 'podmetalnaya-mashina',
  'polivomoechnaya-mashina', 'snegouborochnaya-mashina', 'ekskavator',
  'ekskavator-pogruzchik', 'kran-manipulyator', 'avtokran',
  'avtogidropodyomnik-agp', 'samohodnyy-podyomnik', 'avtobus-paz',
  'mashina-prikrytiya'
);

COMMIT;
