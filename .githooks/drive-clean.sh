#!/bin/sh
# drive-clean.sh - remove desktop.ini files that Google Drive / Windows
# Explorer create inside the .git folder.
#
# Git reads every file under .git/refs as a branch or tag, so a stray
# .git/refs/heads/desktop.ini causes errors such as
#   "warning: ignoring broken ref refs/heads/desktop.ini"
#   "fatal: bad object refs/heads/desktop.ini"   (fetch / push / gc)
# and desktop.ini under .git/objects shows up as "garbage" in fsck/gc.
#
# Runs automatically from the hooks in this folder (core.hooksPath=.githooks)
# and manually with:  git drive-clean
# Only touches .git; desktop.ini in the working tree is ignored via .gitignore.

gitdir=$(git rev-parse --git-common-dir 2>/dev/null) || exit 0

find "$gitdir" -type f -iname 'desktop.ini' 2>/dev/null | while IFS= read -r f; do
  if rm -f "$f" 2>/dev/null && [ ! -e "$f" ]; then
    [ "$1" = "--verbose" ] && echo "drive-clean: removed $f"
  else
    echo "drive-clean: could not remove $f (close programs using the repo and retry)" >&2
  fi
done

[ "$1" = "--verbose" ] && echo "drive-clean: done ($gitdir)"
exit 0
