"""Phase 8 tests: public copy clean of tech jargon, money-bag logo, role names, Google G, no raw JSON, scores unchanged."""

from __future__ import annotations

import re
import unittest
from fastapi.testclient import TestClient

import app as app_mod


class TestPhase8PublicProductPolish(unittest.TestCase):
    def setUp(self) -> None:
        app_mod.rate_limiter.reset()
        self.client = TestClient(app_mod.app)

    def test_moneybag_logo_and_favicon_present(self) -> None:
        fav = self.client.get("/favicon.svg").text
        self.assertIn("#EDCE83", fav)
        self.assertIn("#2B1B20", fav)

        icons_js = self.client.get("/static/icons.js").text
        self.assertIn("ELMoneyBagLogo", icons_js)
        self.assertIn("fxemoji:moneybag", icons_js)
        self.assertIn("ELGoogleGLogo", icons_js)
        self.assertIn("#4CAF50", icons_js)
        self.assertIn("#1976D2", icons_js)

        html = self.client.get("/").text
        self.assertIn("phase8_home.js", html)
        self.assertIn("splash-loader", html)

    def test_zero_tech_jargon_in_public_ui_files(self) -> None:
        forbidden = re.compile(r"\b(python|gemini|llm|firestore|deterministic)\b", re.IGNORECASE)
        for path in ("/", "/static/phase8_home.js", "/static/phase7_ui.js", "/static/translations.js"):
            text = self.client.get(path).text
            # Strip JS comments before checking visible UI strings
            clean = re.sub(r"/\*[\s\S]*?\*/", "", text)
            clean = re.sub(r"//[^\n]*", "", clean)
            matches = forbidden.findall(clean)
            self.assertEqual(matches, [], f"Found tech jargon in {path}: {matches}")

    def test_role_names_updated_and_no_raw_json_box(self) -> None:
        tr = self.client.get("/static/translations.js").text
        self.assertIn("Business Applicant", tr)
        self.assertIn("Bank Manager", tr)
        self.assertIn('"Admin"', tr)

        app_js = self.client.get("/static/app.js").text
        self.assertNotIn('<pre class="json-box">', app_js)
        self.assertIn("renderReadableExtractedDetails", app_js)
        self.assertIn("swapShellContentOnly", app_js)
        self.assertIn("ELGoogleGLogo", app_js)
        self.assertIn("just_exploring", app_js)

    def test_maroon_ink_and_realistic_avatars_configured(self) -> None:
        css = self.client.get("/static/styles.css").text
        self.assertIn("#2B1B20", css)
        self.assertIn("avatar-ring-applicant", css)
        self.assertIn("avatar-ring-manager", css)
        self.assertIn("avatar-ring-admin", css)
        self.assertIn("shell-content-swap", css)

        av = self.client.get("/static/avatars.js").text
        self.assertIn("randomuser.me", av)
        self.assertIn("el-avatar-initials", av)

    def test_all_five_scores_and_seeded_logins_unchanged(self) -> None:
        demos = self.client.get("/api/demos").json()["demos"]
        by_name = {d["business_name"]: d["preview"] for d in demos}
        self.assertEqual(by_name["Sri Lakshmi Kirana"]["total_score"], 88)
        self.assertEqual(by_name["Ananya Textiles"]["total_score"], 68)
        self.assertEqual(by_name["City Mobile Accessories"]["total_score"], 64)
        self.assertEqual(by_name["Ravi Traders"]["total_score"], 41)
        self.assertEqual(by_name["QuickDeals Wholesale"]["total_score"], 62)
        self.assertTrue(by_name["QuickDeals Wholesale"]["held"])

        for email, role in (
            ("owner@demo.easyloan.ai", "business_owner"),
            ("manager@demo.easyloan.ai", "bank_manager"),
            ("admin@demo.easyloan.ai", "super_admin"),
        ):
            r = self.client.post("/api/auth/login", json={"identifier": email, "password": "demo1234"})
            self.assertEqual(r.status_code, 200)
            self.assertEqual(r.json()["user"]["role"], role)


if __name__ == "__main__":
    unittest.main()
