-- Раздел «Закупки»: заявки с расширенными полями (тип запроса, организация,
-- номер/ссылка на закупку, срок ответа). Аддитивная миграция: существующие
-- заявки остаются без изменений, новые поля необязательны на уровне БД.
ALTER TABLE "leads"
ADD COLUMN "requestType" TEXT,
ADD COLUMN "organization" TEXT,
ADD COLUMN "purchaseRef" TEXT,
ADD COLUMN "responseDeadline" TIMESTAMP(3);
