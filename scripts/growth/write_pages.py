#!/usr/bin/env python3
"""Prepare at most two roster candidates from cited extracts for human review.

Names must occur verbatim in the fetched text. A short extract is skipped
without calling the model. Hand-written rosters and recent skips are left alone.
"""
import argparse
import hashlib
import json
import os
import re
import sys
import time
import unicodedata
from datetime import datetime, timezone
from html import unescape
from pathlib import Path
from urllib.parse import quote

import requests

ROOT = Path(__file__).resolve().parents[2]
ACCOUNT = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "e9678a567f24c2f41ae40df77744e97e")
DATABASE = os.environ.get("D1_DATABASE_ID", "ea646e39-6bde-43ff-83f9-c744488d9c08")
MODEL = "deepseek-v4-flash"
PAGE_CAP = 2
MIN_NAMES = 10
MAX_NAMES = 40
MIN_EXTRACT = 800
MIN_CHUNK = 400
MAX_SOURCE = 12000
CANDIDATE_FETCHES = 4
SCAN_CAP = 12
SKIP_DAYS = 7
# A game that launched yesterday has no Wikipedia roster yet — the article and
# the Fandom page fill in over the next day or two. Freezing such a term for a
# week is what turns the launch window into a missed window: pokebonk held ranks
# 3-5 and took 20% CTR for 48 hours, then competitors published and pushed it
# to 5-10. Reasons that mean "the source is not written yet" therefore retry
# daily; reasons that mean "this subject is not a roster" keep the full week.
LAUNCH_RETRY_DAYS = 1
TRANSIENT_SKIPS = {"no-source", "not-a-roster", "short-extract", "wikipedia-unavailable"}
GENERIC = {"forever", "free", "best", "top", "new", "official", "online", "maker", "template", "ideas", "random", "ultimate", "pro", "all", "every", "tier", "list", "champion", "champions", "character", "characters", "hero", "heroes", "unit", "units", "weapon", "weapons", "item", "items", "monster", "monsters", "class", "classes", "skill", "skills"}
BROAD_SINGLE_WORDS = {"game", "games", "video", "anime", "movie", "movies", "music", "song", "songs", "rank", "ranking", "rankings", "meta", "season", "update", "patch", "wiki", "guide", "website", "show", "shows", "book", "books"}
WIKI_HEADERS = {"User-Agent": "tier-list.org roster bot (https://tier-list.org)", "Accept": "application/json"}
WIKI_API = "https://en.wikipedia.org/w/api.php"
LIST_TITLE = re.compile(r"^\s*list of\b", re.I)
# Short descriptions tell a game/franchise page from the character, place or
# album that happens to share the search tokens ("Battle Cat" vs "The Battle Cats").
WORK_DESCRIPTION = re.compile(r"\b(video game|mobile game|gacha|role-playing|fighting game|tower defense|strategy game|card game|board game|expansion pack|downloadable content|media franchise|franchise|anime|manga|television series|web series|light novel|novel series|film series|toy line|webcomic|comic series)\b", re.I)
OFF_SUBJECT_DESCRIPTION = re.compile(r"\b(fictional character|character in|character from|player character|protagonist|genus|species|album|song|single|film|novel|actor|actress|footballer|politician|village|town|city|power station|organization|company|team|tournament|championship|competition|league|esports?|season|pornograph\w*)\b", re.I)
# A lead only qualifies as a roster source when it both names roster-ish
# things and carries enough distinct names for MIN_NAMES to be reachable.
ROSTER_VOCAB = re.compile(r"\b(characters?|units?|roster|playable|fighters?|heroes|heroines|agents|operators|brawlers|cards?|plants|zombies|pets|monsters|creatures|classes|weapons|items|troops|ships)\b", re.I)
HEADING = re.compile(r"^(={2,6})\s*(.+?)\s*\1\s*$", re.M)
# A "Characters"/"Brawlers"/"Units" section is a roster by its heading alone.
STRONG_ROSTER_HEADING = re.compile(r"\b(characters?|roster|playable|brawlers?|units?|fighters?|heroes|heroines|agents|operators|classes|jobs|cards|towers?|troops|enemies|bosses|monsters|creatures|plants|zombies|pets|weapons|items|equipment|ships)\b", re.I)
# Prose sections a roster never lives in, even when they are full of proper nouns.
NON_ROSTER_HEADING = re.compile(r"\b(references?|notes|see also|external links|further reading|bibliography|reception|reviews?|awards?|accolades|nominations|sales|commercial|esports?|tournaments?|championships?|leagues?|development|history|release|pre-release|post-release|music|soundtrack|plot|story|production|marketing|collaborations|merchandise|impact|controvers(y|ies)|pornograph\w*|criticism|legacy|similar games|trivia|gallery|patch notes)\b", re.I)
NAME_CANDIDATE = re.compile(r"\b[A-Z][\w'’-]+(?:\s+[A-Z][\w'’-]+){0,3}\b")
NAME_STOP = {
    "The", "A", "An", "In", "It", "Its", "He", "His", "She", "Her", "They", "Their", "On", "At", "By", "For",
    "From", "As", "And", "But", "Or", "With", "During", "After", "Before", "When", "While", "However", "Although",
    "Also", "One", "Two", "Three", "Most", "Many", "Some", "All", "New", "First", "Second", "Third", "Game", "Games",
    "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November",
    "December", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday", "American", "Japanese",
    "English", "Chinese", "Korean", "French", "German", "Android", "Windows", "Microsoft", "Nintendo", "PlayStation",
    "Steam", "Apple", "Google", "Players", "Player", "Versus", "PvP", "PvE",
}
# Fandom wikis do not enable TextExtracts, so their rosters can only be read
# out of `{| class="wikitable" |}` blocks. Both the attempt count and the run
# budget are capped: the pages stage has a 240s timeout in refresh.py.
FANDOM_URL = re.compile(r"^https://[a-z0-9][a-z0-9-]*\.fandom\.com/wiki/")
WIKI_GG_URL = re.compile(r"^https://[a-z0-9][a-z0-9-]*\.wiki\.gg/wiki/")
FANDOM_CAP = 12
FANDOM_BUDGET = 240.0
FANDOM_ROSTER_QUERIES = ("characters", "heroes", "units", "classes", "weapons", "fruits", "perks", "gods")
# A search for "characters" returns "Minor Characters", "NPC" and stat pages;
# only a page whose whole title is a roster may supply one.
ROSTER_NOUNS = r"characters?|heroes|heroines|classes|units|fighters?|resonators?|operators?|brawlers?|agents|weapons|monsters?|towers?|troops?|ships?|simulacra|sinners?|modifiers?|dolls?|tactical dolls?|gods?|perks?|devil fruits?|fruits?|stands?|cards?|champions?|servants?|survivors?|killers?"
ROSTER_TITLE = re.compile(rf"^(?:list of |the )?(?:playable |all |available )?(?:{ROSTER_NOUNS})(?: list)?$", re.I)
# "Some Game Characters" is still a roster page, just a weaker signal than a
# page titled "Characters".
ROSTER_SUFFIX = re.compile(rf"\b(?:{ROSTER_NOUNS})(?: list)?$", re.I)
# The column that holds the roster. A nickname, role or stat column must never
# become a tier-list entry, so it is matched out first.
NAME_HEADER = re.compile(r"^(?:[a-z-]+ )*(?:name|hero|character|unit|fighter|resonator|operator|agent|brawler|plant|tower|card|weapon|item|monster|ship|troop|pet|doll|servant|simulacrum|simulacra|sinner|modifier|god|perk|fruit|stand|champion|survivor|killer|class)s?$", re.I)
TABLE_HEADER_BAD = re.compile(r"\b(nickname|title|type|feature|faction|rarity|role|description|effect|image)\b", re.I)
# Cells that stand in for a name rather than being one. Rarity codes belong
# here too: they sit in the faction column, never the roster column.
PLACEHOLDER = re.compile(r"^(?:TBD|TBA|TBC|N/?A|NONE|UNKNOWN|TODO|UR|SSR|SR|R|\?+|-+)$", re.I)
WIKI_ABBREVIATIONS = {
    "btd6": "bloons td 6",
    "dbd": "dead by daylight",
    "7ds grand cross": "seven deadly sins grand cross",
    "gbf": "granblue fantasy",
    "hok": "honor of kings",
    "gfl2": "girls frontline 2",
    "poe": "path of exile",
    "nfl": "national football league",
}
WIKI_SUBDOMAIN_HINTS = {
    "bloons td 6": ["bloons"],
    "seven deadly sins grand cross": ["7dsgc", "7ds-grand-cross"],
    "girls frontline 2": ["girlsfrontline2"],
    "smite 2": ["smite2"],
    "slay the spire 2": ["slay-the-spire-2"],
    "path of exile": ["pathofexile"],
    "granblue fantasy": ["gbf", "granblue"],
    "honor of kings": ["honor-of-kings", "honorofkings"],
}
TOPIC_QUALIFIER = re.compile(
    r"\s+(support cards?|devil fruits?|weapons?|perks?|fruits?|stands?|heroes?|characters?|units?|classes?|cards?|towers?|gods?|races?|pets?|items?|season\s+\d+|3\s+30)$",
    re.I,
)
CATEGORY_ROSTER = re.compile(
    r"^(?:playable\s+|all\s+|5★\s+|4★\s+|s-rank\s+|a-rank\s+|ssr\s+|ur\s+|legendary\s+|mythic\s+|secret\s+|epic\s+|tactical\s+|devil\s+|survivor\s+|killer\s+)?"
    r"(?:characters?|heroes|units?|sinners?|simulacra|modifiers?|dolls?|gods?|towers?|perks?|fruits?|weapons?|classes?|cards?|stands?|champions?|agents?|operators?|fighters?|brawlers?|survivors?|killers?|servants?|resonators?|monsters?)$",
    re.I,
)
CATEGORY_BAD = re.compile(
    r"\b(stub|stubs|gallery|galleries|image|images|icon|icons|audio|voiceline|voice|dialogue|quote|quotes|lore|story|event|events|quest|quests|achievement|achievements|disambiguation|template|templates|category|categories|blog|news|patch|update|npc|npcs|enemy|enemies|boss|bosses|cosmetic|skin|skins|outfit|outfits|relic|gift|gifts|music|soundtrack|track|tracks|map|maps|chapter|chapters|season|seasons|upcoming|removed|cut|beta|unused|trivia|guide|guides|tier|lists?)\b",
    re.I,
)
MEMBER_BAD = re.compile(
    r"(?:^list of\b|^category:|^template:|^file:|/gallery$|/lore$|/quotes$|/history$|/dialogue$|/audio$|/builds?$|\(disambiguation\)$)",
    re.I,
)


def curated_slugs(root):
    slugs = set()
    for path in (root / "src" / "data").glob("*.js"):
        slugs.update(re.findall(r'slug:\s*"([a-z0-9-]+)"', path.read_text(encoding="utf-8")))
    return slugs


def curation_managed_slugs(root):
    """Redirected, retired and known-pending slugs in src/data/curation.js."""
    path = root / "src" / "data" / "curation.js"
    if not path.is_file():
        return set()
    text = path.read_text(encoding="utf-8")
    slugs = set()
    for name in ("PAGE_REDIRECTS", "RETIRED_PAGES", "PENDING_PAGES"):
        marker = f"export const {name} = {{"
        if marker not in text:
            continue
        block = text.split(marker, 1)[1].split("};", 1)[0]
        for match in re.finditer(r'^\s*(?:"([a-z0-9-]+)"|([a-z0-9-]+)):', block, re.M):
            slugs.add(match.group(1) or match.group(2))
    return slugs


def item_count(raw):
    if not raw:
        return 0
    try:
        parsed = json.loads(raw)
    except (TypeError, ValueError):
        return 0
    if not isinstance(parsed, list):
        return 0
    return sum(1 for entry in parsed if (isinstance(entry, str) and entry.strip()) or (isinstance(entry, dict) and str(entry.get("name") or "").strip()))


def skip_is_fresh(note, today):
    match = re.match(r"roster-skip:(\d{4}-\d{2}-\d{2}):([\w-]*)", note or "")
    if not match:
        return False
    try:
        day = datetime.strptime(match.group(1), "%Y-%m-%d").date()
    except ValueError:
        return False
    reason = match.group(2)
    # named-N means a source was found but listed fewer than MIN_NAMES names:
    # the roster is growing, not wrong.
    transient = reason in TRANSIENT_SKIPS or reason.startswith("named-")
    return (today - day).days < (LAUNCH_RETRY_DAYS if transient else SKIP_DAYS)


def eligible(rows, curated, today, limit):
    chosen = []
    for row in rows:
        note = row.get("note") or ""
        if row.get("slug") in curated:
            continue
        if item_count(row.get("items_json")) >= MIN_NAMES:
            continue
        if note and not note.startswith("roster-skip:"):
            continue
        if skip_is_fresh(note, today):
            continue
        chosen.append(row)
    # Never-tried terms go first. With a one-day retry, a term that keeps
    # failing would otherwise hold a scan slot every run and starve the terms
    # nobody has looked at yet — the queue has 25 terms tied at trend_score 90
    # and only SCAN_CAP slots per run.
    chosen.sort(key=lambda row: (row.get("note") or "").startswith("roster-skip:"))
    del chosen[limit:]
    return chosen


def search_subject(term):
    subject = re.sub(r"\s+", " ", str(term or "")).strip()
    subject = re.sub(r"(?i)^tier\s*list\s+", "", subject)
    subject = re.sub(r"(?i)\s+tier\s*list$", "", subject)
    return subject.strip()


def specific_tokens(subject):
    return [token for token in re.findall(r"[a-z0-9]+", fold(subject)) if token not in GENERIC and len(token) >= 3]


def expand_subject(subject):
    """Expand well-known game/league abbreviations while preserving original text."""
    cleaned = re.sub(r"\s+", " ", str(subject or "")).strip()
    lowered = fold(cleaned)
    if lowered in WIKI_ABBREVIATIONS:
        return WIKI_ABBREVIATIONS[lowered]
    parts = lowered.split(" ", 1)
    if parts and parts[0] in WIKI_ABBREVIATIONS:
        suffix = f" {parts[1]}" if len(parts) > 1 else ""
        return WIKI_ABBREVIATIONS[parts[0]] + suffix
    return cleaned


def split_subject_topic(subject):
    """Split '<game> <roster-topic>' into (game, topic_hint)."""
    expanded = expand_subject(subject)
    match = TOPIC_QUALIFIER.search(expanded)
    if not match:
        return expanded, ""
    base = expanded[: match.start()].strip()
    topic = match.group(1).strip().lower()
    if not base or not specific_tokens(base):
        return expanded, ""
    return base, topic


def subject_is_usable(subject):
    expanded = expand_subject(subject)
    tokens = specific_tokens(expanded)
    if len(tokens) == 1 and tokens[0] in BROAD_SINGLE_WORDS:
        return False
    return bool(tokens) and (any(len(token) >= 4 for token in tokens) or len(tokens) >= 2)


def fold(value):
    """Case- and accent-insensitive form, so "pokemon" matches "Pokémon"."""
    decomposed = unicodedata.normalize("NFKD", str(value or ""))
    return "".join(char for char in decomposed if not unicodedata.combining(char)).casefold()


def title_matches(subject, title):
    tokens = specific_tokens(subject)
    if not tokens:
        return False
    folded = fold(title)
    return all(token in folded for token in tokens)


def grounded_names(text, proposed):
    folded = text.casefold()
    kept = []
    seen = set()
    for raw in proposed or []:
        name = re.sub(r"\s+", " ", str(raw if not isinstance(raw, dict) else raw.get("name") or "")).strip()
        if not 2 <= len(name) <= 80:
            continue
        if name.casefold() not in folded:
            continue
        if name.casefold() in seen:
            continue
        seen.add(name.casefold())
        kept.append(name)
        if len(kept) >= MAX_NAMES:
            break
    return kept


def d1(token, sql, params):
    # One TLS reset from api.cloudflare.com used to abort a whole run and throw
    # away the pages it had already found, so transport errors are retried; a
    # refused query (HTTP 4xx, SQL error) is not, and surfaces on the first try.
    last_error = None
    for attempt in range(3):
        try:
            response = requests.post(
                f"https://api.cloudflare.com/client/v4/accounts/{ACCOUNT}/d1/database/{DATABASE}/query",
                headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
                json={"sql": sql, "params": params},
                timeout=(10, 40),
            )
            break
        except requests.RequestException as error:
            last_error = error
            if attempt == 2:
                raise
            time.sleep(2 + attempt * 3)
    try:
        payload = response.json()
    except ValueError as error:
        raise RuntimeError(f"D1 returned HTTP {response.status_code}") from error
    if not response.ok or not payload.get("success"):
        message = "D1 query failed"
        errors = payload.get("errors") or []
        if errors and isinstance(errors[0], dict):
            message = str(errors[0].get("message") or message)
        raise RuntimeError(message)
    result = (payload.get("result") or [{}])[0]
    return result.get("results") or []


def entity_score(description, title=""):
    """Rank a search hit: a work/franchise page beats a character, place or album."""
    text = str(description or "")
    if LIST_TITLE.match(str(title or "")):
        return 0
    if OFF_SUBJECT_DESCRIPTION.search(text):
        return -2
    if WORK_DESCRIPTION.search(text):
        return 2
    return 0


def name_candidates(text, title=""):
    subject = fold(title)
    seen = []
    for match in NAME_CANDIDATE.findall(text):
        head = match.split()[0]
        if head in NAME_STOP or fold(match) in subject:
            continue
        if match not in seen:
            seen.append(match)
    return seen


def roster_precheck(title, text):
    """Reject a lead that cannot be a roster before spending a model call."""
    if not LIST_TITLE.match(str(title or "")) and not ROSTER_VOCAB.search(text):
        return False, "not-a-roster"
    if len(name_candidates(text, title)) < MIN_NAMES:
        return False, "not-a-roster"
    return True, ""


def wiki_candidates(subject):
    response = requests.get(
        WIKI_API,
        params={"action": "query", "generator": "search", "gsrsearch": subject, "gsrlimit": 5, "gsrnamespace": 0, "prop": "description", "format": "json"},
        headers=WIKI_HEADERS,
        timeout=(10, 20),
    )
    response.raise_for_status()
    pages = (response.json().get("query") or {}).get("pages") or {}
    ordered = sorted((page for page in pages.values() if isinstance(page, dict) and not page.get("missing")), key=lambda page: page.get("index", 99))
    return [
        {
            "title": str(page.get("title") or ""),
            "description": str(page.get("description") or ""),
            "url": "https://en.wikipedia.org/wiki/" + quote(str(page.get("title") or "").replace(" ", "_")),
        }
        for page in ordered
    ]


def wiki_extract(title):
    """Fetch the whole article as plain text. `exchars` returns only the lead."""
    response = requests.get(
        WIKI_API,
        params={"action": "query", "prop": "extracts", "explaintext": 1, "redirects": 1, "titles": title, "format": "json"},
        headers=WIKI_HEADERS,
        timeout=(10, 30),
    )
    response.raise_for_status()
    pages = (response.json().get("query") or {}).get("pages") or {}
    parts = []
    for page in pages.values():
        if isinstance(page, dict) and not page.get("missing"):
            parts.append(str(page.get("extract") or ""))
    return "\n".join(parts)[:200000]


def text_chunks(text):
    """Split plain text on `== Heading ==` into (heading, body) pairs.

    The lead (before any heading) comes back with an empty heading.
    """
    chunks = []
    matches = list(HEADING.finditer(text))
    lead = text[: matches[0].start()] if matches else text
    if lead.strip():
        chunks.append(("", lead))
    for index, match in enumerate(matches):
        end = matches[index + 1].start() if index + 1 < len(matches) else len(text)
        chunks.append((match.group(2).strip(), text[match.end():end]))
    return chunks


def trim_to_paragraphs(body, limit):
    if len(body) <= limit:
        return body
    kept = []
    total = 0
    for paragraph in body.split("\n"):
        if total + len(paragraph) + 1 > limit:
            break
        kept.append(paragraph)
        total += len(paragraph) + 1
    return "\n".join(kept)


def roster_text(title, text):
    """Pick the article chunk that actually reads like a roster.

    Ranking prefers a section whose heading names roster things, then the
    number of distinct names, then length. Prose sections such as Reception
    or Development are excluded unless their heading is a roster heading.
    A `List of ...` article is a roster end to end, so its best sections are
    joined in document order instead of keeping only the largest one.
    """
    qualifying = []
    for index, (heading, body) in enumerate(text_chunks(text)):
        if len(body) < MIN_CHUNK:
            continue
        names = name_candidates(body, title)
        if len(names) < MIN_NAMES:
            continue
        if heading and STRONG_ROSTER_HEADING.search(heading):
            rank = 2
        elif heading and NON_ROSTER_HEADING.search(heading):
            continue
        elif ROSTER_VOCAB.search(body):
            rank = 1
        else:
            continue
        qualifying.append((rank, len(names), len(body), index, heading, body))
    if not qualifying:
        return None
    qualifying.sort(key=lambda item: item[:4], reverse=True)
    if LIST_TITLE.match(title):
        chosen = sorted(qualifying[:5], key=lambda item: item[3])
    else:
        chosen = qualifying[:1]
    joined = "\n".join((f"== {heading} ==\n{body}" if heading else body) for _, _, _, _, heading, body in chosen)
    joined = trim_to_paragraphs(joined, MAX_SOURCE)
    heading = chosen[0][4]
    if len(chosen) > 1:
        heading = f"{heading} +{len(chosen) - 1} 节"
    return {"heading": heading, "text": joined, "names": len(name_candidates(joined, title))}


def wikitext_plain(raw):
    """Turn MediaWiki markup into plain text."""
    text = re.sub(r"<ref[^>]*/>|<ref[^>]*>.*?</ref>", "", raw, flags=re.S | re.I)
    text = re.sub(r"<!--.*?-->", "", text, flags=re.S)
    # Templates nest, so one pass leaves `{{outer}}` behind; strip twice.
    text = re.sub(r"\{\{[^{}]*\}\}", "", text)
    text = re.sub(r"\{\{[^{}]*\}\}", "", text)
    text = re.sub(r"\[\[(?:Category|File|Image|Media):[^\]]*\]\]", "", text, flags=re.I)
    text = re.sub(r"\[\[(?:[^\]|]*\|)?([^\]]*)\]\]", r"\1", text)
    text = re.sub(r"\[https?://\S+\s*([^\]]*)\]", r"\1", text)
    text = re.sub(r"<[^>]+>", "", text)
    text = re.sub(r"'{2,}", "", text)
    return text


def wikitable_blocks(raw):
    """Slice a page into its top-level wikitables (nested tables stay whole)."""
    blocks, current, depth = [], [], 0
    for line in raw.split("\n"):
        text = line.strip()
        if text.startswith("{|"):
            depth += 1
            if depth == 1:
                current = []
            current.append(line)
            continue
        if depth:
            current.append(line)
            if text.startswith("|}"):
                depth -= 1
                if depth == 0:
                    blocks.append("\n".join(current))
    return blocks


def cell_text(cell):
    """Drop a leading `style="..." |` attribute from one cell."""
    cell = cell.strip()
    if "|" in cell:
        head, _, tail = cell.partition("|")
        if "=" in head:
            return tail.strip()
    return cell


def table_rows(block):
    """Split one wikitab block into its header cells and data rows."""
    headers, rows, current = [], [], None
    for line in block.split("\n"):
        text = line.strip()
        if text.startswith("{|") or text.startswith("|}") or text.startswith("|+"):
            continue
        if text.startswith("|-"):
            if current is not None:
                rows.append(current)
            current = []
            continue
        if text.startswith("!"):
            cells = [cell_text(cell) for cell in re.split(r"!!|\|\|", text[1:])]
            if current is None:
                headers.extend(cells)
            else:
                current.extend(cells)
            continue
        if text.startswith("|"):
            cells = [cell_text(cell) for cell in re.split(r"\|\|", text[1:])]
            if current is None:
                current = []
            current.extend(cells)
            continue
        if current and text:  # a wrapped cell continues on the next line
            current[-1] = f"{current[-1]} {text}".strip()
    if current is not None:
        rows.append(current)
    return headers, [row for row in rows if any(cell.strip() for cell in row)]


def plausible_name(value):
    """Whether a table cell reads like a roster entry rather than a stat."""
    if not 2 <= len(value) <= 40:
        return False
    if len(value.split()) > 4:
        return False
    if re.search(r"[\d:]", value):  # "HP 120", "2x", "8:00"
        return False
    if not re.search(r"[^\W\d_]{2,}", value):
        return False
    if value.lower() == value:  # a roster entry is a proper noun
        return False
    if fold(value) in GENERIC or value in NAME_STOP:
        return False
    if PLACEHOLDER.search(value):  # "TBD", "UR", "N/A", "None"
        return False
    return True


def table_names(block):
    """Names from the roster column of one wikitab block."""
    headers, rows = table_rows(block)
    cleaned = [wikitext_plain(header).strip() for header in headers]
    index = None
    for position, header in enumerate(cleaned):
        if NAME_HEADER.match(header) and not TABLE_HEADER_BAD.search(header):
            index = position
            break
    if index is None:  # a roster column cannot be identified, so no guess
        return []
    names = []
    for row in rows:
        if index >= len(row):
            continue
        value = re.sub(r"\s+", " ", wikitext_plain(row[index])).strip(" ,.;:|")
        if value and plausible_name(value) and value not in names:
            names.append(value)
    return names[:MAX_NAMES]


def gallery_names(raw):
    """Names from `<gallery>` captions, the other shape a Fandom roster takes.

    A line without a wikilink carries no name (`MHD-char01.png`), so it is
    skipped rather than guessed from the file name.
    """
    names = []
    for block in re.findall(r"<gallery[^>]*>(.*?)</gallery>", raw, flags=re.S | re.I):
        for line in block.split("\n"):
            links = re.findall(r"\[\[([^\]|]+)(?:\|([^\]]*))?\]\]", line)
            if not links:
                continue
            value = re.sub(r"\s+", " ", links[-1][1] or links[-1][0]).strip()
            if plausible_name(value) and value not in names:
                names.append(value)
    return names[:MAX_NAMES]


def fandom_slugs(subject):
    """The subdomain a game's wiki most likely uses: compact, hyphened, short.

    Fandom subdomains keep their hyphens (`mistfall-hunter.fandom.com`), so the
    hyphened form is a separate guess, not a duplicate of the compact one.
    """
    base, _ = split_subject_topic(subject)
    lowered = fold(base)
    words = re.findall(r"[a-z0-9]+", lowered)
    slugs, seen = [], set()
    candidates = list(WIKI_SUBDOMAIN_HINTS.get(lowered, ()))
    candidates.extend(("".join(words), "-".join(words), "".join(words[:2])))
    for value in candidates:
        if value and value not in seen:
            seen.add(value)
            slugs.append(value)
    return slugs[:4]


DIRECT_ROSTER_CATEGORIES = (
    "Characters", "Playable characters", "Playable Characters",
    "Heroes", "Playable Heroes", "Units", "Simulacra",
    "Sinners", "Playable Sinners", "Modifiers", "Tactical Doll",
    "T-Dolls", "Dolls", "Gods", "Towers", "Perks",
    "Devil Fruits", "Fruits", "Weapons", "Classes",
    "Stands", "Cards", "Champions", "Survivors", "Killers",
    "5★ Unit", "5-Star Units", "S-Rank Sinners", "A-Rank Sinners",
    "Legendary Heroes", "Mythic Units", "Agents", "Operators", "Brawlers",
)


def fandom_categories(wiki, limit=250):
    found = {}
    # One batched categoryinfo call finds roster categories starting with S/T/U/W
    # (Simulacra, Towers, Units, Weapons, Perks, etc.) even on 5,000-page wikis
    # where `allcategories` alphabetically stops around D/E.
    info = requests.get(
        f"https://{wiki}/api.php",
        params={
            "action": "query",
            "titles": "|".join(f"Category:{name}" for name in DIRECT_ROSTER_CATEGORIES),
            "prop": "categoryinfo",
            "format": "json",
        },
        headers=WIKI_HEADERS,
        timeout=(10, 20),
    )
    info.raise_for_status()
    for page in ((info.json().get("query") or {}).get("pages") or {}).values():
        if isinstance(page, dict) and not page.get("missing"):
            title = str(page.get("title") or "")
            if title.startswith("Category:"):
                pages = int((page.get("categoryinfo") or {}).get("pages") or 0)
                if pages >= MIN_NAMES:
                    found[title[len("Category:") :]] = pages
    if found:
        return list(found.items())
    response = requests.get(
        f"https://{wiki}/api.php",
        params={"action": "query", "list": "allcategories", "acprop": "size", "aclimit": limit, "format": "json"},
        headers=WIKI_HEADERS,
        timeout=(10, 20),
    )
    response.raise_for_status()
    rows = (response.json().get("query") or {}).get("allcategories") or []
    return [(str(row.get("*") or ""), int(row.get("pages") or 0)) for row in rows if isinstance(row, dict)]


def fandom_category_members(wiki, category, limit=100):
    response = requests.get(
        f"https://{wiki}/api.php",
        params={
            "action": "query",
            "list": "categorymembers",
            "cmtitle": f"Category:{category}",
            "cmnamespace": 0,
            "cmtype": "page",
            "cmlimit": limit,
            "format": "json",
        },
        headers=WIKI_HEADERS,
        timeout=(10, 20),
    )
    response.raise_for_status()
    rows = (response.json().get("query") or {}).get("categorymembers") or []
    return [str(row.get("title") or "") for row in rows if isinstance(row, dict) and row.get("title")]


def plausible_wiki_member(title, base_subject=""):
    value = re.sub(r"\s+", " ", str(title or "")).strip()
    if not value or "/" in value or MEMBER_BAD.search(value):
        return False
    if base_subject and fold(value) == fold(base_subject):
        return False
    return plausible_name(value)


def wiki_category_roster(wiki, base_subject, topic_hint=""):
    """Extract verbatim roster names from a dedicated wiki's MediaWiki category."""
    try:
        categories = fandom_categories(wiki)
    except requests.RequestException:
        return None
    topic_token = re.sub(r"s$", "", topic_hint.strip().lower()) if topic_hint else ""
    scored = []
    for name, size in categories:
        if size < MIN_NAMES:
            continue
        if CATEGORY_BAD.search(name):
            continue
        lowered = name.lower().strip()
        if topic_token and topic_token in lowered:
            rank = 3 if lowered in (topic_token, topic_token + "s") else 2
        elif CATEGORY_ROSTER.match(name.strip()):
            rank = 2
        else:
            continue
        # Prefer focused roster categories (10..200 members) over mega-buckets.
        fit = 1 if MIN_NAMES <= size <= 200 else 0
        scored.append((rank, fit, min(size, 150), name))
    scored.sort(reverse=True)
    for _, _, _, category in scored[:4]:
        try:
            members = fandom_category_members(wiki, category)
        except requests.RequestException:
            continue
        names = []
        for title in members:
            cleaned = re.sub(r"\s*\([^)]*\)$", "", title).strip()
            if plausible_wiki_member(cleaned, base_subject) and cleaned not in names:
                names.append(cleaned)
            if len(names) >= MAX_NAMES:
                break
        if len(names) >= MIN_NAMES:
            listing = ", ".join(names)
            return {
                "title": f"Category:{category}",
                "url": f"https://{wiki}/wiki/Category:" + quote(category.replace(" ", "_")),
                "text": f"Category: {category}\n\nRoster: {listing}",
                "description": "wiki.gg wiki" if WIKI_GG_URL.match(f"https://{wiki}/wiki/") else "Fandom wiki",
                "section": f"Category:{category} ({len(names)} 项)",
                "names": len(names),
            }
    return None


def fandom_search(wiki, query, limit=5):
    response = requests.get(
        f"https://{wiki}/api.php",
        params={"action": "query", "list": "search", "srsearch": query, "srlimit": limit, "format": "json"},
        headers=WIKI_HEADERS,
        timeout=(4, 10),
    )
    response.raise_for_status()
    hits = (response.json().get("query") or {}).get("search") or []
    return [str(hit["title"]) for hit in hits if isinstance(hit, dict) and hit.get("title")]


def fandom_wikitext(wiki, title):
    """Fandom does not serve `prop=extracts`, so rosters are read from wikitext."""
    response = requests.get(
        f"https://{wiki}/api.php",
        params={"action": "parse", "page": title, "prop": "wikitext", "format": "json", "formatversion": 2},
        headers=WIKI_HEADERS,
        timeout=(5, 15),
    )
    response.raise_for_status()
    return str((response.json().get("parse") or {}).get("wikitext") or "")


def fandom_sitename(wiki):
    """The wiki's own name, used to tell a dedicated wiki from a franchise one."""
    response = requests.get(
        f"https://{wiki}/api.php",
        params={"action": "query", "meta": "siteinfo", "siprop": "general", "format": "json"},
        headers=WIKI_HEADERS,
        timeout=(4, 8),
    )
    response.raise_for_status()
    return str(((response.json().get("query") or {}).get("general") or {}).get("sitename") or "")


def fandom_chunk(title, raw):
    """Build a roster source from the tables and gallery on one Fandom page.

    Prose is deliberately not accepted here: the wiki's landing pages are
    navigation ("Important articles") and its article leads read like anything
    but a roster. A gallery is only trusted on a page whose title is a roster,
    since galleries of screenshots hang off ordinary pages too.
    """
    names = []
    for block in wikitable_blocks(raw):
        for name in table_names(block):
            if name not in names:
                names.append(name)
    if ROSTER_TITLE.match(str(title or "").strip()) or ROSTER_SUFFIX.search(str(title or "").strip()):
        for name in gallery_names(raw):
            if name not in names:
                names.append(name)
    if len(names) < MIN_NAMES:
        return None
    listing = ", ".join(names)
    plain = wikitext_plain(raw)
    body = trim_to_paragraphs(plain, MAX_SOURCE - len(listing) - 20)
    # The roster line keeps every name verbatim in the source text, which is
    # what `grounded_names` checks the model's answer against.
    return {"heading": f"{len(names)} 行名单表", "text": f"{body}\n\nRoster: {listing}", "names": len(names)}


def fandom_rendered(title, wiki):
    """The page as the wiki actually serves it, with DPL and gallery expanded.

    A roster built by `{{#dpl:}}` or a gallery never appears in wikitext — the
    Characters page on vampiresurvivors.fandom.com says "There are currently
    165 official playable characters" and then hands the list to a dynamic page
    query. Reading wikitext there finds one summary table and no names at all,
    which is why 60% of terms were landing on `no-source`.
    """
    # `redirects=1` matters: `Characters` on genshin.fandom.com is a redirect to
    # `Character`, and without this flag the API returns the 999-character
    # redirect stub instead of the 919 KB roster — every game that pluralises
    # its roster page title then looks like a wiki with no characters at all.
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
        headers=WIKI_HEADERS,
        timeout=(10, 30),
    )
    response.raise_for_status()
    return str((response.json().get("parse") or {}).get("text") or "")


def html_cell_text(cell):
    text = unescape(re.sub(r"<[^>]+>", " ", cell))
    return re.sub(r"\s+", " ", text.replace(" ", " ")).strip(" ,.;:|")


def html_table_names(markup):
    """Names from the roster column of one rendered `<table>`.

    The header that names the column is the only thing trusted: a table whose
    first column is a screenshot and whose second is `Name` must yield the
    second, and a table with no roster header yields nothing.
    """
    rows = re.findall(r"<tr[^>]*>(.*?)</tr>", markup, re.S | re.I)
    if len(rows) < 2:
        return []
    headers = [html_cell_text(cell) for cell in re.findall(r"<th[^>]*>(.*?)</th>", rows[0], re.S | re.I)]
    index = None
    for position, header in enumerate(headers):
        if NAME_HEADER.match(header) and not TABLE_HEADER_BAD.search(header):
            index = position
            break
    if index is None:
        return []
    names = []
    for row in rows[1:]:
        cells = re.findall(r"<td[^>]*>(.*?)</td>", row, re.S | re.I)
        if index >= len(cells):
            continue
        value = html_cell_text(cells[index])
        if value and plausible_name(value) and value not in names:
            names.append(value)
    return names[:MAX_NAMES]


def html_gallery_names(markup):
    """Captions of a rendered gallery, the shape a wiki uses when it has no table."""
    names = []
    for block in re.findall(r'<li[^>]*class="[^"]*gallerybox[^"]*"[^>]*>(.*?)</li>', markup, re.S | re.I):
        links = re.findall(r'<a[^>]+title="([^"]+)"', block)
        if not links:
            continue
        value = re.sub(r"\s+", " ", unescape(links[-1])).strip()
        if plausible_name(value) and value not in names:
            names.append(value)
    return names[:MAX_NAMES]


def fandom_html_chunk(title, markup):
    """Build a roster source from a rendered Fandom page."""
    names = []
    for block in re.findall(r"<table[^>]*>.*?</table>", markup, re.S | re.I):
        for name in html_table_names(block):
            if name not in names:
                names.append(name)
    if ROSTER_TITLE.match(str(title or "").strip()) or ROSTER_SUFFIX.search(str(title or "").strip()):
        for name in html_gallery_names(markup):
            if name not in names:
                names.append(name)
    if len(names) < MIN_NAMES:
        return None
    listing = ", ".join(names[:MAX_NAMES])
    return {"heading": f"{len(names)} 行渲染页名单", "text": f"Roster: {listing}", "names": len(names)}


def fandom_source(subject):
    """Fallback roster for a term Wikipedia has no cast list for.

    The game's own wiki (Fandom or wiki.gg) is located by guessing its
    subdomain and confirming either the wiki's sitename matches the subject
    (dedicated wiki) or a search there returns a page matching the subject
    (franchise wiki), so a same-named wiki cannot lend its roster to the
    wrong entity.
    """
    base_subject, topic_hint = split_subject_topic(subject)
    hosts = []
    for slug in fandom_slugs(subject):
        hosts.append(f"{slug}.fandom.com")
    for slug in fandom_slugs(subject)[:2]:
        hosts.append(f"{slug}.wiki.gg")
    for wiki in hosts:
        try:
            hits = fandom_search(wiki, base_subject)
        except requests.RequestException:
            continue
        # A franchise wiki also answers for the subject (finalfantasy.fandom.com
        # knows "Final Fantasy Resonance visions"), but its generic "…characters"
        # pages belong to other games. Only a wiki named after this subject may
        # lend roster pages or category listings.
        try:
            sitename = fandom_sitename(wiki)
            hinted_slugs = set(WIKI_SUBDOMAIN_HINTS.get(fold(base_subject), ()))
            wiki_slug = wiki.split(".", 1)[0]
            dedicated = (
                title_matches(base_subject, sitename)
                or (base_subject != subject and title_matches(subject, sitename))
                or (bool(sitename) and wiki_slug in hinted_slugs)
            )
        except requests.RequestException:
            dedicated = False
        matching_hits = [
            title for title in hits if title_matches(subject, title) or title_matches(base_subject, title)
        ]
        if not dedicated and not matching_hits:
            continue
        # When the query asks for a specific roster facet (e.g., "dbd perk",
        # "king legacy fruit"), prefer that topic's MediaWiki category over the
        # game's generic main article (which often contains DLC/patch tables).
        if dedicated and topic_hint:
            category_source = wiki_category_roster(wiki, base_subject, topic_hint)
            if category_source:
                return category_source
        titles = [
            title for title in matching_hits
            if not topic_hint or fold(topic_hint.rstrip("s")) in fold(title)
        ] if dedicated and topic_hint else list(matching_hits)
        if dedicated:
            queries = [topic_hint] if topic_hint else []
            if not topic_hint:
                queries.extend(FANDOM_ROSTER_QUERIES[:4])
            for query in dict.fromkeys(q for q in queries if q):
                try:
                    found = fandom_search(wiki, query, 4)
                except requests.RequestException:
                    continue
                for title in found:
                    if topic_hint:
                        if fold(topic_hint.rstrip("s")) in fold(title):
                            titles.append(title)
                    elif ROSTER_SUFFIX.search(title.strip()):
                        titles.append(title)
        best = None
        for title in list(dict.fromkeys(titles))[: CANDIDATE_FETCHES + 2]:
            try:
                raw = fandom_wikitext(wiki, title)
            except requests.RequestException:
                continue
            chunk = fandom_chunk(title, raw)
            if not chunk:
                # A roster rendered by a dynamic page list is absent from the
                # wikitext, so the rendered page is the only place the names
                # exist. One extra request per candidate is cheaper than
                # discarding a wiki that has the list.
                try:
                    chunk = fandom_html_chunk(title, fandom_rendered(title, wiki))
                except requests.RequestException:
                    chunk = None
            if not chunk:
                continue
            if ROSTER_TITLE.match(title.strip()):
                rank = 2
            elif ROSTER_SUFFIX.search(title.strip()):
                rank = 1
            else:
                rank = 0
            score = (rank, chunk["names"])
            if best is None or score > best[0]:
                best = (score, {
                    "title": title,
                    "url": f"https://{wiki}/wiki/" + quote(title.replace(" ", "_")),
                    "text": chunk["text"],
                    "description": "wiki.gg wiki" if wiki.endswith(".wiki.gg") else "Fandom wiki",
                    "section": chunk["heading"],
                    "names": chunk["names"],
                })
        if best:
            return best[1]
        if dedicated:
            category_source = wiki_category_roster(wiki, base_subject, topic_hint)
            if category_source:
                return category_source
    return None


def assess_candidates(subject, candidates):
    candidates = [page for page in candidates if title_matches(subject, page["title"])]
    if not candidates:
        return {"rejected": "no-source"}
    scored = sorted(((entity_score(page["description"], page["title"]), page) for page in candidates), key=lambda item: -item[0])
    if scored[0][0] < 0:
        return {"rejected": "not-a-work"}
    best = None
    rejected = []
    # Downloading a full article is the slow part; four candidates is enough
    # to find both the game page and a dedicated roster article.
    for score, page in scored[:CANDIDATE_FETCHES]:
        if score < 0:
            continue
        article = wiki_extract(page["title"])
        if len(article) < MIN_EXTRACT:
            rejected.append("short-extract")
            continue
        chunk = roster_text(page["title"], article)
        if not chunk:
            rejected.append("not-a-roster")
            continue
        usable, reason = roster_precheck(page["title"], chunk["text"])
        if not usable:
            rejected.append(reason)
            continue
        if best is None or chunk["names"] > best["names"]:
            best = {"title": page["title"], "url": page["url"], "text": chunk["text"], "description": page["description"], "section": chunk["heading"], "names": chunk["names"]}
    return best or {"rejected": rejected[0] if rejected else "not-a-roster"}


def best_source(term):
    subject = expand_subject(search_subject(term))
    if not subject_is_usable(subject):
        return None
    # A game article often has no cast list while a dedicated "List of ..."
    # or "Characters of ..." article does, and plain search returns different
    # top-five sets from call to call. Pool all three queries so the choice
    # does not depend on which pages happened to come back this time.
    pooled = {}
    for query in (subject, f"{subject} characters", f"List of {subject}"):
        for page in wiki_candidates(query):
            pooled.setdefault(page["title"], page)
    return assess_candidates(subject, list(pooled.values()))


def model_names(key, term, text):
    response = requests.post(
        "https://api.deepseek.com/chat/completions",
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
        json={
            "model": MODEL,
            "temperature": 0,
            "max_tokens": 1200,
            # DeepSeek thinks by default; without this the budget is spent on
            # reasoning and content returns empty with finish_reason=length.
            "thinking": {"type": "disabled"},
            "response_format": {"type": "json_object"},
            "messages": [
                {
                    "role": "system",
                    "content": 'Extract an unranked roster as JSON. Copy names verbatim from the source. Do not invent names and do not assign tiers. Schema: {"names": ["..."]}. If the source does not contain at least ten distinct item names, return {"names": []}.',
                },
                {"role": "user", "content": f"Term: {term}\n\nSource text:\n{text}"},
            ],
        },
        timeout=(10, 60),
    )
    if response.status_code in (401, 403):
        raise PermissionError("DeepSeek rejected the credential")
    if response.status_code == 400:
        raise ValueError(f"DeepSeek rejected the {MODEL} request")
    response.raise_for_status()
    choice = response.json()["choices"][0]
    if choice.get("finish_reason") == "length":
        raise ValueError("DeepSeek truncated the roster JSON")
    content = choice["message"]["content"]
    return parse_names(content)


def parse_names(content):
    """Read {"names": [...]} out of a model reply.

    json_object mode still came back fenced or with a sentence in front often
    enough that `model-JSONDecodeError` killed 3 of the 38 candidates scanned
    across the six runs before 2026-11-07 — each one with a usable extract in
    hand and a page thrown away. Recover the object rather than raise.
    """
    text = str(content or "").strip()
    if text.startswith("```"):
        text = re.sub(r"^```[A-Za-z]*\s*", "", text)
        text = re.sub(r"\s*```$", "", text).strip()
    try:
        parsed = json.loads(text)
    except json.JSONDecodeError:
        start, end = text.find("{"), text.rfind("}")
        if start < 0 or end <= start:
            raise
        parsed = json.loads(text[start : end + 1])
    names = parsed.get("names") if isinstance(parsed, dict) else []
    return names if isinstance(names, list) else []


def mark_skip(token, row_id, reason, now):
    note = f"roster-skip:{now[:10]}:{reason}"[:180]
    d1(
        token,
        """UPDATE keywords SET note = ? WHERE id = ? AND status IN ('pending', 'approved')
           AND (items_json IS NULL OR items_json = '' OR
                CASE WHEN json_valid(items_json) THEN json_array_length(items_json) < 10 ELSE 0 END)""",
        [note, row_id],
    )


def citation_note(url, now):
    """The attribution stored on the row; Fandom and wiki.gg content is CC BY-SA."""
    if url.startswith("https://en.wikipedia.org/wiki/"):
        source = "Wikipedia"
    elif FANDOM_URL.match(url):
        source = "Fandom (CC BY-SA)"
    elif WIKI_GG_URL.match(url):
        source = "wiki.gg (CC BY-SA)"
    else:
        raise ValueError("unexpected citation host")
    note = f"Cited from {source}. {url} checked {now[:10]}."
    if len(note) > 500:
        raise ValueError("citation does not fit the note field")
    return note


def is_wiki_fallback_url(url):
    return bool(FANDOM_URL.match(url or "") or WIKI_GG_URL.match(url or ""))


def publish_cited(token, row, names, source, now):
    """Publish a verbatim source-grounded, unranked roster to D1.

    Writes `source = 'cited-extract'` and `Cited from ...` attribution without
    claiming human editorial review (`humanReview` remains pending on the page).
    Never overwrites an existing roster of >= 10 items.
    """
    grounded = grounded_names(source["text"], names)
    if not MIN_NAMES <= len(grounded) <= MAX_NAMES:
        raise ValueError("cited roster must have between 10 and 40 grounded names")
    slug = str(row.get("slug", ""))
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", slug):
        raise ValueError("invalid keyword slug")
    note = citation_note(source["url"], now)
    current = d1(token, "SELECT id, slug, status, items_json FROM keywords WHERE id = ?", [row["id"]])
    if len(current) != 1 or current[0].get("slug") != slug or current[0].get("status") not in ("pending", "approved"):
        raise ValueError("keyword is no longer eligible for cited publication")
    if item_count(current[0].get("items_json")) >= MIN_NAMES:
        raise ValueError("existing public roster is protected")
    items = json.dumps([{"name": name} for name in grounded], ensure_ascii=False)
    d1(
        token,
        """UPDATE keywords
              SET items_json = ?, status = 'approved', approved_at = COALESCE(approved_at, ?),
                  reviewed_at = ?, note = ?, source = 'cited-extract'
            WHERE id = ? AND slug = ? AND status IN ('pending', 'approved')
              AND (items_json IS NULL OR items_json = '' OR
                   CASE WHEN json_valid(items_json) THEN json_array_length(items_json) < 10 ELSE 1 END)""",
        [items, now, now, note, row["id"], slug],
    )
    observed = d1(token, "SELECT status, source, items_json, note FROM keywords WHERE id = ?", [row["id"]])
    if (
        len(observed) != 1
        or observed[0].get("status") != "approved"
        or observed[0].get("source") != "cited-extract"
        or observed[0].get("items_json") != items
        or observed[0].get("note") != note
    ):
        raise RuntimeError("cited publication was not confirmed; reconcile before retrying")
    return {
        "term": row.get("term") or row.get("display_name") or slug,
        "slug": slug,
        "count": len(grounded),
        "url": source["url"],
        "section": source.get("section"),
        "source": "wiki.gg" if WIKI_GG_URL.match(source["url"]) else ("fandom" if FANDOM_URL.match(source["url"]) else "wikipedia"),
    }


def candidate_hash(candidate):
    fields = {key: candidate[key] for key in ("rowId", "slug", "names", "source", "scope")}
    return hashlib.sha256(json.dumps(fields, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode()).hexdigest()


def queue_candidate(row, names, source, now, output_dir):
    """No D1 write: approve-all cannot accidentally publish an unseen roster."""
    citation_note(source["url"], now)  # Enforce the same source-host allowlist.
    slug = str(row.get("slug", ""))
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", slug):
        raise ValueError("invalid candidate slug")
    candidate = {
        "rowId": row["id"], "slug": slug, "names": names,
        "source": {"url": source["url"], "checkedAt": now, "extractSha256": hashlib.sha256(source["text"].encode()).hexdigest()},
        "scope": {"title": source.get("title", ""), "section": source.get("section", "")},
        "review": {"status": "pending", "actorType": "human", "reviewer": None, "reviewedAt": None, "evidence": None},
    }
    candidate["contentHash"] = candidate_hash(candidate)
    directory = Path(output_dir or ROOT / "artifacts" / "content-review" / now[:10]) / "review-candidates"
    directory.mkdir(parents=True, exist_ok=True)
    path = directory / f"{slug}-{candidate['contentHash'][:12]}.json"
    if not path.exists():
        path.write_text(json.dumps(candidate, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return {"path": str(path), "contentHash": candidate["contentHash"], "status": "pending"}


def publish_reviewed(token, candidate):
    """Explicit operator command; the daily collector never calls this path."""
    review = candidate.get("review", {})
    digest = candidate_hash(candidate)
    if candidate.get("contentHash") != digest or review.get("contentHash") != digest:
        raise ValueError("review must bind the unchanged candidate contentHash")
    reviewer = str(review.get("reviewer") or "").strip()
    if (review.get("status") != "approved" or review.get("actorType") != "human"
            or not re.fullmatch(r"[^.\n]{2,80}", reviewer)
            or re.fullmatch(r"(?i:ai|agent|bot|codex|claude|chatgpt|unknown)", reviewer)
            or not str(review.get("evidence") or "").strip()):
        raise ValueError("a named human reviewer and review evidence are required")
    reviewed = str(review.get("reviewedAt") or "")
    try:
        reviewed_time = datetime.fromisoformat(reviewed.replace("Z", "+00:00"))
        checked_time = datetime.fromisoformat(candidate["source"]["checkedAt"].replace("Z", "+00:00"))
        if reviewed_time.tzinfo is None or reviewed_time < checked_time or reviewed_time > datetime.now(timezone.utc):
            raise ValueError("review date must follow the source check and cannot be in the future")
    except (TypeError, KeyError, ValueError) as error:
        raise ValueError("invalid human review date") from error
    names = candidate.get("names", [])
    if not MIN_NAMES <= len(names) <= MAX_NAMES or any(not isinstance(name, str) or not 2 <= len(name) <= 80 for name in names):
        raise ValueError("invalid reviewed roster")
    if len({fold(name) for name in names}) != len(names):
        raise ValueError("reviewed roster contains duplicates")
    note = f"Human reviewed {reviewed} by {reviewer}. " + citation_note(candidate["source"]["url"], candidate["source"]["checkedAt"])
    if len(note) > 500:
        raise ValueError("review and citation do not fit the note field")
    rows = d1(token, "SELECT id, slug, status, items_json FROM keywords WHERE id = ?", [candidate["rowId"]])
    if len(rows) != 1 or rows[0].get("slug") != candidate["slug"] or rows[0].get("status") not in ("pending", "approved"):
        raise ValueError("candidate no longer targets an eligible keyword")
    if len(json.loads(rows[0].get("items_json") or "[]")) >= MIN_NAMES:
        raise ValueError("existing public roster is protected; use a separate editorial change")
    items = json.dumps([{"name": name} for name in names], ensure_ascii=False)
    d1(
        token,
        """UPDATE keywords
              SET items_json = ?, status = 'approved', approved_at = COALESCE(approved_at, ?),
                  reviewed_at = ?, note = ?, source = 'human-reviewed-extract'
            WHERE id = ? AND slug = ? AND status IN ('pending', 'approved')
              AND COALESCE(items_json, '') = ?""",
        [items, reviewed, reviewed, note, candidate["rowId"], candidate["slug"], rows[0].get("items_json") or ""],
    )
    observed = d1(token, "SELECT status, items_json, note FROM keywords WHERE id = ?", [candidate["rowId"]])
    if len(observed) != 1 or observed[0].get("status") != "approved" or observed[0].get("items_json") != items or observed[0].get("note") != note:
        raise RuntimeError("reviewed publication was not confirmed; reconcile before retrying")
    return {"published": candidate["slug"], "contentHash": digest, "reviewer": reviewer, "reviewedAt": reviewed}


def write_summary(directory, payload):
    if not directory:
        return
    path = Path(directory)
    path.mkdir(parents=True, exist_ok=True)
    temporary = path / "summary.json.tmp"
    temporary.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temporary.replace(path / "summary.json")


def extract_names(key, term, source):
    """Ask the model for the roster of one source, reporting failure as data."""
    try:
        proposed = model_names(key, term, source["text"])
    except PermissionError:
        raise
    except (requests.RequestException, ValueError, KeyError, json.JSONDecodeError) as error:
        status = getattr(getattr(error, "response", None), "status_code", None)
        return {
            "names": [],
            "reason": f"model-http-{status}" if status else f"model-{type(error).__name__}",
            "rejected": isinstance(error, ValueError) and MODEL in str(error),
        }
    return {"names": grounded_names(source["text"], proposed), "reason": None, "rejected": False}


def run(args):
    token = os.environ.get("CLOUDFLARE_API_TOKEN") or ""
    key = os.environ.get("DEEPSEEK_API_KEY") or ""
    if not token:
        raise RuntimeError("Missing CLOUDFLARE_API_TOKEN")
    if not args.dry_run and not key:
        raise RuntimeError("Missing DEEPSEEK_API_KEY")
    allow_backfill = bool(getattr(args, "allow_backfill", False))
    publish_cited_flag = bool(getattr(args, "publish_cited", False))
    max_limit = 50 if allow_backfill else PAGE_CAP
    limit = min(max_limit, max(0, args.limit))
    scan_cap = max(limit, int(getattr(args, "scan_cap", SCAN_CAP) or SCAN_CAP))
    # Approved-but-empty rows are the backlog: the queue is drained, so a
    # `status = 'pending'` selection finds nothing and the stage never runs.
    rows = d1(
        token,
        """SELECT id, slug, term, display_name, trend_score, items_json, note
             FROM keywords
            WHERE status IN ('pending', 'approved')
            ORDER BY trend_score DESC, first_seen_at ASC
            LIMIT 400""",
        [],
    )
    today = datetime.now(timezone.utc).date()
    excluded = set(curated_slugs(ROOT)) | curation_managed_slugs(ROOT)
    # Scan past terms that have no roster so a run can still reach its page
    # target; most Trends terms have no Wikipedia source at all.
    scanned = eligible(rows, excluded, today, scan_cap)
    chosen = scanned[:scan_cap]
    outcome = {"ok": True, "dryRun": args.dry_run, "publishCited": publish_cited_flag, "model": MODEL, "limit": limit, "candidates": len(chosen), "published": [], "pendingReview": [], "skipped": []}
    if args.dry_run:
        outcome["terms"] = [row.get("term") for row in chosen]
        return outcome
    now = datetime.now(timezone.utc).isoformat()
    # The Fandom/wiki.gg fallback is the expensive path, so keep it bounded.
    started = time.monotonic()
    fandom_cap = max(FANDOM_CAP, scan_cap) if allow_backfill else FANDOM_CAP
    fandom_budget = 600.0 if allow_backfill else FANDOM_BUDGET
    fandom_tries = 0
    model_rejected = 0
    model_attempts = 0
    for row in chosen:
        completed = len(outcome["published"]) if publish_cited_flag else len(outcome["pendingReview"])
        if completed >= limit:
            break
        term = row.get("term") or row.get("display_name") or ""
        if not subject_is_usable(search_subject(term)):
            mark_skip(token, row["id"], "broad-term", now)
            outcome["skipped"].append({"term": term, "reason": "broad-term"})
            continue
        try:
            source = best_source(term)
        except requests.RequestException:
            outcome["skipped"].append({"term": term, "reason": "wikipedia-unavailable"})
            continue
        if source and source.get("rejected"):
            reason = source["rejected"]
            source = None
            if fandom_tries < fandom_cap and time.monotonic() - started < fandom_budget:
                fandom_tries += 1
                try:
                    source = fandom_source(search_subject(term))
                except requests.RequestException:
                    source = None
            if not source:
                mark_skip(token, row["id"], reason, now)
                outcome["skipped"].append({"term": term, "reason": reason})
                continue
        if not source:
            mark_skip(token, row["id"], "short-extract", now)
            outcome["skipped"].append({"term": term, "reason": "short-extract"})
            continue
        model_attempts += 1
        attempt = extract_names(key, term, source)
        if attempt["rejected"]:
            model_rejected += 1
        if attempt["reason"]:
            outcome["skipped"].append({"term": term, "reason": attempt["reason"]})
            continue
        names = attempt["names"]
        # A Wikipedia article often has a "Gameplay" or "Downloadable content"
        # section and no roster, so the model answers with nothing even though
        # the game's own wiki lists every character. Without this second try
        # those terms are skipped as `named-0` and the Fandom/wiki.gg parser
        # never runs.
        if (
            len(names) < MIN_NAMES
            and not is_wiki_fallback_url(source["url"])
            and fandom_tries < fandom_cap
            and time.monotonic() - started < fandom_budget
        ):
            fandom_tries += 1
            try:
                fallback = fandom_source(search_subject(term))
            except requests.RequestException:
                fallback = None
            if fallback:
                model_attempts += 1
                second = extract_names(key, term, fallback)
                if second["rejected"]:
                    model_rejected += 1
                if not second["reason"] and len(second["names"]) > len(names):
                    source = fallback
                    names = second["names"]
        if len(names) < MIN_NAMES:
            mark_skip(token, row["id"], f"named-{len(names)}", now)
            outcome["skipped"].append({"term": term, "reason": f"named-{len(names)}", "url": source["url"]})
            continue
        if publish_cited_flag:
            published = publish_cited(token, row, names, source, now)
            outcome["published"].append(published)
        else:
            review = queue_candidate(row, names, source, now, args.output_dir)
            outcome["pendingReview"].append({
                "term": term,
                "slug": row.get("slug"),
                "count": len(names),
                "url": source["url"],
                "section": source.get("section"),
                "source": "wiki.gg" if WIKI_GG_URL.match(source["url"]) else ("fandom" if FANDOM_URL.match(source["url"]) else "wikipedia"),
                "review": review,
            })
    if model_attempts and model_rejected == model_attempts:
        raise RuntimeError(f"DeepSeek rejected every {MODEL} request")
    return outcome


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output-dir")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--publish-cited", action="store_true", help="Publish verbatim source-grounded unranked rosters (editorial review remains pending)")
    parser.add_argument("--allow-backfill", action="store_true", help="Allow bounded backfill limits above the default two-page scheduled cap")
    parser.add_argument("--scan-cap", type=int, default=SCAN_CAP)
    parser.add_argument("--limit", type=int, default=PAGE_CAP)
    parser.add_argument("--publish-reviewed", help="Explicitly import one unchanged candidate with a completed human review record")
    args = parser.parse_args()
    if args.dry_run and args.publish_reviewed:
        parser.error("--dry-run cannot be combined with --publish-reviewed")
    if args.dry_run and args.publish_cited:
        parser.error("--dry-run cannot be combined with --publish-cited")
    if args.publish_cited and args.publish_reviewed:
        parser.error("--publish-cited cannot be combined with --publish-reviewed")
    if (args.publish_cited or args.publish_reviewed) and os.environ.get("TIERLIST_GROWTH_PUBLISH") != "1":
        payload = {
            "ok": False,
            "published": [],
            "error": "New pages are off since 2026-11-26. Set TIERLIST_GROWTH_PUBLISH=1 to publish again.",
        }
        write_summary(args.output_dir, payload)
        print(json.dumps(payload), flush=True)
        return 1
    try:
        if args.publish_reviewed:
            token = os.environ.get("CLOUDFLARE_API_TOKEN") or ""
            if not token:
                raise RuntimeError("Missing CLOUDFLARE_API_TOKEN")
            candidate = json.loads(Path(args.publish_reviewed).read_text(encoding="utf-8"))
            outcome = {"ok": True, **publish_reviewed(token, candidate)}
        else:
            outcome = run(args)
    except (RuntimeError, PermissionError, ValueError, KeyError) as error:
        payload = {"ok": False, "error": str(error)}
        write_summary(args.output_dir, payload)
        print(json.dumps(payload), flush=True)
        return 1
    write_summary(args.output_dir, outcome)
    print(json.dumps(outcome), flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
