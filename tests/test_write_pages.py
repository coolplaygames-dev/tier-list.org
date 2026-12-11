import json
import os
import unittest
from datetime import date
from pathlib import Path
from types import SimpleNamespace
from tempfile import TemporaryDirectory
from unittest.mock import patch

import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts/growth"))
import write_pages


class WritePagesTest(unittest.TestCase):
    def test_names_must_occur_in_the_extract(self):
        text = "The party includes Aria, Borin, and Cira. Aria leads."
        self.assertEqual(write_pages.grounded_names(text, ["Aria", "Invented Hero", "aria", "Borin", "Cira"]), ["Aria", "Borin", "Cira"])

    def test_short_and_long_names_are_dropped(self):
        text = "A " + ("x" * 90)
        self.assertEqual(write_pages.grounded_names(text, ["A", "x" * 90, {"name": "Aria"}]), [])

    def test_editorial_rows_and_fresh_skips_stay_queued(self):
        rows = [
            {"slug": "hand-made", "term": "hand made", "items_json": "[]", "note": ""},
            {"slug": "recent", "term": "recent skip", "items_json": "[]", "note": "roster-skip:2026-11-04:named-2"},
            {"slug": "noted", "term": "human note", "items_json": "[]", "note": "waiting on a source"},
            {"slug": "ready", "term": "ready term", "items_json": "[]", "note": ""},
            {"slug": "full", "term": "already full", "items_json": json_names(10), "note": ""},
            {"slug": "old-skip", "term": "old skip", "items_json": "", "note": "roster-skip:2026-10-01:named-1"},
        ]
        chosen = write_pages.eligible(rows, {"hand-made"}, date(2026, 11, 4), 2)
        self.assertEqual([row["slug"] for row in chosen], ["ready", "old-skip"])

    def test_a_missing_source_is_retried_tomorrow_not_next_week(self):
        """Launch-day terms have no wiki yet; a week-long freeze misses the window."""
        today = date(2026, 11, 4)
        for reason in ("no-source", "short-extract", "not-a-roster", "wikipedia-unavailable", "named-3"):
            self.assertFalse(write_pages.skip_is_fresh(f"roster-skip:2026-11-03:{reason}", today), reason)
        self.assertTrue(write_pages.skip_is_fresh("roster-skip:2026-11-04:no-source", today))

    def test_a_retried_term_never_holds_a_slot_ahead_of_an_untried_one(self):
        today = date(2026, 11, 4)
        rows = [
            {"slug": "retried", "term": "retried", "items_json": "", "note": "roster-skip:2026-11-01:no-source"},
            {"slug": "fresh", "term": "fresh", "items_json": "", "note": ""},
            {"slug": "retried-2", "term": "retried 2", "items_json": "", "note": "roster-skip:2026-11-02:named-1"},
        ]
        chosen = write_pages.eligible(rows, set(), today, 2)
        self.assertEqual([row["slug"] for row in chosen], ["fresh", "retried"])

    def test_a_wrong_subject_keeps_the_week_long_freeze(self):
        today = date(2026, 11, 4)
        for reason in ("broad-term", "not-a-work"):
            self.assertTrue(write_pages.skip_is_fresh(f"roster-skip:2026-11-01:{reason}", today), reason)
        self.assertFalse(write_pages.skip_is_fresh("roster-skip:2026-10-27:broad-term", today))

    def test_cap_cannot_exceed_two(self):
        rows = [{"slug": f"s{i}", "term": f"t{i}", "items_json": "", "note": ""} for i in range(5)]
        self.assertEqual(len(write_pages.eligible(rows, set(), date(2026, 11, 4), 2)), 2)

    def test_subject_drops_a_leading_or_trailing_tier_list(self):
        self.assertEqual(write_pages.search_subject("One Piece tier list"), "One Piece")
        self.assertEqual(write_pages.search_subject("tier list cameraman tower defense"), "cameraman tower defense")

    def test_model_call_disables_thinking_so_the_json_budget_is_not_spent_reasoning(self):
        reply = SimpleNamespace(status_code=200, raise_for_status=lambda: None, json=lambda: {"choices": [{"finish_reason": "stop", "message": {"content": '{"names": ["Aria"]}'}}]})
        with patch("write_pages.requests.post", return_value=reply) as post:
            self.assertEqual(write_pages.model_names("test-key", "tier list x", "Aria Borin"), ["Aria"])
        self.assertEqual(post.call_args.kwargs["json"]["thinking"], {"type": "disabled"})
        self.assertEqual(post.call_args.kwargs["json"]["response_format"], {"type": "json_object"})

    def test_truncated_model_output_fails_loudly_instead_of_publishing(self):
        reply = SimpleNamespace(status_code=200, raise_for_status=lambda: None, json=lambda: {"choices": [{"finish_reason": "length", "message": {"content": ""}}]})
        with patch("write_pages.requests.post", return_value=reply):
            with self.assertRaises(ValueError):
                write_pages.model_names("test-key", "tier list x", "Aria Borin")

    def test_a_single_generic_word_is_not_a_page(self):
        self.assertFalse(write_pages.subject_is_usable(write_pages.search_subject("tier list forever")))
        self.assertFalse(write_pages.subject_is_usable(write_pages.search_subject("tier list game")))
        self.assertFalse(write_pages.subject_is_usable(write_pages.search_subject("tier list anime")))
        self.assertTrue(write_pages.subject_is_usable("cameraman tower defense"))
        self.assertTrue(write_pages.title_matches("brawl star", "Brawl Stars"))
        self.assertFalse(write_pages.title_matches("brawl star", "Star Wars"))

    def test_every_subject_token_must_appear_in_the_title(self):
        self.assertTrue(write_pages.title_matches("battle cat", "The Battle Cats"))
        self.assertFalse(write_pages.title_matches("kof legend", "Mobile Legends: Bang Bang"))

    def test_entity_score_prefers_a_work_over_a_character_or_album(self):
        self.assertEqual(write_pages.entity_score("2018 video game", "Brawl Stars"), 2)
        self.assertEqual(write_pages.entity_score("American media franchise", "Masters of the Universe"), 2)
        self.assertEqual(write_pages.entity_score("Fictional character from Masters of the Universe", "Battle Cat"), -2)
        self.assertEqual(write_pages.entity_score("Fictional character in a video game", "Venti (Genshin Impact)"), -2)
        self.assertEqual(write_pages.entity_score("2017 studio album by Robert Plant", "Carry Fire"), -2)
        self.assertEqual(write_pages.entity_score("Group of fictional characters", "List of He-Man characters"), 0)

    def test_roster_precheck_rejects_a_lead_without_a_roster(self):
        lead = "The Battle Cats is a free-to-play tower defense video game developed and published by PONOS Corporation for iOS and Android."
        self.assertEqual(write_pages.roster_precheck("The Battle Cats", lead), (False, "not-a-roster"))
        roster = "The game features characters such as Aria, Borin, Cira, Doran, Elyn, Fenn, Gwyn, Hale, Ivo, Jorun and Kai."
        self.assertEqual(write_pages.roster_precheck("Some Game", roster), (True, ""))

    def test_best_source_skips_a_same_named_character_page(self):
        roster = "The game features characters such as Aria, Borin, Cira, Doran, Elyn, Fenn, Gwyn, Hale, Ivo, Jorun and Kai. " + "Each chapter adds more of them over time. " * 30
        candidates = [
            {"title": "Battle Cat", "description": "Fictional character from Masters of the Universe", "url": "https://en.wikipedia.org/wiki/Battle_Cat"},
            {"title": "The Battle Cats", "description": "2012 video game", "url": "https://en.wikipedia.org/wiki/The_Battle_Cats"},
        ]
        with patch.object(write_pages, "wiki_candidates", return_value=candidates), patch.object(write_pages, "wiki_extract", return_value=roster):
            source = write_pages.best_source("tier list battle cat")
        self.assertEqual(source["title"], "The Battle Cats")

    def test_full_article_is_fetched_without_exchars(self):
        reply = SimpleNamespace(status_code=200, raise_for_status=lambda: None, json=lambda: {"query": {"pages": {"1": {"extract": "== Characters ==\nAria Borin"}}}})
        with patch("write_pages.requests.get", return_value=reply) as get:
            text = write_pages.wiki_extract("Some Game")
        self.assertIn("Aria", text)
        self.assertNotIn("exchars", get.call_args.kwargs["params"])

    def test_text_chunks_splits_on_headings_and_keeps_the_lead(self):
        text = "Lead sentence.\n== Characters ==\nAria, Borin.\n== Reception ==\nPraise."
        chunks = write_pages.text_chunks(text)
        self.assertEqual([heading for heading, _ in chunks], ["", "Characters", "Reception"])
        self.assertIn("Aria", chunks[1][1])

    def test_roster_text_prefers_a_character_section_over_prose(self):
        roster = "The game features characters such as " + ", ".join(f"Name{i}" for i in range(60)) + "."
        prose = "Critics praised it. " + " ".join(f"Studio{i} reviewed it." for i in range(30))
        text = f"Lead.\n== Reception ==\n{prose}\n== Characters ==\n{roster}"
        picked = write_pages.roster_text("Some Game", text)
        self.assertEqual(picked["heading"], "Characters")

    def test_list_articles_join_their_roster_sections(self):
        first = "== Mondstadt ==\n" + " ".join(f"Alpha{i} is a character." for i in range(25))
        second = "== Liyue ==\n" + " ".join(f"Beta{i} is a character." for i in range(25))
        picked = write_pages.roster_text("List of Some Game characters", first + "\n" + second)
        self.assertIn("Alpha0", picked["text"])
        self.assertIn("Beta0", picked["text"])

    def test_accents_do_not_block_a_title_match(self):
        self.assertTrue(write_pages.title_matches("pokemon unite", "Pokémon Unite"))

    def test_best_source_pools_extra_searches_so_the_list_article_wins(self):
        game = {"title": "Some Game", "description": "2020 video game", "url": "https://en.wikipedia.org/wiki/Some_Game"}
        listing = {"title": "List of Some Game characters", "description": "Characters in 2020 video game", "url": "https://en.wikipedia.org/wiki/List_of_Some_Game_characters"}

        def candidates(query):
            return [game] if query == "some game" else [listing, game]

        board = "== Characters ==\n" + " ".join(f"Name{i} is a character." for i in range(45))

        def extract(title):
            return "A short article." if title == "Some Game" else board

        with patch.object(write_pages, "wiki_candidates", side_effect=candidates), patch.object(write_pages, "wiki_extract", side_effect=extract):
            source = write_pages.best_source("tier list some game")
        self.assertEqual(source["title"], "List of Some Game characters")

    def test_best_source_reports_why_a_term_is_skipped(self):
        with patch.object(write_pages, "wiki_candidates", return_value=[
            {"title": "Battle Cat", "description": "Fictional character from Masters of the Universe", "url": "https://en.wikipedia.org/wiki/Battle_Cat"},
        ]):
            self.assertEqual(write_pages.best_source("tier list battle cat"), {"rejected": "not-a-work"})


ROSTER_NAMES = ["Aria", "Borin", "Cira", "Doran", "Elyn", "Fenn", "Gwyn", "Hale", "Ivo", "Jorun", "Kai"]


def table(names, headers="Name !! Nickname !! Type !! Feature", extra=""):
    rows = "\n|-\n".join(f"| [[{name}]] || Scamp || Tank || Takes damage" for name in names)
    return "{| class=\"wikitable\"\n! " + headers + "\n|-\n" + rows + "\n" + extra + "|}"


def rendered_table(names, header="Name"):
    """The same roster after the wiki renders a wikitable to HTML."""
    rows = "".join(
        f'<tr><td><img src="{name.lower()}.png"></td>'
        f'<td><a href="/wiki/{name}" title="{name}">{name}</a></td>'
        f"<td>Tank</td></tr>"
        for name in names
    )
    return (
        '<table class="wikitable"><tbody>'
        f"<tr><th>Portrait</th><th>{header}</th><th>Role</th></tr>"
        f"{rows}</tbody></table>"
    )


def rendered_gallery(names):
    """The shape a wiki uses when the roster is a gallery, not a table."""
    return "".join(
        f'<li class="gallerybox" style="width:150px"><div class="thumb">'
        f'<a href="/wiki/{name}" title="{name}"><img src="{name.lower()}.png"></a></div>'
        f'<div class="gallerytext">{name}</div></li>'
        for name in names
    )


class FandomTableTest(unittest.TestCase):
    def test_the_name_column_is_read_and_the_nickname_and_type_columns_are_not(self):
        names = write_pages.table_names(table(ROSTER_NAMES))
        self.assertEqual(names, ROSTER_NAMES)
        self.assertNotIn("Scamp", names)
        self.assertNotIn("Tank", names)

    def test_a_table_without_a_name_column_yields_nothing(self):
        self.assertEqual(write_pages.table_names(table(ROSTER_NAMES, headers="Type !! Feature")), [])

    def test_stat_and_placeholder_cells_are_not_names(self):
        junk = ["TBD", "N/A", "UR", "hp 120", "unknown", "none"]
        self.assertEqual(write_pages.table_names(table(ROSTER_NAMES[:10] + junk)), ROSTER_NAMES[:10])

    def test_a_link_display_text_wins_over_the_target(self):
        block = "{| class=\"wikitable\"\n! Name\n|-\n| [[Charlie|Carlie]]\n|}"
        self.assertEqual(write_pages.table_names(block), ["Carlie"])

    def test_the_fallback_uses_the_wikis_roster_page(self):
        def search(wiki, query, limit=5):
            return ["Some Game"] if query == "some game" else ["Some Game Characters"]

        with patch.object(write_pages, "fandom_search", side_effect=search), patch.object(write_pages, "fandom_sitename", return_value="Some Game Wiki"), patch.object(write_pages, "fandom_wikitext", return_value=table(ROSTER_NAMES)):
            source = write_pages.fandom_source("some game")
        self.assertEqual(source["url"], "https://somegame.fandom.com/wiki/Some_Game_Characters")
        self.assertEqual(source["names"], len(ROSTER_NAMES))
        self.assertIn("Roster: Aria", source["text"])

    def test_a_gallery_on_a_roster_page_names_its_characters(self):
        raw = "<gallery spacing=\"small\">\nStorm thumb.png|link=Storm|'''[[Storm]]'''\nMagik thumb.png|link=Magik|'''[[Magik]]'''\n</gallery>"
        self.assertEqual(write_pages.gallery_names(raw), ["Storm", "Magik"])

    def test_a_gallery_line_without_a_link_is_not_guessed_from_its_file_name(self):
        raw = "<gallery>\nMHD-char01.png|My Airu\nMHD-char02.png\n</gallery>"
        self.assertEqual(write_pages.gallery_names(raw), [])

    def test_a_gallery_only_counts_on_a_page_titled_as_a_roster(self):
        raw = "<gallery>\n" + "\n".join(f"{name} thumb.png|link={name}|'''[[{name}]]'''" for name in ROSTER_NAMES) + "\n</gallery>"
        self.assertIsNone(write_pages.fandom_chunk("Some Game", raw))
        self.assertEqual(write_pages.fandom_chunk("Characters", raw)["names"], len(ROSTER_NAMES))

    def test_the_rendered_name_column_is_read_past_a_portrait_column(self):
        names = write_pages.html_table_names(rendered_table(ROSTER_NAMES))
        self.assertEqual(names, ROSTER_NAMES)
        self.assertNotIn("Tank", names)

    def test_a_rendered_table_without_a_name_header_yields_nothing(self):
        self.assertEqual(write_pages.html_table_names(rendered_table(ROSTER_NAMES, header="Role")), [])

    def test_a_rendered_gallery_names_its_characters_only_on_a_roster_page(self):
        markup = rendered_gallery(ROSTER_NAMES)
        self.assertEqual(write_pages.html_gallery_names(markup), ROSTER_NAMES)
        self.assertIsNone(write_pages.fandom_html_chunk("Some Game", markup))
        self.assertEqual(write_pages.fandom_html_chunk("Characters", markup)["names"], len(ROSTER_NAMES))

    def test_a_rendered_table_below_ten_names_is_not_a_roster(self):
        self.assertIsNone(write_pages.fandom_html_chunk("Characters", rendered_table(ROSTER_NAMES[:5])))
        self.assertEqual(write_pages.fandom_html_chunk("Characters", rendered_table(ROSTER_NAMES))["names"], len(ROSTER_NAMES))

    def test_a_redirected_roster_title_is_followed_instead_of_read_as_a_stub(self):
        # genshin.fandom.com/wiki/Characters redirects to /wiki/Character. Without
        # `redirects=1` the API answers with the 999-character redirect notice and
        # the generator records `named-0` for a page it never actually read.
        response = SimpleNamespace(
            status_code=200,
            raise_for_status=lambda: None,
            json=lambda: {"parse": {"text": "<table></table>"}},
        )
        with patch.object(write_pages.requests, "get", return_value=response) as get:
            write_pages.fandom_rendered("Characters", "genshin.fandom.com")
        self.assertEqual(get.call_args.kwargs["params"].get("redirects"), 1)

    def test_a_dpl_rendered_roster_is_read_when_the_wikitext_has_no_table(self):
        dpl = "There are currently 11 playable characters.\n{{#dpl:category=Playable characters|format=,}}"

        def search(wiki, query, limit=5):
            return ["Some Game"] if query == "some game" else ["Some Game Characters"]

        with patch.object(write_pages, "fandom_search", side_effect=search), \
                patch.object(write_pages, "fandom_sitename", return_value="Some Game Wiki"), \
                patch.object(write_pages, "fandom_wikitext", return_value=dpl), \
                patch.object(write_pages, "fandom_rendered", return_value=rendered_table(ROSTER_NAMES)) as rendered:
            source = write_pages.fandom_source("some game")
        self.assertEqual(source["names"], len(ROSTER_NAMES))
        self.assertIn("Roster: Aria", source["text"])
        rendered.assert_called()

    def test_a_wikipedia_page_without_a_roster_falls_back_to_the_games_wiki(self):
        rows = [{
            "id": 1, "slug": "clash-royale", "term": "tier list clash royale",
            "display_name": "Clash Royale", "trend_score": 90, "items_json": "", "note": "",
        }]
        wiki = {
            "text": "Clash Royale is a game about towers.",
            "url": "https://en.wikipedia.org/wiki/Clash_Royale",
            "section": "Gameplay",
        }
        fandom = {
            "text": "Roster: " + ", ".join(ROSTER_NAMES),
            "names": len(ROSTER_NAMES),
            "url": "https://clashroyale.fandom.com/wiki/Heroes",
            "section": "Heroes",
        }

        def fake_d1(token, sql, params):
            if sql.lstrip().startswith("SELECT"):
                return rows
            return []

        def fake_model(key, term, text):
            return ROSTER_NAMES if text.startswith("Roster:") else []

        args = SimpleNamespace(dry_run=False, limit=2, output_dir=None)
        with patch.dict("os.environ", {"CLOUDFLARE_API_TOKEN": "t", "DEEPSEEK_API_KEY": "k"}), \
                patch.object(write_pages, "d1", side_effect=fake_d1), \
                patch.object(write_pages, "curated_slugs", return_value=set()), \
                patch.object(write_pages, "best_source", return_value=wiki), \
                patch.object(write_pages, "fandom_source", return_value=fandom), \
                patch.object(write_pages, "model_names", side_effect=fake_model), \
                patch.object(write_pages, "queue_candidate", return_value={"status": "pending", "path": "fixture.json", "contentHash": "fixture"}) as queue:
            outcome = write_pages.run(args)
        self.assertEqual(outcome["published"], [])
        self.assertEqual(len(outcome["pendingReview"]), 1)
        self.assertEqual(outcome["pendingReview"][0]["source"], "fandom")
        self.assertEqual(outcome["pendingReview"][0]["count"], len(ROSTER_NAMES))
        queue.assert_called_once()

    def test_the_fallback_ignores_a_wiki_about_another_subject(self):
        with patch.object(write_pages, "fandom_search", return_value=["Some Other Thing"]), patch.object(write_pages, "fandom_wikitext") as wikitext:
            self.assertIsNone(write_pages.fandom_source("some game"))
        wikitext.assert_not_called()

    def test_the_fallback_refuses_a_page_of_navigation_links(self):
        def search(wiki, query, limit=5):
            return ["Some Game"] if query == "some game" else ["Some Game Characters"]

        with patch.object(write_pages, "fandom_search", side_effect=search), patch.object(write_pages, "fandom_sitename", return_value="Some Game Wiki"), patch.object(write_pages, "fandom_wikitext", return_value="Important articles\n[[Aria]] [[Borin]]"):
            self.assertIsNone(write_pages.fandom_source("some game"))

    def test_a_franchise_wiki_cannot_lend_another_games_roster(self):
        def search(wiki, query, limit=5):
            if query == "final fantasy resonance visions":
                return ["Final Fantasy Resonance visions"]
            return ["Final Fantasy XIV characters"]

        with patch.object(write_pages, "fandom_search", side_effect=search), \
                patch.object(write_pages, "fandom_sitename", return_value="Final Fantasy Wiki"), \
                patch.object(write_pages, "fandom_wikitext", return_value=table(ROSTER_NAMES)) as wikitext:
            source = write_pages.fandom_source("final fantasy resonance visions")
        self.assertEqual([call.args[1] for call in wikitext.call_args_list], ["Final Fantasy Resonance visions"])
        self.assertTrue(source["url"].endswith("/wiki/Final_Fantasy_Resonance_visions"))

    def test_a_fandom_citation_names_its_licence(self):
        note = write_pages.citation_note("https://lastwar.fandom.com/wiki/Heroes", "2026-11-05T00:00:00+00:00")
        self.assertIn("Fandom (CC BY-SA)", note)
        self.assertIn("https://lastwar.fandom.com/wiki/Heroes", note)
        with self.assertRaises(ValueError):
            write_pages.citation_note("https://example.com/roster", "2026-11-05T00:00:00+00:00")

    def test_the_wiki_subdomain_is_guessed_from_the_term(self):
        self.assertEqual(write_pages.fandom_slugs("last war survival"), ["lastwarsurvival", "last-war-survival", "lastwar"])


def json_names(count):
    import json
    return json.dumps([{"name": f"Item {i}"} for i in range(count)])


class ContentReviewGateTest(unittest.TestCase):
    def test_dry_run_cannot_enter_the_publication_path(self):
        with patch.object(sys, "argv", ["write_pages.py", "--dry-run", "--publish-reviewed", "fixture.json"]), \
                patch.object(sys, "stderr"), \
                patch.object(write_pages.Path, "read_text") as read_candidate, \
                patch.object(write_pages, "publish_reviewed") as publish, \
                patch.object(write_pages, "run") as collect:
            with self.assertRaises(SystemExit) as result:
                write_pages.main()
        self.assertEqual(result.exception.code, 2)
        read_candidate.assert_not_called()
        publish.assert_not_called()
        collect.assert_not_called()

    def candidate(self):
        candidate = {
            "rowId": 7, "slug": "review-fixture", "names": ROSTER_NAMES,
            "source": {"url": "https://example.fandom.com/wiki/Characters", "checkedAt": "2025-01-01T00:00:00+00:00", "extractSha256": "fixture"},
            "scope": {"title": "Review fixture", "section": "Characters"},
            "review": {"status": "pending"},
        }
        candidate["contentHash"] = write_pages.candidate_hash(candidate)
        return candidate

    def approved_fixture(self):
        candidate = self.candidate()
        candidate["review"] = {"status": "approved", "actorType": "human", "reviewer": "Review fixture", "reviewedAt": "2025-01-02T00:00:00+00:00", "evidence": "Test fixture only, not a real editorial approval", "contentHash": candidate["contentHash"]}
        return candidate

    def test_scan_failure_does_not_advance_review_time_or_overwrite_a_public_roster(self):
        with patch.object(write_pages, "d1") as db:
            write_pages.mark_skip("fixture", 7, "no-source", "2025-01-01T00:00:00Z")
        sql = db.call_args.args[1]
        self.assertNotIn("reviewed_at", sql)
        self.assertIn("json_array_length(items_json) < 10", sql)

    def test_candidate_is_local_and_does_not_publish_through_approve_all(self):
        with TemporaryDirectory() as directory, patch.object(write_pages, "d1") as db:
            result = write_pages.queue_candidate({"id": 7, "slug": "review-fixture"}, ROSTER_NAMES, {"url": "https://example.fandom.com/wiki/Characters", "text": "Roster: " + ", ".join(ROSTER_NAMES)}, "2025-01-01T00:00:00+00:00", directory)
            saved = json.loads(Path(result["path"]).read_text())
            self.assertEqual(saved["review"]["status"], "pending")
            self.assertEqual(saved["contentHash"], write_pages.candidate_hash(saved))
            self.assertNotIn("text", saved["source"])
            db.assert_not_called()

    def test_pending_and_modified_candidates_cannot_be_published(self):
        with patch.object(write_pages, "d1") as db:
            with self.assertRaises(ValueError):
                write_pages.publish_reviewed("fixture", self.candidate())
            modified = self.approved_fixture()
            modified["names"] = modified["names"] + ["Unreviewed"]
            with self.assertRaises(ValueError):
                write_pages.publish_reviewed("fixture", modified)
            db.assert_not_called()

    def test_existing_published_roster_is_never_overwritten(self):
        rows = [{"id": 7, "slug": "review-fixture", "status": "approved", "items_json": json_names(10)}]
        with patch.object(write_pages, "d1", return_value=rows) as db:
            with self.assertRaisesRegex(ValueError, "protected"):
                write_pages.publish_reviewed("fixture", self.approved_fixture())
            self.assertEqual(db.call_count, 1)

    def test_reviewed_import_verifies_its_exact_write_and_guards_concurrent_changes(self):
        candidate = self.approved_fixture()
        written = {}
        def db(token, sql, params):
            if sql.startswith("SELECT id"):
                return [{"id": 7, "slug": "review-fixture", "status": "pending", "items_json": ""}]
            if "UPDATE keywords" in sql:
                self.assertIn("COALESCE(items_json, '') = ?", sql)
                written.update(status="approved", items_json=params[0], note=params[3])
                return []
            return [written]
        with patch.object(write_pages, "d1", side_effect=db):
            result = write_pages.publish_reviewed("fixture", candidate)
        self.assertEqual(result["published"], "review-fixture")
        self.assertIn("Human reviewed", written["note"])

    def test_dedicated_wiki_sitename_unlocks_category_roster_even_when_search_misses_game_title(self):
        with patch.object(write_pages, "fandom_search", return_value=["Story Appearances"]), \
                patch.object(write_pages, "fandom_sitename", return_value="Path To Nowhere Wiki"), \
                patch.object(write_pages, "fandom_categories", return_value=[("Sinners", 80), ("Image stubs", 40)]), \
                patch.object(write_pages, "fandom_category_members", return_value=ROSTER_NAMES):
            source = write_pages.fandom_source("path to nowhere")
        self.assertEqual(source["url"], "https://pathtonowhere.fandom.com/wiki/Category:Sinners")
        self.assertEqual(source["names"], len(ROSTER_NAMES))
        self.assertIn("Roster: Aria", source["text"])

    def test_topic_qualified_query_prefers_matching_category_over_main_article_table(self):
        with patch.object(write_pages, "fandom_search", return_value=["Dead by Daylight"]), \
                patch.object(write_pages, "fandom_sitename", return_value="Dead by Daylight Wiki"), \
                patch.object(write_pages, "fandom_categories", return_value=[("Perks", 290), ("Survivors", 47)]), \
                patch.object(write_pages, "fandom_category_members", return_value=ROSTER_NAMES), \
                patch.object(write_pages, "fandom_wikitext") as wikitext:
            source = write_pages.fandom_source("dbd perk")
        self.assertEqual(source["url"], "https://deadbydaylight.fandom.com/wiki/Category:Perks")
        self.assertEqual(source["names"], len(ROSTER_NAMES))
        wikitext.assert_not_called()

    def test_wiki_gg_citation_is_accepted_and_lookalike_host_rejected(self):
        note = write_pages.citation_note("https://pathtonowhere.wiki.gg/wiki/Category:Sinners", "2026-11-23T00:00:00+00:00")
        self.assertIn("wiki.gg (CC BY-SA)", note)
        with self.assertRaises(ValueError):
            write_pages.citation_note("https://pathtonowhere.wiki.gg.invalid/wiki/Sinners", "2026-11-23T00:00:00+00:00")

    def test_publish_cited_writes_unranked_grounded_roster_without_fake_human_review(self):
        written = {}

        def db(token, sql, params):
            if sql.startswith("SELECT id"):
                return [{"id": 9, "slug": "tower-of-fantasy", "status": "approved", "items_json": ""}]
            if "UPDATE keywords" in sql:
                self.assertIn("source = 'cited-extract'", sql)
                written.update(status="approved", source="cited-extract", items_json=params[0], note=params[3])
                return []
            return [written]

        source = {
            "url": "https://toweroffantasy.fandom.com/wiki/Category:Simulacra",
            "text": "Roster: " + ", ".join(ROSTER_NAMES),
            "section": "Category:Simulacra",
        }
        with patch.object(write_pages, "d1", side_effect=db):
            result = write_pages.publish_cited("fixture", {"id": 9, "slug": "tower-of-fantasy", "term": "tier list tower of fantasy"}, ROSTER_NAMES + ["Hallucinated"], source, "2026-11-23T02:00:00+00:00")
        self.assertEqual(result["slug"], "tower-of-fantasy")
        self.assertEqual(result["count"], len(ROSTER_NAMES))
        self.assertNotIn("Human reviewed", written["note"])
        self.assertIn("Cited from Fandom (CC BY-SA)", written["note"])
        self.assertNotIn("Hallucinated", written["items_json"])

    def test_publish_cited_refuses_while_new_pages_are_frozen(self):
        with patch.object(sys, "argv", ["write_pages.py", "--publish-cited"]), patch.dict(os.environ, {"TIERLIST_GROWTH_PUBLISH": ""}):
            self.assertEqual(write_pages.main(), 1)

    def test_publish_cited_refuses_to_combine_with_dry_run_or_publish_reviewed(self):
        for argv in (
            ["write_pages.py", "--dry-run", "--publish-cited"],
            ["write_pages.py", "--publish-cited", "--publish-reviewed", "fixture.json"],
        ):
            with self.subTest(argv=argv), patch.object(sys, "argv", argv), patch.object(sys, "stderr"):
                with self.assertRaises(SystemExit) as result:
                    write_pages.main()
            self.assertEqual(result.exception.code, 2)


if __name__ == "__main__":
    unittest.main()
