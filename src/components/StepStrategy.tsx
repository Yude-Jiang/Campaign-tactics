import React, { useState, useEffect, useRef } from 'react';
import { useWorkflowStore } from '../store/workflowStore';
import type { StrategicPlaybookItem } from '../types';
import type { TranslationKeys } from '../i18n/translations';
import {
  BookOpen, ChevronRight, Edit3, Check, Shield,
  Zap, Swords, ChevronDown, ChevronUp, Lock, RefreshCcw, Save, Trash2,
  Lightbulb, AlertTriangle, Target, Sparkles, Megaphone, ArrowRight
} from 'lucide-react';

interface StepStrategyProps {
  t: TranslationKeys;
}

const StepStrategy: React.FC<StepStrategyProps> = ({ t }) => {
  const diagnosisResult = useWorkflowStore(state => state.diagnosisResult);
  const selectedMonitoringQuestions = useWorkflowStore(state => state.selectedMonitoringQuestions);
  const setSelectedPlaybooks = useWorkflowStore(state => state.setSelectedPlaybooks);
  const setStrategyConfirmed = useWorkflowStore(state => state.setStrategyConfirmed);
  const setStep = useWorkflowStore(state => state.setStep);
  const refinementStatus = useWorkflowStore(state => state.refinementStatus);

  const [localPlaybooks, setLocalPlaybooks] = useState<StrategicPlaybookItem[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  const initialisedFromRef = useRef<typeof diagnosisResult>(null);
  useEffect(() => {
    if (diagnosisResult?.marketStrategy && diagnosisResult !== initialisedFromRef.current) {
      initialisedFromRef.current = diagnosisResult;
      const allStrats = [
        ...(diagnosisResult.marketStrategy.implicitIntentStrategy || []),
        ...(diagnosisResult.marketStrategy.competitorStrategy || [])
      ].map(s => ({ ...s }));
      setLocalPlaybooks(allStrats);
      setSelectedIndices(new Set(allStrats.map((_, i) => i)));
    }
  }, [diagnosisResult]);

  const toggleSelect = (idx: number) => {
    setSelectedIndices(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx); else next.add(idx);
      return next;
    });
  };

  const updateLocalPlaybook = (idx: number, updates: Partial<StrategicPlaybookItem>) => {
    setLocalPlaybooks(prev => {
      const next = [...prev];
      next[idx] = { ...next[idx], ...updates };
      return next;
    });
  };

  const handleConfirm = () => {
    const confirmed = localPlaybooks.filter((_, i) => selectedIndices.has(i));
    setSelectedPlaybooks(confirmed);
    setStrategyConfirmed(true);
    setStep(3);
  };

  const getTacticsIcon = (type: string) => {
    if (type.includes('Authority') || type.includes('🛡️')) return <Shield className="w-4 h-4 text-blue-500" />;
    if (type.includes('Scenario') || type.includes('⚡')) return <Zap className="w-4 h-4 text-amber-500" />;
    if (type.includes('Competitor') || type.includes('⚔️')) return <Swords className="w-4 h-4 text-red-500" />;
    return <BookOpen className="w-4 h-4 text-gray-400" />;
  };

  const getTacticsBg = (type: string) => {
    if (type.includes('Authority') || type.includes('🛡️')) return 'bg-blue-50 border-blue-100 text-blue-700';
    if (type.includes('Scenario') || type.includes('⚡')) return 'bg-amber-50 border-amber-100 text-amber-700';
    if (type.includes('Competitor') || type.includes('⚔️')) return 'bg-red-50 border-red-100 text-red-700';
    return 'bg-gray-50 border-gray-100 text-gray-600';
  };

  if (!diagnosisResult || localPlaybooks.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-16 text-center border border-gray-100 shadow-sm animate-fade-in">
        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <BookOpen className="w-10 h-10 text-gray-300" />
        </div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">{t.strategy.noPlaybooks}</h3>
        <p className="text-gray-400 max-w-sm mx-auto mb-8 leading-relaxed">{t.strategy.noPlaybooksHint}</p>
        <button
          onClick={() => setStep(1)}
          className="bg-blue-600 text-white font-semibold text-sm px-8 py-3 rounded-xl hover:bg-blue-700 transition-all flex items-center gap-2 mx-auto"
        >
          <RefreshCcw className="w-4 h-4" /> {t.strategy.backDiagnosis}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in pb-44">

      {/* Refinement Status Banner */}
      {refinementStatus === 'failed' && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-5 py-4">
          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-amber-800 leading-relaxed">
              {(t.strategy as any).refinementFailed}
            </p>
          </div>
          <button
            onClick={() => setStep(1)}
            className="flex-shrink-0 text-xs font-semibold text-amber-700 border border-amber-300 px-3 py-1.5 rounded-lg hover:bg-amber-100 transition-colors"
          >
            ← {t.strategy.backDiagnosis}
          </button>
        </div>
      )}

      {refinementStatus === 'skipped' && (
        <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-xl px-5 py-4">
          <Sparkles className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm font-medium text-blue-700 leading-relaxed">
            {(t.strategy as any).refinementSkipped}
          </p>
        </div>
      )}

      {/* Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">{t.strategy.title}</h2>
              <p className="text-blue-100 text-xs font-medium mt-0.5">{t.strategy.subtitle}</p>
            </div>
          </div>
          <p className="text-sm text-blue-100 leading-relaxed max-w-2xl">
            {(t.strategy as any).desc || 'Review each AI-generated playbook below.'}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col justify-center text-center">
          <span className="text-3xl font-bold text-blue-500 leading-none mb-1">{selectedMonitoringQuestions.length}</span>
          <span className="text-xs text-gray-400 font-semibold uppercase tracking-wide">{t.strategy.inherited}</span>
        </div>
      </div>

      {/* Advisor Note */}
      {diagnosisResult?.marketStrategy?.comprehensiveInsight && (
        <div className="bg-amber-50 rounded-2xl p-6 border border-amber-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-100/40 rounded-bl-full" />
          <div className="flex items-start gap-4 relative z-10">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <Lightbulb className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-amber-800 uppercase tracking-widest mb-2 flex items-center gap-2">
                <AlertTriangle className="w-3 h-3" /> {(t.strategy as any).advisorNote}
              </h4>
              <p className="text-sm text-amber-900 font-medium leading-relaxed mb-3">
                {diagnosisResult.marketStrategy.comprehensiveInsight.aiPerception}
              </p>
              <p className="text-xs text-amber-700 font-medium leading-relaxed bg-white/70 p-3 rounded-xl border border-amber-100">
                <span className="text-amber-500 mr-1">▸</span> {diagnosisResult.marketStrategy.comprehensiveInsight.marketGapAnalysis}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Active Interception Targets */}
      {selectedMonitoringQuestions.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gray-50 border-b border-gray-100 px-6 py-4 flex items-center gap-3">
            <Target className="w-5 h-5 text-indigo-500" />
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-widest">
              {(t.strategy as any).activeTargets || 'Active Interception Targets'}
            </h3>
          </div>
          <div className="divide-y divide-gray-50">
            {selectedMonitoringQuestions.map((q) => (
              <div key={q.id} className="p-5 flex flex-col md:flex-row gap-6 hover:bg-gray-50/60 transition-colors">
                <div className="flex-1">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 block">Monitoring Prompt</span>
                  <p className="text-sm font-semibold text-gray-800 leading-relaxed">{q.userPrompt}</p>
                </div>
                <div className="flex-1">
                  <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-1 block">Expected AI Anchor</span>
                  <div className="bg-emerald-50 text-emerald-700 text-xs font-mono font-semibold px-4 py-3 rounded-xl border border-emerald-100 break-words">
                    {q.expectedAnchor}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Playbooks */}
      <div className="space-y-4">
        {localPlaybooks.map((strategy, idx) => {
          const isSelected = selectedIndices.has(idx);
          const isEditing = editingIdx === idx;
          const isExpanded = expandedIdx === idx;

          return (
            <div
              key={idx}
              className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden ${
                isSelected
                  ? 'border-blue-200 shadow-sm shadow-blue-100/50'
                  : 'border-gray-100 opacity-60 grayscale-[0.4]'
              }`}
            >
              <div className={`p-6 flex items-start gap-5 ${isEditing ? 'bg-blue-50/40' : ''}`}>
                {/* Select toggle */}
                <button
                  onClick={() => toggleSelect(idx)}
                  className={`mt-1.5 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all flex-shrink-0 ${
                    isSelected
                      ? 'bg-blue-500 border-blue-500 text-white'
                      : 'border-gray-300 hover:border-blue-300'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                </button>

                <div className="flex-1 space-y-4 min-w-0">
                  {/* Tactic type + GEO badge */}
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border ${getTacticsBg(strategy.tacticsType)}`}>
                      {getTacticsIcon(strategy.tacticsType)} {strategy.tacticsType}
                    </div>
                    {selectedMonitoringQuestions.length > 0 && (
                      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase bg-indigo-50 border border-indigo-100 text-indigo-600">
                        <Sparkles className="w-3 h-3" /> GEO Aligned
                      </div>
                    )}
                  </div>

                  {/* Content — edit or display */}
                  {isEditing ? (
                    <div className="space-y-3">
                      <input
                        className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm font-semibold text-gray-800 focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-50"
                        value={strategy.sourceLogic}
                        onChange={e => updateLocalPlaybook(idx, { sourceLogic: e.target.value })}
                      />
                      <textarea
                        className="w-full h-24 bg-white border border-gray-200 rounded-xl p-3 text-sm text-gray-600 focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-50 resize-none"
                        value={strategy.geoAction}
                        onChange={e => updateLocalPlaybook(idx, { geoAction: e.target.value })}
                      />
                    </div>
                  ) : (
                    <div className="cursor-pointer" onClick={() => setExpandedIdx(isExpanded ? null : idx)}>
                      <h4 className="text-base font-bold text-gray-800 leading-tight mb-1.5">{strategy.sourceLogic}</h4>
                      <p className="text-sm text-gray-500 leading-relaxed line-clamp-2">{strategy.geoAction}</p>
                    </div>
                  )}

                  {/* Target snippet */}
                  <div className={`rounded-xl p-4 ${isEditing ? 'bg-amber-50 border border-amber-200' : 'bg-gray-50 border border-gray-100'}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className={`w-3.5 h-3.5 ${isEditing ? 'text-amber-500' : 'text-gray-400'}`} />
                      <span className={`text-[10px] font-bold uppercase tracking-widest ${isEditing ? 'text-amber-700' : 'text-gray-400'}`}>
                        {t.strategy.targetSnippet}
                      </span>
                    </div>
                    {isEditing ? (
                      <textarea
                        className="w-full h-32 bg-white border border-amber-200 rounded-xl p-3 text-xs font-mono leading-relaxed focus:outline-none focus:border-amber-300 resize-none"
                        value={strategy.targetSnippet}
                        onChange={e => updateLocalPlaybook(idx, { targetSnippet: e.target.value })}
                      />
                    ) : (
                      <p className="text-xs text-gray-500 font-mono leading-relaxed">{strategy.targetSnippet}</p>
                    )}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <button
                    onClick={() => isEditing ? setEditingIdx(null) : setEditingIdx(idx)}
                    className="p-2.5 bg-gray-50 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-xl transition-all"
                    title={isEditing ? 'Save' : 'Edit'}
                  >
                    {isEditing ? <Save className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => setExpandedIdx(isExpanded ? null : idx)}
                    className={`p-2.5 rounded-xl transition-all ${
                      isExpanded ? 'bg-blue-50 text-blue-500' : 'bg-gray-50 text-gray-400 hover:text-blue-500 hover:bg-blue-50'
                    }`}
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => {
                      setLocalPlaybooks(prev => prev.filter((_, i) => i !== idx));
                      setSelectedIndices(prev => { const n = new Set(prev); n.delete(idx); return n; });
                    }}
                    className="p-2.5 bg-gray-50 text-gray-200 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Campaign Action Plan ── */}
      {diagnosisResult?.strategyReport?.actionPlan && diagnosisResult.strategyReport.actionPlan.length > 0 && (() => {
        const items = diagnosisResult.strategyReport.actionPlan.slice(0, 5);
        const priorityStyles = [
          'bg-red-50 text-red-600 border border-red-100',
          'bg-amber-50 text-amber-600 border border-amber-100',
          'bg-blue-50 text-blue-600 border border-blue-100',
          'bg-gray-50 text-gray-500 border border-gray-100',
          'bg-gray-50 text-gray-500 border border-gray-100',
        ];
        return (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 flex items-start gap-4">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                <Megaphone className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap mb-1">
                  <h3 className="text-sm font-bold text-white tracking-wide">
                    {(t.strategy as any).actionPlanTitle}
                  </h3>
                  <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-white/20 text-white/90 border border-white/30">
                    {(t.strategy as any).actionPlanBadge}
                  </span>
                </div>
                <p className="text-xs text-blue-100 leading-relaxed">
                  {(t.strategy as any).actionPlanDesc}
                </p>
              </div>
            </div>

            {/* Action Items */}
            <div className="divide-y divide-gray-50">
              {items.map((action, idx) => (
                <div key={idx} className="flex items-start gap-4 px-6 py-4 hover:bg-gray-50/60 transition-colors group">
                  <div className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs mt-0.5 ${priorityStyles[idx]}`}>
                    {idx + 1}
                  </div>
                  <p className="flex-1 text-sm text-gray-700 font-medium leading-relaxed pt-0.5">
                    {action}
                  </p>
                  <ArrowRight className="w-4 h-4 text-gray-200 flex-shrink-0 mt-1 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" />
                </div>
              ))}
            </div>

            {diagnosisResult.strategyReport.actionPlan.length > 5 && (
              <div className="px-6 py-3 bg-gray-50 border-t border-gray-100">
                <p className="text-xs text-gray-400 font-semibold">
                  +{diagnosisResult.strategyReport.actionPlan.length - 5} more actions in the full strategic report
                </p>
              </div>
            )}
          </div>
        );
      })()}

      {/* Fixed bottom bar */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-4xl z-50">
        <div className="bg-gray-900 text-white rounded-2xl shadow-xl p-5 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <button
              onClick={() => setStep(1)}
              className="text-xs font-semibold uppercase tracking-widest text-blue-400 hover:text-blue-300 transition-colors"
            >
              {t.strategy.backDiagnosis}
            </button>
            <div className="h-6 w-px bg-white/10" />
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-blue-400" />
              <p className="text-sm font-semibold text-white">{selectedIndices.size} {t.strategy.selected}</p>
            </div>
          </div>
          <button
            onClick={handleConfirm}
            disabled={selectedIndices.size === 0}
            className="bg-blue-600 text-white font-semibold text-sm px-8 py-3 rounded-xl hover:bg-blue-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center gap-2 shadow-lg shadow-blue-900/30"
          >
            {t.strategy.deployBtn} <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default StepStrategy;
