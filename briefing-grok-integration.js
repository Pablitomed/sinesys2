/**
 * Orion_Oportunizze - Briefing v6 Passo 3
 * Integração Grok API para Qualificação de Input
 * 
 * Substitui o placeholder da IA pela chamada real à API Grok
 * Inclui tratamento de erro, retry logic e exibição do score real
 * 
 * Uso: Copiar este código para substituir as funções qualifyInput() 
 * e clearQualification() no briefing-v6.html
 */

// ============================================================================
// CONFIGURAÇÃO GROK API
// ============================================================================

const GROK_CONFIG = {
  // Substitua pela sua chave API Grok real
  apiKey: process.env.GROK_API_KEY || 'sua-chave-grok-aqui',
  
  // URL da API Grok (xAI)
  apiUrl: 'https://api.x.ai/v1/chat/completions',
  
  // Modelo Grok
  model: 'grok-beta',
  
  // Timeout em ms
  timeout: 10000,
  
  // Retry config
  maxRetries: 3,
  retryDelay: 1000
};

// ============================================================================
// ESTADO GLOBAL
// ============================================================================

let grokRequestInProgress = false;
let grokAbortController = null;

// ============================================================================
// FUNÇÃO PRINCIPAL: QUALIFICAR INPUT COM GROK
// ============================================================================

/**
 * Qualifica o input do briefing usando a API Grok
 * Chamada ao blur do textarea (Passo 3)
 * 
 * @async
 * @returns {Promise<void>}
 */
async function qualifyInput() {
  const text = document.getElementById('briefingText').value;
  
  // Validar texto mínimo (10 caracteres)
  if (text.trim().length < 10) {
    clearQualification();
    return;
  }

  // Evitar múltiplas requisições simultâneas
  if (grokRequestInProgress) {
    console.warn('Qualificação já em progresso...');
    return;
  }

  try {
    grokRequestInProgress = true;
    
    // Exibir loading state
    showQualificationLoading();
    
    // Coletar dados do briefing
    const demandaLabel = document.querySelector(
      `input[value="${selectedDemanda}"] + .radio-label strong`
    )?.textContent || selectedDemanda;
    
    const focusAreas = selectedQuestions.slice(0, 3).join(', ') || 'geral';
    
    // Chamar Grok API
    const qualification = await callGrokAPI(text, demandaLabel, focusAreas);
    
    // Exibir resultado
    displayQualification(qualification);
    
  } catch (error) {
    console.error('Erro na qualificação Grok:', error);
    displayQualificationError(error);
  } finally {
    grokRequestInProgress = false;
  }
}

// ============================================================================
// FUNÇÃO: CHAMAR GROK API COM RETRY
// ============================================================================

/**
 * Faz chamada à API Grok com retry automático
 * 
 * @async
 * @param {string} text - Texto do briefing
 * @param {string} demanda - Demanda selecionada
 * @param {string} focusAreas - Áreas de foco
 * @returns {Promise<Object>} Resposta qualificada
 */
async function callGrokAPI(text, demanda, focusAreas) {
  let lastError = null;
  
  for (let attempt = 1; attempt <= GROK_CONFIG.maxRetries; attempt++) {
    try {
      // Criar AbortController para timeout
      grokAbortController = new AbortController();
      const timeoutId = setTimeout(
        () => grokAbortController.abort(),
        GROK_CONFIG.timeout
      );
      
      // Montar prompt para Grok
      const prompt = buildGrokPrompt(text, demanda, focusAreas);
      
      // Fazer requisição
      const response = await fetch(GROK_CONFIG.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GROK_CONFIG.apiKey}`
        },
        body: JSON.stringify({
          model: GROK_CONFIG.model,
          messages: [
            {
              role: 'system',
              content: 'Você é um especialista em análise estratégica de negócios. Qualifique briefings de forma concisa e estruturada. Retorne sempre um JSON válido.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 500
        }),
        signal: grokAbortController.signal
      });
      
      clearTimeout(timeoutId);
      
      // Validar resposta
      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Extrair conteúdo da resposta
      const content = data.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error('Resposta vazia da API Grok');
      }
      
      // Parser JSON da resposta
      const qualification = parseGrokResponse(content);
      
      return qualification;
      
    } catch (error) {
      lastError = error;
      
      // Log de tentativa
      console.warn(`Tentativa ${attempt}/${GROK_CONFIG.maxRetries} falhou:`, error.message);
      
      // Aguardar antes de retry (exceto na última tentativa)
      if (attempt < GROK_CONFIG.maxRetries) {
        await sleep(GROK_CONFIG.retryDelay * attempt); // Backoff exponencial
      }
    }
  }
  
  // Todas as tentativas falharam
  throw new Error(`Falha após ${GROK_CONFIG.maxRetries} tentativas: ${lastError.message}`);
}

// ============================================================================
// FUNÇÃO: MONTAR PROMPT PARA GROK
// ============================================================================

/**
 * Constrói prompt estruturado para Grok analisar briefing
 * 
 * @param {string} text - Texto do briefing
 * @param {string} demanda - Demanda selecionada
 * @param {string} focusAreas - Áreas de foco
 * @returns {string} Prompt formatado
 */
function buildGrokPrompt(text, demanda, focusAreas) {
  return `
Analise o seguinte briefing de negócio e qualifique-o:

**Demanda:** ${demanda}
**Áreas de Foco:** ${focusAreas}

**Texto do Briefing:**
${text}

Por favor, qualifique este briefing e retorne um JSON com a seguinte estrutura (VÁLIDO E PARSEÁVEL):

{
  "dor": "descrição breve da dor/demanda identificada",
  "foco": ["foco1", "foco2", "foco3"],
  "qualificado": true,
  "score": 85,
  "scoreLabel": "Alta Confiança",
  "scoreColor": "green",
  "insights": "resumo dos insights principais",
  "recomendacoes": ["recomendação 1", "recomendação 2"],
  "experts_sugeridos": ["IAR", "EED", "CFO"]
}

Regras:
- Score deve ser entre 0-100
- scoreColor: "green" (85-100), "orange" (50-84), "red" (<50)
- scoreLabel: "Alta Confiança" (85+), "Média Confiança" (50-84), "Baixa Confiança" (<50)
- Retorne APENAS JSON válido, sem markdown ou explicações extras
- Garanta que o JSON seja parseável com JSON.parse()
  `;
}

// ============================================================================
// FUNÇÃO: PARSER RESPOSTA GROK
// ============================================================================

/**
 * Extrai e valida JSON da resposta Grok
 * 
 * @param {string} content - Conteúdo da resposta
 * @returns {Object} Objeto qualificação parseado
 * @throws {Error} Se JSON inválido
 */
function parseGrokResponse(content) {
  try {
    // Tentar extrair JSON do conteúdo (pode ter markdown)
    let jsonStr = content;
    
    // Se houver markdown code blocks, extrair
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }
    
    // Tentar fazer parse
    const parsed = JSON.parse(jsonStr);
    
    // Validar campos obrigatórios
    if (!parsed.dor || !parsed.score || parsed.qualificado === undefined) {
      throw new Error('Campos obrigatórios faltando na resposta');
    }
    
    // Validar score (0-100)
    if (parsed.score < 0 || parsed.score > 100) {
      parsed.score = Math.max(0, Math.min(100, parsed.score));
    }
    
    // Validar scoreColor
    if (!['green', 'orange', 'red'].includes(parsed.scoreColor)) {
      parsed.scoreColor = getScoreColor(parsed.score);
    }
    
    // Validar scoreLabel
    if (!parsed.scoreLabel) {
      parsed.scoreLabel = getScoreLabel(parsed.score);
    }
    
    return parsed;
    
  } catch (error) {
    console.error('Erro ao fazer parse da resposta Grok:', error);
    throw new Error(`JSON inválido da API: ${error.message}`);
  }
}

// ============================================================================
// FUNÇÃO: DETERMINAR COR DO SCORE
// ============================================================================

/**
 * Retorna cor baseada no score (0-100)
 * 
 * @param {number} score - Score (0-100)
 * @returns {string} Cor: 'green', 'orange', 'red'
 */
function getScoreColor(score) {
  if (score >= 85) return 'green';
  if (score >= 50) return 'orange';
  return 'red';
}

// ============================================================================
// FUNÇÃO: DETERMINAR LABEL DO SCORE
// ============================================================================

/**
 * Retorna label baseado no score (0-100)
 * 
 * @param {number} score - Score (0-100)
 * @returns {string} Label descritivo
 */
function getScoreLabel(score) {
  if (score >= 85) return 'Alta Confiança 🟢';
  if (score >= 50) return 'Média Confiança 🟠';
  return 'Baixa Confiança 🔴';
}

// ============================================================================
// FUNÇÃO: EXIBIR QUALIFICAÇÃO
// ============================================================================

/**
 * Exibe resultado da qualificação Grok no DOM
 * 
 * @param {Object} qualification - Objeto qualificação
 */
function displayQualification(qualification) {
  const qualificationBox = document.getElementById('aiQualification');
  const content = document.getElementById('qualificationContent');
  
  // Determinar classe de cor
  const colorClass = `score-${qualification.scoreColor}`;
  
  // Montar HTML
  const html = `
    <strong>🤖 NEXUS Qualificação (Grok):</strong><br>
    <div style="margin-top: 0.75rem;">
      <div style="margin-bottom: 0.5rem;">
        <strong>Dor/Demanda:</strong> ${escapeHtml(qualification.dor)}
      </div>
      <div style="margin-bottom: 0.5rem;">
        <strong>Foco:</strong> ${qualification.foco.join(', ')}
      </div>
      <div style="margin-bottom: 0.75rem;">
        <strong>Score:</strong>
        <span class="ai-score ${colorClass}">
          ${qualification.score}% ${qualification.scoreLabel}
        </span>
      </div>
      ${qualification.insights ? `
        <div style="margin-bottom: 0.5rem; font-size: 0.85rem; color: #666;">
          <strong>Insights:</strong> ${escapeHtml(qualification.insights)}
        </div>
      ` : ''}
      ${qualification.experts_sugeridos && qualification.experts_sugeridos.length > 0 ? `
        <div style="font-size: 0.85rem; color: #666;">
          <strong>Experts Sugeridos:</strong> ${qualification.experts_sugeridos.join(', ')}
        </div>
      ` : ''}
    </div>
  `;
  
  content.innerHTML = html;
  qualificationBox.classList.add('active');
  
  // Adicionar estilos dinâmicos para cores
  addScoreStyles(qualification.scoreColor);
}

// ============================================================================
// FUNÇÃO: EXIBIR ERRO DE QUALIFICAÇÃO
// ============================================================================

/**
 * Exibe erro de qualificação no DOM
 * 
 * @param {Error} error - Erro capturado
 */
function displayQualificationError(error) {
  const qualificationBox = document.getElementById('aiQualification');
  const content = document.getElementById('qualificationContent');
  
  const html = `
    <strong style="color: #dc2626;">⚠️ Erro na Qualificação:</strong><br>
    <div style="margin-top: 0.5rem; font-size: 0.85rem; color: #666;">
      ${escapeHtml(error.message)}
    </div>
    <div style="margin-top: 0.75rem; font-size: 0.8rem; color: #999;">
      Dica: Verifique sua chave API Grok ou tente novamente em alguns segundos.
    </div>
  `;
  
  content.innerHTML = html;
  qualificationBox.classList.add('active');
}

// ============================================================================
// FUNÇÃO: EXIBIR LOADING STATE
// ============================================================================

/**
 * Exibe loading state enquanto processa Grok
 */
function showQualificationLoading() {
  const qualificationBox = document.getElementById('aiQualification');
  const content = document.getElementById('qualificationContent');
  
  const html = `
    <strong>🤖 NEXUS Qualificando...</strong><br>
    <div style="margin-top: 0.5rem;">
      <div style="display: inline-block; width: 20px; height: 20px; border: 3px solid #e5e7eb; border-top-color: #4a90e2; border-radius: 50%; animation: spin 1s linear infinite;"></div>
      <span style="margin-left: 0.5rem; color: #666;">Analisando com Grok...</span>
    </div>
  `;
  
  content.innerHTML = html;
  qualificationBox.classList.add('active');
}

// ============================================================================
// FUNÇÃO: ADICIONAR ESTILOS DINÂMICOS PARA SCORE
// ============================================================================

/**
 * Adiciona estilos CSS dinâmicos baseados na cor do score
 * 
 * @param {string} color - Cor: 'green', 'orange', 'red'
 */
function addScoreStyles(color) {
  // Remover estilos antigos
  const existingStyle = document.getElementById('scoreStyles');
  if (existingStyle) {
    existingStyle.remove();
  }
  
  // Mapear cores
  const colorMap = {
    green: { bg: '#d1fae5', border: '#10b981', text: '#065f46' },
    orange: { bg: '#fed7aa', border: '#f97316', text: '#92400e' },
    red: { bg: '#fee2e2', border: '#dc2626', text: '#7f1d1d' }
  };
  
  const colors = colorMap[color] || colorMap.orange;
  
  // Criar style tag
  const style = document.createElement('style');
  style.id = 'scoreStyles';
  style.textContent = `
    .score-${color} {
      background-color: ${colors.bg} !important;
      border-color: ${colors.border} !important;
      color: ${colors.text} !important;
    }
  `;
  
  document.head.appendChild(style);
}

// ============================================================================
// FUNÇÃO: LIMPAR QUALIFICAÇÃO
// ============================================================================

/**
 * Limpa a qualificação ao focar no textarea (Passo 3)
 */
function clearQualification() {
  const qualificationBox = document.getElementById('aiQualification');
  qualificationBox.classList.remove('active');
  
  // Cancelar requisição em progresso
  if (grokAbortController) {
    grokAbortController.abort();
    grokAbortController = null;
  }
}

// ============================================================================
// FUNÇÕES UTILITÁRIAS
// ============================================================================

/**
 * Escape HTML para prevenir XSS
 * 
 * @param {string} text - Texto a escapar
 * @returns {string} Texto escapado
 */
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Sleep utility para delays
 * 
 * @param {number} ms - Milissegundos
 * @returns {Promise<void>}
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ============================================================================
// INICIALIZAÇÃO
// ============================================================================

/**
 * Validar configuração ao carregar página
 */
function initGrokIntegration() {
  if (GROK_CONFIG.apiKey === 'sua-chave-grok-aqui') {
    console.warn(
      '⚠️ GROK_API_KEY não configurada! ' +
      'Substitua "sua-chave-grok-aqui" pela sua chave real ou defina process.env.GROK_API_KEY'
    );
  }
  
  // Adicionar event listeners
  const textarea = document.getElementById('briefingText');
  if (textarea) {
    textarea.addEventListener('blur', qualifyInput);
    textarea.addEventListener('focus', clearQualification);
  }
  
  console.log('✅ Integração Grok inicializada');
}

// Inicializar ao carregar DOM
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGrokIntegration);
} else {
  initGrokIntegration();
}

// ============================================================================
// EXPORTAR PARA USO EXTERNO (se necessário)
// ============================================================================

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    qualifyInput,
    clearQualification,
    callGrokAPI,
    parseGrokResponse,
    getScoreColor,
    getScoreLabel
  };
}
