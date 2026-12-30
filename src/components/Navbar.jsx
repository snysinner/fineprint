import { ShieldCheck, Sparkles, History, Settings, Plus } from 'lucide-react';

export default function Navbar({ aiSettings, historyCount, onOpenHistory, onOpenSettings, onNewScan, hasReport }) {
  const isAI = aiSettings.provider !== 'local' && Boolean(aiSettings.apiKey?.trim());

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-[#FAF9F6]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <button
          onClick={onNewScan}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-amber-400 shadow-sm transition-transform group-hover:scale-105">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-extrabold tracking-tight text-slate-900">FinePrint</span>
              <span className="hidden rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800 sm:inline-block">
                v1.0
              </span>
            </div>
            <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Read what you’re really signing
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenSettings}
            className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition sm:inline-flex ${
              isAI
                ? 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
            title="Configure analysis engine"
          >
            {isAI ? <Sparkles className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
            {isAI
              ? `AI Mode (${aiSettings.provider === 'gemini' ? 'Gemini' : 'OpenAI'})`
              : '100% Private Local Scan'}
          </button>

          <button
            onClick={onOpenHistory}
            className="relative inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50"
          >
            <History className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">History</span>
            {historyCount > 0 && (
              <span className="ml-0.5 rounded-full bg-slate-900 px-1.5 py-0.2 text-[10px] font-bold text-white">
                {historyCount}
              </span>
            )}
          </button>

          <button
            onClick={onOpenSettings}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50"
            aria-label="Settings"
          >
            <Settings className="h-4 w-4" />
          </button>

          {hasReport && (
            <button
              onClick={onNewScan}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New Scan</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
