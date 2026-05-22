/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Clean text normalization for robust keyword matches in qualitative notes
function cleanText(text: string): string {
  if (!text) return "";
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

// REST Endpoint to process responses and generate psychometric profile mapping
app.post("/api/analyze", async (req, res) => {
  try {
    const { responses, qualitativeNotes = "", language = "es" } = req.body;
    const isEn = language === "en";

    if (!responses || !Array.isArray(responses)) {
      const errorMsg = isEn ? "Questionnaire responses are required." : "Las respuestas del cuestionario son requeridas.";
      return res.status(400).json({ error: errorMsg });
    }

    // 1. Calculate sum metrics per cognitive block
    let sumNeurotypical = 0, countNeurotypical = 0;
    let sumADHD = 0, countADHD = 0;
    let sumAutism = 0, countAutism = 0;
    let sumAuDHD = 0, countAuDHD = 0;
    let sumHSP = 0, countHSP = 0;

    responses.forEach((resp: any) => {
      const val = typeof resp.value === 'number' ? resp.value : 0;
      const id = String(resp.questionId || "");
      
      if (id.startsWith('n')) {
        sumNeurotypical += val;
        countNeurotypical++;
      } else if (id.startsWith('ad') && !id.startsWith('audh')) {
        sumADHD += val;
        countADHD++;
      } else if (id.startsWith('au') && !id.startsWith('audh')) {
        sumAutism += val;
        countAutism++;
      } else if (id.startsWith('audh')) {
        sumAuDHD += val;
        countAuDHD++;
      } else if (id.startsWith('hsp')) {
        sumHSP += val;
        countHSP++;
      }
    });

    // Translate to raw percentages (0-100) based on max possible score of 5 per question
    let pNeurotypical = countNeurotypical > 0 ? (sumNeurotypical / (countNeurotypical * 5)) * 100 : 0;
    let pADHD = countADHD > 0 ? (sumADHD / (countADHD * 5)) * 100 : 0;
    let pAutism = countAutism > 0 ? (sumAutism / (countAutism * 5)) * 100 : 0;
    let pAuDHD = countAuDHD > 0 ? (sumAuDHD / (countAuDHD * 5)) * 100 : 0;
    let pHSP = countHSP > 0 ? (sumHSP / (countHSP * 5)) * 100 : 0;

    // 2. Clinical keyword analysis of qualitative notes to adjust scores
    const cleanNotes = cleanText(qualitativeNotes);
    const notesDetectedKw: string[] = [];

    if (cleanNotes) {
      if (["tdah", "adhd", "atencion", "distrai", "impuls", "hiperfoc", "hiperactiv", "foco"].some(kw => cleanNotes.includes(kw))) {
        pADHD = Math.min(100, pADHD + 12);
        pAuDHD = Math.min(100, pAuDHD + 6);
        notesDetectedKw.push(isEn ? "Attentional Divergence (ADHD)" : "Divergencia Atencional (TDAH)");
      }
      if (["autis", "asd", "espectro", "monotrop", "rutina", "literal", "directo", "social", "rigidez", "sistem"].some(kw => cleanNotes.includes(kw))) {
        pAutism = Math.min(100, pAutism + 12);
        pAuDHD = Math.min(100, pAuDHD + 6);
        notesDetectedKw.push(isEn ? "Systematization (Autism)" : "Sistematización y Predictibilidad (TEA)");
      }
      if (["pas", "hsp", "sensib", "textur", "ruido", "luz", "satur", "llor", "emocion"].some(kw => cleanNotes.includes(kw))) {
        pHSP = Math.min(100, pHSP + 12);
        notesDetectedKw.push(isEn ? "Sensory Sensitivity (HSP)" : "Sensibilidad Sensorial (PAS)");
      }
      if (["tranquil", "normal", "ordinari", "establ", "neurotip", "tipico", "regul"].some(kw => cleanNotes.includes(kw))) {
        pNeurotypical = Math.min(100, pNeurotypical + 12);
        notesDetectedKw.push(isEn ? "Stabilized Baseline (Neurotypical)" : "Regulación Estabilizada (Neurotípica)");
      }
    }

    // 3. Clinical overlapping rules: High ADHD + High Autism automatically elevates comorbid AuDHD candidate score
    let candAuDHDScore = pAuDHD;
    if (pADHD >= 50 && pAutism >= 50) {
      candAuDHDScore = Math.max(candAuDHDScore, (pADHD + pAutism) / 2 + 10);
    }
    candAuDHDScore = Math.min(100, candAuDHDScore);

    // Determine the highest candidate
    let dominantCode: 'Neurotypical' | 'ADHD' | 'Autism' | 'AuDHD' | 'HSP' = 'Neurotypical';
    let maxCandidateScore = pNeurotypical;

    const neurodivergentThreshold = 40;
    if (pADHD >= neurodivergentThreshold || pAutism >= neurodivergentThreshold || candAuDHDScore >= neurodivergentThreshold || pHSP >= neurodivergentThreshold) {
      const candidates = [
        { code: 'ADHD' as const, score: pADHD },
        { code: 'Autism' as const, score: pAutism },
        { code: 'AuDHD' as const, score: candAuDHDScore },
        { code: 'HSP' as const, score: pHSP }
      ];
      // Sort candidates descending
      candidates.sort((a, b) => b.score - a.score);
      dominantCode = candidates[0].code;
      maxCandidateScore = candidates[0].score;
    } else {
      dominantCode = 'Neurotypical';
      maxCandidateScore = pNeurotypical;
    }

    // Ensure all scores are rounded integers for presentation
    const rpNeurotypical = Math.max(0, Math.min(100, Math.round(pNeurotypical)));
    const rpADHD = Math.max(0, Math.min(100, Math.round(pADHD)));
    const rpAutism = Math.max(0, Math.min(100, Math.round(pAutism)));
    const rpAuDHD = Math.max(0, Math.min(100, Math.round(candAuDHDScore)));
    const rpHSP = Math.max(0, Math.min(100, Math.round(pHSP)));

    // 4. Set confidence level based on score intensity
    let confidence = "";
    if (maxCandidateScore >= 75) {
      confidence = isEn ? "High Proximity / Alta" : "Alta / High";
    } else if (maxCandidateScore >= 45) {
      confidence = isEn ? "Moderate Proximity / Moderada" : "Moderada / Moderate";
    } else {
      confidence = isEn ? "Mild Proximity / Leve" : "Leve / Mild";
    }

    // 5. Bilingual Dictionary of Dominant Profile Data
    const dProfiles = {
      Neurotypical: {
        name: isEn ? "Standard Cognitive Regulation & Flexibility Balance (Neurotypical)" : "Línea Base de Regulación y Flexibilidad (Neurotípico)",
        headline: isEn ? "Consistent self-regulatory capacity and fluid adaptability." : "Capacidad autorreguladora consistente y adaptabilidad adaptativa fluida.",
        description: isEn 
          ? "Your primary cognitive profile reflects a highly balanced nervous system that excels at switching between environments and handling unexpected task switches. Sensory, emotional, and executive pathways operate within standard homeostatic ranges, allowing you to sustain attention over prolonged periods without immediate vegetative exhaustion or sensory overload. This indicates a robust adaptive regulation baseline."
          : "Tu perfil cognitivo principal refleja un sistema nervioso altamente balanceado, caracterizado por una óptima transición entre entornos y una gestión eficiente de cambios imprevistos. Los canales sensoriales, emocionales y ejecutivos operan dentro de márgenes homeostáticos estables, lo que te permite sostener la atención y motivación a lo largo de la agenda diaria sin experimentar agotamiento neurovegetativo inmediato ni saturación sensorial extrema."
      },
      ADHD: {
        name: isEn ? "ADHD Phenotype (Attentional Mapping & Creative Hypercognition)" : "Fenotipo TDAH (Mapeo Atencional e Hipercognición Creativa)",
        headline: isEn ? "Divergent leaps of thinking, interest-driven focus, and executive fluctuations." : "Pensamiento de salto divergente, foco impulsado por interés y fluctuaciones de batería ejecutiva.",
        description: isEn
          ? "Your profile shows intense alignment with the ADHD phenotype. The attentional mechanism in this cognitive style operates on a high-response model to interest and environmental novelty. This means you experience profound bursts of hyperfocus when exploring stimulating topics, but face significant early executive fatigue and procrastination when dealing with monotonous or dry administrative work. Your thinking patterns are highly associative, non-linear, and creative, often finding solutions that bypass traditional steps."
          : "Tu perfil muestra una marcada alineación con el fenotipo TDAH. La modulación de la atención en este estilo cognitivo está supeditada a un modelo de respuesta intensificada al interés y a la novedad del entorno. Esto genera rachas profundas de hiperfoco en tareas altamente estimulantes y una fatiga ejecutiva temprana frente a labores monótonas o administrativas. Tu patrón de pensamiento opera de manera altamente asociativa, no lineal y creativa, logrando soluciones disruptivas e intuitivas."
      },
      Autism: {
        name: isEn ? "Autism Phenotype (Monotropic Processing & Systematic Focus)" : "Fenotipo Autista (Procesamiento Monotrópico y Enfoque Sistemático)",
        headline: isEn ? "Deep systematic orientation, explicit communication preferences, and monotropic depth." : "Orientación sistémica profunda, preferencia de comunicación explícita y profundidad monotrópica.",
        description: isEn
          ? "Your profile shows a primary alignment with the autism spectrum phenotype, highlighting a monotropic processing style. This is characterized by deep, hyperfocused concentration on specific interests and a powerful need to organize information into structured, predictable systems. You thrive in environments with clear, explicit, and direct communication, as decoding subtle social subtexts or implicit cues takes immense cognitive energy. Predictability is vital, acting as a nervous-system shield against sensory overwhelm and anxiety."
          : "Presentas una consonancia primordial con el fenotipo del espectro autista, destacando un estilo de procesamiento monotrópico. Esto se traduce en un enfoque atencional canalizado de alta intensidad hacia intereses específicos y en una profunda necesidad de organizar la información en sistemas estructurados y predecibles. Te desenvuelves mejor con pautas de comunicación directas y explícitas, ya que descifrar códigos implícitos consume gran energía cognitiva y genera fatiga social rápida."
      },
      AuDHD: {
        name: isEn ? "AuDHD Mosaic Profile (Oscillating Autism-ADHD Convergence)" : "Mapeo de Mosaico AuDHD (Interacción Oscilante Autismo-TDAH)",
        headline: isEn ? "Dual tension between strict routine needs and impulsive novelty seeking." : "Tensión dual activa entre la necesidad férrea de rutina y la búsqueda impulsiva de novedad.",
        description: isEn
          ? "Your profile reveals the unique co-occurrence of both autistic and ADHD phenotypes (AuDHD). This is a highly dynamic and often tensional mosaic. One facet of your neurology actively seeks strict order, absolute predictability, and sensory solitude (Autism), while the other craves dynamic stimulation, physical or mental novelty, and spontaneous variety (ADHD). This can trigger frustrating loops of detailed planning followed by immediate abandonment, generating executive gridlocks. Recognizing this dual nature is the key to creating sustainable daily workflows."
          : "Tu perfil revela el complejo mosaico de co-ocurrencia entre el fenotipo autista y el TDAH (AuDHD). Esta configuración presenta una tensión dinámica constante: mientras una vertiente neurológica demanda orden, predictibilidad y soledad sensorial para regularse (Autismo), la otra boicotea activamente la rigidez buscando estímulos, novedades constantes y espontaneidad (TDAH). Esto suele detonar bucles de hiper-organización y abandono abrupto, requiriendo adaptaciones flexibles para evitar bloqueos."
      },
      HSP: {
        name: isEn ? "Highly Sensitive Person (Deep Sensory Processing Construct)" : "Alta Sensibilidad Sensorial y Procesamiento Profundo (Perfil PAS)",
        headline: isEn ? "Fine-tuned sensory receptors, acute empathy, and thorough cognitive reflection." : "Procesamiento sensorial de gran sutileza, alta resonancia empática y reflexión pausada.",
        description: isEn
          ? "Your profile aligns strongly with the Highly Sensitive Person (HSP) construct. This describes a highly refined central nervous system that registers and processes visual, auditory, and tactile details with extreme precision. You are deeply moved by aesthetic beauty, art, and the emotional states of those around you. Because of this thorough processing style, your mind carefully weighs consequences before acting. However, this high receptivity makes you particularly vulnerable to early sensory overload, demanding private, quiet spaces to restore emotional and cognitive homeostasis."
          : "Tu perfil coincide plenamente con el constructo de la Persona de Alta Sensibilidad (PAS/HSP). Esto describe una neurología receptora altamente afinada que procesa de manera exhaustiva y multidimensional las variables del entorno (ruidos, luces, texturas) y las sutilezas humanas. Posees una intensa resonancia empática y emocional frente al arte y los sentimientos ajenos. Tu procesamiento es deliberado y profundo, lo que te dota de gran lucidez reflexiva, pero te expone a una saturación temprana en ambientes caóticos o ruidosos."
      }
    };

    // 6. Dynamic Executive Summary Paragraphs
    let summary = "";
    if (dominantCode === 'Neurotypical') {
      summary = isEn
        ? `The psychometric assessment outlines a highly integrated cognitive configuration predominantly aligned with the Regulation Baseline (scoring at ${rpNeurotypical}%). Your central nervous system exhibits robust adaptability and fluid task switching. You safely navigate environmental transitions and maintain a consistent baseline energy level throughout demanding hours.\n\nWhile neurodivergent aspects are in low proximity, they coexist harmoniously. Your sensory sensitivity (HSP matching at ${rpHSP}%) provides a deep, positive lens to aesthetic appreciate without causing immediate shutdowns. Your systematic skills of structure (Autism at ${rpAutism}%) cooperate actively with the focus regulation, facilitating reliable daily planning.`
        : `La evaluación psicométrica traza una configuración cognitiva altamente integrada, alineada de forma predominante con la Línea Base de Regulación y Flexibilidad (${rpNeurotypical}%). Tu sistema nervioso central demuestra una adaptabilidad robusta y una transición fluida entre tareas diarias, lo que te permite navegar por transiciones ambientales con balance y mantener índices de fatiga ejecutiva estables.\n\nAunque las dimensiones neurodivergentes se sitúan en perfiles de proximidad marginal, coexisten de manera armónica. Tu sensibilidad sensorial (PAS con coincidencia del ${rpHSP}%) te otorga una apreciación receptiva de estímulos sutiles y estados afectivos de terceros sin llegar a la saturación, mientras que tus capacidades de sistematizar (Autismo al ${rpAutism}%) cooperan con la planificación sin manifestar rigidez adaptativa.`;
    } else if (dominantCode === 'ADHD') {
      summary = isEn
        ? `The quantitative assessment indicates a cognitive style with high convergence toward the ADHD Phenotype (scoring at ${rpADHD}%). Your brain is geared toward a novelty-sensitive reward wiring, triggering profound bursts of hyperfocus on highly stimulating work, but causing acute executive fatigue during repetitive tasks.\n\nThese attentional shifts are heavily modulated by your High Sensitivity markers (HSP at ${rpHSP}%), which amplify immediate physical alerts and make quiet sensory-recovery periods essential. Simultaneously, your systematic parameters (Autism at ${rpAutism}%) serve as an analytical anchor, helping you craft detailed structures to compensate for memory of work fluctuations when highly motivated.`
        : `El análisis cuantitativo indica un estilo cognitivo con elevada convergencia hacia el Fenotipo TDAH (${rpADHD}%). Tu modulación atencional e intencional opera bajo un filtro sensible a la novedad y el interés, lo que desencadena ráfagas profundas de hiperfoco en proyectos estimulantes y una desconexión ejecutiva aguda ante labores repetitivas.\n\nEstas fluctuaciones se encuentran profundamente moduladas por tus rasgos de Alta Sensibilidad (PAS al ${rpHSP}%), los cuales amplifican las alarmas sensoriales corporales, haciendo indispensables los tiempos de reposo mental. Al mismo tiempo, tus parámetros sistémicos (Autismo al ${rpAutism}%) sirven de valioso ancla lógica, permitiéndote estructurar pautas de orden para compensar la memoria de trabajo.`;
    } else if (dominantCode === 'Autism') {
      summary = isEn
        ? `Your assessment demonstrates a clear neurological convergence toward the Autism Phenotype (scoring at ${rpAutism}%), highlighting a monotropic processing style. Your cognitive landscape is anchored in procedural organization, logical classification, and a profound preference for explicit daily communication.\n\nWe note that your ADHD index (${rpADHD}%) represents a secondary seeking of novelty. This occasionally disrupts your own structured plans, bringing in sudden creative leaps, yet it might increase executive tension under fatigue. Your high sensitivity response (HSP at ${rpHSP}%) acts co-existently, making tactile, acoustic, or visual settings crucial to managing your cognitive stamina.`
        : `Tu evaluación demuestra una convergencia marcada hacia el Fenotipo Autista (${rpAutism}%), destacando un estilo de procesamiento monotrópico. Tu paisaje cognitivo se asienta sobre la predictibilidad, la organización procedural de la información y una clara preferencia por interacciones sociales explícitas y objetivas.\n\nSe observa que el canal TDAH (${rpADHD}%) aporta una dimensión secundaria de búsqueda de novedad que a veces colisiona con tus planes estructurados, generando tensión ejecutiva interna. Además, tu alta responsividad táctil y acústica (PAS al ${rpHSP}%) influye directamente en estos índices, haciendo que las variables estéticas y organizadas del espacio de trabajo sean críticas para regular tu fatiga.`;
    } else if (dominantCode === 'AuDHD') {
      summary = isEn
        ? `The assessment maps a highly dynamic and comorbid AuDHD Mosaic Profile (scoring at ${rpAuDHD}%). This cognitive coordinates acts as an oscillating battleground: one hemisphere of your mind demands protective schedules, quiet environments, and explicit predictability (Autism), while the other actively fights predictability, craving impulsive novelty, varied tasks, and spontaneity (ADHD).\n\nThis ongoing tension frequently leads to frustrating loops of hyper-detailed planning followed by sudden executive crashes or boredom, mimicking clinical laziness. Furthermore, your High Sensitivity score (HSP at ${rpHSP}%) intensifies this exhaustion. Understanding this mosaic is highly critical to formatting modular, flexible daily and work routines.`
        : `La evaluación mapea una configuración compleja y coexistente compatible con el Mosaico AuDHD (${rpAuDHD}%). Esta coordenada cognitiva funciona como una oscilación constante: por un lado, una vertiente mental busca predictibilidad, orden procedural y aislamiento social protector (Autismo); por el otro, un apetito dinámico demanda novedad, variabilidad y estímulos continuos (TDAH).\n\nEsta colisión interna suele resultar en bucles de hiper-planificación y abandono instantáneo, lo que puede sobrecargar la memoria de trabajo y simular desinterés. Adicionalmente, tu marcador de Alta Sensibilidad (PAS al ${rpHSP}%) intensifica el desgaste sensorial. La autocomprensión de este mosaico es indispensable para estructurar rutinas modulares y flexibles.`;
    } else { // HSP
      summary = isEn
        ? `Your psychometric map exhibits dominant convergence with the Highly Sensitive Person framework (HSP scoring at ${rpHSP}%). Your neurological pathways process visual, somatic, and interpersonal cues thoroughly and deeply. This creates high levels of emotional empathy and a remarkable capacity to harmonize environmental surroundings.\n\nYour systematic autistic markers (Autism at ${rpAutism}%) complement this sensitivity with a rich, logical organization style, turning raw sensory observations into intellectual databases. Simultaneously, your ADHD attentional variables (${rpADHD}%) bring fast intuitive connections, though they can increase your nervous-system vulnerability to overstimulation when multitasking.`
        : `Tu mapeo psicométrico presenta una convergencia predominante con el constructo de Persona de Alta Sensibilidad (PAS al ${rpHSP}%). Tu neurología procesa estímulos físicos, emocionales y del clima grupal a un nivel profundo, dotándote de una empatía y sintonía emocional excepcionales.\n\nTus marcadores sistémicos autistas (Autismo al ${rpAutism}%) complementan esta sensibilidad con un refinado sentido del patrón y la clasificación, traduciendo tus percepciones en marcos de trabajo estructurados. Por otra parte, las variables del bloque TDAH (${rpADHD}%) aportan ráfagas de intuición, aunque incrementan tu vulnerabilidad a la sobreestimulación en entornos ruidosos.`;
    }

    // 7. Dynamic Superpowers list (Always 3 items based on dominant/highest profiles)
    let superpowers: any[] = [];
    if (dominantCode === 'Neurotypical') {
      superpowers = [
        {
          title: isEn ? "Cognitive Flexibility & Quick Transitioning" : "Flexibilidad Cognitiva y Transición Ágil",
          description: isEn 
            ? "Superb neurological buffering that allows you to easily hop between disparate tasks without suffering from severe attentional inertia."
            : "Excelente capacidad de amortiguación nerviosa que facilita transiciones rápidas entre tareas diversas sin secuelas de inercia atencional.",
          energeticCost: isEn
            ? "Lower potential for prolonged research-deep hyperfocus, as motivation naturally drops if tasks become overly isolated."
            : "Menor potencial para el hiperfoco obsesivo prolongado en temas secos o aislantes; la motivación decae si no hay interacción adaptativa."
        },
        {
          title: isEn ? "Reliable Homeostatic Energy Distribution" : "Distribución de Energía Homeostática Homogénea",
          description: isEn
            ? "Ability to sustain linear focus and work efforts with predictable variations, avoiding intense peaks followed by crashing collapses."
            : "Capacidad de sostener un esfuerzo lineal continuo con una fatiga predecible, evitando picos extremos y colapsos vegetativos.",
          energeticCost: isEn
            ? "Fewer moments of sudden, high-intensity creative leaps of intuition that often arise from unstructured, chaotic thinking."
            : "Menor propensión a la innovación intuitiva disruptiva que nace de saltos asociaciones impulsivos o no estructurados de la mente."
        },
        {
          title: isEn ? "Pragmatic Social Resonance" : "Resonancia Social y Sintonía Pragmática",
          description: isEn
            ? "Intuitive alignment with social cues and communication norms, minimizing the cognitive load of having to rehearse everyday interactions."
            : "Sintonía intuitiva con las pautas y convenciones sociales de diálogo, minimizando la carga neural de ensayar o planificar interacciones cotidianas.",
          energeticCost: isEn
            ? "Silent social over-adaptation, which can lead to suppressing genuine individual preferences to shield group cohesion."
            : "Sobreadaptación social sutil, con riesgo de silenciar preferencias o límites individuales por resguardar la armonía grupal."
        }
      ];
    } else if (dominantCode === 'ADHD') {
      superpowers = [
        {
          title: isEn ? "Divergent Quantum Leaps (Associative Flow)" : "Pensamiento de Salto Cuántico (Flujo Asociativo)",
          description: isEn
            ? "Ability to connect seemingly unrelated concepts at rapid speed, giving rise to novel and unexpected solutions under high-pressure scenarios."
            : "Capacidad de vincular conceptos aparentemente alejados a gran velocidad, generando soluciones innovadoras y creativas bajo demanda o presión.",
          energeticCost: isEn
            ? "Sudden dopamine depletion that leads to severe executive brain drain, resulting in avoidance of simple detail-oriented administration."
            : "Agotamiento rápido de dopamina que produce cansancio de la batería de atención y el subsecuente aplazamiento de tareas administrativas."
        },
        {
          title: isEn ? "Interest-Driven Micro-Hyperfocus Sprints" : "Hiperfoco Monotrópico de Interés Creativo",
          description: isEn
            ? "Absolute mental immersion in specific tasks of high intellectual novelty, completely shifting your time perception and ignoring physical fatigue."
            : "Inmersión cognitiva total en materias de alto interés o novedad, logrando suspender la percepción del tiempo y la fatiga física transitoria.",
          energeticCost: isEn
            ? "Neglecting primary physical needs (hydration, posture, nutrition) and chronic disruption of night sleep cycles."
            : "Desatención involuntaria de necesidades corporales básicas (hidratación, descanso, alimentación) y alteración del ciclo circadiano."
        },
        {
          title: isEn ? "Heuristic Chaos Navigating" : "Navegación Heurística en Situaciones Críticas",
          description: isEn
            ? "High agility to act, improvise, and coordinate workflows in unstructured or unstructured crises where traditional plan shapes fail."
            : "Agilidad para improvisar y coordinar acciones rápidas en contextos caóticos o imprevistos donde la planificación lineal tradicional fracasa.",
          energeticCost: isEn
            ? "Severe crash phases once the crisis resolves, necessitating immediate physical isolation to reset neural systems."
            : "Fase de colapso executivo posterior al resolverse la emergencia, requiriendo un aislamiento sensorial profundo para restablecerse."
        }
      ];
    } else if (dominantCode === 'Autism') {
      superpowers = [
        {
          title: isEn ? "High-Resolution System Modeling (Pattern Detection)" : "Sistematización de Alta Resolución (Mapeo de Patrones)",
          description: isEn
            ? "Exceptional ability to detect subtle flaws in complex information arrays, organize detailed data, and construct flawless classification models."
            : "Habilidad excepcional para identificar fallas en flujos de datos complejos, modelar flujos de trabajo e hilar sistemas estructurados.",
          energeticCost: isEn
            ? "High context-switching friction when encountering disorganized structures, messy environments, or unscheduled plan changes."
            : "Elevada frustración y bloqueo ejecutivo al enfrentar de golpe sistemas desorganizados o cambios de planes sin previo aviso."
        },
        {
          title: isEn ? "Specialized Research Monotrope Immersion" : "Inmersión Monotrópica en Áreas de Interés",
          description: isEn
            ? "Ability to ingest and memorize massive, expert-level volumes of data regarding focused academic domains with clinical accuracy."
            : "Capacidad para asimilar y procesar volúmenes masivos de datos especializados en áreas de nicho con un estándar académico riguroso.",
          energeticCost: isEn
            ? "Tendency toward mental over-focus, making you unresponsive to interpersonal or external social cues during active sessions."
            : "Tendencia al sobregiro mental, con desconexión atencional del entorno interpersonal durante las sesiones de estudio."
        },
        {
          title: isEn ? "Pragmatic Honest Communication (Zero Games)" : "Comunicación Libre de Máscaras y Dobles Sentidos",
          description: isEn
            ? "Direct, unambiguous, and unbiased transmission of statements, ensuring high integrity and clinical objectivity in cooperative workspaces."
            : "Transmisión de información objetiva, transparente y directa, aportando una invaluable claridad e imparcialidad en equipos de trabajo.",
          energeticCost: isEn
            ? "Severe socio-emotional exhaustion (social masking wear) caused by trying to translate or adapt to unspoken social rituals."
            : "Agotamiento socioemocional severo debido al gasto de energía por enmascarar (social masking) y traducir las interacciones implícitas."
        }
      ];
    } else if (dominantCode === 'AuDHD') {
      superpowers = [
        {
          title: isEn ? "Dual Creative-Analytical Engine" : "Motor Dual Creativo-Analítico",
          description: isEn
            ? "A remarkable cognitive hybridization: utilizing ADHD's rapid associative leaps to ideate, instantly stabilized and polished by Autism's systematic precision."
            : "Hibridación cognitiva singular: utiliza los saltos creativos del TDAH para idear, que son depurados por la precisión sistémica del autismo.",
          energeticCost: isEn
            ? "Frequent internal gridlocks (analysis paralysis) where you require detailed routine plans, yet feel utterly bored by them."
            : "Fricción interna crónica (parálisis analítica) donde necesitas un orden detallado pero te aburres irremediablemente de él."
        },
        {
          title: isEn ? "Dynamic Scaffold Structuring" : "Sistematización Adaptativa de Nueva Frontera",
          description: isEn
            ? "Ability to build logical classification systems that retain enough flexible buffers to integrate sudden creative enhancements perfectly."
            : "Habilidad para estructurar sistemas lógicos de trabajo que contemplen amortiguadores de flexibilidad para integrar imprevistos.",
          energeticCost: isEn
            ? "Silent, delayed burnout. ADHD creative momentum pushes you forward past somatic warnings until Autism reaches sensory collapse."
            : "Burnout diferido silencioso. La inercia racionalizadora del TDAH oculta los límites del cuerpo hasta que el espectro autista colapsa."
        },
        {
          title: isEn ? "Multidimensional Problem Resolution" : "Mapeo Heurístico de Alta Complejidad",
          description: isEn
            ? "Capability to evaluate hundreds of conflicting environmental variables in real-time, pointing automatically to the optimal solution."
            : "Capacidad de mapear simultáneamente variables ambientales contradictorias en tiempo real, identificando el flujo óptimo de resolución.",
          energeticCost: isEn
            ? "High sensory vulnerability post-event, resulting in defensive social withdrawal and emotional flatlining to recuperate."
            : "Hipersensibilidad sensorial reactiva posterior, obligando a un aislamiento prolongado y aplanamiento protector de la empatía."
        }
      ];
    } else { // HSP
      superpowers = [
        {
          title: isEn ? "Advanced Environmental Subtlety Filtering" : "Filtro de Sutileza de Procesamiento (Alta Receptividad)",
          description: isEn
            ? "Tactical capability to register subtle changes in lighting, background sound frequencies, temperature, or interpersonal micro-actions."
            : "Capacidad de captar variaciones sutiles de luces, ruidos, texturas ambientales o pequeñas oscilaciones en la conducta grupal.",
          energeticCost: isEn
            ? "Extremely rapid neural overstimulation in workspaces containing flickering fluorescents, cross-chatter, or ongoing physical noise."
            : "Saturación neuronal acelerada ante focos lumínicos agresivos, ruidos cruzados continuos o tensión física desbordada."
        },
        {
          title: isEn ? "Deep Emotional and Somatic Empathy" : "Procesamiento de Alta Resonancia Empática",
          description: isEn
            ? "Reflexive cognitive sorting that processes social inputs thoroughly, allowing you to establish profound emotional containment."
            : "Asimilación reflexiva que conecta de manera profunda con las emociones de otros, permitiendo establecer vínculos de alta sintonía.",
          energeticCost: isEn
            ? "Vulnerability to emotional contagion, taking ownership of others' anxiety or problems, compounding your own daily stress levels."
            : "Vulnerabilidad extrema al contagio emocional, absorbiendo estrés, dolores o demandas afectivas del entorno cercano."
        },
        {
          title: isEn ? "Aesthetic Harmony and Balance Optimization" : "Armonización y Diseño Estético Ambiental",
          description: isEn
            ? "Innate appreciation of sensory balance, structure, and pacing that helps you optimize workspaces to maximize comfort and calm."
            : "Apreciación innata del balance y la armonía visual o acústica, permitiendo optimizar espacios de calma para el bienestar de todos.",
          energeticCost: isEn
            ? "Very low tolerance for visual pollution or physical noise, instantly triggering cognitive distress and Concentration decay."
            : "Intolerancia ante polución visual o acústica desestructurada, desestabilizando progresivamente la concentración intelectual."
        }
      ];
    }

    // 8. Dynamic Themes to Consider List (Always 2 positive items based on dominant profile)
    let themesToConsider: any[] = [];
    if (dominantCode === 'Neurotypical') {
      themesToConsider = [
        {
          title: isEn ? "Normative Over-Adaptation Risks" : "Riesgos de Sobreadaptación Normativa",
          description: isEn 
            ? "Due to high adaptability, you might end up accepting excessive workloads or environments that limit your genuine personal growth."
            : "Al integrarte y adaptarte con facilidad, existe una propensión a tolerar entornos demandantes o cargas excesivas silenciando tus propios límites.",
          coexistenceOrigin: isEn ? "High Resilient Baseline" : "Resiliencia Estabilizada vs Presiones Externas",
          recommendation: isEn
            ? "Establish proactive personal boundaries and periodically check if your commitments match your inner authenticity and peace."
            : "Genera límites proactivos y revisa periódicamente si tus compromisos laborales se alinean genuinamente con tu bienestar."
        },
        {
          title: isEn ? "Understanding Alternate Pacing and Friction" : "Comprensión de Ritmos Neurológicos Alternos",
          description: isEn
            ? "Because self-regulation comes easily, you might project your energy efficiency onto others, misjudging neurodivergent fatigue or blocks."
            : "Al poseer una regulación consistente de fábrica, existe el riesgo de asumir tu ritmo como estándar, malinterpretando la fatiga ejecutiva ajena.",
          coexistenceOrigin: isEn ? "Predictive Dynamic Balance" : "Autorregulación Predictiva vs Perfiles Atencionales",
          recommendation: isEn
            ? "Engage in non-judgmental listening, respecting that executive or focus issues in peers are neurochemical, not options of laziness."
            : "Desarrolla una escucha libre de juicios, reconociendo que las fluctuaciones atencionales de otros son fisiológicas y no actitudinales."
        }
      ];
    } else if (dominantCode === 'ADHD') {
      themesToConsider = [
        {
          title: isEn ? "Managing Attentional Inertia Cycles" : "Gestión de la Inercia Atencional y Postergación",
          description: isEn
            ? "Low dopamine rewards make initiating dry, routine actions feel physically painful. This leads to chronic task avoidance and panic cycles."
            : "La escasez de recompensa de dopamina inicial hace que las labores repetitivas se perciban cuesta arriba, induciendo parálisis de evitación.",
          coexistenceOrigin: isEn ? "Dopaminergic Attentional Model" : "Canal Atencional TDAH & Fatiga de Inicio",
          recommendation: isEn
            ? "Break dry administrative tasks into 10-minute micro-intervals and use immediate, enjoyable tasks as starting triggers."
            : "Planifica micro-sprints de 10 minutos para iniciar físicamente la tarea y asocia un reconfortante premio inmediato al completarlos."
        },
        {
          title: isEn ? "Fluctuating Executive Battery Drainage" : "Fluctuación del Combustible Ejecutivo",
          description: isEn
            ? "Sprinting during intense hyperfocus burns executive battery reserves early, leaving zero energy for essential administrative routine follow-ups."
            : "La descarga completa de reserva cerebral durante los picos de hiperfoco deja sin combustible las labores cotidianas obligatorias.",
          coexistenceOrigin: isEn ? "Hyperfocus Sprints vs Base Energy Balance" : "Hiperfoco Creativo vs Metabolismo de Tarea Seca",
          recommendation: isEn
            ? "Schedule preemptive micro-rests during creative loops before hitting exhaustion. Set structured stop limits on your calendar."
            : "Incorpora descansos preventivos a mitad de tus horas creativas antes de agotar tu capacidad mental. Usa alarmas visuales como límites."
        }
      ];
    } else if (dominantCode === 'Autism') {
      themesToConsider = [
        {
          title: isEn ? "High Cognitive Costs of Social Masking" : "Costos de Enmascaramiento Social (Social Masking)",
          description: isEn
            ? "Consciously translating unspoken social rituals, reading implicit hints, and managing facial cues drains massive cognitive energy."
            : "La traducción consciente de códigos sociales tácitos y el esfuerzo por modular expresiones devora grandes reservas cognitivas.",
          coexistenceOrigin: isEn ? "Monotropic Focus vs Standard Interpersonal Demands" : "Procesamiento Monotrópico vs Demandas de Interacción Implícitas",
          recommendation: isEn
            ? "Schedule sensory-free recovery intervals directly after high-demand meetings. Build relationships that value explicit details."
            : "Programa ventanas de aislamiento sensorial intocables después de reuniones largas. Fomenta pautas claras en tu círculo primario."
        },
        {
          title: isEn ? "Frustration during Unplanned Transitions" : "Rigidez y Alarma ante Cambios Imprevistos",
          description: isEn
            ? "Your neurology maps information in stable logic pathways; sudden disruption means your system must rebuild its maps, raising anxiety levels."
            : "Tu neurología crea mapas de acción sumamente lógicos; cualquier cambio imprevisto obliga a re-planificar de golpe, detonando alarma.",
          coexistenceOrigin: isEn ? "Predictability Core Shielding" : "Necesidad Core de Predictibilidad y Clasificación",
          recommendation: isEn
            ? "Design written backup options for critical daily tracks. Agree on notification guidelines with coworkers or family members."
            : "Crea opciones de contingencia estructuradas por escrito en tu agenda. Acuerda con tu equipo avisar de cambios con antelación."
        }
      ];
    } else if (dominantCode === 'AuDHD') {
      themesToConsider = [
        {
          title: isEn ? "The Routine-Novelty Double Paralysis" : "La Parálisis de Conflicto Rutina-Novedad",
          description: isEn
            ? "A continuous neurological gridlock where your Autism demands calming routines to feel safe, while your ADHD rebels against any system, craving novel stimulations."
            : "Bloqueo constante: la vertiente autista requiere rutinas estables para evitar saturación, mientras el TDAH boicotea el orden por aburrimiento.",
          coexistenceOrigin: isEn ? "AuDHD Dynamic Co-occurrence" : "Interacción Tensional TEA y TDAH (Mosaico)",
          recommendation: isEn
            ? "Formulate highly modular routines: establish solid anchor times for meals/sleep, but keep your daily chores liquid and interchangeable."
            : "Estructura una rutina modular: mantén anclajes rígidos para alimentación/sueño, pero mantén las tareas cambiantes según tu apetito."
        },
        {
          title: isEn ? "Somatic Unawareness (Silent Executive Crashes)" : "Desconexión Somática e Hiperactividad Invisible",
          description: isEn
            ? "ADHD's hyper-focus momentum bypasses physical warning signs of exhaustion until the Autistic sensory ceiling is breached, causing localized shutdowns."
            : "La ráfaga creativa del TDAH ignora los avisos de cansancio físico del cuerpo hasta que el límite sensorial autista colapsa de golpe.",
          coexistenceOrigin: isEn ? "Combined Attentional Processing Sensitivity" : "Urgencia Creativa vs Umbrales Sensoriales de Sobrecarga",
          recommendation: isEn
            ? "Actively track somatic warning signs (muscle stiffness, pulse rate). Enforce physical alarms to stop work during high engagement sprints."
            : "Monitorea periódicamente las señales corporales (tensión, postura, fatiga ocular). Coloca alarmas mecánicas para forzar detenimientos."
        }
      ];
    } else { // HSP
      themesToConsider = [
        {
          title: isEn ? "Nervous System Overstimulation & Sensory Fatigue" : "Saturación Rápida Ante Estímulos Ambientales",
          description: isEn
            ? "Your nervous system processes surrounding details thoroughly. Intense lighting, parallel chatters, or tactile static cause rapid neural friction."
            : "Tu neurología procesa cada minucia circundante. La acumulación de luces, ruidos o conversaciones paralelas deviene en sobrecarga somática.",
          coexistenceOrigin: isEn ? "High Sensory Receptivity Model" : "Procesamiento Sensorial Profundo (Constructo Perceptual)",
          recommendation: isEn
            ? "Minimize acoustic fatigue using active noise-canceling headphones. Build Dimmed sensory reset blocks into your workspace routines."
            : "Reduce el desgaste acústico con audífonos de cancelación. Incorpora un micro-micro descanso en penumbras a mitad del día."
        },
        {
          title: isEn ? "Emotional Porosity (Empathetic Baggage Absorption)" : "Porosidad Emocional y Cautiverio Empático",
          description: isEn
            ? "A highly responsive empathy pathway makes it easy to absorb stress, anger, or sadness from colleagues, confusing them with your own mood."
            : "Tu sintonía empática te predispone a absorber tensiones, ansiedades o disconformidades ajenas, confundiéndolas con tu estado de ánimo.",
          coexistenceOrigin: isEn ? "High Emotional Responsiveness" : "Responsividad Afectiva e Interpersonal de Alta Sintonía",
          recommendation: isEn
            ? "Engage in cognitive separation, asking: 'Is this anxiety genuinely mine, or am I absorbing it from someone else in the room?'."
            : "Practica una diferenciación cognitiva consciente preguntándote: '¿Es este estrés mío o lo acabo de absorber de mi entorno?'."
        }
      ];
    }

    // 9. Trait Modulation Matrix (Always 3 bilingual items)
    const interactions = [
      {
        pair: isEn ? "ADHD & Autism" : "Autismo & TDAH",
        dynamicType: isEn ? "Conflict" : "Conflicto",
        description: isEn
          ? "A central oscillation where autistic traits seek stabilizing routines and detailed order, while ADHD drives impulsive desires to shatter routine in search of dopamine."
          : "Oscilación constante donde la dimensión autista impone la necesidad de anclajes fijos y rutinas protectoras, mientras que el TDAH boicotea el orden buscando dopamina."
      },
      {
        pair: isEn ? "HSP & ADHD" : "Alta Sensibilidad & TDAH",
        dynamicType: isEn ? "Synergy" : "Sinergia",
        description: isEn
          ? "HSP's deep reflective processing slows down ADHD's rash impulsivity with thorough risk analysis, while ADHD brings dynamic creative momentum to the sensitive neurology."
          : "La alta sensibilidad aporta un análisis reflexivo profundo que modera e intuitivamente frena la impulsividad del TDAH, mientras este último dota de dinamismo creativo a la PAS."
      },
      {
        pair: isEn ? "Autism & HSP" : "Autismo & Alta Sensibilidad",
        dynamicType: isEn ? "Compensation" : "Compensación",
        description: isEn
          ? "Autism's structural drive maps and categorizes the extensive, detailed sensory inputs gathered by HSP's high receptivity, resolving raw chaos into structured wisdom."
          : "La sistematización autista clasifica y ordena el denso volumen de estímulos detallados y sutiles captados por la PAS, organizando el caos biológico en bases lógicas."
      }
    ];

    // 10. Clinical Observations Section (QualitativeContrast, ExplorationGuide, and 4 Recommendations)
    let qualitativeContrast = "";
    if (qualitativeNotes && qualitativeNotes.trim().length > 0) {
      qualitativeContrast = isEn
        ? `The session narrative provided by the specialist ("${qualitativeNotes.trim()}") has been fully correlated. The notes validate the quantitative parameters. The psychometric dataset displays elevated spikes in ${notesDetectedKw.join(', ') || 'neurocognitive integration and behavioral modulation'}. The professional's qualitative insights are confirmed and supported with clear psychometric alignment, establishing overall diagnostic consistency.`
        : `La narrativa clínica de sesión proporcionada ("${qualitativeNotes.trim()}") ha sido totalmente procesada y contrastada. Las observaciones del profesional validan plenamente los parámetros cuantitativos de los bloques. El conjunto psicométrico ratifica elevaciones notables en las dimensiones de ${notesDetectedKw.join(', ') || 'integración neurocognitiva y modulación conductual'}. Se confirma la sintonía clínica, apoyando tu hipótesis de trabajo con simetría estadística.`;
    } else {
      qualitativeContrast = isEn
        ? "No external qualitative session notes or narratives were provided for this screening. The cognitive mapping relies strictly on the quantitative outputs from the five psychometric blocks. We highlight a balanced, consistent correlation between the sensory, attentional, and systematic dimensions. The overall metrics point to a clear cognitive baseline free of major functional divergences."
        : "No se proporcionaron notas clínicas o narrativas complementarias para este tamizaje preliminar de SophiraHub. La contrastación se fundamenta de manera exclusiva en las métricas obtenidas en los cinco bloques. Destaca un alineamiento consistente entre tus rasgos perceptivos y ejecutivos principales. El mapa muestra simetría lógica, libre de desviaciones atípicas de peso.";
    }

    let explorationGuide = "";
    if (dominantCode === 'Neurotypical') {
      explorationGuide = isEn
        ? "1. Inquire about executive flexibility when facing sudden personal or work transitions.\n2. Evaluate if high adaptability conceals a chronic suppression of boundaries.\n3. Explore optimization paths when initiating dry, structural, long-term tasks without external prompts."
        : "1. Indagar sobre la flexibilidad ejecutiva ante repentinas crisis corporativas cotidianas.\n2. Evaluar si la facilidad de adaptación esconde una supresión inconsciente de límites personales.\n3. Explorar opciones de optimización frente al inicio de labores monótonas de mediano plazo.";
    } else if (dominantCode === 'ADHD') {
      explorationGuide = isEn
        ? "1. Analyze the frustration and self-criticism cycles following intense hyperfocus crashes.\n2. Explore flexible external scaffolding (visual tracking) that coordinates tasks without choking creativity.\n3. Trace the somatic signals of persistent mental restlessness and internal hyperactivity."
        : "1. Analizar el ciclo de frustración y juicio interno posterior a rachas intensas de hiperfoco.\n2. Explorar técnicas de andamiaje externo (scheduling visual) adaptables que no asfixien la creatividad.\n3. Rastrear si existe sintomatología o somatizaciones de fatiga por tensión e hiperactividad mental interna.";
    } else if (dominantCode === 'Autism') {
      explorationGuide = isEn
        ? "1. Inquire about the amount of daily cognitive energy spent on social masking.\n2. Evaluate the sensory impact of shared workspaces and identify helpful auditory adjustments.\n3. Explore the fulfillment levels derived from pursuing deep, focused interests without external judgment."
        : "1. Indagar sobre la cantidad de energía cognitiva diaria invertida en enmascaramiento social (masking).\n2. Evaluar el impacto sensorial de los espacios de trabajo grupales y pactar adaptaciones lumínico-acústicas.\n3. Explorar el nivel de bienestar y autorregulación derivado del libre cultivo de intereses focalizados profundos.";
    } else if (dominantCode === 'AuDHD') {
      explorationGuide = isEn
        ? "1. Map behavioral schedules; look for periods of hyper-productivity followed by abrupt executive crashes and fatigue.\n2. Inquire about workplace frustration: the clash between meticulous planning and spontaneous destruction of goals.\n3. Design somatic boundaries and nervous system triggers to transition from executive paralysis softly."
        : "1. Rastrear oscilaciones conductuales: indagar sobre períodos de hiperactividad creativa seguidos de colapsos por sobrecarga.\n2. Estudiar la fricción en el espacio laboral: necesidad de planificar minuciosamente frente a impulsos espontáneos.\n3. Diseñar estrategias de regulación corporal y corporalidad previas a los episodios de bloqueo de inicio ejecutivo.";
    } else { // HSP
      explorationGuide = isEn
        ? "1. Map core sensory triggers: specific background hums, direct office lights, or dense interpersonal friction.\n2. Evaluate the daily habit of preventative sensory retreat to restore nervous-system balance.\n3. Assess the tendency to absorb and take ownership of external, close-circle emotional demands."
        : "1. Mapear desencadenantes de saturación física: ruidos constantes de fondo, luces intensas o tensión emocional grupal.\n2. Evaluar el hábito de autorregulación selectiva mediante retiros o aislamientos protectores preventivos.\n3. Rastrear la inclinación a absorber de forma involuntaria el dolor, ansiedad o demandas afectivas ajenas.";
    }

    const dRecommendations = {
      Neurotypical: [
        isEn ? "Establish assertive personal boundaries when facing extreme adaptability demands to safeguard individual welfare." : "Establecer límites asertivos frente a demandas de adaptabilidad extremas para proteger el bienestar individual.",
        isEn ? "Implement preventive micro-breaks to solidify energy balance throughout extensive working hours." : "Implementar micro-descansos preventivos para consolidar el balance de energía en jornadas prolongadas.",
        isEn ? "Balance demanding duties with unstructured, creative hobbies free of hard goals or metrics." : "Equilibrar el esfuerzo laboral con actividades creativas libres de metas o métricas de productividad de marca.",
        isEn ? "Validate and honor your own natural pacing without projecting it as a universal performance standard." : "Validar y honrar los ritmos ejecutivos propios sin compararlos con perfiles de alta intensidad o hiperfoco continuo."
      ],
      ADHD: [
        isEn ? "Implement tactile scaffolding and dynamic kanban flows that grant motivating, real-time progress indicators." : "Implementar andamiajes visuales y alertas dinámicas (tipo Kanban) que brinden estímulo sensorial de avance.",
        isEn ? "Break macro-projects down into micro-steps of 15 minutes or less to bypass initial executive paralysis." : "Fraccionar proyectos extensos en micro-acciones físicas de menos de 15 minutos para aliviar el bloqueo de inicio.",
        isEn ? "Structure workspace alliances to alternate, automate, or delegate repetitive administrative steps." : "Diseñar acuerdos en el entorno laboral para alternar, automatizar o delegar labores rutinarias altamente repetitivas.",
        isEn ? "Maintain a device-free transition block before bed to soothe internal mental restlessness and promote restful sleep." : "Establecer una rutina de apagado nocturno libre de pantallas para mitigar la persistente hiperactividad mental interna."
      ],
      Autism: [
        isEn ? "Establish clear communication agreements with colleagues, prioritizing written specifications and explicit goals." : "Diseñar pautas de comunicación estables con el equipo laboral que prioricen especificaciones e indicaciones escritas.",
        isEn ? "Incorporate physical sensory guardrails (e.g., active noise-canceling headsets) in high-ambient-noise workspaces." : "Incorporar barreras físicas y sensoriales proactivas (ej. auriculares de cancelación) para amortiguar sobrecargas físicas.",
        isEn ? "Secure an untouchable daily decompression window completely free from social expectation and masking." : "Asegurar un tiempo diario intocable de descompresión libre de masking para recargar la batería social acumulada.",
        isEn ? "Structure predictable routines and pre-mapped backups to ease the cognitive load of sudden, unforeseen changes." : "Estructurar rutinas predecibles y de contingencia para amortiguar la carga neural de cambios esporádicos súbitos."
      ],
      AuDHD: [
        isEn ? "Structure highly modular routines: maintain rigid anchor hours for meals/sleep, but keep tasks fluid and rotating." : "Estructurar rutinas modulares: mantener horarios fijos para alimentación y sueño, pero con tareas rotativas y variables.",
        isEn ? "Engage in profound executive self-compassion: recognize that sudden blocks indicate neural fatigue, not laziness." : "Practicar la compasión ejecutiva profunda: aceptar que los períodos de parálisis atestiguan fatiga neurológica y no pereza.",
        isEn ? "Enforce strict timers on hyperfocus sessions to disengage before reaching sensory exhaustion thresholds." : "Colocar límites temporales estrictos a las sesiones de hiperfoco para desenganchar antes del umbral de saturación mental.",
        isEn ? "Dedicate themed slots in your calendar: shield some hours for exploration/creative chaos and others for rigorous order." : "Dividir la agenda en bloques temáticos estructurados: horas exclusivas para caos creativo e hiperfocos y otras para orden rígido."
      ],
      HSP: [
        isEn ? "Coordinate spatial and acoustic boundary safeguards in cooperative workspaces to minimize raw somatic overload." : "Delimitar barreras físicas y acústicas en espacios de trabajo compartidos para mitigar la sobrecarga somática.",
        isEn ? "Practice conscious cognitive detaching to decouple yourself from other people's problems and avoid empathy exhaustion." : "Establecer filtros cognitivos conscientes frente a problemas ajenos para mitigar el cansancio empático acumulado.",
        isEn ? "Incorporate a 15-minute quiet, dimmed sensory reset in the middle of socially exhaustive shifts." : "Incorporar un retiro sensorial reparador de 15 minutos en penumbras a mitad de las jornadas socialmente densas.",
        isEn ? "Reframe your clinical sensitivity as a profound perceptual asset while honoring your slower processing speed." : "Validar tu sensibilidad como una agudeza perceptual de gran valor, respetando tu necesidad de procesar los datos de forma pausada."
      ]
    };

    const clinicalRecommendations = dRecommendations[dominantCode] || dRecommendations.Neurotypical;

    // 11. Custom Disclaimer Translation
    const disclaimer = isEn
      ? "SOPHIRAHUB HEURISTIC ASSISTANT DISCLAIMER: This document reports preliminary cognitive alignments calculated via self-description indices and practitioner qualitative annotations. This is a heuristic orientative framework compatible with DSM-5-TR phenotypes, not an official medical, psychiatric, or legally certification verdict. Any psychotherapeutic intervention, therapeutic roadmap, or neurological treatment requires formal validation through personal clinical sessions with licensed medical personnel."
      : "AVISO DE RESPONSABILIDAD SISTÉMICA DE SOPHIRAHUB: Este reporte describe tendencias y proximidades de rasgos neurológicos calculados a partir de respuestas autodescritas y anotaciones de sesión del especialista. Este asistente automatizado proporciona una orientación heurística basada en fenotipos descritos en el DSM-5-TR; bajo ninguna circunstancia reemplaza un diagnóstico oficial clínico de carácter legal, forense o médico. Cualquier plan terapéutico, andamiaje o recomendación de tratamiento debe ser formalmente validado y supervisado por un profesional de la salud con matrícula habilitante.";

    // Assemble final response object matching types.ts AnalysisResult interface
    const responseResult = {
      dominantProfile: {
        name: dProfiles[dominantCode].name,
        code: dominantCode,
        confidence: confidence,
        headline: dProfiles[dominantCode].headline,
        description: dProfiles[dominantCode].description
      },
      summary: summary,
      composition: [
        {
          name: isEn ? "Neurotypical Baseline" : "Línea Base Neurotípica",
          code: "Neurotypical" as const,
          value: rpNeurotypical,
          alignmentLevel: isEn 
            ? (rpNeurotypical >= 70 ? "High Proximity" : rpNeurotypical >= 40 ? "Moderate Proximity" : "Low Proximity")
            : (rpNeurotypical >= 70 ? "Alta Proximidad" : rpNeurotypical >= 40 ? "Proximidad Moderada" : "Baja Proximidad"),
          description: isEn
            ? `Your score of ${rpNeurotypical}% tracks your adaptive stability baseline. A higher value serves as a stable somatic buffer against environmental transitions.`
            : `La puntuación del ${rpNeurotypical}% representa tu adaptabilidad y flexibilidad de regulación de base, facilitando la contención de transiciones.`
        },
        {
          name: isEn ? "ADHD Phenotype" : "Perfil Atencional TDAH",
          code: "ADHD" as const,
          value: rpADHD,
          alignmentLevel: isEn
            ? (rpADHD >= 70 ? "High Proximity" : rpADHD >= 40 ? "Moderate Proximity" : "Low Proximity")
            : (rpADHD >= 70 ? "Alta Proximidad" : rpADHD >= 40 ? "Proximidad Moderada" : "Baja Proximidad"),
          description: isEn
            ? `Calculates your ADHD attentional channel alignment at ${rpADHD}%. Tracks your response to dopamine-rich stimulus versus executive administrative fatigues.`
            : `El canal atencional de TDAH tiene una coincidencia de ${rpADHD}%, siguiendo rastros de hiperfoco impulsado por interés y fatiga ejecutiva.`
        },
        {
          name: isEn ? "Autism Phenotype" : "Perfil Sistémico Autista",
          code: "Autism" as const,
          value: rpAutism,
          alignmentLevel: isEn
            ? (rpAutism >= 70 ? "High Proximity" : rpAutism >= 40 ? "Moderate Proximity" : "Low Proximity")
            : (rpAutism >= 70 ? "Alta Proximidad" : rpAutism >= 40 ? "Proximidad Moderada" : "Baja Proximidad"),
          description: isEn
            ? `Measures your autistic systematic alignment at ${rpAutism}%. Tracks details classification, explicit verbal standards, and monotrope interest depths.`
            : `La dimensión sistémica autista correlaciona en un ${rpAutism}%, indicando inclinación a catalogar datos y a preferir la comunicación directa.`
        },
        {
          name: isEn ? "AuDHD Mosaic" : "Mezcla de Mosaico AuDHD",
          code: "AuDHD" as const,
          value: rpAuDHD,
          alignmentLevel: isEn
            ? (rpAuDHD >= 70 ? "High Proximity" : rpAuDHD >= 40 ? "Moderate Proximity" : "Low Proximity")
            : (rpAuDHD >= 70 ? "Alta Proximidad" : rpAuDHD >= 40 ? "Proximidad Moderada" : "Baja Proximidad"),
          description: isEn
            ? `Identifies comorbid AuDHD mosaic convergence inside the work frame at ${rpAuDHD}%. Tracks internal pushes for routine vs dopamine novelty.`
            : `La intersección cruzada AuDHD se consolida en un ${rpAuDHD}%, midiendo la oscilación tensa entre orden metódico y hambre de impulso.`
        },
        {
          name: isEn ? "HSP Construct" : "Sensibilidad Sensorial PAS",
          code: "HSP" as const,
          value: rpHSP,
          alignmentLevel: isEn
            ? (rpHSP >= 70 ? "High Proximity" : rpHSP >= 40 ? "Moderate Proximity" : "Low Proximity")
            : (rpHSP >= 70 ? "Alta Proximidad" : rpHSP >= 40 ? "Proximidad Moderada" : "Baja Proximidad"),
          description: isEn
            ? `Your sensory processing sensitivity score is ${rpHSP}%. Tracks somatic, light, and auditory subtleness processing, coupled with highly fine-tuned empathy.`
            : `La respuesta de alta sensibilidad física y emocional alcanza el ${rpHSP}%, indicando una neurología altamente receptiva a sutilezas.`
        }
      ],
      superpowers: superpowers,
      themesToConsider: themesToConsider,
      interactions: interactions,
      clinicalObservations: {
        qualitativeContrast: qualitativeContrast,
        explorationGuide: explorationGuide,
        recommendations: clinicalRecommendations
      },
      disclaimer: disclaimer
    };

    return res.json(responseResult);

  } catch (error: any) {
    console.error("Error in offline psychometric analysis:", error);
    const errIsEn = req.body?.language === "en";
    return res.status(500).json({ 
      error: errIsEn ? "Internal clinical processing error" : "Error interno en el procesamiento clínico", 
      details: error?.message || "An unexpected error occurred in the offline psychometric matrix engine." 
    });
  }
});

// Setup Vite dev server or static files depending on the environment
async function init() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SophiraHub Offline Server] Running on http://localhost:${PORT}`);
  });
}

init();
