# STR_site.ai — что извлечено (артборд 1920×3707, домашняя страница)

Источник: `docs/STR_site_Folder/STR_site.ai`

## Формат
- `file`: **PDF document, version 1.6, 1 pages**; сигнатура `%PDF-1.6` (PDF-совместимый Illustrator, не PostScript).
- 1 страница, MediaBox `[0 0 1920 3707]`, режим RGB / профиль sRGB IEC61966-2.1 (`STR_site Report.txt`).
- Спот-цветов нет, CMYK нет. Итог: обычный PDF 1.6 с формами/XObject.

## Шрифты (pdffonts)
- `GolosTextVF` (CID TrueType, Identity-H, subset) — текстовый шрифт, 2 подмножества.
- `GolosTextVF` (TrueType, WinAnsi) — 1 подмножество.
- `TTLakesNeueExp-BlackIt` (CID, subset) — акцидентный; именно им набран **логотип**.
Все встроены (emb=yes). Живой текст редактируемый.

## Как извлечено
- Текст: macOS **PDFKit через Swift** (`pdfkit_dump.swift`) + poppler **pdftotext** (`ai-text-poppler.txt`).
- Позиции строк: PDFKit (`pdfkit_boxes.swift`) → `ai-text-boxes.txt` (x, y, w, h в системе листа).
- Палитра: `pdf_parse2.py` — zlib-распаковка content-стримов и Form XObject, разбор операторов `scn/rg/g`.

## Outputs
| файл | что это |
|---|---|
| `ai-text.txt` | полный текст макета (PDFKit, с разбивкой по строке) |
| `ai-text-poppler.txt` | тот же текст через `pdftotext -layout` |
| `ai-text-boxes.txt` | строки текста с координатами (для верстки/привязки) |
| `ai-strings.txt` | «человекочитаемые» строки из бинаря (в основном мусор — текст в PDF сжат) |
| `ai-colors.txt` | реальная палитра (hex + назначение) |
| `links.txt` | инвентарь растровых линков Links/ (тип, размеры, каналы) |
| `ai.svg` | полный вектор, poppler `pdftocairo -svg` (37 МБ, 334 path, 36 image) |
| `ai-mutool.svg` | полный вектор, `mutool draw -F svg` (51 МБ, 280 path) |
| `ai-page.png` | растровый рендер всей страницы 1920×3707 (референс) |
| `logo-clean.svg` | **чистый вектор логотипа**, 178 КБ, viewBox `70 80 340 160`, без растра |
| `logo-crop.pdf` | векторная вырезка логотипа, CropBox/MediaBox `[80 3482 320 130]` (для Illustrator) |
| `logo-vector.pdf` | вект. вырезка без правки page-box (cairo) |
| `logo.png`, `logo-poppler-1.png` | растровый логотип (RGBA) 1280×520 |

## Логотип
- Живой текст в две строки: **СПЕЦТЕХ** (x≈143, y≈122) / **РЕСУРС** (x≈103, y≈149), левый верхний угол.
- В векторных экспортах текст переведён в контуры (`<text>` = 0, глифы как `<path>`/`<use>`).
- `logo-clean.svg`: холст обрезан до окна логотипа, растровые фоны удалены — пригоден как самостоятельный ассет.

## Инструменты
- Были в системе: `swift`/`swiftc` (PDFKit), `sips`, `file`, `strings`, `xxd`, `unzip`, `python3`.
- Установлено по ходу (brew): `mupdf` (mutool), `poppler` (pdftocairo/pdftotext/pdffonts/pdfimages).
- Отсутствовали: `ghostscript`, `inkscape`, `rsvg-convert`, `imagemagick`, `qpdf`, `exiftool`.

## Рекомендация по чистому логотипу
1. Готово: `logo-clean.svg` (вектор) и `logo-crop.pdf` (вектор для Illustrator).
2. Идеально-чистый вариант — открыть `STR_site.ai` в Illustrator, выделить группу логотипа
   (верх-лево) и «Export Selection → SVG» / «Copy», т.к. логотип — живой текст шрифтом
   **TT Lakes Neue Expanded Black Italic** (лицензионный, в ассет не входит).
