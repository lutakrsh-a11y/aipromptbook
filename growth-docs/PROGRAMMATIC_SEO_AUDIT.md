# PROGRAMMATIC SEO AUDIT

## Page Families & Quality Gates
| Page Family | Count | Unique Value Added | Index Status |
|---|---:|---|---|
| `/prompt/<slug>/` | 1,264 | Full prompt text, live `[variable]` replacer, Quality Score, token count, folder picker, related links | `index, follow` |
| `/category/<slug>/` | 12 | Editorial intro, `FAQPage` schema, curated prompt grid | `index, follow` |
| `/tool/<slug>/` | 10 | Model-specific metadata & filtered library | `index, follow` |
| `/industry/<slug>/` | 8 | Profession-curated cross-category starter packs | `index, follow` |
| `/for/<slug>/` | 5 | Audience-focused quick-start packs | `index, follow` |
| `/alternatives/<slug>/` | 3 | Honest side-by-side comparison tables | `index, follow` |
| `/compare/<slug>/` | 3 | Fair model-to-model prompting comparisons | `index, follow` |
| `/guides/<slug>/` | 16 | Step-by-step global English prompting & workflow guides | `index, follow` |
| `/tools/*` | 20 | Free zero-login client-side AI & SEO utilities | `index, follow` |
| `/vault/` | 1 | 2,776 extra instant-search prompts | `noindex, follow` (protects crawl budget!) |

**Anti-Thin-Content Rule:** Every indexed page is generated from verified structured data, carries unique `<title>` + `<meta name="description">`, and passes `scripts/verify.js` + `scripts/growth-audit.js` on every GitHub Actions build.
