#!/usr/bin/env python3
"""Plan/install only this site's cron block, preserving all other owner jobs."""
import argparse
import json
import os
import shlex
import shutil
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path


BEGIN = "# BEGIN tier-list.org growth refresh"
END = "# END tier-list.org growth refresh"
ROOT = Path(__file__).resolve().parents[2]


def require_shanghai_clock(local_time=None):
    local_time = local_time or datetime.now().astimezone()
    if local_time.utcoffset() != timedelta(hours=8):
        raise ValueError("Cron uses the host clock: set the host timezone to Asia/Shanghai before installation; no schedule was changed")


def cron_argument(value):
    value = str(value)
    if any(character in value for character in ["\n", "\r", "\0"]):
        raise ValueError("Cron paths must not contain newline, carriage return or NUL")
    return shlex.quote(value).replace("%", "\\%")


def cron_block(root, python, node):
    executable_paths = dict.fromkeys([str(Path(python).parent), str(Path(node).parent), "/opt/homebrew/bin", "/usr/local/bin", "/usr/bin", "/bin", "/usr/sbin", "/sbin"])
    command = " ".join([
        "env", cron_argument("PATH=" + ":".join(executable_paths)),
        cron_argument("GROWTH_NODE=" + str(node)), cron_argument(python),
        cron_argument(root / "scripts/growth/refresh.py"), "--local-credentials", "--scheduled",
        ">>", cron_argument(root / "artifacts/growth/cron.log"), "2>&1",
    ])
    return f"{BEGIN}\n# Host clock: Asia/Shanghai; 06:30, 14:30, 22:30. Requires this Mac to be awake.\n30 6,14,22 * * * {command}\n{END}\n"


def render_crontab(existing, root, python, node):
    lines = existing.splitlines(keepends=True)
    starts = [index for index, line in enumerate(lines) if line.strip() == BEGIN]
    ends = [index for index, line in enumerate(lines) if line.strip() == END]
    block = cron_block(root, python, node)
    if not starts and not ends:
        return existing + ("\n" if existing and not existing.endswith("\n") else "") + block
    if len(starts) != 1 or len(ends) != 1 or starts[0] >= ends[0]:
        raise ValueError("Malformed or duplicate tier-list.org cron markers; refusing to modify crontab")
    return "".join(lines[:starts[0]]) + block + "".join(lines[ends[0] + 1:])


def read_crontab():
    result = subprocess.run(["crontab", "-l"], capture_output=True, text=True, timeout=10)
    if result.returncode == 0:
        return result.stdout
    if result.returncode == 1 and "no crontab for" in result.stderr.lower():
        return ""
    raise RuntimeError(f"Cannot read existing crontab (exit {result.returncode}); no schedule was changed")


def write_private_backup(folder, previous):
    folder.mkdir(parents=True, exist_ok=True, mode=0o700)
    filename = folder / ("crontab-" + datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S.%fZ") + ".txt")
    descriptor = os.open(filename, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(descriptor, "w") as backup:
        backup.write(previous)
    return filename


def install_schedule(root, python, node, backup_dir):
    if os.environ.get("TIERLIST_GROWTH_PUBLISH") != "1":
        raise RuntimeError("tier-list.org growth schedule is frozen since 2026-11-26; no crontab was changed")
    existing = read_crontab()
    replacement = render_crontab(existing, root, python, node)
    if existing == replacement:
        return {"status": "unchanged", "backup": None, "reason": "Identical owned block already installed"}
    if read_crontab() != existing:
        raise RuntimeError("Crontab changed during planning; refusing to overwrite another owner's update")
    backup = write_private_backup(backup_dir, existing)
    result = subprocess.run(["crontab", "-"], input=replacement, text=True, capture_output=True, timeout=10)
    if result.returncode:
        raise RuntimeError(f"Crontab install failed (exit {result.returncode}); private backup: {backup}")
    if read_crontab() != replacement:
        raise RuntimeError(f"Crontab verification differs after installation; inspect concurrent changes; private backup: {backup}")
    return {"status": "installed", "backup": str(backup), "outsideOwnedBlock": "preserved"}


def installed_runtime(root, python, node):
    if not Path(python).is_file() or not Path(node).is_file():
        raise ValueError("Absolute Python and Node executable paths must exist")
    if not (root / "scripts/growth/refresh.py").is_file():
        raise ValueError("Target repository does not contain scripts/growth/refresh.py")
    branch = subprocess.run(["git", "-C", str(root), "branch", "--show-current"], capture_output=True, text=True, timeout=10)
    if branch.returncode or branch.stdout.strip() != "main" or ".worktrees" in root.parts:
        raise ValueError("Install the persistent schedule from the canonical main checkout after merging")
    (root / "artifacts/growth").mkdir(parents=True, exist_ok=True)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    actions = parser.add_mutually_exclusive_group()
    actions.add_argument("--plan", action="store_true", help="Default: show only the owned block; do not install")
    actions.add_argument("--install", action="store_true", help="Back up and install the owned block into the current user's crontab")
    parser.add_argument("--root", type=Path, default=ROOT)
    parser.add_argument("--python", default=sys.executable)
    parser.add_argument("--node", default=shutil.which("node"))
    parser.add_argument("--backup-dir", type=Path, default=Path.home() / ".config/tier-list-org/cron-backups")
    args = parser.parse_args(argv)
    try:
        require_shanghai_clock()
        if not args.node:
            raise ValueError("Node executable is missing; provide --node with an absolute path")
        # Keep stable Homebrew/venv symlinks; Cellar version paths break after upgrades.
        root, python, node = args.root.resolve(), str(Path(args.python).absolute()), str(Path(args.node).absolute())
        if args.install:
            installed_runtime(root, python, node)
            result = install_schedule(root, python, node, args.backup_dir.expanduser())
        else:
            previous = read_crontab()
            planned = render_crontab(previous, root, python, node)
            result = {"status": "plan", "wouldChange": planned != previous, "ownedBlock": cron_block(root, python, node)}
        result.update({"timeZone": "Asia/Shanghai", "times": ["06:30", "14:30", "22:30"], "hostSleep": "Runs are missed while the host is off/asleep; no automatic catch-up", "legacyJob": "Disable the earlier org.tierlist.trends daily timer separately when installing this replacement; this installer only owns its cron block"})
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return 0
    except (ValueError, RuntimeError, OSError, subprocess.TimeoutExpired) as error:
        print(json.dumps({"status": "failed", "error": str(error)}, ensure_ascii=False), file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
