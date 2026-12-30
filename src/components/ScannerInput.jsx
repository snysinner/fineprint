import { useState, useRef } from 'react';
import { Upload, FileText, ArrowRight, ShieldCheck, AlertTriangle, Sparkles, Highlighter, Mail } from 'lucide-react';
import { SAMPLE_CONTRACTS } from '../data/samples';
import { parseDocumentFile } from '../utils/fileParser';

export default function ScannerInput({ onScan, isScanning, aiEnabled }) {
  const [text, setText] = useState('');
  const [filename, setFilename] = useState('');
  const [fileMeta, setFileMeta] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const [parsing, setParsing] = useState(false);
  const fileInputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    setParsing(true);
    try {
      const parsed = await parseDocumentFile(file);
      setText(parsed.text);
      setFilename(parsed.filename);
      setFileMeta({ fileType: parsed.fileType, pageCount: parsed.pageCount });
    } catch (err) {
      setError(err.message || 'Failed to read file.');
    } finally {
      setParsing(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleSample = (sample) => {
    setError('');
    setText(sample.text);
    setFilename(sample.filename);
    setFileMeta({ fileType: 'SAMPLE', pageCount: 2 });
    onScan(sample.text, { filename: sample.filename, fileType: 'SAMPLE', pageCount: 2 });
  };

  const handleSubmit = () => {
    if (text.trim().length < 30) {
      setError('Paste at least a short paragraph (30+ characters) or drop a PDF/TXT file to scan.');
      return;
    }
    setError('');
    onScan(text, {
      filename: filename || 'Pasted Contract',
      fileType: fileMeta?.fileType || 'TEXT',
      pageCount: fileMeta?.pageCount,
    });
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
      {/* Hero */}
      <div className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/90 bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-900 shadow-xs">
          <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />
          Privacy-first contract scanner · Zero uploads required
        </div>

        <h1 className="mt-5 font-serif text-5xl font-normal leading-[1.06] tracking-tight text-slate-900 sm:text-6xl">
          Spot hidden <span className="italic text-rose-700">red flags</span> before you sign.
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
          Drop in an internship offer, rental lease, freelance contract, or app Terms of Service.
          Get an instant risk score, highlighted trap clauses, missing protections, and a ready-to-send negotiation email.
        </p>
      </div>

      {/* Main Scanner Card */}
      <div className="mt-9 rounded-3xl border border-slate-200/90 bg-white p-4 shadow-xl shadow-slate-900/5 sm:p-6">
        {/* Drop zone strip */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-between gap-3 rounded-2xl border-2 border-dashed px-4 py-4 transition sm:flex-row ${
            dragActive
              ? 'border-slate-900 bg-slate-100'
              : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-3 text-left">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-slate-700 shadow-xs ring-1 ring-slate-200">
              <Upload className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {parsing
                  ? 'Extracting text locally…'
                  : filename
                    ? `Loaded: ${filename}`
                    : 'Upload PDF, TXT, or Markdown'}
              </p>
              <p className="text-xs text-slate-500">
                Parsed 100% inside your browser — files never touch a server.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt,.md,application/pdf,text/plain"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-xs transition hover:border-slate-900 hover:bg-slate-50"
            >
              Choose File
            </button>
          </div>
        </div>

        {/* Textarea */}
        <div className="relative mt-4">
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (!e.target.value) {
                setFilename('');
                setFileMeta(null);
              }
            }}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleSubmit();
            }}
            placeholder="Or paste your contract, offer letter, lease, or Terms of Service text here…"
            rows={8}
            className="w-full resize-y rounded-2xl border border-slate-200 bg-[#FAF9F6]/60 p-4 font-mono text-[13px] leading-relaxed text-slate-800 placeholder:font-sans placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
          />

          {isScanning && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl bg-white/75 backdrop-blur-[1px]">
              <div className="h-16 w-full animate-scan-beam bg-gradient-to-b from-transparent via-amber-400/25 to-transparent" />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-amber-400 shadow-lg">
                  <Sparkles className="h-6 w-6 animate-pulse" />
                </div>
                <p className="mt-3 text-sm font-bold text-slate-900">Scanning clauses & checking missing protections…</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {aiEnabled ? 'Running Local Engine + AI deep review' : 'Running 27+ local red-flag detectors'}
                </p>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Footer controls */}
        <div className="mt-4 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <FileText className="h-3.5 w-3.5" />
              {wordCount} words
            </span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">Press <kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px]">Ctrl</kbd>+<kbd className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px]">Enter</kbd> to scan</span>
            {text && (
              <button
                type="button"
                onClick={() => {
                  setText('');
                  setFilename('');
                  setFileMeta(null);
                  setError('');
                }}
                className="font-semibold text-slate-600 hover:text-rose-600"
              >
                Clear
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={isScanning || parsing}
            onClick={handleSubmit}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white shadow-md shadow-slate-900/15 transition hover:bg-slate-800 disabled:opacity-60"
          >
            Scan for Red Flags
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* One-click Demo Samples */}
      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Instant Demo Samples — One Click to Scan
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SAMPLE_CONTRACTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleSample(sample)}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-slate-900 hover:shadow-md"
            >
              <div>
                <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 group-hover:bg-amber-100 group-hover:text-amber-800">
                  {sample.badge}
                </span>
                <h3 className="mt-2.5 text-sm font-bold text-slate-900">{sample.label}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{sample.subtitle}</p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-slate-700 group-hover:text-slate-900">
                Try sample <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Value props strip */}
      <div className="mt-10 grid grid-cols-1 gap-4 border-t border-slate-200/80 pt-8 sm:grid-cols-3">
        {[
          {
            icon: Highlighter,
            title: 'Clause-Level Highlights',
            desc: 'Clicks jump straight to the exact risky sentence inside the original document.',
          },
          {
            icon: AlertTriangle,
            title: 'Spots What’s Missing',
            desc: 'Detects absent protections like kill fees, deposit timelines, and AI opt-outs.',
          },
          {
            icon: Mail,
            title: 'Ready-to-Send Pushback',
            desc: 'Generates polite, firm, or student-friendly negotiation emails in one click.',
          },
        ].map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.title} className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-slate-700 shadow-xs ring-1 ring-slate-200">
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">{f.title}</h4>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{f.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
