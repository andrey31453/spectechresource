# Finder: новый файл по Cmd+N

В Finder `Cmd+N` по умолчанию открывает новое окно. Здесь — сервис macOS,
который создаёт пустой файл `New File.txt` в папке текущего окна Finder
и выделяет его. Если файла с таким именем уже есть, добавляется номер:
`New File 2.txt`, `New File 3.txt` и т.д. Если окон Finder нет, файл
создаётся на рабочем столе.

Сторонний софт не нужен: Automator Quick Action (Services) + `defaults`.

## Файлы

- `finder-new-file.sh` — логика: найти папку Finder, создать файл, показать его.
- `install.sh` — ставит сервис и назначает `Cmd+N`.
- `uninstall.sh` — удаляет сервис и возвращает `Cmd+N` окну Finder.

## Установка

```bash
sh /Users/webserfer/repositories/spectechresource/my-mac/finder-new-file/install.sh
```

`sudo` не нужен. Скрипт:

1. Копирует `finder-new-file.sh` в
   `~/Library/Application Support/my-mac/finder-new-file.sh`.
2. Создаёт `~/Library/Services/New File.workflow` (Quick Action,
   контекст `com.apple.finder`, без входных данных), включая копию
   `document.wflow` в `Contents/Resources/` — без неё runner не находит
   содержимое workflow.
3. Регистрирует сервис в `pbs` и включает его в меню Services и
   контекстном меню Finder.
4. Назначает `Cmd+N` на пункт Services → New File через
   `com.apple.finder` `NSUserKeyEquivalents`.
5. Освобождает `Cmd+N` в Finder: пункт «New Finder Window» переносится на
   `Cmd+Option+Ctrl+N` через `NSUserKeyEquivalents` (добавлены английский
   и русские варианты названия пункта).
6. Перезапускает Finder.

Важно: шорткаты сервисов в `NSServicesStatus` (`key_equivalent`) `pbs`
не применяет, если в комбинации только Cmd (`@n` не работает), поэтому
основной механизм — `NSUserKeyEquivalents` Finder.

Если `Cmd+N` не заработал сразу — выйти из сеанса и войти снова.

## Проверка

```bash
ls -la "$HOME/Library/Services/New File.workflow/Contents"
plutil -lint "$HOME/Library/Services/New File.workflow/Contents/Info.plist"
plutil -lint "$HOME/Library/Services/New File.workflow/Contents/document.wflow"
plutil -lint "$HOME/Library/Services/New File.workflow/Contents/Resources/document.wflow"
defaults read pbs NSServicesStatus | grep -A6 'local.my-mac.finder-new-file'
defaults read com.apple.finder NSUserKeyEquivalents
sh "$HOME/Library/Application Support/my-mac/finder-new-file.sh"
```

Последняя команда создаёт файл в текущем окне Finder (или на рабочем столе)
без горячей клавиши — так можно проверить логику отдельно от `pbs`.

## Настройка

- Имя и расширение файла: переменные `BASE_NAME` и `EXTENSION` в начале
  `finder-new-file.sh`, затем снова запустить `install.sh`.
- Горячая клавиша сервиса: переменная `FINDER_NEW_FILE_SHORTCUT` в
  `install.sh` (`"@n"` — это Cmd+N). Она назначается пункту меню
  Services → New File через `NSUserKeyEquivalents`; если переименовать
  сервис в `SERVICE_NAME`, ключ `"New File"` тоже поменяется.
- Клавиша «New Finder Window»: переменная `FINDER_NEW_WINDOW_SHORTCUT`
  в `install.sh`.
- В этих строках `@` — Cmd, `$` — Shift, `^` — Ctrl, `~` — Option.

## Откат

```bash
sh /Users/webserfer/repositories/spectechresource/my-mac/finder-new-file/uninstall.sh
```

Удаляет workflow, helper-скрипт, запись сервиса в `pbs` и наши клавиши
`NSUserKeyEquivalents`. Остальные пользовательские шорткаты не трогаются:
домены `pbs` и `com.apple.finder` экспортируются, удаляется только наш
ключ, затем домен импортируется обратно.

## Ограничения

- Сервис виден только в контексте Finder (`NSApplicationIdentifier`).
- Если целевая папка только для чтения, придёт уведомление об ошибке.
- В окнах «Recents»/«AirDrop» и других виртуальных режимах Finder файл
  создаётся на рабочем столе (fallback при ошибке получения `target`).