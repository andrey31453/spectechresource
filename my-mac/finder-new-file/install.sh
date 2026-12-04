#!/bin/sh
set -eu

SRC_DIR="$(cd "$(/usr/bin/dirname "$0")" && pwd)"
SERVICE_NAME="New File"
BUNDLE_ID="local.my-mac.finder-new-file"
INSTALL_DIR="$HOME/Library/Application Support/my-mac"
SCRIPT_PATH="$INSTALL_DIR/finder-new-file.sh"
WORKFLOW_DIR="$HOME/Library/Services/$SERVICE_NAME.workflow"
PBS=/System/Library/CoreServices/pbs
FINDER_NEW_FILE_SHORTCUT='@n'
FINDER_NEW_WINDOW_SHORTCUT='@~^n'

if [ ! -f "$SRC_DIR/finder-new-file.sh" ]; then
	echo "missing $SRC_DIR/finder-new-file.sh" >&2
	exit 1
fi

/bin/mkdir -p "$INSTALL_DIR" "$WORKFLOW_DIR/Contents"
/usr/bin/install -m 0755 "$SRC_DIR/finder-new-file.sh" "$SCRIPT_PATH"

/bin/cat > "$WORKFLOW_DIR/Contents/Info.plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>CFBundleDevelopmentRegion</key>
	<string>en</string>
	<key>CFBundleIdentifier</key>
	<string>$BUNDLE_ID</string>
	<key>CFBundleName</key>
	<string>$SERVICE_NAME</string>
	<key>CFBundlePackageType</key>
	<string>BNDL</string>
	<key>CFBundleShortVersionString</key>
	<string>1.0</string>
	<key>CFBundleSignature</key>
	<string>????</string>
	<key>CFBundleVersion</key>
	<string>1.0</string>
	<key>NSServices</key>
	<array>
		<dict>
			<key>NSMenuItem</key>
			<dict>
				<key>default</key>
				<string>$SERVICE_NAME</string>
			</dict>
			<key>NSMessage</key>
			<string>runWorkflowAsService</string>
			<key>NSRequiredContext</key>
			<dict>
				<key>NSApplicationIdentifier</key>
				<string>com.apple.finder</string>
			</dict>
		</dict>
	</array>
</dict>
</plist>
EOF

/bin/cat > "$WORKFLOW_DIR/Contents/document.wflow" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>AMApplicationBuild</key>
	<string>523</string>
	<key>AMApplicationVersion</key>
	<string>2.10</string>
	<key>AMDocumentVersion</key>
	<string>2</string>
	<key>actions</key>
	<array>
		<dict>
			<key>action</key>
			<dict>
				<key>AMAccepts</key>
				<dict>
					<key>Container</key>
					<string>List</string>
					<key>Optional</key>
					<true/>
					<key>Types</key>
					<array>
						<string>com.apple.cocoa.string</string>
					</array>
				</dict>
				<key>AMActionVersion</key>
				<string>2.0.3</string>
				<key>AMApplication</key>
				<array>
					<string>Automator</string>
				</array>
				<key>AMParameterProperties</key>
				<dict>
					<key>COMMAND_STRING</key>
					<dict/>
					<key>CheckedForUserDefaultShell</key>
					<dict/>
					<key>inputMethod</key>
					<dict/>
					<key>shell</key>
					<dict/>
					<key>source</key>
					<dict/>
				</dict>
				<key>AMProvides</key>
				<dict>
					<key>Container</key>
					<string>List</string>
					<key>Types</key>
					<array>
						<string>com.apple.cocoa.string</string>
					</array>
				</dict>
				<key>ActionBundlePath</key>
				<string>/System/Library/Automator/Run Shell Script.action</string>
				<key>ActionName</key>
				<string>Run Shell Script</string>
				<key>ActionParameters</key>
				<dict>
					<key>COMMAND_STRING</key>
					<string>/bin/sh "$SCRIPT_PATH"</string>
					<key>CheckedForUserDefaultShell</key>
					<true/>
					<key>inputMethod</key>
					<integer>0</integer>
					<key>shell</key>
					<string>/bin/sh</string>
					<key>source</key>
					<string></string>
				</dict>
				<key>BundleIdentifier</key>
				<string>com.apple.RunShellScript</string>
				<key>CFBundleVersion</key>
				<string>2.0.3</string>
				<key>CanShowSelectedItemsWhenRun</key>
				<false/>
				<key>CanShowWhenRun</key>
				<true/>
				<key>Category</key>
				<array>
					<string>AMCategoryUtilities</string>
				</array>
				<key>Class Name</key>
				<string>RunShellScriptAction</string>
				<key>InputUUID</key>
				<string>7E1A0001-0000-4000-8000-000000000001</string>
				<key>Keywords</key>
				<array>
					<string>Shell</string>
					<string>Script</string>
					<string>Command</string>
					<string>Run</string>
					<string>Unix</string>
				</array>
				<key>OutputUUID</key>
				<string>7E1A0001-0000-4000-8000-000000000002</string>
				<key>UUID</key>
				<string>7E1A0001-0000-4000-8000-000000000003</string>
				<key>UnlocalizedApplications</key>
				<array>
					<string>Automator</string>
				</array>
				<key>arguments</key>
				<dict>
					<key>0</key>
					<dict>
						<key>default value</key>
						<integer>0</integer>
						<key>name</key>
						<string>inputMethod</string>
						<key>required</key>
						<string>0</string>
						<key>type</key>
						<string>0</string>
						<key>uuid</key>
						<string>0</string>
					</dict>
					<key>1</key>
					<dict>
						<key>default value</key>
						<string></string>
						<key>name</key>
						<string>source</string>
						<key>required</key>
						<string>0</string>
						<key>type</key>
						<string>0</string>
						<key>uuid</key>
						<string>1</string>
					</dict>
					<key>2</key>
					<dict>
						<key>default value</key>
						<false/>
						<key>name</key>
						<string>CheckedForUserDefaultShell</string>
						<key>required</key>
						<string>0</string>
						<key>type</key>
						<string>0</string>
						<key>uuid</key>
						<string>2</string>
					</dict>
					<key>3</key>
					<dict>
						<key>default value</key>
						<string></string>
						<key>name</key>
						<string>COMMAND_STRING</string>
						<key>required</key>
						<string>0</string>
						<key>type</key>
						<string>0</string>
						<key>uuid</key>
						<string>3</string>
					</dict>
					<key>4</key>
					<dict>
						<key>default value</key>
						<string>/bin/sh</string>
						<key>name</key>
						<string>shell</string>
						<key>required</key>
						<string>0</string>
						<key>type</key>
						<string>0</string>
						<key>uuid</key>
						<string>4</string>
					</dict>
				</dict>
				<key>isViewVisible</key>
				<true/>
				<key>location</key>
				<string>300:300</string>
				<key>nibPath</key>
				<string>/System/Library/Automator/Run Shell Script.action/Contents/Resources/en.lproj/main.nib</string>
			</dict>
			<key>isViewVisible</key>
			<true/>
		</dict>
	</array>
	<key>connectors</key>
	<dict/>
	<key>workflowMetaData</key>
	<dict>
		<key>serviceApplicationBundleID</key>
		<string>com.apple.finder</string>
		<key>serviceApplicationPath</key>
		<string>/System/Library/CoreServices/Finder.app</string>
		<key>serviceInputTypeIdentifier</key>
		<string>com.apple.Automator.nothing</string>
		<key>serviceOutputTypeIdentifier</key>
		<string>com.apple.Automator.nothing</string>
		<key>serviceProcessesInput</key>
		<integer>0</integer>
		<key>workflowTypeIdentifier</key>
		<string>com.apple.Automator.servicesMenu</string>
	</dict>
</dict>
</plist>
EOF

/bin/mkdir -p "$WORKFLOW_DIR/Contents/Resources"
/bin/cp "$WORKFLOW_DIR/Contents/document.wflow" \
	"$WORKFLOW_DIR/Contents/Resources/document.wflow"

"$PBS" -flush >/dev/null 2>&1 || true
"$PBS" -update >/dev/null 2>&1 || true

/usr/bin/defaults write pbs NSServicesStatus -dict-add \
	"$BUNDLE_ID - $SERVICE_NAME - runWorkflowAsService" \
	'{ "enabled_context_menu" = 1; "enabled_services_menu" = 1; "presentation_modes" = { ContextMenu = 1; ServicesMenu = 1; }; }'

"$PBS" -flush >/dev/null 2>&1 || true

/usr/bin/defaults write com.apple.finder NSUserKeyEquivalents \
	-dict-add "$SERVICE_NAME" "$FINDER_NEW_FILE_SHORTCUT"
/usr/bin/defaults write com.apple.finder NSUserKeyEquivalents \
	-dict-add "New Finder Window" "$FINDER_NEW_WINDOW_SHORTCUT"
/usr/bin/defaults write com.apple.finder NSUserKeyEquivalents \
	-dict-add "Новое окно Finder" "$FINDER_NEW_WINDOW_SHORTCUT"
/usr/bin/defaults write com.apple.finder NSUserKeyEquivalents \
	-dict-add "Новое окно «Finder»" "$FINDER_NEW_WINDOW_SHORTCUT"

/usr/bin/killall Finder 2>/dev/null || true

echo "installed: $WORKFLOW_DIR"
echo "helper:    $SCRIPT_PATH"
echo "shortcut:  Cmd+N in Finder creates a new file"
echo "Finder's \"New Finder Window\" moved to Cmd+Option+Ctrl+N"
echo "If Cmd+N does not work yet, log out and back in."