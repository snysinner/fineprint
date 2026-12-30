import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, ShieldCheck, Quote } from 'lucide-react';
import { answerQuestionLocal } from '../utils/analyzer';
import { askQuestionWithAI } from '../utils/aiProvider';

const QUICK_PROMPTS = [
  'Can I cancel or quit early without paying a penalty?',
  'Do they own my personal side projects or uploaded data?',
  'What happens with my deposit or refunds?',
  'Can they change the rules or price later?',
];

function renderSimpleMarkdown(text) {
  return text.split('\n').map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={i} className={i > 0 ? 'mt-1.5' : ''}>
        {parts.map((p, idx) =>
          p.startsWith('**') && p.endsWith('**') ? (
            <strong key={idx} className="font-semibold text-slate-900">
              {p.slice(2, -2)}
            </strong>
          ) : (
            <span key={idx}>{p}</span>
          )
        )}
      </p>
    );
  });
}

export default function FollowUpChat({ analysis, aiSettings }) {
  const isAI = aiSettings.provider !== 'local' && Boolean(aiSettings.apiKey?.trim());
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      answer: `Ask anything about **${analysis.filename}** in plain English. I’ll point to the exact clause (or warn you if a protection is missing).`,
      quote: null,
      source: isAI ? aiSettings.provider : 'local',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendQuestion = async (qText) => {
    const trimmed = qText.trim();
    if (!trimmed || loading) return;
    setMessages((prev) => [...prev, { role: 'user', answer: trimmed }]);
    setInput('');
    setLoading(true);

    try {
      let reply;
      if (isAI) {
        try {
          reply = await askQuestionWithAI(trimmed, analysis, aiSettings);
        } catch {
          reply = answerQuestionLocal(trimmed, analysis);
        }
      } else {
        await new Promise((r) => setTimeout(r, 260));
        reply = answerQuestionLocal(trimmed, analysis);
      }
      setMessages((prev) => [...prev, { role: 'assistant', ...reply }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Ask This Contract</h3>
          <p className="text-[11px] text-slate-500">Plain-English Q&A grounded in your scanned text</p>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
            isAI ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'
          }`}
        >
          {isAI ? <Sparkles className="h-3 w-3" /> : <ShieldCheck className="h-3 w-3" />}
          {isAI ? `${aiSettings.provider} AI` : 'Offline Clause Search'}
        </span>
      </div>

      {/* Messages */}
      <div className="max-h-[420px] min-h-[260px] space-y-4 overflow-y-auto p-5">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${
                m.role === 'user'
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-[#FAF9F6] text-slate-700'
              }`}
            >
              {m.role === 'user' ? m.answer : renderSimpleMarkdown(m.answer)}
              {m.quote && (
                <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-slate-200 bg-white p-2.5 font-mono text-[11px] text-slate-600">
                  <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>“{m.quote}”</span>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-500">
              Checking clauses…
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      <div className="flex flex-wrap gap-1.5 border-t border-slate-100 bg-slate-50/70 px-4 py-2.5">
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp}
            type="button"
            onClick={() => sendQuestion(qp)}
            className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-700 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(input);
        }}
        className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask e.g. 'Can they lock me out?' or 'What is the notice period?'"
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white transition hover:bg-slate-800 disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
