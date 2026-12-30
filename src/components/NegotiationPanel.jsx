import { useState, useMemo } from 'react';
import { Copy, Check, Mail, HelpCircle, ShieldAlert } from 'lucide-react';
import { buildNegotiationEmail } from '../utils/analyzer';

export default function NegotiationPanel({ analysis }) {
  const [tone, setTone] = useState('polite');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedQuestions, setCopiedQuestions] = useState(false);

  const email = useMemo(() => buildNegotiationEmail(analysis, tone), [analysis, tone]);

  const copyText = async (txt, setter) => {
    try {
      await navigator.clipboard.writeText(txt);
      setter(true);
      setTimeout(() => setter(false), 1800);
    } catch {
      /* ignore clipboard fallback */
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Ready-to-send email */}
      <div className="lg:col-span-7">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-amber-400">
                <Mail className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Ready-to-Send Negotiation Email</h3>
                <p className="text-[11px] text-slate-500">Auto-drafted from your highest-risk findings</p>
              </div>
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
              {[
                { id: 'polite', label: 'Polite' },
                { id: 'student', label: 'Student' },
                { id: 'firm', label: 'Firm' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTone(t.id)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    tone === t.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-[#FAF9F6] p-4">
            <p className="border-b border-slate-200 pb-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Subject:</span> {email.subject}
            </p>
            <pre className="mt-3 whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-slate-800">
              {email.body}
            </pre>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              onClick={() => copyText(`Subject: ${email.subject}\n\n${email.body}`, setCopiedEmail)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              {copiedEmail ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedEmail ? 'Copied to Clipboard!' : 'Copy Email Draft'}
            </button>

            <a
              href={`mailto:?subject=${encodeURIComponent(email.subject)}&body=${encodeURIComponent(email.body)}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Open in Mail App
            </a>
          </div>
        </div>
      </div>

      {/* Right: Questions & Missing Protections */}
      <div className="space-y-5 lg:col-span-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">Questions to Ask Before Signing</h3>
            </div>
            {analysis.questions.length > 0 && (
              <button
                onClick={() =>
                  copyText(
                    analysis.questions.map((q, i) => `${i + 1}. ${q}`).join('\n'),
                    setCopiedQuestions
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
              >
                {copiedQuestions ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                {copiedQuestions ? 'Copied' : 'Copy all'}
              </button>
            )}
          </div>

          <ul className="mt-3 space-y-2.5">
            {(analysis.questions.length > 0
              ? analysis.questions
              : ['No critical red-flag questions triggered — still confirm key dates and refund timelines in writing.']
            ).map((q, i) => (
              <li key={i} className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">
                  {i + 1}
                </span>
                <span>{q}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-amber-700" />
            <h3 className="text-sm font-bold text-amber-950">Missing Protections</h3>
          </div>
          <p className="mt-1 text-xs text-amber-800/80">
            Standard safeguards we expected to see in a {analysis.docType} that appear absent:
          </p>
          <ul className="mt-3 space-y-2">
            {analysis.missingProtections.length > 0 ? (
              analysis.missingProtections.map((m, idx) => (
                <li key={idx} className="rounded-xl border border-amber-200/80 bg-white p-3 text-xs">
                  <p className="font-bold text-slate-900">{m.label}</p>
                  <p className="mt-0.5 text-slate-600">{m.impact}</p>
                </li>
              ))
            ) : (
              <li className="text-xs text-emerald-800">All expected baseline protections were detected!</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
