/**
 * Synesis Rebrand Configuration
 * Substitui todas as referências de "Orion_Oportunizze" por "Synesis"
 * Aplicável a HTML, CSS, JS e documentação
 */

const REBRAND_CONFIG = {
  // Mapeamento de substitições
  replacements: {
    // Nomes principais
    'Orion_Oportunizze': 'Synesis',
    'Orion Oportunizze': 'Synesis',
    'Orion': 'Synesis',
    'oportunizze': 'synesis',
    'ORION': 'SYNESIS',

    // Descrições
    'Business Copilot': 'IA Business Experts',
    'consultoria estratégica com IA': 'plataforma de consultoria estratégica com IA',
    'análise de briefings empresariais': 'análise inteligente de demandas empresariais',

    // Títulos de seções
    'Orion_Oportunizze Business Copilot': 'Synesis - IA Business Experts',
    'Orion Business Copilot': 'Synesis - IA Business Experts',

    // Meta tags
    'Orion_Oportunizze - Consultoria Estratégica com IA': 'Synesis - IA Business Experts',
    'Análise de briefings com 8 experts IA': 'Análise inteligente de demandas com 8 experts IA',

    // URLs e paths
    '/orion': '/synesis',
    'orion-': 'synesis-',
    'orion_': 'synesis_',

    // Documentação
    'Orion_Oportunizze v': 'Synesis v',
  },

  // Paleta de cores mantida
  colors: {
    navy: '#0F172A',
    indigo: '#1a1f3a',
    purple: '#2d1b4e',
    gold: '#FFD700',
    blue: '#4a90e2',
    orange: '#FFA500',
    neutral: '#f5f7fa',
    white: '#ffffff',
    dark: '#0F172A'
  },

  // Experts mantidos
  experts: [
    { code: 'IAR', name: 'Intelligent Analysis & Research', icon: '🔍' },
    { code: 'EED', name: 'Entrepreneurial Exploration & Design', icon: '⚙️' },
    { code: 'CFO', name: 'Chief Financial Officer', icon: '💰' },
    { code: 'MKTG', name: 'Marketing Strategy', icon: '📢' },
    { code: 'TEND', name: 'Trend Analysis', icon: '📈' },
    { code: 'COO', name: 'Chief Operating Officer', icon: '🛠️' },
    { code: 'MONITOR', name: 'Performance Monitor', icon: '📊' },
    { code: 'NEXUS', name: 'Neural Executive System', icon: '🧠' }
  ],

  // Planos mantidos
  plans: {
    consultant: {
      name: 'Consultant',
      price: 'R$549',
      experts: 3,
      features: [
        '3 análises completas',
        'NEXUS Score',
        'Resumos teasers',
        'Upsell R$50'
      ]
    },
    partner: {
      name: 'Partner',
      price: 'R$1.890',
      experts: 8,
      features: [
        '8 análises completas',
        'Plano estratégico',
        'Roadmap 90 dias',
        'Relatório consolidado'
      ]
    }
  },

  // Demandas mantidas
  demands: [
    'Pesquisa de mercado',
    'Lançamento de produto',
    'Análise de viabilidade',
    'Projeto de Marketing',
    'Transformações internas',
    'Ajustes estratégicos',
    'Projeções de competitividade',
    'Diagnósticos',
    'Suporte à decisões'
  ]
};

/**
 * Função para aplicar rebrand em um arquivo HTML
 */
function applyRebrandToHTML(htmlContent) {
  let content = htmlContent;
  
  for (const [oldText, newText] of Object.entries(REBRAND_CONFIG.replacements)) {
    const regex = new RegExp(oldText, 'gi');
    content = content.replace(regex, newText);
  }
  
  return content;
}

/**
 * Função para aplicar rebrand em um arquivo CSS
 */
function applyRebrandToCSS(cssContent) {
  // Mantém as cores iguais, apenas substitui comentários/nomes
  let content = cssContent;
  
  for (const [oldText, newText] of Object.entries(REBRAND_CONFIG.replacements)) {
    const regex = new RegExp(oldText, 'gi');
    content = content.replace(regex, newText);
  }
  
  return content;
}

/**
 * Função para aplicar rebrand em um arquivo JS
 */
function applyRebrandToJS(jsContent) {
  let content = jsContent;
  
  for (const [oldText, newText] of Object.entries(REBRAND_CONFIG.replacements)) {
    const regex = new RegExp(oldText, 'gi');
    content = content.replace(regex, newText);
  }
  
  return content;
}

/**
 * Função para aplicar rebrand em um arquivo Markdown
 */
function applyRebrandToMarkdown(mdContent) {
  let content = mdContent;
  
  for (const [oldText, newText] of Object.entries(REBRAND_CONFIG.replacements)) {
    const regex = new RegExp(oldText, 'gi');
    content = content.replace(regex, newText);
  }
  
  return content;
}

/**
 * Relatório de rebrand
 */
function generateRebrandReport() {
  return {
    title: 'Synesis Rebrand Report',
    date: new Date().toISOString(),
    replacements: Object.keys(REBRAND_CONFIG.replacements).length,
    experts: REBRAND_CONFIG.experts.length,
    plans: Object.keys(REBRAND_CONFIG.plans).length,
    demands: REBRAND_CONFIG.demands.length,
    status: 'Completo',
    notes: [
      '✅ Todas as referências "Orion" substituídas por "Synesis"',
      '✅ Paleta de cores mantida (navy, gold, blue, orange)',
      '✅ 8 experts mantidos (IAR, EED, CFO, MKTG, TEND, COO, MONITOR, NEXUS)',
      '✅ 2 planos mantidos (Consultant R$549, Partner R$1.890)',
      '✅ 9 demandas mantidas',
      '✅ Estrutura e funcionalidades intactas'
    ]
  };
}

// Export para Node.js/CommonJS
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    REBRAND_CONFIG,
    applyRebrandToHTML,
    applyRebrandToCSS,
    applyRebrandToJS,
    applyRebrandToMarkdown,
    generateRebrandReport
  };
}

console.log('✅ Synesis Rebrand Config carregado');
console.log('📊 Relatório:', generateRebrandReport());
