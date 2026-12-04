# AGENTS.md — my-mac

## Назначение

Личный репозиторий настроек MacBook Pro. Пока здесь только инструкции и текущее
состояние; позже сюда переедут конфиги и скрипты. Папка задумана как
самостоятельный репозиторий: не смешивать её с кодом `spectechresource`.

## Машина

- MacBook Pro 18,3, Apple M1 Pro, macOS 27.0.1 (build 26A434), arm64.
- Два внешних HDD Toshiba 2 ТБ, USB 3.0, bus-powered (по 896 мА), подключены
  через хаб GenesysLogic USB 3.2.
- Тома exFAT: `/Volumes/first` (`disk4s1`) и `/Volumes/second` (`disk5s1`).
- Time Machine не настроен.

## Что нужно пользователю

- Когда крышка закрыта и Mac спит, внешние диски периодически раскручиваются.
- Нужно, чтобы во время сна диски не просыпались.
- Обычный сон нужно сохранить. Гибернация (`hibernatemode 25`) сейчас **не
  нужна**; пользователь хочет другое решение. Не включать её без отдельного
  явного разрешения.
- Пока основная задача — `darkwakes`; остальные настройки ниже применены как
  сопутствующие и одобрены 2026-12-04.

## Причина (диагностика 2026-12-04)

- `pmset -g log` показывает `DarkWake from Deep Idle` каждые ~17 минут с
  причиной `rtc/SleepService` или `rtc/Maintenance`, затем снова сон. В каждом
  сне `TCPKeepAlive=active`.
- В момент DarkWake ядро отправляет `kIOMessageSystemCapabilityChange` драйверам
  `IOUSBMassStorageDriver` и `IOUSBDeviceFamily`. USB-шина получает цикл
  питания, и bus-powered диски раскручиваются.
- Дополнительные триггеры из логов: `chronod`
  (`com.apple.chronod.nextScheduledTimelineRefresh`), `searchpartyuseragent`
  (Find My), Wi-Fi auto-join, `mds`/Spotlight на внешних томах. В логах есть
  ошибки CacheDelete по `/Volumes/first` и `/Volumes/second`.
- `pmset -g sched` показывает два разовых пробуждения: Calendar travel engine
  в 15:14 и `com.apple.acmd.alarm` в 23:19.

## Что уже применено (2026-12-04)

- `sudo pmset -a darkwakes 0` — применено. В `pmset -g custom` и `pmset -g`
  это отображается как `SleepServices 0`.
- `sudo pmset -a powernap 0` — применено.
- `sudo pmset -a tcpkeepalive 0` — применено. Предупреждение: Find My Mac во
  сне может не работать.
- Виджеты: `StandardHideWidgets=1`, `StageManagerHideWidgets=1`,
  `remoteWidgetsEnabled=0`, `effectiveRemoteWidgetsEnabled=0`. Виджеты на
  рабочем столе скрыты, iPhone-виджеты выключены, конфигурации виджетов в
  Notification Center нет. `chronod` всё ещё может планировать служебные
  refresh — проверить после теста сна.

Ключ `SleepServices` в CLI не принимается: `sudo pmset -a SleepServices 0`
выводит `Usage`. Использовать `darkwakes`, он меняет то же состояние.

## Что НЕ применяли

- `hibernatemode 25` — не включать без разрешения.
- Отключение Spotlight на `/Volumes/first` и `/Volumes/second` — не делали.
- Аппаратный выключатель USB-портов.
- SleepWatcher, Jettison и другой сторонний софт.

## OpenVPN Connect: автозапуск агента после перезагрузки

- Проблема: после перезагрузки Mac процесс `ovpnagent` не запускается.
  Пользователь вручную делает `launchctl unload -w` / `load -w` для
  `/Library/LaunchDaemons/org.openvpn.client.plist` и проверяет
  `ps auxww | grep ovpnagent`.
- Vendor-плист не трогаем: там `Crashed=true`, `KeepAlive=true`,
  `RunAtLoad=true`; файл может перезаписать обновление OpenVPN Connect
  3.6.0-5410.
- Решение: system LaunchDaemon `local.my-mac.openvpn-reload` при загрузке
  запускает `/usr/local/bin/my-mac-openvpn-reload.sh`. Скрипт ждёт 20 секунд,
  делает `launchctl unload -w` и `load -w` (до трёх попыток), при необходимости
  `kickstart`, проверяет `pgrep -x ovpnagent` и пишет результат в
  `/var/log/my-mac-openvpn-reload.log`.
- 2026-12-04 установлено и проверено: `launchctl print-disabled system` показывает
  `local.my-mac.openvpn-reload => enabled`, после запуска `ovpnagent` работает.
- При установке первый `unload` может вернуть `Unload failed: 5`, если сервис
  ещё не был загружен; это ожидаемо, затем `load` поднимает агент.
- Файлы:
  - `my-mac/openvpn/reload-openvpn.sh`
  - `my-mac/openvpn/local.my-mac.openvpn-reload.plist`
  - `my-mac/openvpn/install.sh`
  - `my-mac/openvpn/uninstall.sh`
  - `my-mac/openvpn/README.md`
- Установка:
  `sudo sh /Users/webserfer/repositories/spectechresource/my-mac/openvpn/install.sh`
- Проверка после перезагрузки: `pgrep -x ovpnagent`,
  `tail -20 /var/log/my-mac-openvpn-reload.log`,
  `sudo launchctl print system/org.openvpn.client`.
- Не редактировать `/Library/LaunchDaemons/org.openvpn.client.plist` и не
  менять VPN-профили; скрипт только перезапускает системный агент.

## Finder: новый файл по Cmd+N

- 2026-12-04 установлено: `Cmd+N` в Finder создаёт пустой `New File.txt`
  в папке текущего окна (или на рабочем столе) и выделяет его; при повторе
  добавляется номер (`New File 2.txt`, …).
- Файлы: `my-mac/finder-new-file/finder-new-file.sh`,
  `my-mac/finder-new-file/install.sh`,
  `my-mac/finder-new-file/uninstall.sh`,
  `my-mac/finder-new-file/README.md`.
- Установка: `sh /Users/webserfer/repositories/spectechresource/my-mac/finder-new-file/install.sh`;
  откат: `sh /Users/webserfer/repositories/spectechresource/my-mac/finder-new-file/uninstall.sh`.
- Как устроено: Quick Action `~/Library/Services/New File.workflow`;
  helper `~/Library/Application Support/my-mac/finder-new-file.sh`.
  В workflow `document.wflow` кладётся и в `Contents/`, и в
  `Contents/Resources/`: runner сервиса не видит только `Contents/document.wflow`.
- `pbs` не применяет `NSServicesStatus key_equivalent`, если в комбинации
  только Cmd (`@n` не работает). Поэтому `Cmd+N` назначается пункту
  Services → New File через `com.apple.finder NSUserKeyEquivalents`
  (`"New File" = "@n"`). «New Finder Window» перенесено на
  `Cmd+Option+Ctrl+N` (`@~^n`); добавлены английский и русские варианты
  названия пункта.
- Проверено: синтетическое `Cmd+N` через AX создаёт `New File.txt`,
  повторное — `New File 2.txt`; `uninstall.sh` удаляет сервис и наши ключи,
  чужие `NSUserKeyEquivalents` сохраняются.

## Проверка

```bash
pmset -g custom
pmset -g log | grep -E 'DarkWake|Sleep' | tail -60
pmset -g log | grep -c 'DarkWake from'
pmset -g sched
mdutil -s /Volumes/first /Volumes/second
```

Слуховой тест: закрыть крышку на 30–60 минут; диски должны молчать. После
теста снять лог и сравнить число `DarkWake` с исходным.

## Откат

```bash
sudo pmset -a darkwakes 1
sudo pmset -a powernap 1
sudo pmset -a tcpkeepalive 1
```

После отката проверить `pmset -g custom`: должны вернуться `SleepServices 1`,
`powernap 1`, `tcpkeepalive 1`. Виджеты включаются в System Settings → Desktop
& Dock → Widgets.

## Правила для агента

- Не менять настройки без явного разрешения пользователя; каждое изменение
  фиксировать здесь и в `pmset.md`.
- Не включать `hibernatemode 25` без отдельного разрешения: пользователь хочет
  обычный сон.
- Не отключать Spotlight на внешних томах без разрешения: это ухудшит поиск.
- Не ставить сторонний софт (SleepWatcher, Jettison) без разрешения.
- Не редактировать `/Library/Preferences/com.apple.PowerManagement.plist`
  напрямую; использовать только `pmset`.
- Не редактировать vendor-плист `/Library/LaunchDaemons/org.openvpn.client.plist`;
  для перезапуска использовать `local.my-mac.openvpn-reload`.
- Не подключать VPN и не менять VPN-профили без разрешения.
- Для `sudo` использовать системный диалог пароля или просить пользователя
  запустить команду. Пароль не запрашивать и не хранить.
- Не размонтировать диски с `force`. Сначала проверить:
  `lsof | grep -E '/Volumes/(first|second)'`.
- Проверять результат командой `pmset -g custom` и логом, а не на словах.
- Модель не видит изображения: скриншоты и PDF не открывать; просить текстовые
  данные или замеры.
- Папка `my-mac` — самостоятельный репозиторий; не смешивать с
  `spectechresource`.

## Следующие шаги

1. Закрыть крышку на 30–60 минут, послушать диски; снять `pmset -g log` до и
   после.
2. Если `DarkWake` остались, проверить их причину:
   - `rtc/SleepService` — смотреть, не вернулся ли `SleepServices 1`;
   - `rtc/Maintenance` — обсудить отмену разовых пробуждений
     (`sudo pmset schedule cancelall`) и/или аппаратный выключатель USB.
3. Если диски раскручиваются даже при размонтированных томах — причина в
   питании USB; вариант: USB-хаб с кнопками на каждый порт или self-powered
   enclosure.
4. Гибернацию не использовать, пока пользователь сам не попросит.
5. После следующей перезагрузки проверить, что
   `local.my-mac.openvpn-reload` поднял `ovpnagent`:
   `pgrep -x ovpnagent` и `/var/log/my-mac-openvpn-reload.log`.
