import { useState, useMemo } from 'react';
import {
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle2,
  FileText,
  Highlighter,
  Mail,
  MessageSquare,
  Printer,
  Download,
  ArrowLeft,
  Search,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  ShieldAlert,
  Sparkles,
  CalendarClock,
  Wallet,
  Percent,
} from 'lucide-react';
import RiskGauge from './RiskGauge';
import AnnotatedDocument from './AnnotatedDocument';
import NegotiationPanel from './NegotiationPanel';
import FollowUpChat from './FollowUpChat';

function severityBadge(sev) {
  if (sev === 'high') {
    return {
      label: 'High Risk',
      classes: 'bg-rose-100 text-rose-800 border-rose-200',
      border: 'border-l-rose-500',
      icon: AlertTriangle,
    };
  }
  if (sev === 'medium') {
    return {
      label: 'Medium Risk',
      classes: 'bg-amber-100 text-amber-800 border-amber-200',
      border: 'border-l-amber-500',
      icon: AlertCircle,
    };
  }
  return {
    label: 'Low Risk',
    classes: 'bg-blue-100 text-blue-800 border-blue-200',
    border: 'border-l-blue-500',
    icon: Info,
  };
}

function downloadMarkdown(analysis) {
  const md = `# FinePrint Risk Report: ${analysis.filename}

- **Document Type:** ${analysis.docType}
- **Risk Score:** ${analysis.riskScore}/100 (Grade ${analysis.grade})
- **Verdict:** ${analysis.verdict}
- **Engine:** ${analysis.engineLabel}
- **Generated:** ${new Date(analysis.createdAt).toLocaleString()}

## Executive Summary
${analysis.summary}

## Red Flags Found (${analysis.issues.length})
${analysis.issues
  .map(
    (i, idx) => `### ${idx + 1}. ${i.title} (${i.severity.toUpperCase()})
- **Category:** ${i.category}
- **Quote:** "${i.quote}"
- **Explanation:** ${i.explanation}
- **Risk:** ${i.risk}
- **Suggested Edit:** ${i.suggestion}
- **Question to Ask:** ${i.question}
`
  )
  .join('\n')}

## Missing Protections (${analysis.missingProtections.length})
${analysis.missingProtections.map((m) => `- **${m.label}:** ${m.impact}`).join('\n') || '- None'}

> *Disclaimer: FinePrint provides educational contract insights, not formal legal advice.*
`;

  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `FinePrint_${analysis.filename.replace(/[^a-z0-9]/gi, '_')}.md`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportView({ analysis, aiSettings, onBack }) {
  const [activeTab, setActiveTab] = useState('findings');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeIssueId, setActiveIssueId] = useState(analysis.issues[0]?.id || null);
  const [expandedIds, setExpandedIds] = useState(
    () => new Set(analysis.issues.slice(0, 3).map((i) => i.id))
  );

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const jumpToDoc = (id) => {
    setActiveIssueId(id);
    setActiveTab('document');
  };

  const filteredIssues = useMemo(() => {
    return analysis.issues.filter((i) => {
      if (severityFilter !== 'all' && i.severity !== severityFilter) return false;
      if (searchQuery.trim()) {
        const hay = `${i.title} ${i.category} ${i.quote} ${i.explanation} ${i.suggestion}`.toLowerCase();
        if (!hay.includes(searchQuery.toLowerCase())) return false;
      }
      return true;
    });
  }, [analysis.issues, severityFilter, searchQuery]);

  const verdictBadgeColor =
    analysis.verdictTone === 'high'
      ? 'bg-rose-600 text-white'
      : analysis.verdictTone === 'medium'
        ? 'bg-amber-500 text-white'
        : 'bg-emerald-600 text-white';

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
      {/* Top action bar */}
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-slate-900 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Scan Another Document
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => downloadMarkdown(analysis)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export .md
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Executive Summary Card */}
      <div className="print-card rounded-3xl border border-slate-200/90 bg-white p-6 shadow-lg shadow-slate-900/5 sm:p-7">
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-center">
          <RiskGauge score={analysis.riskScore} grade={analysis.grade} />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${verdictBadgeColor}`}>
                {analysis.verdict}
              </span>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                {analysis.docType}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                <Sparkles className="h-3 w-3 text-amber-600" />
                {analysis.engineLabel}
              </span>
            </div>

            <h1 className="mt-3 truncate text-2xl font-extrabold tracking-tight text-slate-900">
              {analysis.filename}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
              {analysis.summary}
            </p>

            {/* Metric pills */}
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 ring-1 ring-rose-200/80">
                <AlertTriangle className="h-3.5 w-3.5" /> {analysis.counts.high} High Risk
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 ring-1 ring-amber-200/80">
                <AlertCircle className="h-3.5 w-3.5" /> {analysis.counts.medium} Medium Risk
              </span>
              {analysis.counts.low > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 ring-1 ring-blue-200/80">
                  <Info className="h-3.5 w-3.5" /> {analysis.counts.low} Low Risk
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 ring-1 ring-slate-200">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-600" /> {analysis.counts.missing} Missing Protections
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200/80">
                <CheckCircle2 className="h-3.5 w-3.5" /> {analysis.counts.fair} Fair Signals
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-500">
                <FileText className="h-3.5 w-3.5" /> {analysis.wordCount} words · ~{analysis.readingMinutes} min read
              </span>
            </div>
          </div>
        </div>

        {/* Key Numbers / Dates Extracted Strip */}
        {analysis.keyFacts?.length > 0 && (
          <div className="mt-6 border-t border-slate-100 pt-4">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Key Amounts, Deadlines & Percentages Spotted
            </p>
            <div className="flex flex-wrap gap-2">
              {analysis.keyFacts.map((f, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#FAF9F6] px-2.5 py-1 font-mono text-xs font-semibold text-slate-800"
                >
                  {f.kind === 'amount' ? (
                    <Wallet className="h-3 w-3 text-emerald-600" />
                  ) : f.kind === 'percent' ? (
                    <Percent className="h-3 w-3 text-indigo-600" />
                  ) : (
                    <CalendarClock className="h-3 w-3 text-amber-600" />
                  )}
                  {f.value}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="no-print mt-6 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'findings', label: `Red Flags (${analysis.issues.length})`, icon: AlertTriangle },
          { id: 'document', label: 'Annotated Document', icon: Highlighter },
          { id: 'negotiate', label: 'Negotiate & Email', icon: Mail },
          { id: 'chat', label: 'Ask Contract Q&A', icon: MessageSquare },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                active
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'findings' && (
          <div className="space-y-5">
            {/* Filters */}
            <div className="no-print flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all', label: `All (${analysis.issues.length})` },
                  { id: 'high', label: `High (${analysis.counts.high})` },
                  { id: 'medium', label: `Medium (${analysis.counts.medium})` },
                  { id: 'low', label: `Low (${analysis.counts.low})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setSeverityFilter(f.id)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      severityFilter === f.id
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter clauses…"
                  className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            {/* Issue Cards */}
            {filteredIssues.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
                <p className="mt-3 text-sm font-bold text-slate-900">No matching red flags</p>
                <p className="mt-1 text-xs text-slate-500">
                  {analysis.issues.length === 0
                    ? 'This document looks clean against our local red-flag patterns.'
                    : 'Try clearing your filter or search query.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredIssues.map((issue) => {
                  const meta = severityBadge(issue.severity);
                  const Icon = meta.icon;
                  const expanded = expandedIds.has(issue.id);

                  return (
                    <div
                      key={issue.id}
                      className={`print-card overflow-hidden rounded-2xl border border-slate-200 border-l-4 ${meta.border} bg-white shadow-xs transition hover:shadow-sm`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleExpand(issue.id)}
                        className="flex w-full items-start justify-between gap-4 p-4 text-left sm:p-5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${meta.classes}`}
                            >
                              <Icon className="h-3 w-3" />
                              {meta.label}
                            </span>
                            <span className="text-[11px] font-medium text-slate-500">{issue.category}</span>
                            {issue.aiAdded && (
                              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                                AI Detected
                              </span>
                            )}
                          </div>
                          <h3 className="mt-2 text-base font-bold text-slate-900">{issue.title}</h3>
                          {!expanded && (
                            <p className="mt-1 line-clamp-1 text-xs text-slate-500">{issue.explanation}</p>
                          )}
                        </div>
                        <span className="no-print mt-1 rounded-lg bg-slate-100 p-1.5 text-slate-500">
                          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </span>
                      </button>

                      {expanded && (
                        <div className="border-t border-slate-100 bg-slate-50/50 px-4 pb-5 pt-4 sm:px-5">
                          {issue.quote && (
                            <div className="rounded-xl border border-slate-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-slate-700">
                              “{issue.quote}”
                            </div>
                          )}

                          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                            <div className="rounded-xl bg-white p-3.5 ring-1 ring-slate-200/80">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                Plain English
                              </p>
                              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                                {issue.explanation}
                              </p>
                            </div>
                            <div className="rounded-xl bg-rose-50/80 p-3.5 ring-1 ring-rose-200/70">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
                                Why It Matters
                              </p>
                              <p className="mt-1.5 text-xs leading-relaxed text-rose-900">
                                {issue.risk}
                              </p>
                            </div>
                            <div className="rounded-xl bg-emerald-50/80 p-3.5 ring-1 ring-emerald-200/70">
                              <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                                <Lightbulb className="h-3 w-3" /> What to Push Back On
                              </p>
                              <p className="mt-1.5 text-xs leading-relaxed text-emerald-900">
                                {issue.suggestion}
                              </p>
                            </div>
                          </div>

                          <div className="no-print mt-3 flex flex-wrap items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => jumpToDoc(issue.id)}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 hover:text-indigo-700"
                            >
                              <Highlighter className="h-3.5 w-3.5" />
                              View highlighted in document →
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveTab('negotiate')}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
                            >
                              <Mail className="h-3.5 w-3.5" />
                              Include in negotiation email
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Missing protections summary */}
            {analysis.missingProtections.length > 0 && (
              <div className="print-card rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-amber-950">
                  <ShieldAlert className="h-4 w-4 text-amber-700" />
                  Missing Protections Worth Adding ({analysis.missingProtections.length})
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {analysis.missingProtections.map((m, idx) => (
                    <div key={idx} className="rounded-xl border border-amber-200/80 bg-white p-3.5">
                      <p className="text-xs font-bold text-slate-900">{m.label}</p>
                      <p className="mt-1 text-xs text-slate-600">{m.impact}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Positive fair signals */}
            {analysis.positiveSignals.length > 0 && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-950">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Fair / Protective Clauses Spotted
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {analysis.positiveSignals.map((sig) => (
                    <span
                      key={sig}
                      className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200"
                    >
                      ✓ {sig}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'document' && (
          <AnnotatedDocument
            rawText={analysis.rawText}
            issues={analysis.issues}
            activeIssueId={activeIssueId}
            onSelectIssue={setActiveIssueId}
          />
        )}

        {activeTab === 'negotiate' && <NegotiationPanel analysis={analysis} />}

        {activeTab === 'chat' && <FollowUpChat analysis={analysis} aiSettings={aiSettings} />}
      </div>

      {/* Disclaimer */}
      <p className="mt-10 border-t border-slate-200/80 pt-5 text-center text-[11px] text-slate-500">
        <strong>Disclaimer:</strong> FinePrint highlights common consumer and contract risk patterns for educational clarity and is not a law firm or substitute for qualified legal advice.
      </p>
    </div>
  );
}
