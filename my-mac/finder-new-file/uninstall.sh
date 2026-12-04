#!/bin/sh
set -eu

SERVICE_NAME="New File"
BUNDLE_ID="local.my-mac.finder-new-file"
WORKFLOW_DIR="$HOME/Library/Services/$SERVICE_NAME.workflow"
INSTALL_DIR="$HOME/Library/Application Support/my-mac"
PBS=/System/Library/CoreServices/pbs
ESCAPED_BUNDLE_ID="$(printf '%s' "$BUNDLE_ID" | /usr/bin/sed 's/\./\\./g')"

remove_defaults_key() {
	domain="$1"
	keypath="$2"
	tmp="$(/usr/bin/mktemp /tmp/my-mac-defaults-XXXXXX)"
	if /usr/bin/defaults export "$domain" "$tmp" 2>/dev/null; then
		if /usr/bin/plutil -remove "$keypath" "$tmp" 2>/dev/null; then
			/usr/bin/defaults import "$domain" "$tmp" 2>/dev/null || true
		fi
	fi
	/bin/rm -f "$tmp"
}

remove_defaults_key pbs "NSServicesStatus.$ESCAPED_BUNDLE_ID - $SERVICE_NAME - runWorkflowAsService"
remove_defaults_key com.apple.finder "NSUserKeyEquivalents.New File"
remove_defaults_key com.apple.finder "NSUserKeyEquivalents.New Finder Window"
remove_defaults_key com.apple.finder "NSUserKeyEquivalents.Новое окно Finder"
remove_defaults_key com.apple.finder "NSUserKeyEquivalents.Новое окно «Finder»"

/bin/rm -rf "$WORKFLOW_DIR"
/bin/rm -f "$INSTALL_DIR/finder-new-file.sh"
/bin/rmdir "$INSTALL_DIR" 2>/dev/null || true

"$PBS" -flush >/dev/null 2>&1 || true
"$PBS" -update >/dev/null 2>&1 || true
/usr/bin/killall Finder 2>/dev/null || true

echo "removed: $WORKFLOW_DIR"
echo "removed: $INSTALL_DIR/finder-new-file.sh"
echo "Finder's Cmd+N restored to \"New Finder Window\""