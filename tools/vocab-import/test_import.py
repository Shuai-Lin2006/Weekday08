import unittest
from import_vocab import definitions, first_gloss, headword, ipa_fields, shuffled
from extract import appendix_head, extract_appendix


class ImportTests(unittest.TestCase):
    def test_word_forms_stay_distinct(self):
        self.assertEqual(headword("choose(chose, chosen)"), "choose")
        self.assertEqual(headword("chose"), "chose")
        self.assertEqual(headword("table tennis"), "table tennis")

    def test_source_equal_attributes(self):
        self.assertEqual(headword("fridge“＝\n”refrigerator"), "fridge")
        self.assertEqual(headword("a(an)"), "a / an")

    def test_pos_preserves_compound_labels_and_homographs(self):
        self.assertEqual(definitions("n.&v.机会；可能性&碰巧vt.选中", ""),
                         [("n. / v.", "机会；可能性&碰巧"), ("vt.", "选中")])
        self.assertEqual(definitions("（adj.）短文", "prep\n."), [("prep.", "（adj.）短文")])

    def test_subgloss_uses_top_level_source_separator(self):
        self.assertEqual(first_gloss("到达（海边；彼岸）；成就"), "到达（海边；彼岸）")

    def test_dialect_is_explicit_or_unspecified(self):
        self.assertEqual(ipa_fields("/ʃɑːp; (US) ʃɑrp/"), ("ʃɑrp", "", "ʃɑːp"))
        self.assertEqual(ipa_fields("/(UK) bɑː/"), ("", "bɑː", ""))
        self.assertEqual(ipa_fields("#VALUE!"), ("", "", ""))

    def test_appendix_wraps_spelling_but_keeps_abbreviation(self):
        self.assertEqual(appendix_head("AD"), ("AD", ""))
        self.assertEqual(appendix_head("acknowled\nge vt."), ("acknowledge", "vt."))
        self.assertEqual(appendix_head("afteradv.&\nprep./conj."), ("after", "adv.& prep./conj."))

    def test_appendix_repairs_are_exact_and_traceable(self):
        rows = extract_appendix(["vact.quisition\nn.", "", "获得物", "", ""], 118, 13, ["Group 7", "Group 8"])
        self.assertEqual(rows[0]["wordRaw"], "acquisition")
        self.assertIn("vact.quisition", rows[0]["rawText"])
        self.assertEqual(rows[0]["extractionIssues"], ["layout_overlap_recovered"])

    def test_shuffle_is_stable_independent_and_not_sorted(self):
        heads = list("abcdefghi")
        self.assertEqual(shuffled(heads, 1), shuffled(reversed(heads), 1))
        self.assertNotEqual(shuffled(heads, 1), shuffled(heads, 2))
        self.assertNotEqual(shuffled(heads, 1), heads)
