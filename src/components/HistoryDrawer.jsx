import { X, FileText, Trash2, Clock } from 'lucide-react';

function scoreBadgeColor(score) {
  if (score >= 70) return 'bg-rose-100 text-rose-800 border-rose-200';
  if (score >= 48) return 'bg-orange-100 text-orange-800 border-orange-200';
  if (score >= 28) return 'bg-amber-100 text-amber-800 border-amber-200';
  return 'bg-emerald-100 text-emerald-800 border-emerald-200';
}

export default function HistoryDrawer({ open, items, onSelect, onDelete, onClearAll, onClose }) {
  if (!open) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end bg-slate-950/35 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Scan History</h2>
            <p className="text-xs text-slate-500">Saved locally on this browser</p>
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                onClick={onClearAll}
                className="rounded-md px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
              >
                Clear All
              </button>
            )}
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
              <FileText className="h-10 w-10 stroke-[1.5]" />
              <p className="mt-3 text-sm font-medium text-slate-600">No scans yet</p>
              <p className="mt-1 max-w-[220px] text-xs">
                Scan a contract or try a sample document to save reports here automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {items.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  className="group cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 transition hover:border-slate-900/30 hover:bg-white hover:shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">{item.filename}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{item.docType}</p>
                    </div>
                    <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-bold ${scoreBadgeColor(item.riskScore)}`}>
                      Risk {item.riskScore}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(item.createdAt).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <div className="flex items-center gap-2">
                      <span>{item.counts?.high || 0} high · {item.counts?.medium || 0} med</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(item.id);
                        }}
                        className="rounded p-1 text-slate-400 opacity-0 transition hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100"
                        title="Delete scan"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
