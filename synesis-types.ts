/**
 * Synesis Types & Utilities
 * Tipos TypeScript e utilitários compartilhados
 * Plataforma: Synesis - IA Business Experts
 */

// ============================================
// TIPOS DE EXPERTS
// ============================================

export type ExpertCode = 'IAR' | 'EED' | 'CFO' | 'MKTG' | 'TEND' | 'COO' | 'MONITOR' | 'NEXUS';

export interface Expert {
  code: ExpertCode;
  name: string;
  description: string;
  icon: string;
  focus: string[];
}

export const EXPERTS: Record<ExpertCode, Expert> = {
  IAR: {
    code: 'IAR',
    name: 'Intelligent Analysis & Research',
    description: 'Análise inteligente de dados e pesquisa de mercado',
    icon: '🔍',
    focus: ['Pesquisa de mercado', 'Análise competitiva', 'Tendências']
  },
  EED: {
    code: 'EED',
    name: 'Entrepreneurial Exploration & Design',
    description: 'Exploração empreendedora e design de negócios',
    icon: '⚙️',
    focus: ['Plano de negócios', 'Viabilidade', 'Design de serviços']
  },
  CFO: {
    code: 'CFO',
    name: 'Chief Financial Officer',
    description: 'Análise financeira e gestão de recursos',
    icon: '💰',
    focus: ['Projeções financeiras', 'ROI', 'Gestão de custos']
  },
  MKTG: {
    code: 'MKTG',
    name: 'Marketing Strategy',
    description: 'Estratégia de marketing e posicionamento',
    icon: '📢',
    focus: ['Go-to-market', 'Posicionamento', 'Canais de distribuição']
  },
  TEND: {
    code: 'TEND',
    name: 'Trend Analysis',
    description: 'Análise de tendências e inovação',
    icon: '📈',
    focus: ['Tendências de mercado', 'Inovação', 'Disrupção']
  },
  COO: {
    code: 'COO',
    name: 'Chief Operating Officer',
    description: 'Operações e eficiência organizacional',
    icon: '🛠️',
    focus: ['Processos operacionais', 'Eficiência', 'Escalabilidade']
  },
  MONITOR: {
    code: 'MONITOR',
    name: 'Performance Monitor',
    description: 'Monitoramento de performance e KPIs',
    icon: '📊',
    focus: ['KPIs', 'Métricas', 'Dashboards']
  },
  NEXUS: {
    code: 'NEXUS',
    name: 'Neural Executive System',
    description: 'Sistema executivo neural para decisões estratégicas',
    icon: '🧠',
    focus: ['Decisões estratégicas', 'Síntese', 'Recomendações']
  }
};

// ============================================
// TIPOS DE PLANOS
// ============================================

export type PlanType = 'consultant' | 'partner' | 'free';

export interface Plan {
  type: PlanType;
  name: string;
  price: number;
  currency: string;
  experts: ExpertCode[];
  features: string[];
  description: string;
}

export const PLANS: Record<PlanType, Plan> = {
  free: {
    type: 'free',
    name: 'Free',
    price: 0,
    currency: 'BRL',
    experts: [],
    features: [
      'Acesso à plataforma Synesis',
      'Visualizar demandas',
      'FAQ e documentação'
    ],
    description: 'Explore a plataforma Synesis - IA Business Experts gratuitamente'
  },
  consultant: {
    type: 'consultant',
    name: 'Consultant',
    price: 549,
    currency: 'BRL',
    experts: ['IAR', 'EED', 'NEXUS'],
    features: [
      '3 análises completas de experts',
      'NEXUS Score com qualificação',
      'Resumos teasers dos outros experts',
      'Upsell de R$50 por expert adicional',
      'Exportar em TXT'
    ],
    description: 'Plano Consultant - Para startups e pequenos negócios'
  },
  partner: {
    type: 'partner',
    name: 'Partner',
    price: 1890,
    currency: 'BRL',
    experts: ['IAR', 'EED', 'CFO', 'MKTG', 'TEND', 'COO', 'MONITOR', 'NEXUS'],
    features: [
      '8 análises completas de experts',
      'Plano estratégico de 90 dias',
      'Roadmap de implementação',
      'Relatório consolidado',
      'Exportar em PDF/CSV/TXT',
      'Suporte prioritário'
    ],
    description: 'Plano Partner - Para empresas em crescimento e escala'
  }
};

// ============================================
// TIPOS DE DEMANDAS
// ============================================

export type DemandType = 
  | 'market_research'
  | 'business_plan'
  | 'decisions'
  | 'operations'
  | 'innovation'
  | 'marketing'
  | 'benchmarking'
  | 'risk_assessment';

export interface Demand {
  type: DemandType;
  name: string;
  description: string;
  relevantExperts: ExpertCode[];
  suggestedQuestions: string[];
}

export const DEMANDS: Record<DemandType, Demand> = {
  market_research: {
    type: 'market_research',
    name: 'Análise de mercado',
    description: 'TAM/SAM/SOM, concorrência, tendências',
    relevantExperts: ['IAR', 'TEND', 'MKTG'],
    suggestedQuestions: [
      'Qual é o tamanho do mercado (TAM)?',
      'Quem são os principais concorrentes?',
      'Qual é a tendência do mercado?'
    ]
  },
  business_plan: {
    type: 'business_plan',
    name: 'Plano de negócios',
    description: 'Roadmap inicial, viabilidade, projeções',
    relevantExperts: ['EED', 'CFO', 'NEXUS'],
    suggestedQuestions: [
      'Qual é o orçamento inicial?',
      'Qual é o tamanho da equipe?',
      'Qual é o timeline de lançamento?'
    ]
  },
  decisions: {
    type: 'decisions',
    name: 'Recomendações para decisões',
    description: 'Pivôs, investimentos, estratégia',
    relevantExperts: ['NEXUS', 'CFO', 'IAR'],
    suggestedQuestions: [
      'Qual é a decisão principal?',
      'Quais são as alternativas?',
      'Qual é o impacto esperado?'
    ]
  },
  operations: {
    type: 'operations',
    name: 'Transformação ou ajuste operacional',
    description: 'Eficiência, KPIs, processos',
    relevantExperts: ['COO', 'MONITOR', 'EED'],
    suggestedQuestions: [
      'Qual é o processo a otimizar?',
      'Quais são os KPIs atuais?',
      'Qual é o objetivo de melhoria?'
    ]
  },
  innovation: {
    type: 'innovation',
    name: 'Plano de inovação',
    description: 'Tendências, estratégias, disrupção',
    relevantExperts: ['TEND', 'EED', 'NEXUS'],
    suggestedQuestions: [
      'Qual é a área de inovação?',
      'Quais são as tendências relevantes?',
      'Como medir o sucesso?'
    ]
  },
  marketing: {
    type: 'marketing',
    name: 'Estratégia de marketing',
    description: 'Go-to-market, canais, posicionamento',
    relevantExperts: ['MKTG', 'IAR', 'TEND'],
    suggestedQuestions: [
      'Qual é o público-alvo?',
      'Quais são os canais principais?',
      'Qual é o diferencial competitivo?'
    ]
  },
  benchmarking: {
    type: 'benchmarking',
    name: 'Benchmarking competitivo',
    description: 'Posicionamento, gaps, oportunidades',
    relevantExperts: ['MKTG', 'IAR', 'CFO'],
    suggestedQuestions: [
      'Quem são os benchmarks?',
      'Quais são os gaps identificados?',
      'Qual é a vantagem competitiva?'
    ]
  },
  risk_assessment: {
    type: 'risk_assessment',
    name: 'Avaliação de riscos',
    description: 'Probabilidades, mitigações, contingências',
    relevantExperts: ['CFO', 'NEXUS', 'COO'],
    suggestedQuestions: [
      'Quais são os principais riscos?',
      'Qual é a probabilidade de cada risco?',
      'Qual é o plano de mitigação?'
    ]
  }
};

// ============================================
// TIPOS DE BRIEFING
// ============================================

export interface BriefingInput {
  demand: DemandType | string;
  questions: string[];
  text: string;
  metadata?: {
    userAgent?: string;
    timestamp?: string;
  };
}

export interface BriefingQualification {
  qualificado: boolean;
  score: number; // 0-100
  foco: string[];
  recomendacoes: string[];
}

export interface ExpertAnalysis {
  analise: string;
  recomendacoes: string[];
  score: number; // 0-100
  risco: 'baixo' | 'médio' | 'alto';
}

export interface NEXUSScore {
  value: number; // 0-100
  color: 'green' | 'orange' | 'red';
  interpretation: string;
}

export interface Briefing {
  id: string;
  userId: string;
  demand: string;
  questions: string[];
  text: string;
  status: 'processing' | 'completed' | 'failed';
  analyses: Record<ExpertCode, ExpertAnalysis>;
  nexusScore: NEXUSScore;
  qualification: BriefingQualification;
  upsells: ExpertCode[];
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// TIPOS DE USUÁRIO
// ============================================

export interface User {
  id: number;
  openId: string;
  name: string | null;
  email: string | null;
  loginMethod: string | null;
  plan: PlanType;
  stripeCustomerId: string | null;
  role: 'user' | 'admin';
  createdAt: Date;
  updatedAt: Date;
  lastSignedIn: Date;
}

// ============================================
// TIPOS DE RESPOSTA
// ============================================

export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface BriefingSubmitResponse {
  success: boolean;
  briefingId: string;
  nexusScore: number;
  status: string;
}

export interface DashboardData {
  userData: User;
  analysis: Record<ExpertCode, ExpertAnalysis>;
  nexusScore: NEXUSScore;
  plan: PlanType;
}

// ============================================
// UTILITÁRIOS
// ============================================

/**
 * Obter cor do score
 */
export function getScoreColor(score: number): 'green' | 'orange' | 'red' {
  if (score >= 75) return 'green';
  if (score >= 50) return 'orange';
  return 'red';
}

/**
 * Obter interpretação do score
 */
export function getScoreInterpretation(score: number): string {
  const color = getScoreColor(score);
  if (color === 'green') return 'Alta Confiança';
  if (color === 'orange') return 'Confiança Moderada';
  return 'Baixa Confiança';
}

/**
 * Formatar preço em BRL
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(price);
}

/**
 * Formatar data
 */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(new Date(date));
}

/**
 * Obter experts disponíveis para plano
 */
export function getAvailableExperts(plan: PlanType): ExpertCode[] {
  return PLANS[plan].experts;
}

/**
 * Verificar se expert está disponível para plano
 */
export function isExpertAvailable(plan: PlanType, expertCode: ExpertCode): boolean {
  return PLANS[plan].experts.includes(expertCode);
}

/**
 * Obter demandas relevantes para expert
 */
export function getDemandsByExpert(expertCode: ExpertCode): Demand[] {
  return Object.values(DEMANDS).filter(demand => 
    demand.relevantExperts.includes(expertCode)
  );
}

/**
 * Calcular NEXUS Score
 */
export function calculateNEXUSScore(analyses: Record<ExpertCode, ExpertAnalysis>): NEXUSScore {
  const scores = Object.values(analyses).map(a => a.score);
  const average = scores.reduce((a, b) => a + b, 0) / scores.length;
  const value = Math.round(average);
  const color = getScoreColor(value);
  const interpretation = getScoreInterpretation(value);

  return { value, color, interpretation };
}

/**
 * Validar input de briefing
 */
export function validateBriefingInput(input: BriefingInput): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!input.demand || input.demand.trim().length === 0) {
    errors.push('Demanda é obrigatória');
  }

  if (!input.text || input.text.trim().length < 10) {
    errors.push('Texto deve ter pelo menos 10 caracteres');
  }

  if (input.text && input.text.length > 5000) {
    errors.push('Texto não pode exceder 5000 caracteres');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

// ============================================
// CONSTANTES
// ============================================

export const UPSELL_PRICE = 50; // R$50
export const UPSELL_PRICE_CENTS = 5000; // 5000 centavos

export const EXPERT_CODES: ExpertCode[] = [
  'IAR', 'EED', 'CFO', 'MKTG', 'TEND', 'COO', 'MONITOR', 'NEXUS'
];

export const DEMAND_TYPES: DemandType[] = [
  'market_research',
  'business_plan',
  'decisions',
  'operations',
  'innovation',
  'marketing',
  'benchmarking',
  'risk_assessment'
];

export const PLAN_TYPES: PlanType[] = ['free', 'consultant', 'partner'];

// ============================================
// ENUMS
// ============================================

export enum BriefingStatus {
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed'
}

export enum RiskLevel {
  LOW = 'baixo',
  MEDIUM = 'médio',
  HIGH = 'alto'
}

export enum ScoreColor {
  GREEN = 'green',
  ORANGE = 'orange',
  RED = 'red'
}
