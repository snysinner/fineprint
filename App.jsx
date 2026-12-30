import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ScannerInput from './components/ScannerInput';
import ReportView from './components/ReportView';
import SettingsModal from './components/SettingsModal';
import HistoryDrawer from './components/HistoryDrawer';
import { analyzeContractLocal } from './utils/analyzer';
import { loadAISettings, saveAISettings, enhanceWithAI } from './utils/aiProvider';

const HISTORY_KEY = 'fineprint_history_v1';

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [aiSettings, setAiSettings] = useState(() => loadAISettings());
  const [history, setHistory] = useState(() => loadHistory());
  const [currentReport, setCurrentReport] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 20)));
    } catch {
      /* ignore quota */
    }
  }, [history]);

  const showToast = (message, tone = 'info') => {
    setToast({ message, tone });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSaveSettings = (next) => {
    setAiSettings(next);
    saveAISettings(next);
    showToast(
      next.provider === 'local'
        ? 'Switched to 100% private local scanning.'
        : `AI mode enabled (${next.provider === 'gemini' ? 'Gemini' : 'OpenAI'}).`,
      'success'
    );
  };

  const handleScan = async (text, meta = {}) => {
    setIsScanning(true);
    try {
      // Brief visual beat so scanning feels deliberate and responsive
      await new Promise((r) => setTimeout(r, 420));
      let result = analyzeContractLocal(text, meta);

      const useAI = aiSettings.provider !== 'local' && Boolean(aiSettings.apiKey?.trim());
      if (useAI) {
        try {
          result = await enhanceWithAI(result, aiSettings);
        } catch (err) {
          showToast(`AI call failed — showing instant local report (${err.message.slice(0, 60)})`, 'warn');
        }
      }

      setCurrentReport(result);
      setHistory((prev) => [result, ...prev.filter((h) => h.id !== result.id)].slice(0, 20));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsScanning(false);
    }
  };

  const aiEnabled = aiSettings.provider !== 'local' && Boolean(aiSettings.apiKey?.trim());

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        aiSettings={aiSettings}
        historyCount={history.length}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onNewScan={() => setCurrentReport(null)}
        hasReport={Boolean(currentReport)}
      />

      <main className="flex-1">
        {currentReport ? (
          <ReportView
            analysis={currentReport}
            aiSettings={aiSettings}
            onBack={() => setCurrentReport(null)}
          />
        ) : (
          <ScannerInput
            onScan={handleScan}
            isScanning={isScanning}
            aiEnabled={aiEnabled}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200/70 bg-white/50 py-4 text-center text-[11px] text-slate-500">
        Built with <span className="font-semibold text-slate-700">FinePrint</span> — Terms & Contract Red-Flag Scanner · Runs locally in your browser.
      </footer>

      <SettingsModal
        open={settingsOpen}
        settings={aiSettings}
        onSave={handleSaveSettings}
        onClose={() => setSettingsOpen(false)}
      />

      <HistoryDrawer
        open={historyOpen}
        items={history}
        onSelect={(item) => setCurrentReport(item)}
        onDelete={(id) => setHistory((prev) => prev.filter((i) => i.id !== id))}
        onClearAll={() => setHistory([])}
        onClose={() => setHistoryOpen(false)}
      />

      {toast && (
        <div className="no-print fixed bottom-5 left-1/2 z-50 -translate-x-1/2 animate-fade-up rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-xl">
          {toast.message}
        </div>
      )}
    </div>
  );
}
