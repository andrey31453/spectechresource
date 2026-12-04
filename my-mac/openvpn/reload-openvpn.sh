#!/bin/sh
set -u

LOG=/var/log/my-mac-openvpn-reload.log
PLIST=/Library/LaunchDaemons/org.openvpn.client.plist
LAUNCHCTL=/bin/launchctl
PGREP=/usr/bin/pgrep
DATE=/bin/date

log() {
    printf '%s %s\n' "$("$DATE" '+%Y-%m-%d %H:%M:%S')" "$*" >> "$LOG"
}

if [ ! -f "$PLIST" ]; then
    log "missing $PLIST; nothing to reload"
    exit 1
fi

log "waiting for boot to settle"
/bin/sleep 20

if "$LAUNCHCTL" print system/org.openvpn.client >/dev/null 2>&1; then
    log "unloading org.openvpn.client"
    "$LAUNCHCTL" unload -w "$PLIST" >> "$LOG" 2>&1 || log "unload returned $?"
else
    log "org.openvpn.client is not loaded; skipping unload"
fi

/bin/sleep 2

log "loading org.openvpn.client"
for attempt in 1 2 3; do
    if "$LAUNCHCTL" load -w "$PLIST" >> "$LOG" 2>&1; then
        break
    fi
    log "load returned $?; retry $attempt"
    /bin/sleep 5
done

/bin/sleep 3

if ! "$PGREP" -x ovpnagent >/dev/null 2>&1; then
    log "ovpnagent is still not running; trying kickstart"
    "$LAUNCHCTL" kickstart -k system/org.openvpn.client >> "$LOG" 2>&1 || log "kickstart returned $?"
    /bin/sleep 3
fi

if "$PGREP" -x ovpnagent >/dev/null 2>&1; then
    log "ovpnagent is running: $("$PGREP" -x ovpnagent | /usr/bin/tr '\n' ' ')"
else
    log "ovpnagent is still not running"
fi
