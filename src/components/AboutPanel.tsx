/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Shield, Brain, Activity, Sparkles, AlertCircle, ArrowRight, Lock, Unlock, Terminal } from 'lucide-react';
import { motion } from 'motion/react';

interface AboutPanelProps {
  onStart: () => void;
  lang?: 'es' | 'en';
  onDevAutoSubmit?: () => Promise<void>;
}

const TRANSLATIONS = {
  es: {
    badge: "Modelo Clínico Heurístico",
    title: "Asistente Analítico ",
    highlight: "SophiraHub",
    subtitle: "Mapeo descriptivo preliminar de rasgos de neurodesarrollo, estilos cognitivos y perfiles de procesamiento sensorial profundo para profesionales de la salud mental.",
    protocolTitle: "Protocolo de Responsabilidad y Ética Clínica",
    protocolText: "En SophiraHub operamos bajo la más estricta ética profesional. Este asistente procesa métricas de autodescripción para trazar un diagnóstico de proximidad y compatibilidad heurística.",
    p1: "Sin valor legal, penal o certificación pericial",
    p2: "Lenguaje descriptivo orientativo y neuroinclusive",
    p3: "Foco en fortalezas evolutivas y costos de energía",
    p4: "Diseñado exclusivamente como guía de exploración clínica",
    blocksTitle: "Los Cinco Bloques del Mapeo Cognitivo",
    personalidad: "Constructo de Personalidad",
    neurodesarrollo: "Constructo de Neurodesarrollo",
    btnStart: "Iniciar Tamizaje Preliminar",
    footer: "Evaluación Heurística v3.5 • SophiraHub © 2026",
    devTitle: "Consola de Desarrollo",
    devPlaceholder: "Introduce clave '021003' para activar...",
    devActiveText: "¡Clave correcta! Modo de desarrollo activado.",
    devBtnText: "Rellenar y Analizar de forma Automática",
    devStatusLocked: "Bloqueado",
    devStatusUnlocked: "Desbloqueado"
  },
  en: {
    badge: "Clinical Heuristic Model",
    title: "Analytical Assistant ",
    highlight: "SophiraHub",
    subtitle: "Preliminary descriptive mapping of neurodevelopmental traits, cognitive styles, and deep sensory processing profiles for mental health professionals.",
    protocolTitle: "Responsibility and Clinical Ethics Protocol",
    protocolText: "At SophiraHub we operate under the strictest professional ethics. This assistant processes self-description metrics to trace a heuristic alignment and cognitive proximity report.",
    p1: "No legal, criminal, or forensic certification value",
    p2: "Descriptive and neuroinclusive feedback",
    p3: "Focus on positive assets and metabolic energy cost",
    p4: "Designed exclusively as a clinical exploration guide",
    blocksTitle: "The Five Cognitive Mapping Blocks",
    personalidad: "Personality Construct",
    neurodesarrollo: "Neurodevelopmental Construct",
    btnStart: "Start Preliminary Screening",
    footer: "Heuristic Assessment v3.5 • SophiraHub © 2026",
    devTitle: "Developer Console",
    devPlaceholder: "Enter key '021003' to activate...",
    devActiveText: "Key accepted! Developer mode activated.",
    devBtnText: "Auto-Fill & Auto-Analyze Test",
    devStatusLocked: "Locked",
    devStatusUnlocked: "Unlocked"
  }
};

export default function AboutPanel({ onStart, lang = 'es', onDevAutoSubmit }: AboutPanelProps) {
  const [devKey, setDevKey] = React.useState('');
  const [isDevLoading, setIsDevLoading] = React.useState(false);
  const t = TRANSLATIONS[lang];

  const profiles = [
    {
      title: lang === 'en' ? "Regulation Baseline (Neurotypical)" : "Línea Base de Regulación (Neurotípica)",
      color: "border-teal-500 bg-teal-50/50 hover:bg-teal-50",
      textColor: "text-teal-800",
      badgeColor: "bg-teal-100 text-teal-800",
      isPersonality: false,
      desc: lang === 'en'
        ? "Represents the level of systemic self-regulation, adaptability under unforeseen situations, and cognitive tolerance to transitions in the current environment."
        : "Representa el nivel de autorregulación sistémica, adaptabilidad frente a situaciones imprevistas y tolerancia cognitiva a transiciones drásticas en el entorno actual."
    },
    {
      title: lang === 'en' ? "Attentional Mapping (ADHD Phenotype)" : "Mapeo Atencional (Fenotipo TDAH)",
      color: "border-amber-500 bg-amber-50/50 hover:bg-amber-50",
      textColor: "text-amber-800",
      badgeColor: "bg-amber-100 text-amber-800",
      isPersonality: false,
      desc: lang === 'en'
        ? "Analyzes features of attentional divergence, creative impulsivity, and focus fluctuations of concentration driven by intrinsic motivation (hyperfocus)."
        : "Analiza rasgos de divergencia atencional, impulsividad creadora y la fluctuación de la concentración orientada por la motivación intrínseca (hiperfoco)."
    },
    {
      title: lang === 'en' ? "Socio-Communicative Mapping (Autism Phenotype)" : "Mapeo Sociocomunicativo (Fenotipo Autista)",
      color: "border-indigo-500 bg-indigo-50/50 hover:bg-indigo-50",
      textColor: "text-indigo-800",
      badgeColor: "bg-indigo-100 text-indigo-800",
      isPersonality: false,
      desc: lang === 'en'
        ? "Examines rasgos of procedural systematization of data, high standards of social predictability, and the presence of deep focused processing."
        : "Examina rasgos de sistematización procedimental de la información, altos estándares de predictibilidad social y la presencia de procesamiento enfocado en detalles analíticos."
    },
    {
      title: lang === 'en' ? "AuDHD Mosaic (Dynamic Coexistence)" : "Mosaico AuDHD (Coexistencia Dinámica)",
      color: "border-purple-500 bg-purple-50/50 hover:bg-purple-50",
      textColor: "text-purple-800",
      badgeColor: "bg-purple-100 text-purple-800",
      isPersonality: false,
      desc: lang === 'en'
        ? "Evaluates the co-occurrence and oscillation between a need for strict structure (Autism) and the pursuit of sensory or cognitive novelty (ADHD) in the workspace."
        : "Mide la coexistencia y oscilación entre la rigidez estructurante (Autismo) y la sed de novedad sensorial o atencional (TDAH) dentro del mismo plano ejecutivo."
    },
    {
      title: lang === 'en' ? "Sensory Processing (HSP Profile)" : "Procesamiento Sensorial (Perfil PAS)",
      color: "border-rose-500 bg-rose-50/50 hover:bg-rose-50",
      textColor: "text-rose-800",
      badgeColor: "bg-rose-100 text-rose-800",
      isPersonality: true,
      desc: lang === 'en'
        ? "A constructive personality model (non-clinical, non-disability) focused on high responsiveness to subtle environmental inputs, deep reflection, and empathy."
        : "Constructo puro de personalidad (no clínico ni del neurodesarrollo) enfocado en la alta responsividad a estímulos sutiles, profundidad en el análisis de datos y empatía reflexiva."
    }
  ];

  return (
    <div className="space-y-10" id="about-panel">
      {/* Hero Section */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-3xl mx-auto space-y-4"
      >
        <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-600 bg-slate-100 rounded-full border border-slate-200">
          <Brain className="w-3.5 h-3.5 text-indigo-600" />
          {t.badge}
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
          {t.title}<span className="text-indigo-600">{t.highlight}</span>
        </h1>
        <p className="text-lg text-slate-600 leading-relaxed font-sans">
          {t.subtitle}
        </p>
      </motion.div>

      {/* Ethical Code & Protocol */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 max-w-4xl mx-auto shadow-sm"
      >
        <div className="flex items-start gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100 shrink-0">
            <Shield className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-slate-900">{t.protocolTitle}</h3>
            <p className="text-sm text-slate-600 leading-relaxed0">
              {t.protocolText}
            </p>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                <span>{t.p1}</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                <span>{t.p2}</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                <span>{t.p3}</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                <span>{t.p4}</span>
              </li>
            </ul>
          </div>
        </div>
      </motion.div>

      {/* Construct Breakdown */}
      <div className="space-y-6 max-w-4xl mx-auto">
        <h3 className="text-xl font-bold text-slate-800 text-center flex items-center justify-center gap-2">
          <Activity className="w-5 h-5 text-slate-500" />
          {t.blocksTitle}
        </h3>
        <div className="grid grid-cols-1 gap-4">
          {profiles.map((profile, i) => (
            <motion.div
              key={profile.title}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.1 + i * 0.05 }}
              className={`p-5 rounded-xl border-l-4 border shadow-sm transition-all duration-300 ${profile.color}`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <h4 className={`font-bold text-base ${profile.textColor}`}>{profile.title}</h4>
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md self-start sm:self-center uppercase tracking-wide border border-transparent ${profile.badgeColor}`}>
                  {profile.isPersonality ? t.personalidad : t.neurodesarrollo}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">{profile.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Exploration Disclaimer Card */}
      <div className="max-w-4xl mx-auto border-t border-slate-200 pt-8 flex flex-col items-center gap-6">
        <button
          onClick={onStart}
          id="btn-start-screening"
          className="group inline-flex items-center gap-2 px-8 py-4 text-base font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl cursor-pointer shadow-lg hover:shadow-indigo-100 transition-all duration-300 transform scale-100 hover:scale-[1.02]"
        >
          {t.btnStart}
          <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
        </button>

        {/* Developer Dashboard Console locked behind passcode 021003 */}
        <div className="w-full max-w-xl mx-auto mt-6 border border-dashed border-slate-200 bg-slate-50/55 rounded-2xl p-5 space-y-4 text-center">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <span className="flex items-center gap-1.5 font-mono text-xs font-bold text-slate-500 uppercase tracking-widest">
              <Terminal className="w-3.5 h-3.5 text-indigo-500" />
              {t.devTitle}
            </span>
            <span id="dev-lock-status" className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded font-mono text-[10px] font-bold uppercase transition-all duration-300 ${
              devKey.trim() === '021003' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-slate-200 text-slate-500 border border-slate-300'
            }`}>
              {devKey.trim() === '021003' ? (
                <>
                  <Unlock className="w-3 h-3 text-emerald-600 animate-pulse" />
                  {t.devStatusUnlocked}
                </>
              ) : (
                <>
                  <Lock className="w-3 h-3 text-slate-400" />
                  {t.devStatusLocked}
                </>
              )}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="password"
              value={devKey}
              id="dev-passcode-input"
              onChange={(e) => setDevKey(e.target.value)}
              placeholder={t.devPlaceholder}
              className="flex-1 px-4 py-2.5 text-xs sm:text-sm font-mono text-slate-800 bg-white border border-slate-200 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none placeholder-slate-400 duration-200"
            />
            <button
              type="button"
              id="btn-dev-auto-submit"
              disabled={devKey.trim() !== '021003' || isDevLoading}
              onClick={async () => {
                if (devKey.trim() === '021003' && onDevAutoSubmit) {
                  setIsDevLoading(true);
                  try {
                    await onDevAutoSubmit();
                  } catch (e) {
                    console.error(e);
                  } finally {
                    setIsDevLoading(false);
                  }
                }
              }}
              className={`flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-bold transition-all duration-300 ${
                devKey.trim() === '021003'
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white cursor-pointer shadow-lg shadow-indigo-100 transform scale-100 active:scale-95'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              {isDevLoading ? (
                <span className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300 animate-bounce" />
              )}
              {t.devBtnText}
            </button>
          </div>

          {devKey.trim() === '021003' && (
            <p id="dev-active-status" className="text-[10px] text-emerald-600 font-medium font-mono text-left animate-pulse flex items-center gap-1.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {t.devActiveText}
            </p>
          )}
        </div>
      </div>

      <div className="text-center max-w-sm mx-auto text-[11px] text-slate-400 font-mono">
        {t.footer}
      </div>
    </div>
  );
}
