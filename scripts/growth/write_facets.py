"""Build `src/data/facets.js` from the columns a board's own wiki publishes.

Three facets, three different sources, and one rule: a facet only exists when
the wiki actually carries the data. A board whose roster table has no class
column gets no class page — inventing one would be a doorway page, and Google
treats 259 of those as thin content, not as long tail.

- `codes` needs a wiki page of redemption codes (code + reward).
- `class` needs a roster table with a Class / Role / Element / Weapon / Rarity
  column, and at least two distinct values.
- `dps`   needs a roster table with a numeric Damage / DPS / ATK column.

Run:
    python3 scripts/growth/write_facets.py            # harvest + write
    python3 scripts/growth/write_facets.py --report   # print what exists now
"""
import argparse
import json
import re
import subprocess
import sys
import time

import requests
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).resolve().parent))
import write_pages  # noqa: E402

OUT = ROOT / "src" / "data" / "facets.js"
CACHE = ROOT / "artifacts" / "growth" / "facets-cache.json"

# A wiki answering with one of these has given a definitive answer: the page
# title does not exist there. It is not a transport fault and must not be
# retried. Fandom answers a missing `Codes` title with 410 Gone, not 404 —
# eight boards sat `unread` on three consecutive passes of 2026-11-08 for
# exactly that reason.
MISSING_STATUSES = (404, 410)

# Titles wikis give to a page full of redemption codes, most specific first.
CODE_TITLES = (
    "Codes",
    "Promotional Code",
    "Redemption Code",
    "Active Codes",
    "Code",
)
# Titles wikis give to a page that lists every playable character.
ROSTER_TITLES = ("Characters", "Heroes", "Units")

# A code is a short, unbroken, upper-case token. It is read from a column whose
# header says it is the codes column, because the big wikis decorate the cell
# (`AHABLESSYOU [ 1 ] Quick Redeem`) and a token that owns the whole cell is
# only the small-wiki case.
# A code carries at least one letter. `lol.fandom.com/wiki/Code` is a player,
# not a page of codes: its "Code" column is a date, and a digits-only token
# published "2025-11-29" as a redeemable code on a public page.
CODE_TOKEN = re.compile(r"^(?=[0-9_-]*[A-Z])[A-Z0-9][A-Z0-9_-]{3,19}$")
CODE_LEADING = re.compile(r"^(?=[0-9_-]*[A-Z])([A-Z0-9][A-Z0-9_-]{3,19})\b")
CODE_HEADER = re.compile(r"^(?:codes?|redeem codes?|redemption codes?|promo(?:tional)? codes?)$", re.I)
REWARD_HEADER = re.compile(r"^(?:rewards?|gifts?|items?|contents?|prizes?|what you get)$", re.I)
# Words that sit in a code column without being a code: a header row that
# leaked into the body, a status flag, or a region label.
CODE_STOP = {
    "ACTIVE", "ALL", "AMERICA", "ASIA", "BONUS", "CODE", "CODES", "EUROPE", "EXPIRED",
    "GLOBAL", "INACTIVE", "NEW", "NONE", "TBA", "UNKNOWN", "VALID",
}
CLASS_HEADER = re.compile(
    r"^(?:class|classes|role|type|element|weapon|weapon type|rarity|job|profession|faction|stars?)$",
    re.I,
)
DPS_HEADER = re.compile(r"^(?:dps|damage|attack|atk|base atk|base attack|power|total power)$", re.I)
NUMBER = re.compile(r"-?\d[\d,]*(?:\.\d+)?")

# Some columns label their groups "6" or "5*", which reads as nothing on its own.
# For these column names the numeral is the unit people actually use ("Rarity 6",
# "Stars 5*"), so the label is qualified with the column. A bare "Class 2" is an
# internal index — no reader uses it — so that facet is dropped instead.
NUMERIC_LABEL_COLUMNS = {"rarity", "star", "stars", "tier", "level", "grade", "rank"}

# A board is abandoned after this many seconds. The full sweep is 259 boards,
# and a wiki that answers slowly must not hold the queue: without a deadline
# eight workers spent ten minutes without finishing twenty boards.
BOARD_BUDGET = 120.0
MIN_CODES = 3
MIN_DPS_ROWS = 8
MIN_CLASS_NAMES = 8
MAX_CLASS_GROUPS = 12


def tables(markup):
    """Every rendered `<table>` as `{headers, rows}` of plain text cells.

    Only the first row supplies headers: a wiki that puts its header in `<td>`
    cells is skipped rather than guessed at, because a wrong header index turns
    a portrait image into a character name.
    """
    out = []
    for block in re.findall(r"<table[^>]*>.*?</table>", markup or "", re.S | re.I):
        rows = re.findall(r"<tr[^>]*>(.*?)</tr>", block, re.S | re.I)
        if len(rows) < 2:
            continue
        headers = [
            write_pages.html_cell_text(cell)
            for cell in re.findall(r"<th[^>]*>(.*?)</th>", rows[0], re.S | re.I)
        ]
        if not headers:
            continue
        body = []
        for row in rows[1:]:
            cells = [
                write_pages.html_cell_text(cell)
                for cell in re.findall(r"<td[^>]*>(.*?)</td>", row, re.S | re.I)
            ]
            if cells:
                body.append(cells)
        if body:
            out.append({"headers": headers, "rows": body})
    return out


def names_index(headers):
    for position, header in enumerate(headers):
        if write_pages.NAME_HEADER.match(header) and not write_pages.TABLE_HEADER_BAD.search(header):
            return position
    return None


def header_index(headers, pattern, skip=None):
    for position, header in enumerate(headers):
        if position == skip:
            continue
        if pattern.match(header):
            return position
    return None


def codes_from(markup):
    """Codes and the reward printed beside them, from any table on the page.

    Two shapes, in order of trust: a table with a `Code` header, where the
    leading token of that column is the code; and a table without one, where a
    code has to own its cell outright. The first shape is what the large wikis
    use and it is the only one that survives a `Quick Redeem` button glued to
    the code.
    """
    found = []
    seen = set()
    for table in tables(markup):
        headers = table["headers"]
        code_at = next((i for i, h in enumerate(headers) if CODE_HEADER.match(h)), None)
        if code_at is not None:
            reward_at = next(
                (i for i, h in enumerate(headers) if i != code_at and REWARD_HEADER.match(h)), None
            )
            for cells in table["rows"]:
                if code_at >= len(cells):
                    continue
                match = CODE_LEADING.match(cells[code_at].strip())
                if not match:
                    continue
                code = match.group(1)
                if code in CODE_STOP or code in seen:
                    continue
                if reward_at is not None and reward_at < len(cells):
                    reward = cells[reward_at]
                else:
                    reward = max((c for i, c in enumerate(cells) if i != code_at), key=len, default="")
                reward = re.sub(r"\s+", " ", reward).strip()[:80]
                seen.add(code)
                found.append({"code": code, "reward": reward if len(reward) >= 3 else ""})
            continue
        for cells in table["rows"]:
            hits = [cell for cell in cells if CODE_TOKEN.match(cell)]
            # The code owns its cell; a row that is full of ALL-CAPS tokens is
            # a stats table, and a row where the token shares a cell is prose.
            if len(hits) != 1:
                continue
            code = hits[0]
            if code in CODE_STOP or code in seen:
                continue
            reward = max((cell for cell in cells if cell != code), key=len, default="")
            reward = re.sub(r"\s+", " ", reward).strip()[:80]
            seen.add(code)
            found.append({"code": code, "reward": reward if len(reward) >= 3 else ""})
    return found


def class_groups(markup):
    """Roster grouped by the wiki's own class/role/element column."""
    for table in tables(markup):
        name_at = names_index(table["headers"])
        value_at = header_index(table["headers"], CLASS_HEADER, skip=name_at)
        if name_at is None or value_at is None:
            continue
        groups = {}
        for cells in table["rows"]:
            if name_at >= len(cells) or value_at >= len(cells):
                continue
            name, value = cells[name_at], cells[value_at]
            if not 2 <= len(name) <= 40 or not write_pages.plausible_name(name):
                continue
            if not 1 <= len(value) <= 30 or not value.strip():
                continue
            bucket = groups.setdefault(value, [])
            if name not in bucket:
                bucket.append(name)
        # A column where every character has a value of its own is an equipment
        # list, not a grouping: `soul-knight` filed 12 characters into 12
        # "classes" of one. Two groups must actually share members.
        if groups and not any(re.search(r"[A-Za-z]", name) for name in groups):
            column = table["headers"][value_at].strip()
            if column.lower() not in NUMERIC_LABEL_COLUMNS:
                return None
            groups = {f"{column} {name}": names for name, names in groups.items()}
        shared = sum(1 for names in groups.values() if len(names) >= 2)
        total = sum(len(names) for names in groups.values())
        if len(groups) >= 2 and shared >= 2 and total >= MIN_CLASS_NAMES:
            ordered = sorted(groups.items(), key=lambda entry: (-len(entry[1]), entry[0]))
            return {
                "column": table["headers"][value_at],
                "groups": [
                    {"name": name, "items": names[:40]} for name, names in ordered[:MAX_CLASS_GROUPS]
                ],
            }
    return None


def dps_rows(markup):
    """Roster sorted by the wiki's own damage column, highest first."""
    for table in tables(markup):
        name_at = names_index(table["headers"])
        value_at = header_index(table["headers"], DPS_HEADER, skip=name_at)
        if name_at is None or value_at is None:
            continue
        rows = []
        for cells in table["rows"]:
            if name_at >= len(cells) or value_at >= len(cells):
                continue
            name = cells[name_at]
            if not 2 <= len(name) <= 40 or not write_pages.plausible_name(name):
                continue
            match = NUMBER.search(cells[value_at].replace("%", ""))
            if not match:
                continue
            try:
                value = float(match.group(0).replace(",", ""))
            except ValueError:
                continue
            if value <= 0:
                continue
            rows.append({"name": name, "value": value})
        if len(rows) >= MIN_DPS_ROWS:
            rows.sort(key=lambda row: -row["value"])
            deduped = []
            seen = set()
            for row in rows:
                if row["name"].casefold() in seen:
                    continue
                seen.add(row["name"].casefold())
                deduped.append(row)
            return {"column": table["headers"][value_at], "rows": deduped[:40]}
    return None


def fetch(wiki, title):
    """The rendered page, with a facet-sized timeout rather than a page-build one.

    259 boards × 5 titles at the generator's 30 s read timeout is half a day of
    socket waiting; the wiki answers a good page in under two seconds and a
    missing one with a 404 or 410 immediately.
    """
    response = requests.get(
        f"https://{wiki}/api.php",
        params={
            "action": "parse",
            "page": title,
            "prop": "text",
            "format": "json",
            "formatversion": 2,
            "redirects": 1,
        },
        headers=write_pages.WIKI_HEADERS,
        timeout=(6, 15),
    )
    if response.status_code in MISSING_STATUSES:
        return ""
    response.raise_for_status()
    return str((response.json().get("parse") or {}).get("text") or "")


def rendered(wiki, title, failures=None, deadline=None):
    """One rendered page, retrying a transport error but not a missing title.

    Fandom refuses roughly one request in ten through the current egress with
    an SSL error, and that refusal used to look exactly like "this wiki has no
    codes page" — a false negative cached for a week. A missing title is a 404
    (or 410) and is an answer; anything that never reached the wiki is counted
    in `failures` so the board is re-tried on the next run rather than written
    off.
    """
    for attempt in range(2):
        try:
            return fetch(wiki, title)
        except requests.HTTPError as error:
            status = getattr(error.response, "status_code", "?")
            if status in MISSING_STATUSES:
                return ""
            if failures is not None:
                failures.append(f"{wiki}/{title}: HTTP {status}")
        except Exception as error:  # noqa: BLE001 - a network fault is not an answer
            if failures is not None:
                failures.append(f"{wiki}/{title}: {type(error).__name__}")
        if attempt == 1 or (deadline is not None and expired(deadline)):
            return None
        time.sleep(0.5)
    return None


def expired(deadline):
    return time.monotonic() > deadline


def find_codes(wiki, deadline, failures=None):
    """The first codes page on this wiki that actually lists codes.

    A wiki usually has a stub at `Codes` that says "see the official Discord",
    and the real table at `Promotional Code`. Stopping at the first title that
    exists would report every such wiki as having no codes.
    """
    for title in CODE_TITLES:
        if expired(deadline):
            return None, None
        markup = rendered(wiki, title, failures, deadline)
        if not markup:
            continue
        items = codes_from(markup)
        if len(items) >= MIN_CODES:
            return title, items
    return None, None


def slug_key(value):
    return re.sub(r"[^a-z0-9]", "", write_pages.fold(value or ""))


def dedicated_wiki(wiki, wiki_slug, subject):
    """Whether this wiki is about the subject, not a franchise it belongs to.

    `finalfantasy.fandom.com` answers for "Final Fantasy VII", but its
    "Characters" page lists every game at once, so a bare roster title is only
    trusted on a wiki named after the subject itself.
    """
    if wiki_slug == slug_key(subject):
        return True
    try:
        return bool(write_pages.title_matches(subject, write_pages.fandom_sitename(wiki)))
    except Exception:  # noqa: BLE001 - an unreachable wiki supplies nothing
        return False


def find_roster(wiki, subject, dedicated, deadline, failures=None):
    """The first roster page on this wiki that carries a facet column.

    The fixed titles cover the common cases; the search fallback covers the
    wikis that call the roster something else (Tower of Fantasy says
    "Simulacra", not "Characters") without teaching this file every fandom's
    private vocabulary.
    """
    titles = list(ROSTER_TITLES)
    try:
        for query in (subject, "characters"):
            for title in write_pages.fandom_search(wiki, query, 5):
                if write_pages.ROSTER_SUFFIX.search(title.strip()) and title not in titles:
                    titles.append(title)
    except Exception:  # noqa: BLE001 - search is a bonus, not a requirement
        pass
    for title in titles[:8]:
        if expired(deadline):
            break
        if not dedicated and not write_pages.title_matches(subject, title):
            continue
        markup = rendered(wiki, title, failures, deadline)
        if not markup:
            continue
        grouped = class_groups(markup)
        dps = dps_rows(markup)
        if grouped or dps:
            url = f"https://{wiki}/wiki/" + title.replace(" ", "_")
            return title, url, grouped, dps
    return None, None, None, None


def harvest(board):
    slug = board["slug"]
    subject = write_pages.search_subject(board.get("term") or board.get("name") or "")
    if not subject:
        return slug, None
    deadline = time.monotonic() + BOARD_BUDGET
    failures = []
    for wiki_slug in write_pages.fandom_slugs(subject)[:2]:
        if expired(deadline):
            return slug, None
        wiki = f"{wiki_slug}.fandom.com"
        entry = {"wiki": wiki, "checkedAt": datetime.now(timezone.utc).isoformat(timespec="seconds")}
        codes_title, codes = find_codes(wiki, deadline, failures)
        if codes:
            entry["codes"] = {
                "title": codes_title,
                "url": f"https://{wiki}/wiki/" + codes_title.replace(" ", "_"),
                "items": codes[:40],
            }
        roster_title, roster_url, grouped, dps = find_roster(
            wiki, subject, dedicated_wiki(wiki, wiki_slug, subject), deadline, failures
        )
        if grouped and not repeats_the_board(grouped, board):
            entry["class"] = dict(grouped, title=roster_title, url=roster_url)
        if dps:
            entry["dps"] = dict(dps, title=roster_title, url=roster_url)
        # `wiki` and `checkedAt` are bookkeeping; only a real facet kind makes
        # this board worth a data entry, a route or a sitemap line.
        if any(kind in entry for kind in ("codes", "class", "dps")):
            return slug, entry
    # Nothing found, but only trust that answer when every page was actually
    # read: a board lost to a TLS reset has to be distinguishable from a board
    # whose wiki genuinely has no codes table.
    if failures:
        return slug, {"wiki": failures[0], "checkedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"), "unread": True}
    return slug, None


def harvest_roster(board):
    """Only the roster facets, for a board whose codes are already settled."""
    slug = board["slug"]
    subject = write_pages.search_subject(board.get("term") or board.get("name") or "")
    if not subject:
        return slug, None
    deadline = time.monotonic() + BOARD_BUDGET
    failures = []
    wiki_slugs = write_pages.fandom_slugs(subject)[:2]
    if not wiki_slugs:
        return slug, None
    wiki = ""
    hit_deadline = False
    for wiki_slug in wiki_slugs:
        if expired(deadline):
            hit_deadline = True
            break
        wiki = f"{wiki_slug}.fandom.com"
        title, url, grouped, dps = find_roster(
            wiki, subject, dedicated_wiki(wiki, wiki_slug, subject), deadline, failures
        )
        usable_class = grouped and not repeats_the_board(grouped, board)
        if usable_class or dps:
            out = {"wiki": wiki, "checkedAt": datetime.now(timezone.utc).isoformat(timespec="seconds")}
            if usable_class:
                out["class"] = dict(grouped, title=title, url=url)
            if dps:
                out["dps"] = dict(dps, title=title, url=url)
            return slug, out
    if failures or hit_deadline:
        # A dropped connection is not an answer. Say so, so the merge keeps what
        # it already had instead of reading this as "the wiki has no roster".
        return slug, {
            "wiki": failures[0] if failures else wiki,
            "checkedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "unread": True,
        }
    # Every wiki answered and none of them grouped anything: the cached facet is
    # stale and retires. Without this a tightened guard can never take effect.
    return slug, {
        "wiki": wiki,
        "checkedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "empty": True,
    }


def merge_roster(prior_entry, found):
    """Fold a roster probe into the cached entry for one board.

    `found is None` means the run never resolved a wiki for the term, so the
    cache is left alone. A probe that reached the wiki and found nothing valid
    clears the kinds it owns — otherwise a guard that starts rejecting a shape
    can never retire the entries it was written to reject.
    """
    entry = dict(prior_entry or {})
    if not found:
        return entry
    entry.update(found)
    if found.get("empty") or (not found.get("unread") and not any(kind in found for kind in ("class", "dps"))):
        entry.pop("class", None)
        entry.pop("dps", None)
    entry.pop("empty", None)
    return entry


def repeats_the_board(grouped, board):
    """True when every group is one of the board's own rows.

    Pixel Lineage's board is itself a list of classes, so grouping the wiki's
    class column files each board row under itself: six groups of one, dressed
    as a roster. A facet has to narrow the board, never restate it.
    """
    names = {write_pages.fold(name) for name in board.get("names") or ()}
    groups = [write_pages.fold(group["name"]) for group in grouped["groups"]]
    return bool(groups) and all(group in names for group in groups)


def pending(boards, prior):
    """The boards worth probing on this pass.

    An `unread` entry means the wiki was never actually read: Fandom refuses
    roughly one request in ten through this egress, and the board was cached on
    the refusal. Treating that as "already answered" retired the board forever
    — 12 boards sat unread across three runs on 2026-11-07/08. They are retried
    on every pass until a real answer replaces them.
    """
    return [
        board
        for board in boards
        if board["slug"] not in prior or (prior.get(board["slug"]) or {}).get("unread")
    ]


def load_boards():
    """The curated boards, read through Node so the module is evaluated once.

    The rosters live in twenty expansion files behind a build step; regexing the
    JS would silently miss every board whose object spans a nested array.
    """
    script = (
        "import { KEYWORDS } from './src/data/keywords.js';"
        "const name = (row) => String(Array.isArray(row) ? row[0] : row);"
        "console.log(JSON.stringify(KEYWORDS.map((k) => ({"
        " slug: k.slug,"
        " term: k.term,"
        " names: (k.roster || k.items || []).map(name),"
        "}))));"
    )
    raw = subprocess.run(
        ["node", "--input-type=module", "-e", script],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=True,
    ).stdout
    return json.loads(raw)


def cached_boards():
    if CACHE.exists():
        return json.loads(CACHE.read_text())
    return {}


def emit(facets, generated_at):
    for entry in facets.values():
        entry.setdefault("checkedAt", generated_at)
        for kind in ("codes", "class", "dps"):
            if kind in entry:
                entry[kind].setdefault("checkedAt", entry["checkedAt"])
    payload = {
        "generatedAt": generated_at,
        "boards": facets,
    }
    counts = {"codes": 0, "class": 0, "dps": 0}
    for entry in facets.values():
        for kind in counts:
            if kind in entry:
                counts[kind] += 1
    payload["counts"] = counts
    body = json.dumps(payload, ensure_ascii=False, indent=1, sort_keys=True)
    OUT.write_text(
        "// Generated by scripts/growth/write_facets.py — do not edit by hand.\n"
        "// Each facet is a column or a page the board's own wiki publishes; a\n"
        "// board with no such column has no entry here, and gets no facet route.\n"
        f"export const FACET_DATA = {body};\n"
        "\nexport const FACETS = FACET_DATA.boards;\n"
        "\nexport function facetFor(slug, kind) {\n"
        "  const entry = FACETS[slug];\n"
        "  return entry && entry[kind] ? entry[kind] : null;\n"
        "}\n"
        "\nexport function facetsFor(slug) {\n"
        "  const entry = FACETS[slug];\n"
        "  return entry ? Object.keys(entry).filter((key) => key !== \"wiki\") : [];\n"
        "}\n"
    )
    return counts


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--report", action="store_true", help="print the current file's counts")
    parser.add_argument("--workers", type=int, default=10)
    parser.add_argument("--limit", type=int, default=0)
    parser.add_argument(
        "--roster-only",
        action="store_true",
        help="re-harvest class/dps for every board, keeping the codes already found",
    )
    parser.add_argument(
        "--refresh-empty",
        action="store_true",
        help="re-harvest boards whose cached entry carries no facet",
    )
    args = parser.parse_args()

    if args.report:
        if not OUT.exists():
            print("no facets file yet")
            return 1
        text = OUT.read_text()
        payload = json.loads(text[text.index("{"): text.rindex("}") + 1])
        print(json.dumps(payload.get("counts"), ensure_ascii=False))
        return 0

    boards = load_boards()
    prior = cached_boards()
    if args.roster_only:
        print(f"boards {len(boards)} · roster-only pass", flush=True)
        started = time.monotonic()
        with ThreadPoolExecutor(max_workers=args.workers) as pool:
            futures = {pool.submit(harvest_roster, board): board for board in boards}
            done = 0
            for future in as_completed(futures):
                slug, found = future.result()
                done += 1
                if found:
                    prior[slug] = merge_roster(prior.get(slug), found)
                if done % 10 == 0:
                    print(f"  {done}/{len(boards)} · {time.monotonic() - started:.0f}s", flush=True)
                if done % 25 == 0:
                    CACHE.parent.mkdir(parents=True, exist_ok=True)
                    CACHE.write_text(json.dumps(prior, ensure_ascii=False, indent=1))
        CACHE.parent.mkdir(parents=True, exist_ok=True)
        CACHE.write_text(json.dumps(prior, ensure_ascii=False, indent=1))
        facets = {
            slug: entry
            for slug, entry in prior.items()
            if entry and any(kind in entry for kind in ("codes", "class", "dps"))
        }
        counts = emit(facets, datetime.now(timezone.utc).isoformat(timespec="seconds"))
        print(f"wrote {OUT} · boards with a facet {len(facets)} · {counts}", flush=True)
        return 0

    todo = pending(boards, prior)
    if args.refresh_empty:
        empty = [
            board["slug"]
            for board in boards
            if not any(kind in (prior.get(board["slug"]) or {}) for kind in ("codes", "class", "dps"))
        ]
        todo = [board for board in boards if board["slug"] in set(empty)]
    if args.limit:
        todo = todo[: args.limit]
    print(f"boards {len(boards)} · cached {len(prior)} · harvesting {len(todo)}", flush=True)

    started = time.monotonic()
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futures = {pool.submit(harvest, board): board for board in todo}
        done = 0
        for future in as_completed(futures):
            slug, entry = future.result()
            prior[slug] = entry
            done += 1
            if done % 10 == 0:
                print(f"  {done}/{len(todo)} · {time.monotonic() - started:.0f}s", flush=True)
            if done % 25 == 0:
                CACHE.parent.mkdir(parents=True, exist_ok=True)
                CACHE.write_text(json.dumps(prior, ensure_ascii=False, indent=1))

    CACHE.parent.mkdir(parents=True, exist_ok=True)
    CACHE.write_text(json.dumps(prior, ensure_ascii=False, indent=1))
    facets = {
        slug: entry
        for slug, entry in prior.items()
        if entry and any(kind in entry for kind in ("codes", "class", "dps"))
    }
    counts = emit(facets, datetime.now(timezone.utc).isoformat(timespec="seconds"))
    print(f"wrote {OUT} · boards with a facet {len(facets)} · {counts}", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
