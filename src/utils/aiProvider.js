/**
 * Optional BYOK (Bring Your Own Key) AI enhancement for Gemini & OpenAI.
 * Keys are stored strictly in browser localStorage and sent only to the selected provider API.
 */

const STORAGE_KEY = 'fineprint_ai_settings_v1';

export function loadAISettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { provider: 'local', apiKey: '' };
    return JSON.parse(raw);
  } catch {
    return { provider: 'local', apiKey: '' };
  }
}

export function saveAISettings(settings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

async function callGemini(prompt, apiKey, expectJson = false) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: expectJson
      ? { temperature: 0.2, responseMimeType: 'application/json' }
      : { temperature: 0.3 },
  };
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 140)}`);
  }
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

async function callOpenAI(prompt, apiKey, expectJson = false) {
  const body = {
    model: 'gpt-4o-mini',
    temperature: expectJson ? 0.2 : 0.3,
    messages: [{ role: 'user', content: prompt }],
  };
  if (expectJson) {
    body.response_format = { type: 'json_object' };
  }
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI API error (${res.status}): ${errText.slice(0, 140)}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content || '';
}

export async function enhanceWithAI(localResult, settings) {
  if (!settings || settings.provider === 'local' || !settings.apiKey?.trim()) {
    return localResult;
  }

  const trimmedText = localResult.rawText.slice(0, 18000);
  const prompt = `You are a sharp, plain-English consumer & contract reviewer helping an everyday person spot red flags BEFORE signing. This is educational guidance, not formal legal advice.

Analyze this contract text and return ONLY valid JSON with this exact schema:
{
  "summary": "2 concise plain-English sentences explaining what the user is really agreeing to and the biggest danger.",
  "riskScore": 0-100 integer (higher = riskier),
  "verdict": "short 3-5 word verdict",
  "additionalIssues": [
    {
      "title": "short issue title",
      "category": "one of: Financial & Costs, IP & Data, Termination & Lock-In, Liability & Disputes, Scope & Rights",
      "severity": "high | medium | low",
      "quote": "exact verbatim sentence or snippet from the document",
      "explanation": "clear plain-English explanation",
      "risk": "concrete downside for the signer",
      "suggestion": "specific edit to ask for",
      "question": "polite question to ask before signing"
    }
  ],
  "missingProtections": [
    { "label": "short missing clause", "impact": "why it matters" }
  ]
}

CONTRACT TEXT:
"""
${trimmedText}
"""`;

  const rawReply =
    settings.provider === 'gemini'
      ? await callGemini(prompt, settings.apiKey.trim(), true)
      : await callOpenAI(prompt, settings.apiKey.trim(), true);

  const parsed = JSON.parse(rawReply);

  // Merge AI findings with local exact-highlighted findings (dedup by title similarity)
  const existingTitles = new Set(localResult.issues.map((i) => i.title.toLowerCase()));
  const mergedIssues = [...localResult.issues];

  if (Array.isArray(parsed.additionalIssues)) {
    parsed.additionalIssues.forEach((aiIssue, idx) => {
      const t = (aiIssue.title || '').toLowerCase();
      if (!t || existingTitles.has(t)) return;
      const quote = aiIssue.quote || '';
      const pos = quote ? localResult.rawText.indexOf(quote.slice(0, 40)) : -1;
      mergedIssues.push({
        id: `ai-${idx}-${Date.now()}`,
        ruleId: `ai-${idx}`,
        title: aiIssue.title,
        category: aiIssue.category || 'Scope & Rights',
        severity: ['high', 'medium', 'low'].includes(aiIssue.severity) ? aiIssue.severity : 'medium',
        quote,
        start: pos >= 0 ? pos : -1,
        end: pos >= 0 ? pos + quote.length : -1,
        explanation: aiIssue.explanation || '',
        risk: aiIssue.risk || '',
        suggestion: aiIssue.suggestion || '',
        question: aiIssue.question || '',
        aiAdded: true,
      });
    });
  }

  const sevOrder = { high: 0, medium: 1, low: 2 };
  mergedIssues.sort((a, b) => sevOrder[a.severity] - sevOrder[b.severity]);

  const highCount = mergedIssues.filter((i) => i.severity === 'high').length;
  const mediumCount = mergedIssues.filter((i) => i.severity === 'medium').length;
  const lowCount = mergedIssues.filter((i) => i.severity === 'low').length;

  const missingMap = new Map();
  for (const m of [...localResult.missingProtections, ...(parsed.missingProtections || [])]) {
    if (m?.label && !missingMap.has(m.label.toLowerCase())) {
      missingMap.set(m.label.toLowerCase(), m);
    }
  }
  const missingProtections = Array.from(missingMap.values()).slice(0, 6);

  const score =
    typeof parsed.riskScore === 'number'
      ? Math.max(1, Math.min(99, Math.round((localResult.riskScore + parsed.riskScore) / 2)))
      : localResult.riskScore;

  return {
    ...localResult,
    engine: settings.provider,
    engineLabel: settings.provider === 'gemini' ? 'Gemini AI + Local' : 'OpenAI + Local',
    riskScore: score,
    verdict: parsed.verdict || localResult.verdict,
    summary: parsed.summary || localResult.summary,
    issues: mergedIssues,
    missingProtections,
    counts: {
      high: highCount,
      medium: mediumCount,
      low: lowCount,
      missing: missingProtections.length,
      fair: localResult.positiveSignals.length,
    },
    questions: mergedIssues.slice(0, 6).map((i) => i.question).filter(Boolean),
  };
}

export async function askQuestionWithAI(question, analysis, settings) {
  const prompt = `You are FinePrint, a helpful plain-English contract reviewer (not a lawyer). Answer the user's question concisely (3–5 sentences) using ONLY facts from this contract. If something isn't covered in the contract, explicitly warn them that it's missing.

CONTRACT (${analysis.docType}):
"""
${analysis.rawText.slice(0, 16000)}
"""

USER QUESTION: ${question}`;

  const text =
    settings.provider === 'gemini'
      ? await callGemini(prompt, settings.apiKey.trim(), false)
      : await callOpenAI(prompt, settings.apiKey.trim(), false);

  return {
    answer: text.trim(),
    quote: null,
    source: settings.provider,
  };
}
