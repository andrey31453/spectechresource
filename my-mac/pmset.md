# pmset — текущее состояние и настройки

Дата снимка: 2026-12-04. Машина: MacBook Pro 18,3, macOS 27.0.1.

## Текущее состояние

```text
Battery Power:
 Sleep On Power Button 1
 lowpowermode         1
 standby              1
 ttyskeepawake        1
 hibernatemode        3
 powernap             0
 hibernatefile        /var/vm/sleepimage
 displaysleep         5
 womp                 0
 networkoversleep     0
 sleep                1
 tcpkeepalive         0
 lessbright           0
 disksleep            10
 SleepServices        0
AC Power:
 Sleep On Power Button 1
 lowpowermode         1
 standby              1
 ttyskeepawake        1
 hibernatemode        3
 powernap             0
 hibernatefile        /var/vm/sleepimage
 displaysleep         5
 womp                 0
 networkoversleep     0
 sleep                15
 tcpkeepalive         0
 disksleep            10
 SleepServices        0
```

`SleepServices 0` — это результат `sudo pmset -a darkwakes 0`. Ключ
`SleepServices` в CLI не принимается (`pmset -a SleepServices 0` → `Usage`);
использовать `darkwakes`.

## Применённые команды

```bash
sudo pmset -a darkwakes 0
sudo pmset -a powernap 0
sudo pmset -a tcpkeepalive 0
```

`darkwakes 0` и `powernap 0` применились без ошибок. `tcpkeepalive 0`
применился с предупреждением: Find My Mac во сне может не работать.

Команда `sudo pmset -a SleepServices 0` не нужна и не работает как CLI-ключ;
состояние `SleepServices` меняется через `darkwakes`.

## Виджеты

```bash
defaults write com.apple.WindowManager StandardHideWidgets -bool true
defaults write com.apple.WindowManager StageManagerHideWidgets -bool true
defaults write com.apple.chronod remoteWidgetsEnabled -bool false
```

Проверка:

```bash
defaults read com.apple.WindowManager
defaults read com.apple.chronod
```

Ожидаемые значения: `StandardHideWidgets = 1`,
`StageManagerHideWidgets = 1`, `remoteWidgetsEnabled = 0`,
`effectiveRemoteWidgetsEnabled = 0`.

## Что было причиной

- `pmset -g log`: `DarkWake from Deep Idle` каждые ~17 минут, причины
  `rtc/SleepService` и `rtc/Maintenance`; `TCPKeepAlive=active`.
- В момент DarkWake ядро меняет состояние питания USB
  (`kIOMessageSystemCapabilityChange` для `IOUSBMassStorageDriver` и
  `IOUSBDeviceFamily`), из-за чего bus-powered диски Toshiba раскручиваются.
- `chronod` планирует `com.apple.chronod.nextScheduledTimelineRefresh`;
  дополнительно активны Find My (`searchpartyuseragent`), Wi-Fi auto-join,
  Spotlight (`mds`) на внешних томах.

## Проверка после теста сна

```bash
pmset -g custom
pmset -g log | grep -E 'DarkWake|Sleep' | tail -60
pmset -g log | grep -c 'DarkWake from'
pmset -g sched
```

Тест: закрыть крышку на 30–60 минут, послушать диски, затем сравнить число
`DarkWake` с исходным.

## Разовые запланированные пробуждения

На 2026-12-04:

```text
[0] wake at 12/04/2026 15:14:11 by 'com.apple.alarm.user-invisible-com.apple.calaccessd.travelEngine.periodicRefreshTimer'
[1] wake at 12/04/2026 23:19:27 by 'com.apple.alarm.user-invisible-com.apple.acmd.alarm'
```

При необходимости их можно отменить:

```bash
sudo pmset schedule cancelall
```

Система может создать их снова.

## Откат

```bash
sudo pmset -a darkwakes 1
sudo pmset -a powernap 1
sudo pmset -a tcpkeepalive 1
```

Проверить `pmset -g custom`: должны вернуться `SleepServices 1`,
`powernap 1`, `tcpkeepalive 1`.

## Ограничения

- `hibernatemode 25` не включали: пользователь хочет обычный сон.
- Spotlight на `/Volumes/first` и `/Volumes/second` не отключали.
- Аппаратный выключатель USB-портов и SleepWatcher не использовали.
- Если диски раскручиваются даже размонтированными, причина в питании USB;
  тогда нужен хаб с отключением портов или self-powered enclosure.
