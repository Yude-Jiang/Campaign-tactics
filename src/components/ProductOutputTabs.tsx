import React from 'react';
import { Eye, FileCode, BarChart3, Copy, Download, Sparkles, Languages, Check, Loader2, AlertCircle, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { GeoSignals } from '../services/structuralParser';

interface Props {
  content: string;
  analysis: string;
  schema: string;
  schemaStatus: 'idle' | 'loading' | 'success' | 'error';
  schemaError: string | null;
  onHumanize: () => void;
  onTranslate: (lang: string) => void;
  isHumanizing: boolean;
  isTranslating: boolean;
  t: any;
  geoSignalsBefore?: GeoSignals | null;
  geoSignalsAfter?: GeoSignals | null;
}

// ─── GEO Audit Panel ─────────────────────────────────────────────────────────

const GeoAuditPanel: React.FC<{ before: GeoSignals; after: GeoSignals; t: any }> = ({ before, after, t }) => {
  const p = t.production;
  const signals: { key: keyof GeoSignals; label: string; higherIsBetter: boolean }[] = [
    { key: 'quantifiedClaims', label: p.signalQuantClaims, higherIsBetter: true  },
    { key: 'techTerms',        label: p.signalTechTerms,   higherIsBetter: true  },
    { key: 'citableChunks',    label: p.signalCitable,     higherIsBetter: true  },
    { key: 'hedgeWords',       label: p.signalHedgeWords,  higherIsBetter: false },
  ];

  return (
    <div className="rounded-2xl border border-slate-100 overflow-hidden mb-6">
      <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 flex items-center gap-2">
        <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest">{p.geoAuditTitle}</span>
        {after.blufCompliance && (
          <span className="ml-auto text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
            {p.blufCompliance}
          </span>
        )}
      </div>
      <div className="divide-y divide-slate-50">
        {signals.map(({ key, label, higherIsBetter }) => {
          const b = before[key] as number;
          const a = after[key] as number;
          const improved = higherIsBetter ? a > b : a < b;
          const regressed = higherIsBetter ? a < b : a > b;
          const delta = a - b;
          const sign = delta > 0 ? '+' : '';
          return (
            <div key={key} className="grid grid-cols-[1fr_auto_auto_auto] items-center px-4 py-2.5 gap-3">
              <span className="text-xs font-bold text-slate-600">{label}</span>
              <span className="text-[11px] text-slate-400 tabular-nums w-8 text-right">{b}</span>
              <span className="text-xs font-semibold tabular-nums w-8 text-right text-[#1e40af]">{a}</span>
              <div className="flex items-center gap-1 w-16 justify-end">
                {improved ? (
                  <><TrendingUp className="w-3 h-3 text-emerald-500" /><span className="text-xs font-semibold text-emerald-600">{sign}{delta}</span></>
                ) : regressed ? (
                  <><TrendingDown className="w-3 h-3 text-red-400" /><span className="text-xs font-semibold text-red-500">{sign}{delta}</span></>
                ) : (
                  <><Minus className="w-3 h-3 text-slate-300" /><span className="text-xs font-semibold text-slate-400">—</span></>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="bg-slate-50 px-4 py-2 border-t border-slate-100 grid grid-cols-[1fr_auto_auto_auto] gap-3">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">{p.wordCount}</span>
        <span className="text-[9px] text-slate-400 tabular-nums w-8 text-right">{before.wordCount}</span>
        <span className="text-[11px] font-semibold text-[#1e40af] tabular-nums w-8 text-right">{after.wordCount}</span>
        <div className="w-16" />
      </div>
    </div>
  );
};

// ─── Footer helper ────────────────────────────────────────────────────────────

const buildFooter = () => {
  const date = new Date().toISOString().slice(0, 10);
  return `\n\n---\n\n*Date: ${date} © 2026 GEO Strategic Hub • Created by Yude.jiang@st.com*`;
};

// ─── Main Component ───────────────────────────────────────────────────────────

const ProductOutputTabs: React.FC<Props> = ({
  content, analysis, schema,
  schemaStatus, schemaError,
  onHumanize, onTranslate,
  isHumanizing, isTranslating, t,
  geoSignalsBefore, geoSignalsAfter,
}) => {
  const [activeTab, setActiveTab] = React.useState<'preview' | 'analysis' | 'schema'>('preview');
  const [copied, setCopied] = React.useState(false);
  const p = t.production;

  const extractTitle = (text: string) => {
    if (!text) return 'Document';
    const match = text.match(/^#\s+(.*)/m) || text.match(/^##\s+(.*)/m);
    if (match) return match[1].trim().replace(/[\\/:*?"<>|]/g, '_').replace(/\s+/g, '_').slice(0, 50);
    const firstLine = text.split('\n').find(l => l.trim().length > 0);
    if (firstLine) return firstLine.trim().replace(/[#\\/:*?"<>|]/g, '').replace(/\s+/g, '_').slice(0, 50);
    return 'Document';
  };

  const handleCopy = () => {
    let text = activeTab === 'schema' ? schema : activeTab === 'analysis' ? analysis : content;
    if (activeTab === 'preview' && text) text += buildFooter();
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = () => {
    if (!content) return;

    const footer = buildFooter();
    let exportText = `# GEO Optimized Content\n\n${content}${footer}\n\n`;

    if (analysis) {
      exportText += `\n---\n\n# Strategic Analysis\n\n${analysis}\n`;
    }

    if (schema) {
      exportText += `\n---\n\n# JSON-LD Schema\n\n\`\`\`json\n${schema}\n\`\`\`\n`;
    }

    const blob = new Blob([exportText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    const title = extractTitle(content);
    const date = new Date().toISOString().slice(0,10).replace(/-/g, '');

    a.style.display = 'none';
    a.href = url;
    a.download = `GEO_${title}_${date}.md`;
    document.body.appendChild(a);
    a.click();

    alert(`${p.exportAlert}GEO_${title}_${date}.md`);

    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  };

  return (
    <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col h-[850px] animate-fade-in relative">
      {/* Tab Header */}
      <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex bg-slate-200/50 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('preview')}
            className={`flex items-center gap-2 px-6 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'preview' ? 'bg-white text-[#1e40af] shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Eye className="w-4 h-4" /> {p.tabPreview}
          </button>
          <button
            onClick={() => setActiveTab('analysis')}
            className={`flex items-center gap-2 px-6 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'analysis' ? 'bg-white text-[#1e40af] shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <BarChart3 className="w-4 h-4" /> {p.tabAnalysis}
          </button>
          <button
            onClick={() => setActiveTab('schema')}
            className={`flex items-center gap-2 px-6 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'schema' ? 'bg-white text-[#1e40af] shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <FileCode className="w-4 h-4" /> {p.tabSchema}
          </button>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'preview' && (
            <>
              <button
                onClick={onHumanize}
                disabled={isHumanizing || !content}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#1e40af] to-[#1d4ed8] text-white rounded-xl text-xs font-semibold uppercase tracking-widest hover:scale-105 transition-all disabled:opacity-30 disabled:hover:scale-100"
              >
                {isHumanizing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-[#3b82f6]" />}
                {p.humanizeBtn}
              </button>

              <div className={`relative flex items-center gap-2 px-4 py-2 bg-slate-100 text-[#1e40af] rounded-xl text-xs font-semibold uppercase tracking-widest transition-all ${(isTranslating || !content) ? 'opacity-30 cursor-not-allowed' : 'hover:bg-slate-200 cursor-pointer'}`}>
                <Languages className="w-3.5 h-3.5" />
                {isTranslating ? p.translating : p.translateBtn}
                <select
                  disabled={isTranslating || !content}
                  onChange={(e) => {
                    if(e.target.value) {
                      onTranslate(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  className="absolute inset-0 opacity-0 w-full h-full cursor-pointer disabled:cursor-not-allowed"
                >
                  <option value="">{p.translationSelectPlaceholder}</option>
                  <option value="zh">中文 (Chinese)</option>
                  <option value="en">English (English)</option>
                  <option value="jp">日本語 (Japanese)</option>
                  <option value="kr">한국어 (Korean)</option>
                </select>
              </div>
            </>
          )}

          <div className="w-px h-6 bg-slate-200 mx-2" />

          <button
            onClick={handleCopy}
            className="p-2 bg-slate-100 text-slate-500 rounded-xl hover:bg-[#3b82f6]/10 hover:text-[#3b82f6] transition-all relative"
            title={p.copy}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Content Viewport */}
      <div className="flex-1 overflow-y-auto p-10 bg-slate-50/30 custom-scrollbar">
        {activeTab === 'preview' && (
          <article className="prose prose-slate max-w-none prose-lg prose-p:mb-8 prose-p:leading-[1.85] prose-headings:font-black prose-headings:uppercase prose-headings:tracking-tight prose-headings:mt-12 prose-headings:mb-6 prose-h2:text-2xl prose-h3:text-xl prose-a:text-[#3b82f6] prose-code:bg-slate-100 prose-pre:bg-[#1e40af] prose-pre:text-white prose-pre:rounded-2xl prose-pre:shadow-lg prose-li:mb-4 prose-ul:my-6 prose-ol:my-6 prose-strong:text-[#1e40af] prose-blockquote:border-[#3b82f6] prose-blockquote:bg-slate-50 prose-blockquote:rounded-xl prose-hr:my-12">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{content || p.emptyHint || 'Content will appear here after generation...'}</ReactMarkdown>
            {content && (
              <div className="not-prose mt-12 pt-5 border-t border-slate-200 text-[10px] text-slate-400 font-mono tracking-tight">
                Date: {new Date().toISOString().slice(0, 10)} © 2026 GEO Strategic Hub • Created by Yude.jiang@st.com
              </div>
            )}
          </article>
        )}

        {activeTab === 'analysis' && (
          <div className="space-y-6">
            {geoSignalsBefore && geoSignalsAfter && (
              <GeoAuditPanel before={geoSignalsBefore} after={geoSignalsAfter} t={t} />
            )}
            <article className="prose prose-slate max-w-none prose-lg prose-p:mb-8 prose-p:leading-[1.85] prose-headings:font-black prose-headings:text-[#1e40af] prose-headings:uppercase prose-headings:tracking-tight prose-headings:mt-10 prose-headings:mb-6 prose-h2:text-2xl prose-h3:text-xl prose-li:mb-4 prose-ul:my-6 prose-ol:my-6 prose-strong:text-[#1e40af] prose-blockquote:border-[#3b82f6] prose-blockquote:bg-blue-50 prose-blockquote:rounded-xl prose-hr:my-12">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{analysis || p.emptyHint || 'Strategic analysis not found in model output.'}</ReactMarkdown>
            </article>
          </div>
        )}

        {activeTab === 'schema' && (
          <div className="space-y-4 h-full flex flex-col">
            {schemaStatus === 'loading' && (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                <Loader2 className="w-8 h-8 animate-spin mb-2" />
                <p className="text-xs font-semibold uppercase tracking-widest">{p.schemaGenerating}</p>
              </div>
            )}

            {schemaStatus === 'error' && (
              <div className="flex-1 flex flex-col items-center justify-center text-red-500">
                <AlertCircle className="w-8 h-8 mb-2" />
                <p className="text-xs font-semibold uppercase tracking-widest">{schemaError || p.schemaFailed}</p>
              </div>
            )}

            {schemaStatus === 'success' && (
              <pre className="flex-1 bg-slate-900 text-emerald-400 p-6 rounded-2xl font-mono text-[11px] overflow-auto shadow-inner">
                {schema}
              </pre>
            )}

            {schemaStatus === 'idle' && (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-300">
                <FileCode className="w-12 h-12 mb-2 opacity-20" />
                <p className="text-xs font-semibold uppercase tracking-widest">{p.schemaIdle}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="bg-white px-6 py-3 border-t border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">{p.footerNote || 'Verified Grounding Content • RAG Hybrid Strategy'}</span>
        </div>
        <button
          onClick={handleExport}
          disabled={!content}
          className="flex items-center gap-1 text-[11px] font-semibold text-[#3b82f6] uppercase tracking-widest hover:underline disabled:opacity-30 disabled:no-underline"
        >
          <Download className="w-3 h-3" /> {p.export}
        </button>
      </div>
    </div>
  );
};

export default ProductOutputTabs;
