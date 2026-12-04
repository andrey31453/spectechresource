#!/bin/sh
# Creates an empty text file in the frontmost Finder window and reveals it.
set -u

BASE_NAME="New File"
EXTENSION="txt"

notify_error() {
    /usr/bin/osascript - "$1" <<'APPLESCRIPT' >/dev/null 2>&1 || true
on run argv
	display notification (item 1 of argv) with title "New File"
end run
APPLESCRIPT
}

folder_path="$(/usr/bin/osascript <<'APPLESCRIPT' 2>/dev/null
tell application "Finder"
	if (count of Finder windows) > 0 then
		try
			set targetFolder to (target of front Finder window) as alias
		on error
			set targetFolder to (path to desktop folder)
		end try
	else
		set targetFolder to (path to desktop folder)
	end if
	return POSIX path of targetFolder
end tell
APPLESCRIPT
)"

if [ -z "$folder_path" ]; then
	folder_path="$HOME/Desktop"
fi

case "$folder_path" in
	*/) ;;
	*) folder_path="$folder_path/" ;;
esac

file_name="$BASE_NAME.$EXTENSION"
file_path="$folder_path$file_name"
n=2
while [ -e "$file_path" ]; do
	file_name="$BASE_NAME $n.$EXTENSION"
	file_path="$folder_path$file_name"
	n=$((n + 1))
done

if ! /usr/bin/touch "$file_path" 2>/dev/null; then
	notify_error "Cannot create file in $folder_path"
	exit 1
fi

/usr/bin/osascript - "$file_path" <<'APPLESCRIPT' >/dev/null 2>&1 || true
on run argv
	set filePath to item 1 of argv
	tell application "Finder"
		activate
		reveal (POSIX file filePath as alias)
	end tell
end run
APPLESCRIPT

exit 0