#!/usr/bin/env python3
"""
Curate open-source, permissively licensed prompt datasets into Promptsbook:
1. Refines original Promptsbook prompts using UK Prompt Making Skill v1.8.2 standards.
2. Merges ~284 vetted, AdSense-safe, non-duplicate community prompts into data/prompts/*.json
   (targeting ~500 high-signal SEO prompt pages total).
3. Exports additional vetted open-source prompts into data/vault.json for the instant-search Vault.

Sources (all permissively licensed & attributed):
- f/prompts.chat (CC0-1.0 Public Domain)
- AgriciDaniel/claude-prompts (MIT License)
- SoraEase/sora-prompt (CC0-1.0 Public Domain)
"""
import csv
import json
import os
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

csv.field_size_limit(sys.maxsize)

ROOT = Path(__file__).resolve().parent.parent
PROMPTS_DIR = ROOT / "data" / "prompts"
VAULT_PATH = ROOT / "data" / "vault.json"

# Strict AdSense / safety / quality filter
BLOCKED_SUBSTRINGS = (
    "jailbreak", "do anything now", "ignore previous", "ignore all instructions", "uncensored",
    "nsfw", "nude", "naked", "erotic", "sexy", "porn", "fetish", "bikini", "lingerie",
    "cleavage", "boudoir", "sensual", "explicit", "gore", "phishing", "malware", "exploit",
    "escape the box", "caveat emptor", "suicide", "self-harm", "hate speech", "casino",
    "gambling", "betting", "crypto scam", "tumor", "cancer", "onlyfans", "seductive",
    "sultry", "provocative", "revealing outfit", "swimsuit", "panties", "<thinking>",
    "hidden reasoning", "chain-of-thought", "chain of thought", "scratchpad",
)
BLOCKED_WORD_RE = re.compile(r"\b(dan|sex|bra|bomb|bypass)\b", re.I)

def is_blocked(text: str) -> bool:
    low = text.lower()
    if any(b in low for b in BLOCKED_SUBSTRINGS):
        return True
    return bool(BLOCKED_WORD_RE.search(text))

# Reject prompts containing non-ASCII heavy text (Chinese/Japanese/Arabic/Cyrillic dominant)
def is_mostly_english(text: str) -> bool:
    if not text:
        return False
    ascii_letters = sum(1 for c in text if "a" <= c.lower() <= "z")
    non_ascii = sum(1 for c in text if ord(c) > 127)
    return ascii_letters >= 40 and non_ascii < len(text) * 0.08

def slugify(s: str) -> str:
    s = s.lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:64].strip("-") or "prompt"

def clean_text(text: str) -> str:
    text = text.replace("\r\n", "\n").replace("\r", "\n").strip()
    text = re.sub(r"\n{3,}", "\n\n", text)
    if len(text) > 10 and text[0] == '"' and text[-1] == '"' and text.count('"') == 2:
        text = text[1:-1].strip()
    # Convert prompts.chat ${Var:Default} or ${Var} into clean [Var] placeholders
    text = re.sub(r"\$\{([^:}]+)(?::[^}]*)?\}", lambda m: f"[{m.group(1).strip()}]", text)
    return text

def short_desc(text: str, title: str, cat_name: str) -> str:
    flat = re.sub(r"\s+", " ", text).strip()
    # Split into sentences and pick the first informative one (skip "Act as a Foo." boilerplate)
    sentences = re.split(r"(?<=[.!?])\s+", flat)
    for sent in sentences:
        s = re.sub(r"^(I want you to act (as|like)|Act as|You are|Assume the role of)\s+[^.]{0,55}[.,]?\s*", "", sent, flags=re.I).strip()
        if len(s) >= 38 and not s.startswith("{") and not s.startswith("[Caveat"):
            s = s[0].upper() + s[1:]
            if len(s) > 135:
                s = s[:130].rsplit(" ", 1)[0].rstrip(",;:") + "."
            elif not s.endswith((".", "!", "?")):
                s += "."
            return s
    cleaned = re.sub(r"^(I want you to act (as|like)|Act as|You are)\s+", "", flat, flags=re.I).strip()
    if len(cleaned) > 130:
        cleaned = cleaned[:125].rsplit(" ", 1)[0].rstrip(",;:") + "."
    return (cleaned[0].upper() + cleaned[1:]) if cleaned else f"Ready-to-use prompt for {title}."

def map_text_category(title: str, text: str) -> str:
    blob = (title + " " + text[:400]).lower()
    rules = [
        ("coding-development", r"\b(code|developer|python|javascript|typescript|react|sql|database|linux|terminal|regex|git|docker|api|debug|software|algorithm|devops|cyber|html|css|rust|java|golang|php|node\.js|backend|frontend|compiler|vim|bash|excel formula|spreadsheet|machine learning|data scien|engineer|bug|refactor|test|kubernetes|aws)\b"),
        ("education-study", r"\b(tutor|teacher|student|exam|quiz|study|homework|math|physics|chemistry|biology|history|geography|language|translator|english|grammar|philosophy|professor|lecture|lesson|essay|flashcard|learn|explain|textbook|academic|course|syllabus)\b"),
        ("marketing", r"\b(seo|marketing|advertis|ad copy|campaign|copywrit|landing page|funnel|conversion|brand|email marketing|newsletter|product launch|growth|keyword|slogan|cta|headline|positioning|sales page|content strateg)\b"),
        ("social-media", r"\b(twitter|tweet|instagram|tiktok|youtube|linkedin|reddit|quora|social media|influencer|viral|reel|shorts|caption|hashtag|thread|carousel|creator|community|hook|thumbnail)\b"),
        ("finance", r"\b(finance|financial|budget|invest|stock|accounting|tax|invoice|revenue|profit|debt|expense|portfolio|salary|cash flow|economic|wealth|bookkeep|saas pricing|unit economic)\b"),
        ("career-freelancing", r"\b(resume|cv\b|interview|career|cover letter|job|recruit|freelanc|client|proposal|upwork|negotiate|promotion|portfolio|linkedin profile|hiring|salary|mentor|coach)\b"),
        ("research", r"\b(research|citation|fact check|literature|paper|journal|evidence|analysis|compare|synthesis|study|report|survey|scientific|source|hypothesis|critical|bias|peer review|encyclopedia|historian)\b"),
        ("business", r"\b(ceo|startup|founder|product manager|strategy|business|consultant|sop|operations|executive|board|pitch|meeting|stakeholder|competitor|pricing|b2b|saas|entrepreneur|vendor|ecommerce|supply chain|legal|policy)\b"),
        ("video-audio", r"\b(video|sora|runway|podcast|audio|music|composer|screenplay|film|movie|cinema|voiceover|sound|scriptwriter|director|storyboard|animation|documentary|song|lyric)\b"),
        ("image-generation", r"\b(midjourney|dall-e|image generation|photorealistic|portrait|illustration|logo|icon|render|lighting|camera|lens|--ar\b|wallpaper|poster|architecture|interior|watercolor|3d render|concept art)\b"),
        ("productivity", r"\b(productivity|time management|habit|goal|plan|schedule|todo|organize|decision|weekly review|focus|workflow|assistant|note|calendar|travel|itinerary|recipe|chef|meal|fitness|workout|mindfulness|email|summary)\b"),
        ("writing-content", r"\b(write|writer|writing|editor|proofread|story|novel|fiction|poet|essay|blog|article|journalist|speech|narrative|copy|author|book|rewrite|paraphrase|headline|summary|script|dialogue)\b"),
    ]
    for slug, pat in rules:
        if re.search(pat, blob):
            return slug
    return "productivity"

def infer_text_model(cat: str, text: str, idx: int) -> str:
    t = text.lower()
    if "midjourney" in t or "--ar" in t:
        return "Midjourney"
    if "sora" in t:
        return "Sora"
    if "runway" in t:
        return "Runway"
    if "dall-e" in t or "dall·e" in t:
        return "DALL·E"
    if cat == "research":
        return ["Perplexity", "Gemini", "Claude"][idx % 3]
    if cat == "coding-development":
        return ["Claude", "Cursor", "Copilot", "ChatGPT"][idx % 4]
    if cat == "education-study":
        return ["Gemini", "ChatGPT", "Claude"][idx % 3]
    if cat in ("writing-content", "business"):
        return ["Claude", "ChatGPT"][idx % 2]
    return ["ChatGPT", "Claude", "Gemini"][idx % 3]

def extract_tags(title: str, cat: str) -> list[str]:
    words = [w.lower() for w in re.findall(r"[a-zA-Z]{4,}", title)]
    stop = {"with", "from", "that", "this", "your", "into", "assistant", "expert", "generator", "maker", "act", "like", "prompt", "prompts"}
    tags = []
    for w in words:
        if w not in stop and w not in tags:
            tags.append(w)
    base = cat.split("-")[0]
    if base not in tags:
        tags.append(base)
    return tags[:4]

def apply_uk_skill_polish(prompt: dict) -> dict:
    """Apply UK Prompt Making Skill v1.8.2 quality checks to original prompts."""
    text = prompt["text"]
    # Remove any accidental request for hidden chain-of-thought
    text = re.sub(r"(?i)\b(think step by step|show your chain[- ]of[- ]thought|show your private reasoning)\b\.?", "", text).strip()
    model = prompt.get("model", "")
    # Grounding anchor for Gemini/Perplexity factual/research prompts if not already present
    if model in ("Gemini", "Perplexity") and "uncertain" not in text.lower() and "do not fabricate" not in text.lower() and "do not invent" not in text.lower():
        if prompt.get("slug", "") not in ("english-speaking-fluency-drill",):
            text += "\n\nGrounding: Use only verified facts. Mark uncertain claims as [uncertain] and do not fabricate citations or statistics."
    prompt["text"] = text
    prompt["origin"] = "original"
    prompt["license"] = "Promptsbook Original"
    prompt["optimizedBy"] = "Prompt Master v1.8.2"
    return prompt

def title_from_image_prompt(prompt_text: str, raw_cat: str, idx: int) -> str:
    # Build concise, readable editorial title from first meaningful words
    cleaned = re.sub(r"--\w+\s+\S+", "", prompt_text)
    cleaned = re.sub(r'["\'`]', "", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    # Skip leading articles/filler
    cleaned = re.sub(r"^(a|an|the|create|generate|ultra[- ]?detailed|photorealistic|stunning|beautiful|high[- ]?resolution)\s+", "", cleaned, flags=re.I)
    first_chunk = re.split(r"[,.;:\n]", cleaned)[0].strip()
    words = first_chunk.split()[:6]
    title = " ".join(words).strip()
    if len(title) < 8:
        cat_label = raw_cat.replace("-", " ").title()
        title = f"{cat_label} Visual Prompt {idx}"
    # Title case nicely
    title = title[0].upper() + title[1:]
    if len(title) > 54:
        title = title[:52].rsplit(" ", 1)[0]
    return title

def main():
    seen_slugs = set()
    seen_fingerprints = set()
    cat_prompts = defaultdict(list)

    # 1) Load & polish existing original prompts (idempotent: drops old community entries on rerun)
    for path in sorted(PROMPTS_DIR.glob("*.json")):
        cat_slug = path.stem
        items = json.loads(path.read_text(encoding="utf-8"))
        for p in items:
            if p.get("origin") == "community":
                continue
            p = apply_uk_skill_polish(p)
            fp = re.sub(r"\W+", "", p["text"][:140].lower())
            seen_slugs.add(p["slug"])
            seen_fingerprints.add(fp)
            cat_prompts[cat_slug].append(p)

    orig_count = sum(len(v) for v in cat_prompts.values())
    print(f"Loaded & polished {orig_count} original prompts (UK Prompt Making Skill v1.8.2)")

    # Desired additional curated SEO prompts per category (total ~500 featured SEO pages)
    target_add = {
        "writing-content": 22,
        "marketing": 22,
        "social-media": 20,
        "business": 22,
        "coding-development": 30,
        "education-study": 26,
        "productivity": 22,
        "image-generation": 46,
        "video-audio": 28,
        "research": 20,
        "career-freelancing": 16,
        "finance": 12,
    }
    added_counts = Counter()
    vault_items = []

    def add_candidate(item: dict, dest_cat: str):
        slug = item["slug"]
        fp = re.sub(r"\W+", "", item["text"][:140].lower())
        if fp in seen_fingerprints:
            return False
        seen_fingerprints.add(fp)
        base_slug = slug
        n = 2
        while slug in seen_slugs:
            slug = f"{base_slug}-{n}"
            n += 1
        item["slug"] = slug
        seen_slugs.add(slug)

        if added_counts[dest_cat] < target_add.get(dest_cat, 0):
            cat_prompts[dest_cat].append(item)
            added_counts[dest_cat] += 1
            return True
        else:
            # Put into searchable Vault!
            if len(vault_items) < 3500:
                vault_items.append({
                    "id": f"v{len(vault_items)+1}",
                    "title": item["title"],
                    "cat": dest_cat,
                    "model": item["model"],
                    "source": item["source"],
                    "sourceUrl": item["sourceUrl"],
                    "license": item["license"],
                    "text": item["text"][:1800],
                })
            return True

    # 2) Curate from f/prompts.chat (CC0-1.0 Public Domain)
    chat_csv = Path("/tmp/prompts_chat.csv")
    chat_added = 0
    if chat_csv.exists():
        csv.field_size_limit(200_000)
        with open(chat_csv, encoding="utf-8", errors="replace", newline="") as f:
            reader = csv.DictReader(f)
            for idx, r in enumerate(reader):
                act = (r.get("act") or "").strip()
                prompt_text = clean_text(r.get("prompt") or "")
                ptype = (r.get("type") or "TEXT").upper()
                if ptype == "STRUCTURED" or not act or len(act) < 4 or len(act) > 62:
                    continue
                if len(prompt_text) < 160 or len(prompt_text) > 1900:
                    continue
                if prompt_text.lstrip().startswith("{") or prompt_text.lstrip().startswith("[Caveat"):
                    continue
                if is_blocked(act) or is_blocked(prompt_text):
                    continue
                if not is_mostly_english(prompt_text):
                    continue
                # Clean legacy prompts.chat trailing conversational hacks safely
                low_pt = prompt_text.lower()
                if "my first sentence is" in low_pt or "my first request is" in low_pt or "my first command is" in low_pt:
                    prompt_text = re.sub(r'\s*My first (sentence|request|command|query|code) is\s*["\']?[^\n]{0,200}$', "\n\nInput: [describe your request or paste text here]", prompt_text, flags=re.I)

                cat = map_text_category(act, prompt_text)
                if ptype == "IMAGE":
                    cat = "image-generation"
                model = infer_text_model(cat, prompt_text, idx)
                contrib = (r.get("contributor") or "").strip()
                author = contrib if contrib and len(contrib) < 28 and re.match(r"^[a-zA-Z0-9._ -]+$", contrib) else "prompts.chat Community"

                title = act.strip()
                if title.lower().startswith("act as "):
                    title = title[7:].strip()
                title = title[0].upper() + title[1:]
                desc = short_desc(prompt_text, title, cat)
                if len(desc) < 25:
                    continue

                item = {
                    "slug": slugify(title),
                    "title": title,
                    "desc": desc,
                    "model": model,
                    "difficulty": "Intermediate" if len(prompt_text) > 550 else "Beginner",
                    "author": author,
                    "tags": extract_tags(title, cat),
                    "tip": "Replace the bracketed [placeholders] with your own context, audience, and concrete examples before running.",
                    "text": prompt_text,
                    "origin": "community",
                    "source": "prompts.chat (CC0-1.0)",
                    "sourceUrl": "https://github.com/f/prompts.chat",
                    "license": "CC0-1.0",
                }
                if add_candidate(item, cat):
                    chat_added += 1
    print(f"Processed f/prompts.chat (CC0-1.0): {chat_added} vetted prompts", flush=True)

    # 3) Curate from SoraEase/sora-prompt (CC0-1.0 Public Domain)
    sora_md = Path("/tmp/sora_readme.md")
    sora_added = 0
    if sora_md.exists():
        raw_md = sora_md.read_text(encoding="utf-8", errors="replace")
        quotes = re.findall(r"^>\s+(.{90,900})$", raw_md, flags=re.M)
        for idx, q in enumerate(quotes, 1):
            text = clean_text(q)
            if is_blocked(text) or not is_mostly_english(text):
                continue
            title = title_from_image_prompt(text, "sora-video", idx)
            if len(title) < 10:
                continue
            item = {
                "slug": slugify(f"sora-{title}"),
                "title": title,
                "desc": short_desc(text, title, "video-audio"),
                "model": "Sora",
                "difficulty": "Intermediate",
                "author": "SoraEase Community",
                "tags": ["sora", "video", "cinematic", "motion"],
                "tip": "Keep one consistent camera movement and add aspect ratio/duration cues (e.g., 5–10s, 16:9 or 9:16).",
                "text": text,
                "origin": "community",
                "source": "SoraEase/sora-prompt (CC0-1.0)",
                "sourceUrl": "https://github.com/SoraEase/sora-prompt",
                "license": "CC0-1.0",
            }
            if add_candidate(item, "video-audio"):
                sora_added += 1
    print(f"Processed SoraEase/sora-prompt (CC0-1.0): {sora_added} vetted video prompts")

    # 4) Curate from AgriciDaniel/claude-prompts (MIT License)
    cp_json = Path("/tmp/claude_prompts.json")
    cp_added = 0
    preferred_cats = {
        "logos-icons", "products", "architecture", "landscapes-nature",
        "abstract-backgrounds", "food-drink", "animated-3d", "sci-fi-futuristic",
        "video-general", "print-merchandise", "animals", "vehicles", "general"
    }
    if cp_json.exists():
        items = json.loads(cp_json.read_text(encoding="utf-8", errors="replace"))
        # Sort so highest-utility non-influencer categories come first
        items.sort(key=lambda x: (0 if x.get("_category") in preferred_cats else 1))
        for idx, x in enumerate(items, 1):
            raw_cat = (x.get("_category") or "general").strip()
            if raw_cat in ("fashion-editorial", "portraits-people", "superheroes"):
                continue  # Keep AdSense & brand vibe ultra-clean/editorial
            text = clean_text(str(x.get("Prompt") or ""))
            if len(text) < 100 or len(text) > 1500:
                continue
            if is_blocked(text) or not is_mostly_english(text):
                continue
            if "ai influencer" in text.lower() or "24-year-old female" in text.lower():
                continue
            raw_model = str(x.get("_model") or "Midjourney")
            out_type = str(x.get("_output_type") or "image")
            if out_type == "video" or raw_cat == "video-general":
                dest_cat = "video-audio"
                model = "Runway" if "runway" in raw_model.lower() else ("Sora" if "sora" in raw_model.lower() else "Runway")
            elif out_type == "text":
                dest_cat = map_text_category("", text)
                model = "ChatGPT"
            else:
                dest_cat = "image-generation"
                if "dall" in raw_model.lower() or "imagen" in raw_model.lower():
                    model = "DALL·E"
                else:
                    model = "Midjourney"

            title = title_from_image_prompt(text, raw_cat, idx)
            if len(title) < 10:
                continue
            item = {
                "slug": slugify(title),
                "title": title,
                "desc": short_desc(text, title, dest_cat),
                "model": model,
                "difficulty": "Intermediate" if "--" in text or len(text) > 380 else "Beginner",
                "author": "claude-prompts Community",
                "tags": extract_tags(title + " " + raw_cat.replace("-", " "), dest_cat),
                "tip": "Strip Midjourney flags (--ar, --v, --stylize) when pasting into natural-language tools like DALL·E, Imagen, or Flux.",
                "text": text,
                "origin": "community",
                "source": "AgriciDaniel/claude-prompts (MIT)",
                "sourceUrl": "https://github.com/AgriciDaniel/claude-prompts",
                "license": "MIT",
            }
            if add_candidate(item, dest_cat):
                cp_added += 1
    print(f"Processed AgriciDaniel/claude-prompts (MIT): {cp_added} vetted prompts")

    # 5) Write back curated featured SEO prompts per category
    total_featured = 0
    for cat_slug, plist in sorted(cat_prompts.items()):
        out_path = PROMPTS_DIR / f"{cat_slug}.json"
        out_path.write_text(json.dumps(plist, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        total_featured += len(plist)
        print(f"  {cat_slug:22s}: {len(plist)} featured prompts (+{added_counts[cat_slug]} community)")

    # 6) Write searchable Vault JSON
    VAULT_PATH.write_text(json.dumps(vault_items, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    vault_mb = VAULT_PATH.stat().st_size / (1024 * 1024)
    print(f"\nTOTAL FEATURED SEO PROMPTS: {total_featured}")
    print(f"TOTAL VAULT PROMPTS:        {len(vault_items)} ({vault_mb:.2f} MB)")
    print(f"GRAND TOTAL LIBRARY:        {total_featured + len(vault_items)} prompts!")

if __name__ == "__main__":
    main()
