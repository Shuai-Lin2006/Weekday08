import unittest

from review_r51 import gloss_parts, glyphs, ipa_evidence, is_fragment, source_definitions, stable_id


class R51AuditTests(unittest.TestCase):
    def test_split_glosses_preserves_bracket_context(self):
        self.assertEqual(gloss_parts("插入（硬件、零件）；补充，附加"), ["插入（硬件、零件）", "补充", "附加"])

    def test_evidence_distinguishes_match_from_absence_or_disagreement(self):
        self.assertEqual(ipa_evidence([[], [], ["slaɪs"]], "slais", set()),
                         [("unspecified", "slaɪs", "ecdict_segment_match")])
        self.assertEqual(ipa_evidence([[], [], ["sliːv"]], "slais", set()),
                         [("unspecified", "sliːv", "unconfirmed_by_comparator")])
        self.assertEqual(ipa_evidence([[], ["saɪd"], []], "", {"said"}),
                         [("UK", "saɪd", "unconfirmed_by_comparator")])

    def test_fragments_are_detected_without_removing_compound_separators(self):
        self.assertTrue(is_fragment("-ɡræf"))
        self.assertFalse(is_fragment("haɪd-ənd-siːk"))
        self.assertEqual(glyphs("ˈkʌlə:"), glyphs("'kʌləː"))

    def test_source_pos_pairing_is_explicit_and_preserves_mismatched_counts(self):
        row = {"definitions": [["n. / v.", "片&切，割"]], "partOfSpeechRaw": "", "meaningRaw": ""}
        self.assertEqual(source_definitions("gaokao", row)[0], [("n.", "片"), ("v.", "切，割")])
        row["definitions"] = [["n. / v.", "原义&补充&说明"]]
        self.assertEqual(source_definitions("gaokao", row)[0], [("n. / v.", "原义&补充&说明")])

    def test_new_meaning_uses_a_distinct_stable_backup_compatible_id(self):
        self.assertEqual(stable_id("w_slice", "n.", "薄片"), stable_id("w_slice", "n.", "薄片"))
        self.assertNotEqual(stable_id("w_slice", "n.", "薄片"), stable_id("w_slice", "v.", "切"))
        self.assertRegex(stable_id("w_slice", "n.", "薄片"), r"^w_slice\.s[1-9]\d*$")
