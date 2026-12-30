import { useEffect, useMemo, useRef } from 'react';
import { AlertTriangle, Lightbulb, ArrowUpRight } from 'lucide-react';

export default function AnnotatedDocument({ rawText, issues, activeIssueId, onSelectIssue }) {
  const activeMarkRef = useRef(null);

  // Build non-overlapping sorted highlight segments
  const segments = useMemo(() => {
    const valid = issues
      .filter((i) => i.start >= 0 && i.end > i.start && i.end <= rawText.length)
      .sort((a, b) => a.start - b.start);

    const out = [];
    let cursor = 0;
    for (const issue of valid) {
      if (issue.start < cursor) continue;
      if (issue.start > cursor) {
        out.push({ type: 'text', content: rawText.slice(cursor, issue.start) });
      }
      out.push({
        type: 'mark',
        content: rawText.slice(issue.start, issue.end),
        issue,
      });
      cursor = issue.end;
    }
    if (cursor < rawText.length) {
      out.push({ type: 'text', content: rawText.slice(cursor) });
    }
    return out;
  }, [rawText, issues]);

  useEffect(() => {
    if (activeMarkRef.current) {
      activeMarkRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeIssueId]);

  const activeIssue = issues.find((i) => i.id === activeIssueId) || issues[0];

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
      {/* Left: Annotated source text */}
      <div className="md:col-span-7 lg:col-span-8">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
            <span className="text-xs font-bold text-slate-700">Annotated Original Document</span>
            <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-rose-300 ring-1 ring-rose-500" /> High
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-200 ring-1 ring-amber-500" /> Medium
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-blue-200 ring-1 ring-blue-500" /> Low
              </span>
            </div>
          </div>

          <div className="max-h-[620px] overflow-y-auto p-6 font-mono text-[13px] leading-7 text-slate-800 whitespace-pre-wrap">
            {segments.map((seg, idx) => {
              if (seg.type === 'text') {
                return <span key={idx}>{seg.content}</span>;
              }
              const isSelected = seg.issue.id === activeIssue?.id;
              return (
                <mark
                  key={seg.issue.id}
                  ref={isSelected ? activeMarkRef : null}
                  onClick={() => onSelectIssue(seg.issue.id)}
                  title={`${seg.issue.title} (${seg.issue.severity})`}
                  className={`clause-mark clause-mark-${seg.issue.severity} ${
                    isSelected ? 'clause-mark-active' : ''
                  }`}
                >
                  {seg.content}
                </mark>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Sticky Inspector */}
      <div className="md:col-span-5 lg:col-span-4">
        <div className="sticky top-20 space-y-3">
          {activeIssue ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    activeIssue.severity === 'high'
                      ? 'bg-rose-100 text-rose-800'
                      : activeIssue.severity === 'medium'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {activeIssue.severity} risk
                </span>
                <span className="text-[11px] font-medium text-slate-500">{activeIssue.category}</span>
              </div>

              <h3 className="mt-3 text-base font-bold text-slate-900">{activeIssue.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{activeIssue.explanation}</p>

              <div className="mt-3 rounded-xl border border-rose-100 bg-rose-50/70 p-3 text-xs text-rose-900">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="h-3.5 w-3.5" /> Why it hurts you
                </div>
                <p className="mt-1 leading-relaxed text-rose-800/90">{activeIssue.risk}</p>
              </div>

              <div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3 text-xs text-emerald-900">
                <div className="flex items-center gap-1.5 font-bold">
                  <Lightbulb className="h-3.5 w-3.5" /> What to ask instead
                </div>
                <p className="mt-1 leading-relaxed text-emerald-800/90">{activeIssue.suggestion}</p>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center text-xs text-slate-500">
              No highlighted clauses found in this document.
            </div>
          )}

          {/* Quick jump list */}
          {issues.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
              <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Jump to clause ({issues.length})
              </p>
              <div className="max-h-56 space-y-1 overflow-y-auto">
                {issues.map((item) => {
                  const active = item.id === activeIssue?.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => onSelectIssue(item.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                        active ? 'bg-slate-900 font-semibold text-white' : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="truncate">{item.title}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-70" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
