/* Viral Free Tools: Prompt Builder & Prompt Quality Grader (100% client-side, zero API cost) */
(() => {
  const esc = (s = '') => String(s).replace(/[&<>'"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[c]));

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2500);
  }

  async function copy(text, msg = 'Copied to clipboard!') {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast(msg);
  }

  // ===== 1. VIRAL PROMPT BUILDER (/builder/) =====
  const bForm = document.getElementById('builderForm');
  if (bForm) {
    const outPre = document.getElementById('builderOutput');
    const outBox = document.getElementById('builderResultCard');
    const shareLinkBtn = document.getElementById('builderShareBtn');
    const copyBtn = document.getElementById('builderCopyBtn');
    const gptBtn = document.getElementById('builderOpenGpt');
    const claudeBtn = document.getElementById('builderOpenClaude');
    const perpBtn = document.getElementById('builderOpenPerp');

    function buildPrompt({ idea, tool, role, audience, format, rules }) {
      const cleanIdea = idea.trim() || 'Create a practical, high-impact plan for my project';
      const cleanRole = role.trim() || `a seasoned specialist tailored to this task`;
      const cleanAud = audience.trim() || 'busy readers who want clear, actionable output';
      const cleanFmt = format.trim() || 'concise summary at top, numbered sections, bullet points, and a quick checklist';
      const cleanRules = rules.trim();

      if (tool === 'Midjourney') {
        return `${cleanIdea}, editorial realism, authentic tactile materials, deliberate lighting direction, balanced rule-of-thirds composition, shot on 50mm lens f/2.0, subtle natural grain, restrained harmonious 3-color palette, clean negative space --ar 16:9 --no text, watermark, logo, blurry, distorted hands, plastic sheen, clutter\n\n---\nGOAL: Visual asset tailored for ${cleanAud}.\nDIRECTION: Output 1 primary prompt plus 2 subtle lighting/framing variations ready for Midjourney.\nRULES: Avoid vague buzzwords ('ultra 8k masterpiece'). Keep subject silhouette clear at thumbnail size.${cleanRules ? `\nEXTRA: ${cleanRules}` : ''}`;
      }
      if (tool === 'DALL·E') {
        return `Create a crisp, art-directed image of: ${cleanIdea}.\n\nForeground & focal subject: Clear central subject with natural proportions and tactile detail.\nMidground & environment: Realistic materials and soft directional daylight matching the mood for ${cleanAud}.\nPalette & style: Restrained 2–3 core color tones, clean editorial finish, generous breathing space.\nNegative rules: Do NOT include text, letters, watermarks, logos, cluttered backgrounds, or distorted anatomy.${cleanRules ? `\nAdditional constraint: ${cleanRules}` : ''}`;
      }
      if (tool === 'Sora' || tool === 'Runway') {
        return `## Shot Goal & Target\n- Scene objective: ${cleanIdea}\n- Audience / platform: ${cleanAud}\n- Aspect & duration: [16:9 or 9:16 | 5–8 seconds]\n\n## Shot Direction\nSetting: [location, time of day, weather].\nSubject & single continuous action: ${cleanIdea}.\nCamera movement: [ONE smooth move: slow dolly-in / locked tripod / gentle pan].\nLighting & texture: Natural directional light, gentle 35mm grain, realistic physics.\nEnding beat: Settle cleanly on a calm final frame.\n\n## Motion & Realism Rules (MUST Follow)\n- MUST limit to ONE camera movement per clip.\n- MUST keep geometry, lighting, and proportions stable throughout.\n- NEVER introduce sudden morphing, erratic flickering, or abrupt cuts.${cleanRules ? `\n- ${cleanRules}` : ''}`;
      }
      if (tool === 'Cursor' || tool === 'Copilot') {
        return `## Role & Objective\nOperate as ${cleanRole}.\nGoal: ${cleanIdea}\n\n## Target Stack & File Scope\n- Files/functions to edit: [list exact file paths]\n- Stack/versions: [language, framework, runtime]\n- Existing conventions to preserve: [style, types, tests]\n\n## Rules & Forbidden Actions (Do NOT Touch)\n- MUST make the smallest clean change solving the exact request.\n- MUST NOT refactor unrelated files, rename public APIs, or add unapproved dependencies.\n- MUST NOT hardcode secrets/tokens (use env vars only).\n- Stop and ask before deleting files, altering DB schemas, or running destructive commands.${cleanRules ? `\n- ${cleanRules}` : ''}\n\n## Output & Done When\nDeliver: ${cleanFmt}.\nDone when: [exact build/lint/test command] passes with reported output, changed-file summary, and assumptions noted.\n\n*(Safety notice: Review file scope and forbidden actions before running in an agentic coding tool.)*`;
      }
      if (tool === 'Claude') {
        return `<role_and_goal>\nYou are ${cleanRole}.\nPrimary goal: ${cleanIdea}\nTarget audience: ${cleanAud}\n</role_and_goal>\n\n<context_and_inputs>\n[Paste relevant notes, draft, code, data, or examples here]\n</context_and_inputs>\n\n<rules_and_constraints>\n- Front-load the most useful answer first; zero filler intros or cliché phrases.\n- Ground every claim in provided inputs or verified facts. Mark uncertain items as [uncertain]; NEVER invent numbers, quotes, or citations.\n- Do NOT output hidden chain-of-thought. Give concise rationale, assumptions, and verification checks instead.\n- If a critical input is missing, ask up to 3 focused clarifying questions before executing; otherwise proceed cleanly.${cleanRules ? `\n- ${cleanRules}` : ''}\n</rules_and_constraints>\n\n<output_format>\n${cleanFmt}\n</output_format>\n\n<verification>\nConfirm before finishing: (1) core goal is fully solved, (2) every rule above is met, (3) zero fluff remains, and (4) gaps/assumptions are clearly flagged.\n</verification>`;
      }
      if (tool === 'Gemini' || tool === 'Perplexity') {
        return `## Role & Goal\nAct as ${cleanRole}.\nGoal: ${cleanIdea}\nTarget audience: ${cleanAud}\n\n## Context & Inputs\n[Paste source text, links, data, or background here]\n\n## Grounding & Output Rules (MUST Follow)\n- Use ONLY verified facts, primary sources, or supplied context. Do NOT extrapolate unsupported claims.\n- Mark any uncertain claim as \`[uncertain]\`. NEVER fabricate URLs, citations, dates, or statistics.\n- Separate evidence cleanly from interpretation and recommendations.\n- Follow the exact format below without drifting.${cleanRules ? `\n- ${cleanRules}` : ''}\n\n## Output Format\n${cleanFmt}\n\n## Done Check\nVerify: direct top-line answer present, key claims grounded, counterarguments/limits noted, and concrete next steps listed.`;
      }
      // ChatGPT default (Template N style)
      return `## Role & Goal\nAct as ${cleanRole}.\nGoal: ${cleanIdea}\nTarget audience: ${cleanAud}\n\n## Context & Inputs\n[Paste draft, notes, metrics, or examples here]\n\n## Rules & Constraints (MUST Follow)\n- Prioritize specific, ready-to-use output over generic advice or filler.\n- Avoid clichés, padded intros, and vague adjectives.\n- Use ONLY supplied facts or high-confidence knowledge; label uncertain claims \`[uncertain]\`.\n- Never reveal hidden chain-of-thought; provide conclusions, assumptions, and concise rationale instead.\n- If critical info is missing, ask up to 3 short clarifying questions or state assumptions clearly.${cleanRules ? `\n- ${cleanRules}` : ''}\n\n## Output Format\n${cleanFmt}\n\n## Done When\nOutput is immediately usable without re-prompting, respects every constraint, and highlights any edge case or next step.`;
    }

    function encodeState(obj) {
      try { return btoa(unescape(encodeURIComponent(JSON.stringify(obj)))); } catch { return ''; }
    }
    function decodeState(str) {
      try { return JSON.parse(decodeURIComponent(escape(atob(str)))); } catch { return null; }
    }

    function runBuild(scroll = false) {
      const fd = new FormData(bForm);
      const data = {
        idea: String(fd.get('idea') || ''),
        tool: String(fd.get('tool') || 'ChatGPT'),
        role: String(fd.get('role') || ''),
        audience: String(fd.get('audience') || ''),
        format: String(fd.get('format') || ''),
        rules: String(fd.get('rules') || ''),
      };
      const prompt = buildPrompt(data);
      outPre.textContent = prompt;
      outBox.style.display = 'block';
      const enc = encodeURIComponent(prompt.slice(0, 1800));
      if (gptBtn) gptBtn.href = `https://chatgpt.com/?q=${enc}`;
      if (claudeBtn) claudeBtn.href = `https://claude.ai/new?q=${enc}`;
      if (perpBtn) perpBtn.href = `https://www.perplexity.ai/search?q=${enc}`;
      const shareHash = encodeState(data);
      if (shareLinkBtn && shareHash) {
        shareLinkBtn.dataset.share = `${location.origin}/builder/#p=${shareHash}`;
      }
      if (scroll) outBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // Load shared state from URL hash (#p=...)
    if (location.hash.startsWith('#p=')) {
      const loaded = decodeState(location.hash.slice(3));
      if (loaded) {
        ['idea', 'tool', 'role', 'audience', 'format', 'rules'].forEach(k => {
          const el = bForm.elements[k];
          if (el && loaded[k]) el.value = loaded[k];
        });
        runBuild(false);
      }
    }

    bForm.addEventListener('submit', e => {
      e.preventDefault();
      runBuild(true);
      showToast('Full structured prompt generated!');
    });
    copyBtn?.addEventListener('click', () => copy(outPre.textContent, 'Full prompt copied — ready to paste!'));
    shareLinkBtn?.addEventListener('click', () => {
      const u = shareLinkBtn.dataset.share || location.href;
      copy(u, 'Shareable prompt link copied!');
    });
  }

  // ===== 2. VIRAL PROMPT QUALITY GRADER (/grader/) =====
  const gForm = document.getElementById('graderForm');
  if (gForm) {
    const resBox = document.getElementById('graderResult');
    gForm.addEventListener('submit', e => {
      e.preventDefault();
      const raw = String(new FormData(gForm).get('prompt') || '').trim();
      if (!raw) return;
      const low = raw.toLowerCase();

      const checks = [
        {
          name: 'Clear Role / Perspective',
          pts: 12,
          pass: /\b(act as|you are|operate as|role:|<role|<role_and_goal>|# role)\b/i.test(raw),
          fix: 'Assign a focused expert role (e.g., "Act as a senior backend engineer reviewing a production diff").',
        },
        {
          name: 'Specific Action Verb / Goal',
          pts: 15,
          pass: /\b(audit|rewrite|compare|build|extract|design|debug|review|draft|outline|summarize|analyze|generate|create|optimize|rank|convert|evaluate)\b/i.test(raw),
          fix: 'Replace vague verbs ("help me with") with precise operations (Audit, Rewrite, Compare, Extract).',
        },
        {
          name: 'Target Audience / Context',
          pts: 13,
          pass: /\b(audience|reader|target|customer|user|context|level|beginner|senior|founder|student|goal:)\b/i.test(raw),
          fix: 'Tell the AI who reads the result and what matters so tone & depth match on attempt one.',
        },
        {
          name: 'Explicit Output Format',
          pts: 15,
          pass: /\b(format|table|bullet|json|markdown|checklist|sections|heading|words|sentences|lines|<=|max \d|columns|step-by-step|output)\b/i.test(raw),
          fix: 'Lock exact shape and length (e.g., "Return a 4-column table + 3 bullets under 15 words each").',
        },
        {
          name: 'Constraints & Negative Rules',
          pts: 15,
          pass: /\b(must|never|do not|don't|avoid|without|constraint|rules|exclude|no fluff|--no|limit|strictly|ban)\b/i.test(raw),
          fix: 'Add MUST / NEVER boundaries to kill clichés, scope creep, and robotic filler.',
        },
        {
          name: 'Grounding / Anti-Hallucination',
          pts: 10,
          pass: /\b(uncertain|verified|do not invent|don't invent|do not fabricate|primary source|cite only|only supplied|only provided|no hallucinat)\b/i.test(raw),
          fix: 'Add: "Use only verified facts. Mark uncertain claims as [uncertain]; never invent citations."',
        },
        {
          name: 'Reusable [Placeholders]',
          pts: 10,
          pass: /\[[^\]\n]{2,50}\]/.test(raw),
          fix: 'Wrap dynamic inputs in [brackets] so you can reuse the prompt in seconds.',
        },
        {
          name: 'Zero Hidden-Reasoning Bloat',
          pts: 10,
          pass: !/\b(think step by step|chain[- ]of[- ]thought|private reasoning|<thinking>|scratchpad)\b/i.test(low),
          fix: 'Remove "think step by step" / "<thinking>" requests — ask for conclusions, assumptions, and verification checks instead.',
        },
      ];

      let score = checks.reduce((s, c) => s + (c.pass ? c.pts : 0), 0);
      // Slight length bonus/penalty sanity
      if (raw.length < 40) score = Math.min(score, 25);

      let tier = 'Rough Draft', badgeColor = '#b44c3c', note = 'Too vague — the model has to guess most requirements.';
      if (score >= 90) { tier = 'Grandmaster'; badgeColor = '#1b7f55'; note = 'Production-grade brief! High odds of nailed-it output on try #1.'; }
      else if (score >= 75) { tier = 'Sharp Architect'; badgeColor = '#4b245f'; note = 'Strong structure — 1 or 2 small tweaks push this to 95+.'; }
      else if (score >= 55) { tier = 'Solid Builder'; badgeColor = '#7b57d6'; note = 'Good bones — tighten constraints, grounding, and format locks.'; }
      else if (score >= 35) { tier = 'Getting Warm'; badgeColor = '#b87614'; note = 'Decent start, but expect 2–3 follow-up re-prompts right now.'; }

      const failed = checks.filter(c => !c.pass);
      const shareText = `My AI prompt just scored ${score}/100 (${tier}) on the free Promptsbook Grader! Check yours: https://aipromptbook.store/grader/`;
      const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;

      const upgraded = `## Role & Goal\nAct as a focused specialist for the task below.\nGoal: [state the single clear outcome]\nTarget audience: [who reads this & their level]\n\n## Task & Input\n${raw}\n\n## Rules & Constraints (MUST Follow)\n- MUST deliver concrete, specific, ready-to-use output — zero filler or clichés.\n- Use ONLY verified facts or provided input. Mark uncertain items \`[uncertain]\`; NEVER invent stats or citations.\n- Do NOT output hidden chain-of-thought; give conclusions, key assumptions, and concise rationale.\n\n## Output Format & Done Check\nReturn clean, scannable sections (<= [word/item count]). Verify every constraint above is satisfied before answering.`;

      resBox.style.display = 'block';
      resBox.innerHTML = `
        <div class="grader-score-card">
          <div class="score-badge" style="border-color:${badgeColor};color:${badgeColor}">
            <strong>${score}</strong><span>/ 100</span>
          </div>
          <div style="flex:1;min-width:220px">
            <span class="pill" style="background:${badgeColor};color:#fff;border-color:transparent">${esc(tier)}</span>
            <h2 style="font-family:var(--serif);margin:10px 0 6px;font-size:28px">${score >= 75 ? 'Nice! Your prompt is built for leverage.' : 'Room to sharpen — here’s what’s missing.'}</h2>
            <p style="margin:0 0 14px;color:var(--muted)">${esc(note)}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn-primary btn-sm" type="button" id="shareScoreBtn">Copy score to share</button>
              <a class="btn-secondary btn-sm" href="${xUrl}" target="_blank" rel="noopener">Share on X ↗</a>
              <button class="btn-secondary btn-sm" type="button" id="copyUpgradedBtn">Copy auto-upgraded prompt</button>
            </div>
          </div>
        </div>
        <div class="checks-grid">
          ${checks.map(c => `
            <div class="check-row ${c.pass ? 'pass' : 'miss'}">
              <span class="check-icon">${c.pass ? '✓' : '×'}</span>
              <div>
                <strong>${esc(c.name)} <small>(${c.pass ? `+${c.pts}` : `0/${c.pts}`})</small></strong>
                ${c.pass ? '' : `<p>${esc(c.fix)}</p>`}
              </div>
            </div>
          `).join('')}
        </div>
        ${failed.length ? `
          <div class="prompt-box" style="margin-top:24px">
            <div class="prompt-box-head">
              <strong>Auto-Upgraded Full Brief (UK Prompt Master Rules)</strong>
              <button class="btn-primary btn-sm" type="button" id="copyUpgradedBtn2">Copy upgraded</button>
            </div>
            <pre class="prompt-pre" id="upgradedPromptText">${esc(upgraded)}</pre>
          </div>
        ` : ''}
      `;
      document.getElementById('shareScoreBtn')?.addEventListener('click', () => copy(shareText, 'Score text copied — paste on Reddit/X/WhatsApp!'));
      document.getElementById('copyUpgradedBtn')?.addEventListener('click', () => copy(upgraded, 'Upgraded full brief copied!'));
      document.getElementById('copyUpgradedBtn2')?.addEventListener('click', () => copy(upgraded, 'Upgraded full brief copied!'));
      resBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }
})();
