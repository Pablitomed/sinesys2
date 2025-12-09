/**
 * Synesis Frontend Integration with tRPC
 * Integração completa do frontend com procedures tRPC para briefing e dashboard
 */

// ============================================
// 1. CONFIGURAÇÃO tRPC CLIENT
// ============================================

/**
 * Configurar cliente tRPC
 * Deve ser feito uma vez no início da aplicação
 */
function initializeTRPCClient() {
  // Supondo que tRPC client já está disponível globalmente
  // Caso contrário, importar: import { trpc } from '@/lib/trpc'
  
  if (typeof window.trpc === 'undefined') {
    console.error('❌ tRPC client não inicializado. Verifique se está importado.');
    return null;
  }
  
  console.log('✅ [Synesis] tRPC client inicializado');
  return window.trpc;
}

// ============================================
// 2. HOOKS PARA BRIEFING
// ============================================

/**
 * Hook para submeter briefing
 * Envia dados do formulário para backend
 */
function useBriefingSubmit() {
  const trpc = window.trpc;
  
  return {
    /**
     * Submeter briefing
     * @param {Object} briefingData - Dados do briefing
     * @param {string} briefingData.demand - Demanda selecionada
     * @param {Array} briefingData.questions - Perguntas respondidas
     * @param {string} briefingData.text - Texto livre do briefing
     * @returns {Promise<Object>} Resposta do servidor
     */
    submitBriefing: async (briefingData) => {
      try {
        console.log('📤 [Synesis Briefing] Enviando briefing...', briefingData);
        
        // Validar dados
        if (!briefingData.demand || !briefingData.text) {
          throw new Error('Demanda e texto são obrigatórios');
        }
        
        if (briefingData.text.length < 10) {
          throw new Error('Texto deve ter pelo menos 10 caracteres');
        }
        
        // Chamar procedure tRPC
        const response = await trpc.briefing.submit.mutate({
          demand: briefingData.demand,
          questions: briefingData.questions || [],
          text: briefingData.text,
          metadata: {
            userAgent: navigator.userAgent,
            timestamp: new Date().toISOString()
          }
        });
        
        console.log('✅ [Synesis Briefing] Briefing enviado com sucesso', response);
        return response;
        
      } catch (error) {
        console.error('❌ Erro ao enviar briefing:', error);
        throw error;
      }
    },

    /**
     * Obter análises do briefing
     * @param {string} briefingId - ID do briefing
     * @returns {Promise<Object>} Análises dos experts
     */
    getBriefingAnalysis: async (briefingId) => {
      try {
        console.log('📥 [Synesis Briefing] Carregando análises do briefing...', briefingId);
        
        const response = await trpc.briefing.getAnalysis.query({ briefingId });
        
        console.log('✅ [Synesis Briefing] Análises carregadas', response);
        return response;
        
      } catch (error) {
        console.error('❌ Erro ao carregar análises:', error);
        throw error;
      }
    },

    /**
     * Obter histórico de briefings do usuário
     * @returns {Promise<Array>} Lista de briefings
     */
    getBriefingHistory: async () => {
      try {
        console.log('📥 [Synesis Briefing] Carregando histórico de briefings...');
        
        const response = await trpc.briefing.getHistory.query();
        
        console.log('✅ [Synesis Briefing] Histórico carregado', response);
        return response;
        
      } catch (error) {
        console.error('❌ Erro ao carregar histórico:', error);
        throw error;
      }
    }
  };
}

// ============================================
// 3. HOOKS PARA DASHBOARD
// ============================================

/**
 * Hook para carregar dados do dashboard
 */
function useDashboard() {
  const trpc = window.trpc;
  
  return {
    /**
     * Obter análises completas do briefing
     * @param {string} briefingId - ID do briefing
     * @returns {Promise<Object>} Análises de todos os 8 experts
     */
    getFullAnalysis: async (briefingId) => {
      try {
        console.log('📥 [Synesis Dashboard] Carregando análises completas...', briefingId);
        
        const response = await trpc.dashboard.getFullAnalysis.query({ briefingId });
        
        console.log('✅ [Synesis Dashboard] Análises completas carregadas', response);
        return response;
        
      } catch (error) {
        console.error('❌ Erro ao carregar análises completas:', error);
        throw error;
      }
    },

    /**
     * Obter resumos dos experts (para plano Consultant)
     * @param {string} briefingId - ID do briefing
     * @returns {Promise<Object>} Resumos de 3 experts selecionados
     */
    getSummaryAnalysis: async (briefingId) => {
      try {
        console.log('📥 [Synesis Dashboard] Carregando resumos dos experts...', briefingId);
        
        const response = await trpc.dashboard.getSummaryAnalysis.query({ briefingId });
        
        console.log('✅ [Synesis Dashboard] Resumos carregados', response);
        return response;
        
      } catch (error) {
        console.error('❌ Erro ao carregar resumos:', error);
        throw error;
      }
    },

    /**
     * Obter NEXUS Score
     * @param {string} briefingId - ID do briefing
     * @returns {Promise<Object>} Score com cor (verde/laranja/vermelho)
     */
    getNEXUSScore: async (briefingId) => {
      try {
        console.log('📥 [Synesis Dashboard] Carregando NEXUS Score...', briefingId);
        
        const response = await trpc.dashboard.getNEXUSScore.query({ briefingId });
        
        console.log('✅ [Synesis Dashboard] NEXUS Score carregado', response);
        return response;
        
      } catch (error) {
        console.error('❌ Erro ao carregar NEXUS Score:', error);
        throw error;
      }
    },

    /**
     * Obter dados do usuário (plano, créditos, etc)
     * @returns {Promise<Object>} Dados do usuário
     */
    getUserData: async () => {
      try {
        console.log('📥 [Synesis Dashboard] Carregando dados do usuário...');
        
        const response = await trpc.dashboard.getUserData.query();
        
        console.log('✅ [Synesis Dashboard] Dados do usuário carregados', response);
        return response;
        
      } catch (error) {
        console.error('❌ Erro ao carregar dados do usuário:', error);
        throw error;
      }
    }
  };
}

// ============================================
// 4. HOOKS PARA UPSELL
// ============================================

/**
 * Hook para gerenciar upsells
 */
function useUpsell() {
  const trpc = window.trpc;
  
  return {
    /**
     * Adicionar expert individual (R$50)
     * @param {string} briefingId - ID do briefing
     * @param {string} expertCode - Código do expert (IAR, EED, CFO, etc)
     * @returns {Promise<Object>} Resposta com checkout URL
     */
    addExpertUpsell: async (briefingId, expertCode) => {
      try {
        console.log('📤 [Synesis Upsell] Adicionando expert upsell...', { briefingId, expertCode });
        
        const response = await trpc.upsell.addExpertUpsell.mutate({
          briefingId,
          expertCode
        });
        
        console.log('✅ [Synesis Upsell] Upsell criado', response);
        
        // Redirecionar para checkout Stripe se URL fornecida
        if (response.checkoutUrl) {
          window.location.href = response.checkoutUrl;
        }
        
        return response;
        
      } catch (error) {
        console.error('❌ Erro ao adicionar upsell:', error);
        throw error;
      }
    },

    /**
     * Obter análise completa de um expert específico
     * @param {string} briefingId - ID do briefing
     * @param {string} expertCode - Código do expert
     * @returns {Promise<Object>} Análise completa do expert
     */
    getExpertFullAnalysis: async (briefingId, expertCode) => {
      try {
        console.log('📥 [Synesis Upsell] Carregando análise completa do expert...', { briefingId, expertCode });
        
        const response = await trpc.upsell.getExpertFullAnalysis.query({
          briefingId,
          expertCode
        });
        
        console.log('✅ [Synesis Upsell] Análise do expert carregada', response);
        return response;
        
      } catch (error) {
        console.error('❌ Erro ao carregar análise do expert:', error);
        throw error;
      }
    }
  };
}

// ============================================
// 5. HOOKS PARA RELATÓRIOS
// ============================================

/**
 * Hook para gerar e exportar relatórios
 */
function useReports() {
  const trpc = window.trpc;
  
  return {
    /**
     * Gerar relatório em PDF
     * @param {string} briefingId - ID do briefing
     * @returns {Promise<Blob>} PDF gerado
     */
    generatePDF: async (briefingId) => {
      try {
        console.log('📄 [Synesis Reports] Gerando PDF...', briefingId);
        
        const response = await trpc.reports.generatePDF.query({ briefingId });
        
        // Response é um blob com o PDF
        const blob = new Blob([response], { type: 'application/pdf' });
        
        // Criar link de download
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `synesis-relatorio-${briefingId}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        
        console.log('✅ PDF gerado e baixado');
        return blob;
        
      } catch (error) {
        console.error('❌ Erro ao gerar PDF:', error);
        throw error;
      }
    },

    /**
     * Gerar relatório em CSV
     * @param {string} briefingId - ID do briefing
     * @returns {Promise<Blob>} CSV gerado
     */
    generateCSV: async (briefingId) => {
      try {
        console.log('📊 Gerando CSV...', briefingId);
        
        const response = await trpc.reports.generateCSV.query({ briefingId });
        
        const blob = new Blob([response], { type: 'text/csv;charset=utf-8;' });
        
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `synesis-relatorio-${briefingId}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        
        console.log('✅ CSV gerado e baixado');
        return blob;
        
      } catch (error) {
        console.error('❌ Erro ao gerar CSV:', error);
        throw error;
      }
    },

    /**
     * Gerar relatório em Texto
     * @param {string} briefingId - ID do briefing
     * @returns {Promise<Blob>} Texto gerado
     */
    generateText: async (briefingId) => {
      try {
        console.log('📝 Gerando Texto...', briefingId);
        
        const response = await trpc.reports.generateText.query({ briefingId });
        
        const blob = new Blob([response], { type: 'text/plain;charset=utf-8;' });
        
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `synesis-relatorio-${briefingId}.txt`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        
        console.log('✅ Texto gerado e baixado');
        return blob;
        
      } catch (error) {
        console.error('❌ Erro ao gerar texto:', error);
        throw error;
      }
    }
  };
}

// ============================================
// 6. HOOKS PARA AUTENTICAÇÃO
// ============================================

/**
 * Hook para gerenciar autenticação
 */
function useAuth() {
  const trpc = window.trpc;
  
  return {
    /**
     * Obter dados do usuário autenticado
     * @returns {Promise<Object>} Dados do usuário
     */
    getMe: async () => {
      try {
        console.log('📥 [Synesis Dashboard] Carregando dados do usuário...');
        
        const response = await trpc.auth.me.query();
        
        console.log('✅ Usuário carregado', response);
        return response;
        
      } catch (error) {
        console.error('❌ Erro ao carregar usuário:', error);
        throw error;
      }
    },

    /**
     * Fazer logout
     * @returns {Promise<Object>} Resposta do servidor
     */
    logout: async () => {
      try {
        console.log('📤 Fazendo logout...');
        
        const response = await trpc.auth.logout.mutate();
        
        console.log('✅ Logout realizado');
        
        // Redirecionar para home
        window.location.href = '/';
        
        return response;
        
      } catch (error) {
        console.error('❌ Erro ao fazer logout:', error);
        throw error;
      }
    }
  };
}

// ============================================
// 7. UTILITÁRIOS
// ============================================

/**
 * Classe para gerenciar estado do dashboard
 */
class DashboardState {
  constructor() {
    this.briefingId = null;
    this.userData = null;
    this.analysis = null;
    this.nexusScore = null;
    this.loading = false;
    this.error = null;
  }

  /**
   * Carregar dados completos do dashboard
   */
  async loadDashboard(briefingId) {
    this.loading = true;
    this.error = null;
    this.briefingId = briefingId;

    try {
      const dashboard = useDashboard();
      
      // Carregar dados em paralelo
      const [userData, analysis, nexusScore] = await Promise.all([
        dashboard.getUserData(),
        dashboard.getFullAnalysis(briefingId),
        dashboard.getNEXUSScore(briefingId)
      ]);

      this.userData = userData;
      this.analysis = analysis;
      this.nexusScore = nexusScore;

      console.log('✅ Dashboard carregado completamente');
      return {
        userData: this.userData,
        analysis: this.analysis,
        nexusScore: this.nexusScore
      };

    } catch (error) {
      this.error = error.message;
      console.error('❌ Erro ao carregar dashboard:', error);
      throw error;
    } finally {
      this.loading = false;
    }
  }

  /**
   * Obter expert específico
   */
  getExpert(expertCode) {
    if (!this.analysis || !this.analysis.experts) {
      return null;
    }
    return this.analysis.experts.find(e => e.code === expertCode);
  }

  /**
   * Verificar se expert está disponível (plano)
   */
  isExpertAvailable(expertCode) {
    const expert = this.getExpert(expertCode);
    return expert && expert.available;
  }

  /**
   * Obter cor do NEXUS Score
   */
  getScoreColor() {
    if (!this.nexusScore) return 'gray';
    const score = this.nexusScore.value;
    if (score >= 75) return 'green';
    if (score >= 50) return 'orange';
    return 'red';
  }
}

// ============================================
// 8. INICIALIZAÇÃO GLOBAL
// ============================================

/**
 * Inicializar todos os hooks e utilitários
 */
function initializeSynesisBackend() {
  // Verificar se tRPC está disponível
  if (typeof window.trpc === 'undefined') {
    console.warn('⚠️ tRPC não está disponível. Certifique-se de que está importado.');
    return null;
  }

  // Criar namespace global
  window.Synesis = {
    briefing: useBriefingSubmit(),
    dashboard: useDashboard(),
    upsell: useUpsell(),
    reports: useReports(),
    auth: useAuth(),
    DashboardState: DashboardState
  };

  console.log('✅ Synesis Backend Integration inicializado');
  console.log('📚 Disponível em: window.Synesis');

  return window.Synesis;
}

// Inicializar automaticamente quando o DOM estiver pronto
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeSynesisBackend);
} else {
  initializeSynesisBackend();
}

// Export para uso em módulos
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    initializeSynesisBackend,
    useBriefingSubmit,
    useDashboard,
    useUpsell,
    useReports,
    useAuth,
    DashboardState
  };
}

console.log('✅ Synesis Frontend Integration carregado');
