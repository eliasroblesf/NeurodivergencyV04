/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SCREENING_QUESTIONS, UserResponse, AnalysisResult } from './types';
import AboutPanel from './components/AboutPanel';
import ScreeningForm from './components/ScreeningForm';
import AnalysisDashboard from './components/AnalysisDashboard';
import { Brain, Sparkles, Loader2, AlertCircle, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Initialize clean empty responses array for all 19 defined questions
const INITIAL_RESPONSES: UserResponse[] = SCREENING_QUESTIONS.map(q => ({
  questionId: q.id,
  value: 0
}));

export default function App() {
  const [stage, setStage] = useState<'about' | 'screening' | 'results'>('about');
  const [lang, setLang] = useState<'es' | 'en'>('es');
  const [responses, setResponses] = useState<UserResponse[]>(INITIAL_RESPONSES);
  const [qualitativeNotes, setQualitativeNotes] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleResponseChange = (questionId: string, value: number) => {
    setResponses(prev => 
      prev.map(item => item.questionId === questionId ? { ...item, value } : item)
    );
  };

  const handleStartScreening = () => {
    setStage('screening');
  };

  const handleResetScreening = () => {
    setResponses(SCREENING_QUESTIONS.map(q => ({ questionId: q.id, value: 0 })));
    setQualitativeNotes('');
    setAnalysisResult(null);
    setError(null);
    setStage('about');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitScreening = async () => {
    setIsAnalyzing(true);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const resp = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          responses,
          qualitativeNotes: qualitativeNotes.trim(),
          language: lang
        })
      });

      const data = await resp.json();

      if (!resp.ok) {
        throw new Error(data.error || data.details || (lang === 'en' ? 'An unexpected error occurred.' : 'Ocurrió un error inesperado al procesar.'));
      }

      setAnalysisResult(data);
      setStage('results');
    } catch (err: any) {
      console.error(err);
      setError(
        err?.message || 
        (lang === 'en' 
          ? 'Could not connect to the SophiraHub analytical service. Please try again later or verify your credentials.' 
          : 'No se pudo conectar con el servicio analítico de SophiraHub. Por favor intente más tarde o verifique su conexión.')
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDevAutoSubmit = async () => {
    setIsAnalyzing(true);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Generate random values between 1 and 5 (completely filled out)
    const randomResponses: UserResponse[] = SCREENING_QUESTIONS.map(q => ({
      questionId: q.id,
      value: Math.floor(Math.random() * 5) + 1
    }));

    const noteText = lang === 'en'
      ? "Auto-generated development screening using system passcode 021003. Exhibiting a varied profile of deep focus, sensitivity, and adaptability fluctuations."
      : "Tamizaje preliminar autogenerado en modo desarrollo usando clave 021003. Presentando un perfil variado con fluctuaciones de hiperfoco, alta sensibilidad y adaptabilidad rutinaria.";

    setResponses(randomResponses);
    setQualitativeNotes(noteText);

    try {
      const resp = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          responses: randomResponses,
          qualitativeNotes: noteText.trim(),
          language: lang
        })
      });

      const data = await resp.json();

      if (!resp.ok) {
        throw new Error(data.error || data.details || (lang === 'en' ? 'An unexpected error occurred.' : 'Ocurrió un error inesperado al procesar.'));
      }

      setAnalysisResult(data);
      setStage('results');
    } catch (err: any) {
      console.error(err);
      setError(
        err?.message || 
        (lang === 'en' 
          ? 'Could not connect to the SophiraHub analytical service. Please try again later or verify your credentials.' 
          : 'No se pudo conectar con el servicio analítico de SophiraHub. Por favor intente más tarde o verifique su conexión.')
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-950 font-sans antialiased selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Brand Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-md border-b border-slate-100 print:hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button 
            onClick={handleResetScreening}
            className="flex items-center gap-2.5 text-slate-900 hover:text-indigo-600 transition-colors cursor-pointer"
          >
            <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-md shadow-indigo-100">
              <Brain className="w-5 h-5" />
            </div>
            <div className="text-left">
              <span className="font-extrabold text-sm tracking-tight block">SophiraHub</span>
              <span className="text-[10px] font-mono text-slate-400 font-semibold block uppercase tracking-wider">
                {lang === 'es' ? 'Neurodesarrollo & Psicometría' : 'Neurodevelopment & Psychometrics'}
              </span>
            </div>
          </button>

          <div className="flex items-center gap-3">
            {/* Language Selection Toggle */}
            <div className="flex bg-slate-100 border border-slate-200 rounded-lg p-0.5" id="language-toggle">
              <button
                type="button"
                onClick={() => setLang('es')}
                className={`px-3 py-1 text-[10px] font-mono font-bold rounded-md cursor-pointer transition-all duration-200 ${
                  lang === 'es' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1 text-[10px] font-mono font-bold rounded-md cursor-pointer transition-all duration-200 ${
                  lang === 'en' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                EN
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-2.5 text-xs font-mono font-bold text-slate-500 bg-slate-100/80 px-3 py-1.5 rounded-full border border-slate-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {lang === 'es' ? 'Asistente Activo' : 'Assistant Active'}
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 print:py-0">
        
        {/* Error Bar Announcement */}
        {error && (
          <div className="mb-8 p-4 bg-rose-50 border border-rose-200 rounded-xl flex gap-3 text-rose-800" id="error-banner">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm font-sans">
              <span className="font-extrabold block mb-1">
                {lang === 'es' ? 'Error de Comunicación del Sistema' : 'System Communication Error'}
              </span>
              <p className="leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        {/* Loading Spinner Screen */}
        {isAnalyzing && (
          <div className="py-20 flex flex-col items-center justify-center text-center space-y-4" id="loading-spinner-view">
            <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-full animate-bounce">
              <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
            </div>
            <div className="space-y-1.5 max-w-sm">
              <h3 className="font-extrabold text-lg text-slate-800">
                {lang === 'es' ? 'Analizando Datos Heurísticos' : 'Analyzing Heuristic Data'}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed font-sans">
                {lang === 'es' 
                  ? 'La plataforma de SophiraHub está correlacionando las respuestas cuantitativas de los bloques con sus notas cualitativas mediante el algoritmo psicométrico clínico local.'
                  : 'The SophiraHub system is correlating quantitative block responses with qualitative observations using the local clinical psychometric algorithm.'}
              </p>
            </div>
          </div>
        )}

        {/* Stage Content */}
        {!isAnalyzing && (
          <AnimatePresence mode="wait">
            {stage === 'about' && (
              <motion.div
                key="about-stage"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
              >
                <AboutPanel 
                  onStart={handleStartScreening} 
                  lang={lang} 
                  onDevAutoSubmit={handleDevAutoSubmit}
                />
              </motion.div>
            )}

            {stage === 'screening' && (
              <motion.div
                key="screening-stage"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
              >
                <ScreeningForm
                  responses={responses}
                  onResponseChange={handleResponseChange}
                  qualitativeNotes={qualitativeNotes}
                  onQualitativeNotesChange={setQualitativeNotes}
                  onSubmit={handleSubmitScreening}
                  isAnalyzing={isAnalyzing}
                  lang={lang}
                />
              </motion.div>
            )}

            {stage === 'results' && analysisResult && (
              <motion.div
                key="results-stage"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              >
                <AnalysisDashboard 
                  result={analysisResult} 
                  onReset={handleResetScreening} 
                  lang={lang}
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>

      {/* Footer Area */}
      <footer className="bg-white border-t border-slate-100 py-6 text-center text-xs text-slate-400 font-mono mt-16 print:hidden">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>SophiraHub • Mapeo Cognitivo Heurístico © 2026</p>
          <div className="flex gap-4">
            <span className="hover:text-slate-600 cursor-help" title="Procesador Clínico Heurístico">Heuristic Core v3.5</span>
            <span>•</span>
            <span className="hover:text-slate-600 cursor-help" title="DSM-5-TR Proximity Profile Alignment">DSM-5-TR Phenotypes</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
