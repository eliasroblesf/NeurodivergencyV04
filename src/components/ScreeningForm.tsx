/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SCREENING_QUESTIONS, UserResponse } from '../types';
import { HelpCircle, AlertCircle, Send, ArrowRight, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ScreeningFormProps {
  responses: UserResponse[];
  onResponseChange: (questionId: string, value: number) => void;
  qualitativeNotes: string;
  onQualitativeNotesChange: (notes: string) => void;
  onSubmit: () => void;
  isAnalyzing: boolean;
  lang?: 'es' | 'en';
}

const CATEGORIES_ES = [
  { code: 'Neurotypical', label: '1. Línea Base Regulativa', desc: 'Adaptabilidad de rutina, tolerancia a interrupciones, consistencia biológica.' },
  { code: 'ADHD', label: '2. Mapeo Atencional (TDAH)', desc: 'Fluctuación atencional, impulsividad, hiperfoco selectivo, urgencia mental.' },
  { code: 'Autism', label: '3. Mapeo Sociocomunicativo (Autismo)', desc: 'Preferencia por reglas explícitas, sistematización, masking, hiperfoco teórico.' },
  { code: 'AuDHD', label: '4. Mosaico Cruzado (AuDHD)', desc: 'Tensión interna rutina-búsqueda, aburrimiento vs rigidez estructurante.' },
  { code: 'HSP', label: '5. Procesamiento Sensorial (PAS)', desc: 'Sutileza sensorial, procesamiento cognitivo profundo, restauración en penumbra.' }
];

const CATEGORIES_EN = [
  { code: 'Neurotypical', label: '1. Regulative Baseline', desc: 'Routine adaptability, tolerance for interruptions, and metabolic homeostasis.' },
  { code: 'ADHD', label: '2. Attentional Mapping (ADHD)', desc: 'Attentional fluctuation, creative impulsivity, task-driven focus, and mental pace.' },
  { code: 'Autism', label: '3. Socio-Communicative Mapping', desc: 'Affinity for explicit guidelines, systematization, communication masking, and deep interests.' },
  { code: 'AuDHD', label: '4. Cross-Mosaic (AuDHD)', desc: 'Internal friction between routine-seeking and novelty-seeking, oscillating focus dynamics.' },
  { code: 'HSP', label: '5. Sensory Processing (HSP)', desc: 'Environmental sensitivity intensity, deep integration of data, and restorative needs.' }
];

const LABELS = {
  es: {
    progressTitle: "Progreso Global del Tamizaje",
    progressSubtitle: "Asegura responder todas las variables para un reporte más preciso.",
    itemsCompleted: "Ítems Completados",
    notesLabel: "6. Notas Cualitativas",
    notesCompleted: "Completado",
    notesOptional: "Opcional",
    disagree: "Desacuerdo Total",
    agree: "Acuerdo Total",
    prev: "Anterior",
    continue: "Continuar",
    notesTitle: "6. Notas Cualitativas de la Evaluación",
    notesSubtitle: "Escribe detalles cualitativos complementarios. Registra problemas de sobreestimulación, relaciones interpersonales, impulsos creadivos, hábitos, sospechas particulares de familia, o historial médico/psiquiátrico si lo amerita.",
    notesPlaceholder: "Ej. 'Muestra grandes habilidades de hiperfoco en diseño asistido, pero reporta constantes colapsos de energía al final de la jornada de llamadas de atención al cliente. En interacciones sociales tiende a estructurar diálogos meticulosamente, ensayando en soledad de forma rutinaria...'",
    notesHelp: "El asistente correlacionará automáticamente este texto narrativo con la escala cuantitativa del test para emitir observaciones clínicas.",
    backToQuestions: "Volver a Cuestionarios",
    processing: "Procesando Métricas...",
    generateReport: "Generar Reporte de Mapeo",
    modalTitle: "Tamizaje Incompleto",
    modalBody1: "Has contestado ",
    modalBody2: " de ",
    modalBody3: " ítems cuantitativos. Generar el reporte con preguntas en blanco sesgará el Mapeo de Proximidad de los bloques neurodivergentes. ¿Deseas procesar con la información actual de todos modos?",
    modalBack: "Volver a Responder",
    modalProceed: "Procesar Así",
    pending: "Pendiente",
    complete: "Completo"
  },
  en: {
    progressTitle: "Global Screening Progress",
    progressSubtitle: "Ensure you answer all elements for the most accurate and balanced report.",
    itemsCompleted: "Items Completed",
    notesLabel: "6. Qualitative Notes",
    notesCompleted: "Completed",
    notesOptional: "Optional",
    disagree: "Strongly Disagree",
    agree: "Strongly Agree",
    prev: "Previous",
    continue: "Continue",
    notesTitle: "6. Qualitative Evaluation Observations",
    notesSubtitle: "Write complementary qualitative details. Note issues with sensory overstimulation, coping mechanisms, creative drives, focus loops, family history, or clinical patterns.",
    notesPlaceholder: "e.g., 'Exhibits immense hyperfocus in technical tasks, but experiences severe vegetative depletion at the end of customer service shifts. In social contexts, systematically scripts and rehearsals conversations ahead of time...'",
    notesHelp: "The AI analyst will correlate this narrative text with your quantitative ratings to render descriptive clinical insights.",
    backToQuestions: "Back to Questionnaires",
    processing: "Processing Metrics...",
    generateReport: "Generate Mapping Report",
    modalTitle: "Incomplete Screening",
    modalBody1: "You have answered ",
    modalBody2: " out of ",
    modalBody3: " quantitative items. Generating a report with blank fields might skew the calculated proximity profile mappings. Do you want to process with the current layout anyway?",
    modalBack: "Back to Questions",
    modalProceed: "Proceed Anyway",
    pending: "Pending",
    complete: "Complete"
  }
};

export default function ScreeningForm({
  responses,
  onResponseChange,
  qualitativeNotes,
  onQualitativeNotesChange,
  onSubmit,
  isAnalyzing,
  lang = 'es'
}: ScreeningFormProps) {
  const [activeTab, setActiveTab] = useState<string>('Neurotypical');
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const t = LABELS[lang];
  const CATEGORIES = lang === 'en' ? CATEGORIES_EN : CATEGORIES_ES;

  // Group screening questions by category
  const filteredQuestions = SCREENING_QUESTIONS.filter(q => q.block === activeTab);

  const getResponsesCountForCategory = (blockCode: string) => {
    const qIds = SCREENING_QUESTIONS.filter(q => q.block === blockCode).map(q => q.id);
    return responses.filter(r => qIds.includes(r.questionId) && r.value > 0).length;
  };

  const getCategoryTotalQuestions = (blockCode: string) => {
    return SCREENING_QUESTIONS.filter(q => q.block === blockCode).length;
  };

  const isCategoryComplete = (blockCode: string) => {
    return getResponsesCountForCategory(blockCode) === getCategoryTotalQuestions(blockCode);
  };

  const totalQuestions = SCREENING_QUESTIONS.length;
  const answeredCount = responses.filter(r => r.value > 0).length;
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);

  const handleNextTab = () => {
    const currentIndex = CATEGORIES.findIndex(c => c.code === activeTab);
    if (currentIndex < CATEGORIES.length - 1) {
      setActiveTab(CATEGORIES[currentIndex + 1].code);
    } else if (currentIndex === CATEGORIES.length - 1) {
      setActiveTab('notes');
    }
  };

  const handlePrevTab = () => {
    if (activeTab === 'notes') {
      setActiveTab(CATEGORIES[CATEGORIES.length - 1].code);
    } else {
      const currentIndex = CATEGORIES.findIndex(c => c.code === activeTab);
      if (currentIndex > 0) {
        setActiveTab(CATEGORIES[currentIndex - 1].code);
      }
    }
  };

  const getOptionColorClass = (block: string, val: number, currentVal: number) => {
    const isSelected = val === currentVal;
    if (!isSelected) return "border-slate-200 bg-white hover:border-slate-300 text-slate-700";

    switch (block) {
      case 'Neurotypical': return 'bg-teal-600 border-teal-600 text-white shadow-md shadow-teal-100';
      case 'ADHD': return 'bg-amber-500 border-amber-500 text-white shadow-md shadow-amber-100';
      case 'Autism': return 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100';
      case 'AuDHD': return 'bg-purple-600 border-purple-600 text-white shadow-md shadow-purple-100';
      case 'HSP': return 'bg-rose-500 border-rose-500 text-white shadow-md shadow-rose-100';
      default: return 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100';
    }
  };

  const triggerAnalyzeSubmit = () => {
    if (answeredCount < totalQuestions) {
      setShowConfirmModal(true);
    } else {
      onSubmit();
    }
  };

  return (
    <div className="space-y-8" id="screening-form">
      {/* Visual Progress Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
          <div>
            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider">{t.progressTitle}</h3>
            <p className="text-xs text-slate-500">{t.progressSubtitle}</p>
          </div>
          <div className="font-mono text-xs font-semibold px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-full align-middle text-slate-700">
            {answeredCount} / {totalQuestions} {t.itemsCompleted} ({progressPercent}%)
          </div>
        </div>
        <div className="relative w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <motion.div 
            className="absolute top-0 left-0 h-full bg-indigo-600 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Tabs Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar categories navigation */}
        <div className="lg:col-span-1 flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0 snap-x">
          {CATEGORIES.map((category) => {
            const isCompleted = isCategoryComplete(category.code);
            const isActive = activeTab === category.code;
            const answered = getResponsesCountForCategory(category.code);
            const total = getCategoryTotalQuestions(category.code);

            return (
              <button
                key={category.code}
                onClick={() => setActiveTab(category.code)}
                id={`tab-${category.code}`}
                className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 shrink-0 snap-start flex justify-between items-center ${
                  isActive 
                    ? 'bg-slate-900 text-white border-slate-900 shadow-md' 
                    : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
                }`}
              >
                <div className="truncate pr-2">
                  <p className="text-xs sm:text-sm font-bold truncate">{category.label}</p>
                  <p className={`text-[10px] truncate ${isActive ? 'text-slate-300' : 'text-slate-400'}`}>
                    {answered}/{total} {lang === 'es' ? 'ítems' : 'items'}
                  </p>
                </div>
                {isCompleted ? (
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0 shadow-sm" title={t.complete} />
                ) : (
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300 shrink-0" title={t.pending} />
                )}
              </button>
            );
          })}

          {/* Qualitative Notes Tab Button */}
          <button
            onClick={() => setActiveTab('notes')}
            id="tab-notes"
            className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 shrink-0 snap-start flex justify-between items-center ${
              activeTab === 'notes' 
                ? 'bg-slate-900 text-white border-slate-900 shadow-md' 
                : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
            }`}
          >
            <div>
              <p className="text-xs sm:text-sm font-bold">{t.notesLabel}</p>
              <p className={`text-[10px] ${activeTab === 'notes' ? 'text-slate-300' : 'text-slate-400'}`}>
                {qualitativeNotes.trim() ? t.notesCompleted : t.notesOptional}
              </p>
            </div>
            {qualitativeNotes.trim() ? (
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0 shadow-sm" />
            ) : (
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300 shrink-0" />
            )}
          </button>
        </div>

        {/* Form panel body */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            {activeTab !== 'notes' ? (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm"
              >
                <div>
                  <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${
                      activeTab === 'Neurotypical' ? 'bg-teal-500' :
                      activeTab === 'ADHD' ? 'bg-amber-400' :
                      activeTab === 'Autism' ? 'bg-indigo-500' :
                      activeTab === 'AuDHD' ? 'bg-purple-500' : 'bg-rose-500'
                    }`} />
                    {CATEGORIES.find(c => c.code === activeTab)?.label}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 font-sans">
                    {CATEGORIES.find(c => c.code === activeTab)?.desc}
                  </p>
                </div>

                {/* Sub questions */}
                <div className="space-y-6 border-t border-slate-100 pt-6">
                  {filteredQuestions.map((question, i) => {
                    const activeResponse = responses.find(r => r.questionId === question.id);
                    const currentValue = activeResponse ? activeResponse.value : 0;
                    const questionText = lang === 'en' ? question.questionTextEn : question.questionTextEs;

                    return (
                      <div key={question.id} className="space-y-3" id={`q-container-${question.id}`}>
                        <div className="flex gap-2.5">
                          <span className="font-mono text-xs font-bold text-slate-400 mt-0.5">
                            Q{i + 1}
                          </span>
                          <p className="text-sm font-medium text-slate-800 leading-relaxed font-sans">
                            {questionText}
                          </p>
                        </div>

                        {/* Interactive Scales Buttons (1 to 5) */}
                        <div className="flex items-center justify-between gap-1 sm:gap-2 max-w-xl mx-auto pt-1 select-none">
                          <span className="text-[10px] text-slate-400 font-medium sm:block hidden max-w-[80px] text-center uppercase tracking-wider">
                            {t.disagree}
                          </span>
                          <div className="flex items-center gap-2 sm:gap-4 justify-center flex-1">
                            {[1, 2, 3, 4, 5].map((val) => (
                              <button
                                key={val}
                                type="button"
                                onClick={() => onResponseChange(question.id, val)}
                                id={`q-${question.id}-val-${val}`}
                                className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full border text-sm font-semibold flex items-center justify-center transition-all duration-200 cursor-pointer ${
                                  getOptionColorClass(question.block, val, currentValue)
                                }`}
                              >
                                {val}
                              </button>
                            ))}
                          </div>
                          <span className="text-[10px] text-slate-400 font-medium sm:block hidden max-w-[80px] text-center uppercase tracking-wider">
                            {t.agree}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Question form navigation buttons */}
                <div className="flex justify-between items-center border-t border-slate-100 pt-6">
                  <button
                    onClick={handlePrevTab}
                    disabled={activeTab === 'Neurotypical'}
                    className="flex items-center gap-1 text-sm font-bold text-slate-500 hover:text-slate-800 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    {t.prev}
                  </button>
                  <button
                    onClick={handleNextTab}
                    className="flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer transition-all duration-200"
                  >
                    {t.continue}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="notes"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm"
              >
                <div>
                  <h4 className="text-xl font-bold text-slate-900">
                    {t.notesTitle}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {t.notesSubtitle}
                  </p>
                </div>

                <div className="space-y-4">
                  <textarea
                    id="qualitative-notes-input"
                    value={qualitativeNotes}
                    onChange={(e) => onQualitativeNotesChange(e.target.value)}
                    placeholder={t.notesPlaceholder}
                    rows={8}
                    className="w-full p-4 text-xs sm:text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none placeholder-slate-400 font-sans leading-relaxed resize-none duration-200"
                  />
                  <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50/50 border border-amber-100 p-3.5 rounded-lg">
                    <HelpCircle className="w-4.5 h-4.5 shrink-0" />
                    <p className="font-sans">
                      {t.notesHelp}
                    </p>
                  </div>
                </div>

                {/* Footer buttons / Submit */}
                <div className="flex flex-col sm:flex-row justify-between items-center border-t border-slate-100 pt-6 gap-4">
                  <button
                    onClick={handlePrevTab}
                    className="flex justify-start items-center gap-1 text-sm font-bold text-slate-500 hover:text-slate-800 cursor-pointer text-left w-full sm:w-auto"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    {t.backToQuestions}
                  </button>

                  <button
                    onClick={triggerAnalyzeSubmit}
                    disabled={isAnalyzing}
                    id="btn-submit-screening"
                    className="flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 disabled:pointer-events-none rounded-xl cursor-pointer shadow-lg shadow-indigo-100 transition-all duration-300 w-full sm:w-auto"
                  >
                    {isAnalyzing ? (
                      <>
                        <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                        {t.processing}
                      </>
                    ) : (
                      <>
                        <Send className="w-4.5 h-4.5" />
                        {t.generateReport}
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Confirmation Warning Dialog Modal */}
      <AnimatePresence>
        {showConfirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-100 shadow-2xl rounded-2xl p-6 max-w-md w-full space-y-4"
              id="confirm-incomplete-modal"
            >
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-amber-50 rounded-xl text-amber-500 border border-amber-100 shrink-0">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">{t.modalTitle}</h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed font-sans">
                    {t.modalBody1}<strong>{answeredCount} {lang === 'es' ? 'de' : 'out of'} {totalQuestions}</strong>{t.modalBody3}
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowConfirmModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  {t.modalBack}
                </button>
                <button
                  onClick={() => {
                    setShowConfirmModal(false);
                    onSubmit();
                  }}
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer animate-pulse"
                >
                  {t.modalProceed}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
