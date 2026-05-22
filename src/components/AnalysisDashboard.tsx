/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AnalysisResult, ProximityScore, Superpower, ThemeToConsider } from '../types';
import { 
  ResponsiveContainer, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell 
} from 'recharts';
import { 
  ShieldAlert, BookOpen, Star, RefreshCw, Layers, Sparkles, Printer, UserCheck, 
  HelpCircle, ChevronRight, LayoutGrid, BarChart3, RotateCcw, Flame, CheckCircle2, Award
} from 'lucide-react';
import { motion } from 'motion/react';

interface AnalysisDashboardProps {
  result: AnalysisResult;
  onReset: () => void;
  lang?: 'es' | 'en';
}

const PROFILE_COLORS: Record<string, { fill: string; border: string; bg: string; text: string; lightFill: string }> = {
  'Neurotypical': { 
    fill: '#0f766e', 
    border: 'border-teal-200', 
    bg: 'bg-teal-50', 
    text: 'text-teal-900',
    lightFill: 'rgba(15, 118, 110, 0.2)' 
  },
  'ADHD': { 
    fill: '#d97706', 
    border: 'border-amber-200', 
    bg: 'bg-amber-50', 
    text: 'text-amber-900',
    lightFill: 'rgba(217, 119, 6, 0.2)' 
  },
  'Autism': { 
    fill: '#4f46e5', 
    border: 'border-indigo-200', 
    bg: 'bg-indigo-50', 
    text: 'text-indigo-900',
    lightFill: 'rgba(79, 70, 229, 0.2)' 
  },
  'AuDHD': { 
    fill: '#7c3aed', 
    border: 'border-purple-200', 
    bg: 'bg-purple-50', 
    text: 'text-purple-900',
    lightFill: 'rgba(124, 58, 237, 0.2)' 
  },
  'HSP': { 
    fill: '#e11d48', 
    border: 'border-rose-200', 
    bg: 'bg-rose-50', 
    text: 'text-rose-900',
    lightFill: 'rgba(225, 29, 72, 0.2)' 
  }
};

const LABELS_DASHBOARD = {
  es: {
    brand: "SophiraHub • Mapeo de Proximidad Cognitiva",
    reportTitle: "Reporte de Perfiles Neurológicos",
    btnPrint: "Imprimir Reporte",
    btnNew: "Nuevo Tamizaje",
    coexistentDimensions: "Matriz de Co-existencia Cognitiva",
    radarChart: "Gráfico de Radar",
    barChart: "Gráfico de Barra",
    proximityNote: "* El Índice de Proximidad estima la convergencia de rasgos con el fenotipo conductual específico.",
    executiveSummary: "Resumen Ejecutivo de Paisaje Cognitivo",
    suggestionTitle: "Sugerencia Directa de Lectura",
    suggestionDesc: "Visualice las fortalezas evolutivas en contraste con su costo energético para lograr un diseño diario libre de sobrecarga sensorial o colapsos de batería ejecutiva.",
    analysisHeading: "Paisajes de Convergencia Secundaria (Análisis Dimensional)",
    axisLabel: "Eje de Mapeo",
    superpowersHeading: "Fortalezas Evolutivas (Superpoderes)",
    superpowersSubheading: "Cualidades de procesamiento únicas identificadas en el sistema cognitivo.",
    energeticCostLabel: "Costo Energético / Neuro-metabólico",
    themesHeading: "Temas a Considerar (Fricciones & Áreas de Apoyo)",
    themesSubheading: "Aspectos que representan demandas de compensación o vulnerabilidades ambientales.",
    coexistenceOriginLabel: "Anclaje de Co-existencia:",
    recommendationLabel: "Recomendación Clínico-Sutil:",
    interactionsHeading: "Matriz de Modulación de Rasgos",
    interactionsSubheading: "Análisis dinámico de cómo interactúan y se regulan las variables cognitivas de forma combinada.",
    tablePair: "Interacción Cardinal",
    tableDynamic: "Dinámica Clasificada",
    tableDesc: "Descripción Sistémica Conductual",
    clinicalHero: "Área Exclusiva de Exploración Clínica",
    clinicalHelp: "Contrastación de variables y guía heurística para psicoterapia o psiquiatría.",
    clinicalInternal: "Clínico Uso Interno",
    clinicalContrast: "Diferencial Cualitativo / Cuantitativo",
    clinicalGuide: "Guía de Indagación Terapéutica",
    clinicalRecommendations: "Enfoques Clínicos y Recomendaciones Clave:",
    dominantHeroHeading: "DIAGNÓSTICO PRINCIPAL: PERFIL DOMINANTE",
    confidence: "Confiabilidad del Mapeo: "
  },
  en: {
    brand: "SophiraHub • Cognitive Proximity Mapping",
    reportTitle: "Neurological Profile Analysis",
    btnPrint: "Print Report",
    btnNew: "New Screening",
    coexistentDimensions: "Cognitive Co-existence Grid",
    radarChart: "Radar Chart",
    barChart: "Bar Chart",
    proximityNote: "* The Proximity Index estimates trait convergence relative to specific neurodivergent phenotypes.",
    executiveSummary: "Cognitive Landscape Executive Summary",
    suggestionTitle: "Direct Reading Directive",
    suggestionDesc: "Visualize the evolutionary strengths in contrast with their metabolic costs to structure a baseline free of sensory overload or vegetative exhaustion.",
    analysisHeading: "Secondary Convergence Landscapes (Dimensional Analysis)",
    axisLabel: "Mapping Axis",
    superpowersHeading: "Evolutionary Strengths (Superpowers)",
    superpowersSubheading: "Unique processing potentials identified within the cognitive system.",
    energeticCostLabel: "Energy / Neuro-metabolic Cost",
    themesHeading: "Themes to Consider (Frictions & Areas of Support)",
    themesSubheading: "Elements indicating task compensation demands or environmental vulnerabilities.",
    coexistenceOriginLabel: "Co-existence Anchoring:",
    recommendationLabel: "Strategic Clinical Recommendation:",
    interactionsHeading: "Trait Modulation Matrix",
    interactionsSubheading: "Dynamic mapping of how ADHD, Autism, and Highly Sensitive processing modulate each other.",
    tablePair: "Cardinal Interaction",
    tableDynamic: "Classified Dynamics",
    tableDesc: "Systemic Behavioral Description",
    clinicalHero: "Academic Clinical Exploration Area",
    clinicalHelp: "Inter-rater metrics and heuristics for psychotherapeutic or psychiatric alignment.",
    clinicalInternal: "For Practitioner Use Only",
    clinicalContrast: "Qualitative / Quantitative Divergences",
    clinicalGuide: "Therapeutic Inquiry Directives",
    clinicalRecommendations: "Clinical Perspectives & Core Advices:",
    dominantHeroHeading: "PRIMARY FINDING: DOMINANT PROFILE",
    confidence: "Mapping Reliability: "
  }
};

export default function AnalysisDashboard({ result, onReset, lang = 'es' }: AnalysisDashboardProps) {
  const [chartType, setChartType] = useState<'radar' | 'bar'>('radar');
  const t = LABELS_DASHBOARD[lang];

  const chartData = result.composition.map(item => ({
    subject: item.name,
    proximidad: item.value,
    code: item.code,
    fullText: `${item.name}: ${item.value}%`
  }));

  const handlePrint = () => {
    window.print();
  };

  const getDynamicTypeBadge = (type: string) => {
    switch (type.toLowerCase()) {
      case 'sinergia':
      case 'synergy':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'conflicto':
      case 'conflict':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'compensación':
      case 'compensation':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  // Get color details of the dominant profile
  const dominantCode = result.dominantProfile.code;
  const domColors = PROFILE_COLORS[dominantCode] || {
    fill: '#4f46e5',
    border: 'border-indigo-200',
    bg: 'bg-indigo-50',
    text: 'text-indigo-900',
    lightFill: 'rgba(79, 70, 229, 0.2)'
  };

  return (
    <div className="space-y-10 print:space-y-6 animate-fade-in" id="analysis-dashboard">
      
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-6 print:hidden">
        <div>
          <span className="text-xs font-bold text-indigo-600 tracking-wide uppercase font-mono">
            {t.brand}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {t.reportTitle}
          </h2>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer shadow-sm active:scale-95 duration-200"
          >
            <Printer className="w-4 h-4" />
            {t.btnPrint}
          </button>
          <button
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-slate-900 border border-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer shadow-sm active:scale-95 duration-200"
          >
            <RotateCcw className="w-4 h-4" />
            {t.btnNew}
          </button>
        </div>
      </div>

      {/* DEFINITIVE RESULT ELEMENT: Hero layout card for the Dominant Profile */}
      <div 
        className={`border rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-md ${domColors.border}`}
        style={{ backgroundColor: `${domColors.bg}44` }}
        id="dominant-profile-hero"
      >
        <div className="absolute right-0 top-0 h-full w-1/3 opacity-15 pointer-events-none hidden md:block">
          <Award className="w-full h-full text-indigo-900 max-w-[200px] transform translate-x-4 -translate-y-4" style={{ color: domColors.fill }} />
        </div>
        
        <div className="space-y-4 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2">
            <span 
              className="text-[10px] font-black uppercase tracking-widest px-3 py-1 bg-white border rounded-full shadow-xs"
              style={{ color: domColors.fill, borderColor: domColors.fill }}
            >
              {t.dominantHeroHeading}
            </span>
            <span className="text-xs font-semibold text-slate-500 font-mono">
              {t.confidence}<strong className="text-slate-700">{result.dominantProfile.confidence}</strong>
            </span>
          </div>

          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span className="w-4.5 h-4.5 rounded-full inline-block shrink-0 animate-pulse" style={{ backgroundColor: domColors.fill }} />
              {result.dominantProfile.name}
            </h1>
            <p className="text-sm font-bold mt-1 text-slate-700 bg-white/60 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-slate-100 inline-block">
              {result.dominantProfile.headline}
            </p>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-sans text-justify">
            {result.dominantProfile.description}
          </p>
        </div>
      </div>

      {/* Main Grid: Visual Chart + Clinical Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Visual Chart Panel */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between min-h-[420px]">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100 print:hidden">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              {t.coexistentDimensions}
            </h3>
            <div className="flex border border-slate-200 rounded-md p-1 bg-slate-50">
              <button 
                onClick={() => setChartType('radar')}
                className={`p-1.5 rounded cursor-pointer ${chartType === 'radar' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                title={t.radarChart}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setChartType('bar')}
                className={`p-1.5 rounded cursor-pointer ${chartType === 'bar' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                title={t.barChart}
              >
                <BarChart3 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="w-full flex-1 min-h-[290px] py-4 flex items-center justify-center font-sans">
            {chartType === 'radar' ? (
              <ResponsiveContainer width="100%" height={290}>
                <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis 
                    dataKey="subject" 
                    tick={{ fill: '#475569', fontSize: 10, fontWeight: 500 }} 
                  />
                  <PolarRadiusAxis 
                    angle={30} 
                    domain={[0, 100]} 
                    tick={{ fill: '#94a3b8', fontSize: 9 }} 
                  />
                  <Radar
                    name={lang === 'es' ? 'Alineación %' : 'Alignment %'}
                    dataKey="proximidad"
                    stroke={domColors.fill}
                    fill={domColors.fill}
                    fillOpacity={0.25}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', fontSize: '11px', border: '1px solid #e2e8f0' }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height={290}>
                <BarChart data={chartData} margin={{ top: 20, right: 10, left: -25, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="subject" 
                    tick={{ fill: '#475569', fontSize: 9, fontWeight: 500 }} 
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    domain={[0, 100]} 
                    tick={{ fill: '#94a3b8', fontSize: 9 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '8px', fontSize: '11px', border: '1px solid #e2e8f0' }}
                  />
                  <Bar dataKey="proximidad" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => {
                      const colorInfo = PROFILE_COLORS[entry.code];
                      return <Cell key={`cell-${index}`} fill={colorInfo ? colorInfo.fill : '#4f46e5'} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="text-center pt-2 border-t border-slate-50 font-mono text-[9px] text-slate-400">
            {t.proximityNote}
          </div>
        </div>

        {/* Clinical Summary */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                <BookOpen className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                {t.executiveSummary}
              </h3>
            </div>
            <p className="text-slate-700 text-xs sm:text-sm leading-relaxed font-sans text-justify whitespace-pre-line">
              {result.summary}
            </p>
          </div>

          <div className="mt-6 p-4 bg-slate-50 border border-slate-100 rounded-xl flex items-start gap-3">
            <UserCheck className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-600 font-sans space-y-1">
              <span className="font-bold text-slate-800 block">{t.suggestionTitle}</span>
              <span>{t.suggestionDesc}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Trait Proximity list without "democratic list" styling */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
          {t.analysisHeading}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {result.composition.map((profile) => {
            const colors = PROFILE_COLORS[profile.code] || {
              fill: '#4f46e5',
              border: 'border-slate-200',
              bg: 'bg-slate-50',
              text: 'text-slate-900'
            };

            const isDominant = profile.code === dominantCode;

            return (
              <div 
                key={profile.code}
                className={`bg-white border rounded-xl p-5 shadow-xs flex flex-col justify-between space-y-4 transition-all duration-300 ${
                  isDominant ? 'ring-2 ring-indigo-500/50 shadow-md transform scale-[1.02]' : ''
                } ${colors.border}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-1 mb-1">
                    <h4 className="font-extrabold text-xs text-slate-800 line-clamp-1">
                      {profile.name} {isDominant && '👑'}
                    </h4>
                    <span 
                      className="font-mono text-xs font-black shrink-0 px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: colors.bg, color: colors.fill }}
                    >
                      {profile.value}%
                    </span>
                  </div>

                  {/* Visual progress bar bar */}
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1 mb-3">
                    <div 
                      className="h-full rounded-full transition-all duration-350"
                      style={{ 
                        width: `${profile.value}%`, 
                        backgroundColor: colors.fill 
                      }}
                    />
                  </div>

                  <p className="text-slate-600 text-[11px] leading-relaxed text-justify font-sans">
                    {profile.description}
                  </p>
                </div>

                <div className="text-[10px] uppercase font-bold tracking-wide flex items-center gap-1 shrink-0" style={{ color: colors.fill }}>
                  <span>{t.axisLabel}</span>
                  <ChevronRight className="w-3 h-3" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* POSITIVE FOCUS: Evolutionary Strengths (Superpowers) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          <span className="p-1.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-lg">
            <Star className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {t.superpowersHeading}
            </h3>
            <p className="text-xs text-slate-500">
              {t.superpowersSubheading}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {result.superpowers.map((sp, idx) => (
            <div 
              key={idx} 
              className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4 hover:border-slate-300 transition-all"
              id={`superpower-${idx}`}
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <h4 className="font-bold text-slate-900 text-sm">{sp.title}</h4>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed font-sans text-justify">
                  {sp.description}
                </p>
              </div>

              <div className="bg-rose-50/50 border border-rose-100 p-3 rounded-lg flex items-start gap-2">
                <Flame className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-black uppercase text-rose-800 tracking-wider block mb-0.5">
                    {t.energeticCostLabel}
                  </span>
                  <p className="text-[11px] text-rose-700 leading-relaxed font-sans text-justify">
                    {sp.energeticCost}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* POSITIVE CONTEXT WRITING: Themes to Consider */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6 animate-fade-in" id="themes-to-consider">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          <span className="p-1.5 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-lg">
            <Sparkles className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {t.themesHeading}
            </h3>
            <p className="text-xs text-slate-500">
              {t.themesSubheading}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {result.themesToConsider.map((theme, idx) => (
            <div 
              key={idx} 
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-5 flex flex-col justify-between space-y-4 shadow-2xs"
              id={`theme-consider-${idx}`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-indigo-600 tracking-wider uppercase bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md">
                    {theme.coexistenceOrigin}
                  </span>
                </div>
                <h4 className="font-bold text-slate-900 text-sm">{theme.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed font-sans text-justify">
                  {theme.description}
                </p>
              </div>

              <div className="bg-indigo-50/40 border border-indigo-100/60 p-3.5 rounded-lg text-xs font-sans text-indigo-900 space-y-1">
                <span className="font-extrabold text-[10px] uppercase text-indigo-800 tracking-wider block">
                  {t.recommendationLabel}
                </span>
                <p className="text-[11px] leading-relaxed text-slate-700 text-justify">
                  {theme.recommendation}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trait Interactions */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          <Layers className="w-5 h-5 text-indigo-600" />
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {t.interactionsHeading}
            </h3>
            <p className="text-xs text-slate-500">
              {t.interactionsSubheading}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">{t.tablePair}</th>
                <th className="py-3 px-4">{t.tableDynamic}</th>
                <th className="py-3 px-4">{t.tableDesc}</th>
              </tr>
            </thead>
            <tbody>
              {result.interactions.map((interaction, idx) => (
                <tr 
                  key={idx} 
                  className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors duration-150"
                  id={`interaction-row-${idx}`}
                >
                  <td className="py-4 px-4 font-extrabold text-slate-800 font-sans shrink-0 min-w-[130px]">
                    {interaction.pair}
                  </td>
                  <td className="py-4 px-4 min-w-[120px]">
                    <span className={`px-2 py-0.5 text-[10px] rounded-full font-bold border ${getDynamicTypeBadge(interaction.dynamicType)}`}>
                      {interaction.dynamicType}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-xs text-slate-600 leading-relaxed font-sans min-w-[280px]">
                    {interaction.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Exclusive clinical area for the practitioner */}
      <div className="border-t-2 border-dashed border-slate-300 pt-8 mt-10 print:break-before-page" id="clinical-observations-section">
        <div className="bg-slate-900 text-slate-100 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6 border border-slate-800">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <span className="p-2 bg-indigo-500/10 border border-indigo-400/20 text-indigo-400 rounded-xl">
                <ShieldAlert className="w-6 h-6 animate-pulse" />
              </span>
              <div>
                <h4 className="text-base font-bold text-white uppercase tracking-wider">
                  {t.clinicalHero}
                </h4>
                <p className="text-xs text-indigo-300">
                  {t.clinicalHelp}
                </p>
              </div>
            </div>
            <span className="text-[10px] font-mono uppercase bg-slate-800 border border-slate-700 font-black text-slate-400 px-3 py-1 rounded-full self-start sm:self-center">
              {t.clinicalInternal}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 font-sans">
            {/* Qualitative-Quantitative Contrast */}
            <div className="space-y-3">
              <h5 className="text-xs font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
                {t.clinicalContrast}
              </h5>
              <p className="text-xs text-slate-300 leading-relaxed text-justify whitespace-pre-line">
                {result.clinicalObservations.qualitativeContrast}
              </p>
            </div>

            {/* In-session guide */}
            <div className="space-y-3">
              <h5 className="text-xs font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                {t.clinicalGuide}
              </h5>
              <p className="text-xs text-slate-300 leading-relaxed text-justify whitespace-pre-line">
                {result.clinicalObservations.explorationGuide}
              </p>
            </div>
          </div>

          {/* Core recommended points list */}
          <div className="border-t border-slate-800 pt-6 space-y-4">
            <h5 className="text-xs font-bold text-white uppercase tracking-wider">
              {t.clinicalRecommendations}
            </h5>
            <ol className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans text-slate-300">
              {result.clinicalObservations.recommendations.map((rec, idx) => (
                <li key={idx} className="flex gap-3 bg-slate-800/40 p-3 rounded-lg border border-slate-800 hover:border-slate-700 transition-colors">
                  <span className="font-mono font-bold text-indigo-400 text-sm mt-0.5 shrink-0">
                    A{idx + 1}
                  </span>
                  <p className="leading-relaxed text-justify">
                    {rec}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          {/* Disclaimer section */}
          <div className="border-t border-slate-800 pt-6">
            <p className="text-[10px] sm:text-xs text-slate-400 leading-relaxed text-justify italic font-sans" id="disclaimer-text">
              {result.disclaimer}
            </p>
          </div>
        </div>
      </div>

      {/* Manual Clinical Notes input reminder */}
      <div className="text-center py-4 print:mt-12 text-[10px] text-slate-400 font-mono">
        Análisis Heurístico de Proximidad de SophiraHub • Algoritmo v3.7 • 2026
      </div>
    </div>
  );
}
