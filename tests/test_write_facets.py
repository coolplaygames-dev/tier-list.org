"""The facet harvester may only report what a wiki page actually prints."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts" / "growth"))
import write_facets  # noqa: E402


def table(headers, rows):
    head = "".join(f"<th>{cell}</th>" for cell in headers)
    body = "".join("<tr>" + "".join(f"<td>{cell}</td>" for cell in row) + "</tr>" for row in rows)
    return f'<table class="wikitable"><tbody><tr>{head}</tr>{body}</tbody></table>'


CODES_PAGE = table(
    ["Code", "Reward"],
    [
        ["WELCOME2026", "500 gold"],
        ["LAUNCHDAY", "10 gems"],
        ["FREESKIN", "Sunset skin"],
    ],
)

ROSTER_PAGE = table(
    ["Portrait", "Name", "Element", "DPS"],
    [
        ["img", "Ana", "Fire", "1,200"],
        ["img", "Bob", "Water", "980"],
        ["img", "Cyra", "Fire", "1,450"],
        ["img", "Dax", "Earth", "870"],
        ["img", "Eli", "Water", "1,010"],
        ["img", "Fen", "Earth", "760"],
        ["img", "Gio", "Fire", "1,330"],
        ["img", "Hana", "Water", "1,150"],
    ],
)


class CodesTest(unittest.TestCase):
    def test_a_code_and_its_reward_are_paired(self):
        items = write_facets.codes_from(CODES_PAGE)
        self.assertEqual([item["code"] for item in items], ["WELCOME2026", "LAUNCHDAY", "FREESKIN"])
        self.assertEqual(items[0]["reward"], "500 gold")

    def test_a_prose_cell_is_not_a_code(self):
        markup = table(["Note"], [["Codes are posted on Discord"]])
        self.assertEqual(write_facets.codes_from(markup), [])

    def test_a_table_of_upper_case_tokens_yields_nothing(self):
        # A stats table is full of ALL-CAPS tokens; a codes table is not.
        markup = table(["A", "B", "C"], [["ATTACK", "DEFENSE", "SPEED"]])
        self.assertEqual(write_facets.codes_from(markup), [])

    def test_a_code_cell_with_a_redeem_button_still_yields_the_code(self):
        # The large wikis glue a button to the code: "AHABLESSYOU [ 1 ] Quick
        # Redeem". Requiring the token to own its cell lost 244 codes on one page.
        markup = table(
            ["Code", "Server", "Rewards"],
            [["AHABLESSYOU [ 1 ] Quick Redeem", "All", "Stellar Jade ×100"]],
        )
        self.assertEqual(
            write_facets.codes_from(markup),
            [{"code": "AHABLESSYOU", "reward": "Stellar Jade ×100"}],
        )

    def test_a_status_word_in_the_code_column_is_not_a_code(self):
        markup = table(["Code", "Reward"], [["EXPIRED", "500 gold"], ["WELCOME2026", "10 gems"]])
        self.assertEqual([item["code"] for item in write_facets.codes_from(markup)], ["WELCOME2026"])

    def test_the_same_code_twice_is_listed_once(self):
        markup = table(["Code", "Reward"], [["SAMECODE1", "gold"], ["SAMECODE1", "gems"]])
        self.assertEqual(len(write_facets.codes_from(markup)), 1)


class ClassTest(unittest.TestCase):
    def test_the_class_column_groups_the_roster(self):
        grouped = write_facets.class_groups(ROSTER_PAGE)
        self.assertEqual(grouped["column"], "Element")
        names = {group["name"]: group["items"] for group in grouped["groups"]}
        self.assertEqual(names["Fire"], ["Ana", "Cyra", "Gio"])
        self.assertEqual(names["Water"], ["Bob", "Eli", "Hana"])

    def test_a_table_without_a_class_column_yields_nothing(self):
        markup = table(["Name", "DPS"], [["Ana", "1200"], ["Bob", "980"]])
        self.assertIsNone(write_facets.class_groups(markup))

    def test_one_group_is_not_a_facet(self):
        markup = table(["Name", "Element"], [[f"Hero {i}", "Fire"] for i in range(12)])
        self.assertIsNone(write_facets.class_groups(markup))

    def test_a_numeric_column_is_not_a_class(self):
        # civ-6 labels unit classes "2" / "4" / "3"; those are promotion tiers.
        markup = table(
            ["Name", "Class"],
            [[f"Hero {chr(65 + i)}", str(2 + i % 3)] for i in range(12)],
        )
        self.assertIsNone(write_facets.class_groups(markup))

    def test_a_numeric_rarity_column_is_named_after_its_column(self):
        # "6" alone reads as nothing; "Rarity 6" is what players say.
        markup = table(
            ["Name", "Rarity"],
            [[f"Hero {chr(65 + i)}", str(6 - i % 3)] for i in range(12)],
        )
        facet = write_facets.class_groups(markup)
        self.assertEqual([group["name"] for group in facet["groups"]], ["Rarity 4", "Rarity 5", "Rarity 6"])

    def test_a_probe_that_found_nothing_retires_the_cached_facet(self):
        cached = {"wiki": "x.fandom.com", "class": {"column": "Class", "groups": []}, "checkedAt": "old"}
        merged = write_facets.merge_roster(cached, {"wiki": "x.fandom.com", "checkedAt": "new"})
        self.assertNotIn("class", merged)
        self.assertEqual(merged["checkedAt"], "new")

    def test_an_unread_probe_keeps_the_cached_facet(self):
        cached = {"wiki": "x.fandom.com", "class": {"column": "Class", "groups": []}, "checkedAt": "old"}
        merged = write_facets.merge_roster(cached, {"wiki": "x.fandom.com", "checkedAt": "new", "unread": True})
        self.assertIn("class", merged)

    def test_a_date_column_is_not_a_column_of_codes(self):
        # lol.fandom.com/wiki/Code is a player page; its "Code" column is a date.
        markup = table(
            ["Code", "Team"],
            [["2025-11-29", "Alpha"], ["2024-10-06", "Beta"], ["2023-04-29", "Gamma"]],
        )
        self.assertEqual(write_facets.codes_from(markup), [])

    def test_a_board_that_is_its_own_grouping_gets_no_class_facet(self):
        # Pixel Lineage ranks classes; grouping its class column by class files
        # every row under itself.
        grouped = {"column": "Class", "groups": [{"name": "Warrior", "items": ["Iron Sword"]}, {"name": "Mage", "items": ["Oak Staff"]}]}
        board = {"slug": "pixel-lineage", "names": ["Warrior", "Archer", "Mage"]}
        self.assertTrue(write_facets.repeats_the_board(grouped, board))
        board = {"slug": "genshin-impact", "names": ["Furina", "Neuvillette"]}
        self.assertFalse(write_facets.repeats_the_board(grouped, board))

    def test_an_unread_board_is_probed_again_on_the_next_pass(self):
        boards = [{"slug": "a"}, {"slug": "b"}, {"slug": "c"}]
        prior = {
            "a": {"class": {"groups": []}, "checkedAt": "t"},
            "b": {"wiki": "b.fandom.com", "unread": True, "checkedAt": "t"},
        }
        self.assertEqual([board["slug"] for board in write_facets.pending(boards, prior)], ["b", "c"])

    def test_a_wiki_that_has_no_such_page_is_an_answer_not_a_failure(self):
        # Fandom answers a missing title with 410 Gone. Counting that as a
        # transport fault kept eight boards "unread" forever.
        class Response:
            status_code = 410

        def fake_get(*args, **kwargs):
            return Response()

        failures = []
        original = write_facets.requests.get
        write_facets.requests.get = fake_get
        try:
            self.assertEqual(write_facets.rendered("x.fandom.com", "Codes", failures), "")
        finally:
            write_facets.requests.get = original
        self.assertEqual(failures, [])

    def test_a_column_where_every_member_is_alone_is_not_a_grouping(self):
        # soul-knight lists each character with their own weapon: 12 groups of 1.
        markup = table(
            ["Name", "Weapon"],
            [[f"Hero {chr(65 + i)}", f"Weapon {chr(65 + i)}"] for i in range(12)],
        )
        self.assertIsNone(write_facets.class_groups(markup))

    def test_a_thin_roster_is_not_a_facet(self):
        markup = table(["Name", "Element"], [["Ana", "Fire"], ["Bob", "Water"]])
        self.assertIsNone(write_facets.class_groups(markup))


class DpsTest(unittest.TestCase):
    def test_the_damage_column_is_sorted_highest_first(self):
        ranked = write_facets.dps_rows(ROSTER_PAGE)
        self.assertEqual(ranked["column"], "DPS")
        self.assertEqual(ranked["rows"][0], {"name": "Cyra", "value": 1450.0})
        self.assertEqual(ranked["rows"][-1]["value"], 760.0)

    def test_a_non_numeric_damage_column_yields_nothing(self):
        markup = table(
            ["Name", "DPS"],
            [[f"Hero {i}", "varies"] for i in range(12)],
        )
        self.assertIsNone(write_facets.dps_rows(markup))

    def test_fewer_than_eight_rows_is_not_a_facet(self):
        markup = table(["Name", "DPS"], [[f"Hero {i}", str(100 - i)] for i in range(7)])
        self.assertIsNone(write_facets.dps_rows(markup))


class HeaderTest(unittest.TestCase):
    def test_a_portrait_column_never_becomes_the_name(self):
        # "Portrait" and "Image" are not name headers, so the walk past them
        # lands on "Name" rather than on the screenshot.
        self.assertEqual(write_facets.names_index(["Portrait", "Name", "Class"]), 1)
        self.assertEqual(write_facets.names_index(["Image", "Name", "Class"]), 1)
        self.assertEqual(write_facets.names_index(["Portrait", "Role"]), None)

    def test_a_table_without_headers_is_skipped(self):
        markup = "<table><tr><td>Ana</td></tr><tr><td>Bob</td></tr></table>"
        self.assertEqual(write_facets.tables(markup), [])


if __name__ == "__main__":
    unittest.main()
