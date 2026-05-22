/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ProfileCode = 'Neurotypical' | 'ADHD' | 'Autism' | 'AuDHD' | 'HSP';

export interface ScreenQuestion {
  id: string;
  block: ProfileCode;
  blockNameEs: string;
  blockNameEn: string;
  questionTextEs: string;
  questionTextEn: string;
}

export interface UserResponse {
  questionId: string;
  value: number; // 0 to 5
}

export interface ProximityScore {
  name: string;      // Formal label of presentation
  code: ProfileCode;
  value: number;     // 0-100% Index
  alignmentLevel: string; // "Alta Proximidad" | "Proximidad Moderada" | "Baja Proximidad" or EN equivalents
  description: string; // Intensity alignment detail
}

export interface DominantProfile {
  name: string;
  code: ProfileCode;
  confidence: string; // confidence indicator
  headline: string;   // short punchy headline summary orientation
  description: string; // comprehensive definition of primary cognitive style
}

export interface Superpower {
  title: string;
  description: string;
  energeticCost: string; // Balances the benefit with its metabolic or cognitive cost
}

export interface ThemeToConsider {
  title: string;
  description: string;
  coexistenceOrigin: string; // Related profiles or co-occurrence
  recommendation: string;    // Actionable positive path
}

export interface TraitInteraction {
  pair: string; 
  dynamicType: string; // Sinergia, Conflicto, Compensación / Synergy, Conflict, Compensation
  description: string; 
}

export interface ClinicalSection {
  qualitativeContrast: string; 
  explorationGuide: string;    
  recommendations: string[];   
}

export interface AnalysisResult {
  dominantProfile: DominantProfile;
  summary: string;
  composition: ProximityScore[];
  superpowers: Superpower[];
  themesToConsider: ThemeToConsider[];
  interactions: TraitInteraction[];
  clinicalObservations: ClinicalSection;
  disclaimer: string;
}

export const SCREENING_QUESTIONS: ScreenQuestion[] = [
  // Block 1: Neurotypical (Baseline of Regulation & Adaptability)
  {
    id: 'n1',
    block: 'Neurotypical',
    blockNameEs: 'Línea Base de Regulación y Flexibilidad',
    blockNameEn: 'Regulation and Flexibility Baseline',
    questionTextEs: 'Me resulta sencillo adaptarme a cambios imprevistos en mi rutina diaria sin experimentar un malestar o bloqueo significativo.',
    questionTextEn: 'I find it easy to adapt to unexpected changes in my daily routine without experiencing significant distress or shutdown.'
  },
  {
    id: 'n2',
    block: 'Neurotypical',
    blockNameEs: 'Línea Base de Regulación y Flexibilidad',
    blockNameEn: 'Regulation and Flexibility Baseline',
    questionTextEs: 'Puedo iniciar o terminar actividades con facilidad si la situación o las demandas prioritarias de mi entorno lo requieren.',
    questionTextEn: 'I can start or end activities with ease if the situation or high-priority demands of my environment require it.'
  },
  {
    id: 'n3',
    block: 'Neurotypical',
    blockNameEs: 'Línea Base de Regulación y Flexibilidad',
    blockNameEn: 'Regulation and Flexibility Baseline',
    questionTextEs: 'Mantengo con facilidad un estado estable de calma y enfoque incluso ante ruidos de fondo o distracciones ambientales sutiles.',
    questionTextEn: 'I easily maintain a stable state of calm and focus even in the presence of background noise or subtle environmental distractions.'
  },
  {
    id: 'n4',
    block: 'Neurotypical',
    blockNameEs: 'Línea Base de Regulación y Flexibilidad',
    blockNameEn: 'Regulation and Flexibility Baseline',
    questionTextEs: 'Mi energía, motivación y estado de ánimo se distribuyen de manera consistente y predecible a lo largo del tiempo.',
    questionTextEn: 'My energy, motivation, and mood are consistently and predictably distributed over time.'
  },

  // Block 2: ADHD (Attention Profile and Impulsivity)
  {
    id: 'ad1',
    block: 'ADHD',
    blockNameEs: 'Mapeo Atencional e Impulsividad (Fenotipo TDAH)',
    blockNameEn: 'Attentional Mapping & Impulsivity (ADHD Phenotype)',
    questionTextEs: 'Experimento hiperfoco intenso en tareas estimulantes de mi interés, pero me cuesta enormemente iniciar o sostener el esfuerzo en tareas monótonas.',
    questionTextEn: 'I experience intense hyperfocus on stimulating tasks of my interest, but find it extremely difficult to initiate or sustain effort on monotonous tasks.'
  },
  {
    id: 'ad2',
    block: 'ADHD',
    blockNameEs: 'Mapeo Atencional e Impulsividad (Fenotipo TDAH)',
    blockNameEn: 'Attentional Mapping & Impulsivity (ADHD Phenotype)',
    questionTextEs: 'Tiendo a actuar o iniciar proyectos por impulsos creativos o ráfagas espontáneas antes de contar con un plan del todo estructurado.',
    questionTextEn: 'I tend to act or start projects out of creative impulses or spontaneous bursts before having a fully structured plan.'
  },
  {
    id: 'ad3',
    block: 'ADHD',
    blockNameEs: 'Mapeo Atencional e Impulsividad (Fenotipo TDAH)',
    blockNameEn: 'Attentional Mapping & Impulsivity (ADHD Phenotype)',
    questionTextEs: 'Siento una urgencia interna o inquietud mental constante, como si mi pensamiento corriera permanentemente a un ritmo más veloz que el cuerpo.',
    questionTextEn: 'I feel an internal urgency or constant mental restlessness, as if my racing thoughts run permanently faster than my physical body.'
  },
  {
    id: 'ad4',
    block: 'ADHD',
    blockNameEs: 'Mapeo Atencional e Impulsividad (Fenotipo TDAH)',
    blockNameEn: 'Attentional Mapping & Impulsivity (ADHD Phenotype)',
    questionTextEs: 'Olvido o extravío rutinariamente detalles de la agenda de trabajo diaria o tiendo a postergar actividades administrativas tediosas.',
    questionTextEn: 'I routinely forget or misplace details of my daily work agenda or tend to postpone tedious administrative tasks.'
  },

  // Block 3: Autism (Socio-communicative Profiling and Systematization)
  {
    id: 'au1',
    block: 'Autism',
    blockNameEs: 'Mapeo Sociocomunicativo y Sistemático (Fenotipo Autismo)',
    blockNameEn: 'Socio-communicative & Systematic Mapping (Autism Phenotype)',
    questionTextEs: 'Prefiero interacciones sociales con pautas explícitas y predecibles; me agota intentar descifrar insinuaciones o dobles sentidos tácitos.',
    questionTextEn: 'I prefer social interactions with explicit and predictable guidelines; it exhausts me to try to decipher tacit hints or double meanings.'
  },
  {
    id: 'au2',
    block: 'Autism',
    blockNameEs: 'Mapeo Sociocomunicativo y Sistemático (Fenotipo Autismo)',
    blockNameEn: 'Socio-communicative & Systematic Mapping (Autism Phenotype)',
    questionTextEs: 'Organizo mis intereses, datos u objetos en sistemas, listas o clasificaciones sumamente precisas que me otorgan estructura y predictibilidad.',
    questionTextEn: 'I organize my interests, data, or objects into highly precise systems, lists, or classifications that grant me structure and predictability.'
  },
  {
    id: 'au3',
    block: 'Autism',
    blockNameEs: 'Mapeo Sociocomunicativo y Sistemático (Fenotipo Autismo)',
    blockNameEn: 'Socio-communicative & Systematic Mapping (Autism Phenotype)',
    questionTextEs: 'Suelo ensayar con antelación las respuestas verbales o expresiones faciales ideales antes de participar en eventos grupales demandantes.',
    questionTextEn: 'I usually rehearse my verbal replies or ideal facial expressions in advance before participating in demanding group events.'
  },
  {
    id: 'au4',
    block: 'Autism',
    blockNameEs: 'Mapeo Sociocomunicativo y Sistemático (Fenotipo Autismo)',
    blockNameEn: 'Socio-communicative & Systematic Mapping (Autism Phenotype)',
    questionTextEs: 'Siento un apego profundo y reconfortante por temas muy focalizados de investigación en los que invierto gran parte de mi tiempo libre.',
    questionTextEn: 'I feel a deep and comforting attachment to highly focused topics of investigation, in which I invest a large part of my free time.'
  },

  // Block 4: AuDHD Coordinate (Intersection & Oscillation)
  {
    id: 'audh1',
    block: 'AuDHD',
    blockNameEs: 'Mapeo de Mosaico AuDHD',
    blockNameEn: 'AuDHD Mosaic Mapping',
    questionTextEs: 'Vivo en un conflicto continuo entre una necesidad férrea de rutina y orden estricto, y un apetito repentino por buscar novedades o imprevisibilidad.',
    questionTextEn: 'I live in a continuous conflict between an ironclad need for routine and strict order, and a sudden appetite for novelty or unpredictability.'
  },
  {
    id: 'audh2',
    block: 'AuDHD',
    blockNameEs: 'Mapeo de Mosaico AuDHD',
    blockNameEn: 'AuDHD Mosaic Mapping',
    questionTextEs: 'Al intentar estructurar minuciosamente un proyecto (Autismo), suelo autosabotearme repentinamente por fatiga ejecutiva o aburrimiento impulsivo (TDAH).',
    questionTextEn: 'When attempting to meticulously structure a project (Autism), I tend to suddenly self-sabotage due to executive fatigue or impulsive boredom (ADHD).'
  },
  {
    id: 'audh3',
    block: 'AuDHD',
    blockNameEs: 'Mapeo de Mosaico AuDHD',
    blockNameEn: 'AuDHD Mosaic Mapping',
    questionTextEs: 'Tiendo a sentirme frustrado por la falta de estructura o el caos, pero a la vez profundamente asfixiado por mis propios planes estructurados.',
    questionTextEn: 'I tend to feel frustrated by a lack of structure or chaos, yet simultaneously deeply suffocated by my own structured plans.'
  },

  // Block 5: HSP (Sensory Sensitivity & Deep Processing)
  {
    id: 'hsp1',
    block: 'HSP',
    blockNameEs: 'Procesamiento Sensorial Profundo (Constructo Perfil PAS)',
    blockNameEn: 'Deep Sensory Processing (HSP Profile Construct)',
    questionTextEs: 'Registro con alta precisión variaciones lumínicas, acústicas, o texturas específicas de telas que la mayoría de las personas parece no notar.',
    questionTextEn: 'I register with high precision changes in lighting, sounds, or specific fabric textures that most other people do not seem to notice.'
  },
  {
    id: 'hsp2',
    block: 'HSP',
    blockNameEs: 'Procesamiento Sensorial Profundo (Constructo Perfil PAS)',
    blockNameEn: 'Deep Sensory Processing (HSP Profile Construct)',
    questionTextEs: 'Me conmuevo con gran intensidad emocional frente al arte, la música bella, las atmósferas estéticas o los sentimientos ajenos.',
    questionTextEn: 'I am moved with high emotional intensity by art, beautiful music, aesthetic atmospheres, or other people’s feelings.'
  },
  {
    id: 'hsp3',
    block: 'HSP',
    blockNameEs: 'Procesamiento Sensorial Profundo (Constructo Perfil PAS)',
    blockNameEn: 'Deep Sensory Processing (HSP Profile Construct)',
    questionTextEs: 'Necesito imperiosamente retirarme a una habitación silenciosa y en penumbras para restablecer mi equilibrio tras una estimulación sensorial intensa.',
    questionTextEn: 'I imperatively need to retreat to a quiet, darkened room to restore my balance after intense sensory stimulation.'
  },
  {
    id: 'hsp4',
    block: 'HSP',
    blockNameEs: 'Procesamiento Sensorial Profundo (Constructo Perfil PAS)',
    blockNameEn: 'Deep Sensory Processing (HSP Profile Construct)',
    questionTextEs: 'Proceso la información de manera pausada y profunda, sopesando cautelosamente múltiples consecuencias antes de tomar decisiones cotidianas.',
    questionTextEn: 'I process information slowly and deeply, cautiously weighing multiple consequences before making everyday decisions.'
  }
];
