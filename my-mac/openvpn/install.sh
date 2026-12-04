#!/bin/sh
set -eu

if [ "$(/usr/bin/id -u)" -ne 0 ]; then
    echo "run as root: sudo sh $0" >&2
    exit 1
fi

SRC_DIR="$(cd "$(/usr/bin/dirname "$0")" && pwd)"

/usr/bin/install -d -m 0755 /usr/local/bin
/usr/bin/install -m 0755 "$SRC_DIR/reload-openvpn.sh" /usr/local/bin/my-mac-openvpn-reload.sh
/usr/bin/install -m 0644 "$SRC_DIR/local.my-mac.openvpn-reload.plist" /Library/LaunchDaemons/local.my-mac.openvpn-reload.plist
/usr/sbin/chown root:wheel /usr/local/bin/my-mac-openvpn-reload.sh /Library/LaunchDaemons/local.my-mac.openvpn-reload.plist

/bin/launchctl bootout system /Library/LaunchDaemons/local.my-mac.openvpn-reload.plist 2>/dev/null || true
/bin/sleep 1
/bin/launchctl bootstrap system /Library/LaunchDaemons/local.my-mac.openvpn-reload.plist
/bin/launchctl enable system/local.my-mac.openvpn-reload

echo "installed local.my-mac.openvpn-reload"
echo "log: /var/log/my-mac-openvpn-reload.log"
