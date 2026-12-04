# OpenVPN Connect: перезапуск агента после загрузки

## Проблема

После перезагрузки Mac процесс `ovpnagent` не запускается. Приходится вручную
выполнять:

```bash
sudo launchctl unload -w /Library/LaunchDaemons/org.openvpn.client.plist
ps auxww | grep ovpnagent
sudo launchctl load -w /Library/LaunchDaemons/org.openvpn.client.plist
ps auxww | grep ovpnagent
```

Vendor-плист при этом не трогаем:

```text
/Library/LaunchDaemons/org.openvpn.client.plist
  Label: org.openvpn.client
  ProgramArguments: /Library/Frameworks/OpenVPNConnect.framework/Versions/Current/usr/sbin/ovpnagent
  RunAtLoad: true
  KeepAlive: true
  Crashed: true
```

`Crashed=true` и поведение OpenVPN Connect 3.6.0-5410 не меняем: это файл
пакета, его может перезаписать обновление.

## Решение

Отдельный system LaunchDaemon `local.my-mac.openvpn-reload` при каждой загрузке:

1. ждёт 20 секунд, чтобы launchd и система успели подняться;
2. делает `launchctl unload -w` для `org.openvpn.client`;
3. ждёт 2 секунды;
4. делает `launchctl load -w`, при ошибке повторяет до трёх раз, затем при
   необходимости делает `launchctl kickstart -k`;
5. проверяет `pgrep -x ovpnagent` и пишет результат в лог.

Лог: `/var/log/my-mac-openvpn-reload.log`.

## Установка

```bash
sudo sh /Users/webserfer/repositories/spectechresource/my-mac/openvpn/install.sh
```

Скрипт копирует:

- `reload-openvpn.sh` → `/usr/local/bin/my-mac-openvpn-reload.sh`
- `local.my-mac.openvpn-reload.plist` → `/Library/LaunchDaemons/local.my-mac.openvpn-reload.plist`

и загружает LaunchDaemon через `launchctl bootstrap`.

## Проверка

После установки или перезагрузки:

```bash
pgrep -x ovpnagent
tail -20 /var/log/my-mac-openvpn-reload.log
sudo launchctl print system/org.openvpn.client | head -30
```

В логе должно быть `ovpnagent is running` и PID.

При первом запуске после установки в логе может быть `Unload failed: 5`,
если `org.openvpn.client` ещё не был загружен. Это ожидаемо: следом `load`
поднимает агент.

## Удаление

```bash
sudo sh /Users/webserfer/repositories/spectechresource/my-mac/openvpn/uninstall.sh
```

## Ограничения

- Скрипт не меняет VPN-профили и не подключает VPN; он только поднимает
  системный агент.
- Если `ovpnagent` не запускается даже вручную, смотреть
  `/var/log/ovpnagent.log` и переустанавливать OpenVPN Connect.
- `launchctl unload/load` устарели, но используются намеренно: это ровно те
  команды, которые уже проверены на этой машине.
