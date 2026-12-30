import { useState, useEffect } from 'react';
import { X, ShieldCheck, Sparkles, Lock, Trash2, Check } from 'lucide-react';

export default function SettingsModal({ open, settings, onSave, onClose }) {
  const [provider, setProvider] = useState(settings.provider);
  const [apiKey, setApiKey] = useState(settings.apiKey || '');

  useEffect(() => {
    if (open) {
      setProvider(settings.provider);
      setApiKey(settings.apiKey || '');
    }
  }, [open, settings]);

  if (!open) return null;

  const handleSave = (e) => {
    e.preventDefault();
    onSave({ provider, apiKey: provider === 'local' ? '' : apiKey.trim() });
    onClose();
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs">
      <div className="animate-fade-up w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Analysis Engine Settings</h2>
            <p className="mt-1 text-xs text-slate-500">
              FinePrint works offline out of the box. Optionally add your own API key for deeper AI analysis & Q&A.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {[
              { id: 'local', label: 'Local Engine', desc: 'Instant, offline & 100% private', icon: ShieldCheck, badge: 'Default' },
              { id: 'gemini', label: 'Gemini AI', desc: 'Google gemini-2.0-flash', icon: Sparkles, badge: 'BYOK' },
              { id: 'openai', label: 'OpenAI', desc: 'gpt-4o-mini', icon: Sparkles, badge: 'BYOK' },
            ].map((opt) => {
              const Icon = opt.icon;
              const active = provider === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setProvider(opt.id)}
                  className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                      : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <Icon className={`h-4 w-4 ${active ? 'text-amber-400' : 'text-slate-500'}`} />
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                        active ? 'bg-white/15 text-amber-200' : 'bg-slate-200/80 text-slate-600'
                      }`}
                    >
                      {opt.badge}
                    </span>
                  </div>
                  <span className="mt-2 text-xs font-bold">{opt.label}</span>
                  <span className={`mt-0.5 text-[11px] leading-snug ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                    {opt.desc}
                  </span>
                </button>
              );
            })}
          </div>

          {provider !== 'local' && (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  {provider === 'gemini' ? 'Google Gemini API Key' : 'OpenAI API Key'}
                </label>
                {apiKey && (
                  <button
                    type="button"
                    onClick={() => setApiKey('')}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 hover:text-rose-700"
                  >
                    <Trash2 className="h-3 w-3" /> Clear
                  </button>
                )}
              </div>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={provider === 'gemini' ? 'AIzaSy...' : 'sk-...'}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
              <p className="flex items-start gap-1.5 text-[11px] text-slate-500">
                <Lock className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />
                Stored only in your browser’s localStorage and sent directly to{' '}
                {provider === 'gemini' ? 'generativelanguage.googleapis.com' : 'api.openai.com'}. If a request fails,
                FinePrint gracefully falls back to the local engine.
              </p>
            </div>
          )}

          {provider === 'local' && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <div>
                <p className="font-semibold">Zero network calls — Maximum privacy</p>
                <p className="mt-0.5 text-emerald-800/80">
                  Your contracts, offer letters, and rental agreements never leave this device. Over 27 legal red-flag patterns, missing-clause checks, inline highlights, and negotiation emails run locally in milliseconds.
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Check className="h-3.5 w-3.5" />
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
