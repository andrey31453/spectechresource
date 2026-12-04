#!/bin/sh
set -eu

if [ "$(/usr/bin/id -u)" -ne 0 ]; then
    echo "run as root: sudo sh $0" >&2
    exit 1
fi

/bin/launchctl bootout system /Library/LaunchDaemons/local.my-mac.openvpn-reload.plist 2>/dev/null || true
/bin/rm -f /Library/LaunchDaemons/local.my-mac.openvpn-reload.plist
/bin/rm -f /usr/local/bin/my-mac-openvpn-reload.sh

echo "removed local.my-mac.openvpn-reload"
