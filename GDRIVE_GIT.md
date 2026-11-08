# Running this Git repo from Google Drive

This repo lives in `G:\My Drive\App\Portfolio` so every laptop opens the same files.
That works, but Google Drive (and Windows Explorer) sometimes put `desktop.ini`
files into folders, including the ones inside `.git`. Git treats every file in
`.git/refs` as a branch, so you get errors like:

```
warning: ignoring broken ref refs/heads/desktop.ini
fatal: bad object refs/heads/desktop.ini
```

`.gitignore` covers `desktop.ini` in your own folders, but it **can't reach
inside `.git`**. Those copies have to be deleted, which is what `drive-clean`
below does.

## What's in the repo

| File | Purpose |
|---|---|
| `.gitignore` | Ignores `desktop.ini`, `Thumbs.db`, Drive temp folders, `.gdoc` stubs, Office lock files, venvs, secrets, build output, generated CV PDFs. |
| `.gitattributes` | Uses LF line endings everywhere, so laptops with different `autocrlf` settings stop marking files as modified. |
| `requirements.txt` | Python packages for `scratch/*.py`, so the venv can live outside Drive. |
| `.githooks/` | `drive-clean.sh` plus hooks that run it automatically. `pre-commit` also blocks files over 100 MB and warns over 50 MB. To skip once: `git commit --no-verify`. Active after setup step 5. |

## One-time setup (run once in Git Bash from the repo folder)

`.git/config` is inside Drive, so these settings reach every laptop.

```bash
# 1. "git drive-clean" deletes desktop.ini from inside .git
git config alias.drive-clean '!find "$(git rev-parse --git-common-dir)" -type f -iname desktop.ini -print -delete'

# 2. "git sync" cleans, pulls (rebase) and pushes in one go
git config alias.sync '!git drive-clean && git pull --rebase --autostash && git push'

# 3. Run auto-gc in the foreground so a laptop never sleeps with gc half-finished on Drive
git config gc.autoDetach false

# 4. Local backup of the ignore rules
printf '\n[Dd]esktop.ini\nThumbs.db\n.tmp.drivedownload/\n.tmp.driveupload/\n' >> .git/info/exclude

# 5. Turn on the hooks in .githooks/. They run drive-clean before/after commit,
#    checkout, merge, rebase, push and auto-gc, and block files >100 MB (GitHub's limit).
git config core.hooksPath .githooks

# 6. Clean now, then normalise line endings once (commit if anything changed)
git drive-clean
git add --renormalize . && git status
```

PowerShell version of `drive-clean`:

```powershell
Get-ChildItem .git -Recurse -Force -Filter desktop.ini | Remove-Item -Force
```

### VS Code (optional, uses less RAM on G:)

Create `.vscode/settings.json`. Git ignores it, but Drive syncs it to every laptop:

```jsonc
{
  "files.watcherExclude": {
    "**/.git/objects/**": true,
    "**/venv/**": true,
    "**/node_modules/**": true,
    "**/resources/Videos/**": true,
    "**/*.zip": true
  },
  "search.exclude": { "**/venv": true, "**/node_modules": true, "**/resources/Videos": true },
  "files.exclude": { "**/desktop.ini": true, "**/Thumbs.db": true },
  "git.autofetch": false,
  "files.eol": "\n"
}
```

`git.autofetch: false` matters most. VS Code otherwise fetches every few
minutes, and each fetch rewrites files in `.git` that Drive then has to sync.

## Rules for Drive and Git together

1. **Use Git on one laptop at a time.** Before you switch laptops, wait until
   the Drive icon in the tray says everything is synced. If two laptops write
   to `.git` at once, the repo can get corrupted.
2. **Make the folder available offline** on each laptop: right-click
   `Portfolio`, then Google Drive, then *Available offline*. Otherwise Git has
   to stream `.git/objects` from the cloud, which is slow, and files can be
   cloud-only partway through a command.
3. **Keep the Python venv outside Drive.** A venv has thousands of small files
   that only work on the machine that made it. Make one per laptop:
   ```powershell
   py -3.12 -m venv $env:USERPROFILE\.venvs\portfolio
   & $env:USERPROFILE\.venvs\portfolio\Scripts\pip install -r requirements.txt
   ```
4. Keep large raw files (WeTransfer zips, original videos) out of the repo
   folder. Put them in another Drive folder.

## If something breaks

| Symptom | Fix |
|---|---|
| `ignoring broken ref .../desktop.ini` or `bad object .../desktop.ini` | `git drive-clean` |
| `Unable to create '.git/index.lock': File exists` | Make sure no Git command is running on any laptop, then delete `.git/index.lock`. |
| Files like `name (1).js` show up | Drive made a conflict copy. Compare it with the original, keep one, delete the other. |
| Every file shows as modified after switching laptops | Line endings. Run `git add --renormalize .` and commit once. |

## Optional: make refs immune to desktop.ini (Git 2.46 or newer on every laptop)

```bash
git refs migrate --ref-format=reftable
```

This stores branches in `.git/reftable/` instead of one file per branch, so a
stray `desktop.ini` can no longer look like a branch. Only do it if every
laptop, and any Git GUI you use, runs Git 2.46 or newer.
