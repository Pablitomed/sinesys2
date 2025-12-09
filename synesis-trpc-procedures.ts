/**
 * Synesis tRPC Procedures
 * Procedures para briefing, dashboard, upsell e relatórios
 * Plataforma: Synesis - IA Business Experts
 */

import { z } from 'zod';
import { router, protectedProcedure, publicProcedure } from './_core/trpc';
import { invokeLLM } from './_core/llm';
import { notifyOwner } from './_core/notification';
import { generatePDF } from './pdfGenerator';
import { 
  createBriefing, 
  getBriefingAnalysis, 
  getUserBriefings,
  updateBriefingAnalysis,
  addUpsellAnalysis
} from './db';

// ============================================
// SCHEMAS PARA VALIDAÇÃO
// ============================================

const BriefingSubmitSchema = z.object({
  demand: z.string().min(3, 'Demanda obrigatória'),
  questions: z.array(z.string()).optional(),
  text: z.string().min(10, 'Texto deve ter pelo menos 10 caracteres'),
  metadata: z.object({
    userAgent: z.string().optional(),
    timestamp: z.string().optional()
  }).optional()
});

const ExpertCodesSchema = z.enum(['IAR', 'EED', 'CFO', 'MKTG', 'TEND', 'COO', 'MONITOR', 'NEXUS']);

// ============================================
// BRIEFING ROUTER
// ============================================

const briefingRouter = router({
  /**
   * Submeter novo briefing
   * POST /api/trpc/briefing.submit
   */
  submit: protectedProcedure
    .input(BriefingSubmitSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        console.log('📤 [Synesis Briefing] Recebido novo briefing:', {
          userId: ctx.user.id,
          demand: input.demand,
          textLength: input.text.length
        });

        // 1. Salvar briefing no banco
        const briefing = await createBriefing({
          userId: ctx.user.id,
          demand: input.demand,
          questions: input.questions || [],
          text: input.text,
          status: 'processing'
        });

        // 2. Qualificar input com IA (Grok/LLM)
        const qualificationPrompt = `
          Qualifique este briefing de negócio:
          
          Demanda: ${input.demand}
          Perguntas: ${input.questions?.join(', ') || 'Nenhuma'}
          Texto: ${input.text}
          
          Responda em JSON:
          {
            "qualificado": boolean,
            "score": number (0-100),
            "foco": string[],
            "recomendacoes": string[]
          }
        `;

        const qualificationResponse = await invokeLLM({
          messages: [
            {
              role: 'system',
              content: 'Você é um assistente especializado em qualificar briefings de negócio. Responda sempre em JSON válido.'
            },
            {
              role: 'user',
              content: qualificationPrompt
            }
          ],
          response_format: {
            type: 'json_schema',
            json_schema: {
              name: 'briefing_qualification',
              strict: true,
              schema: {
                type: 'object',
                properties: {
                  qualificado: { type: 'boolean' },
                  score: { type: 'number' },
                  foco: { type: 'array', items: { type: 'string' } },
                  recomendacoes: { type: 'array', items: { type: 'string' } }
                },
                required: ['qualificado', 'score', 'foco', 'recomendacoes']
              }
            }
          }
        });

        const qualification = JSON.parse(qualificationResponse.choices[0].message.content);

        // 3. Gerar análises dos 8 experts
        const experts = ['IAR', 'EED', 'CFO', 'MKTG', 'TEND', 'COO', 'MONITOR', 'NEXUS'];
        const analyses: Record<string, any> = {};

        for (const expertCode of experts) {
          const expertPrompt = `
            Você é um ${getExpertName(expertCode)} especialista em negócios.
            
            Analise este briefing:
            Demanda: ${input.demand}
            Texto: ${input.text}
            
            Forneça uma análise profissional e recomendações estratégicas em JSON:
            {
              "analise": "string (200-300 palavras)",
              "recomendacoes": ["string", "string", "string"],
              "score": number (0-100),
              "risco": "baixo" | "médio" | "alto"
            }
          `;

          const expertResponse = await invokeLLM({
            messages: [
              {
                role: 'system',
                content: `Você é um ${getExpertName(expertCode)}. Responda sempre em JSON válido.`
              },
              {
                role: 'user',
                content: expertPrompt
              }
            ],
            response_format: {
              type: 'json_schema',
              json_schema: {
                name: 'expert_analysis',
                strict: true,
                schema: {
                  type: 'object',
                  properties: {
                    analise: { type: 'string' },
                    recomendacoes: { type: 'array', items: { type: 'string' } },
                    score: { type: 'number' },
                    risco: { type: 'string', enum: ['baixo', 'médio', 'alto'] }
                  },
                  required: ['analise', 'recomendacoes', 'score', 'risco']
                }
              }
            }
          });

          analyses[expertCode] = JSON.parse(expertResponse.choices[0].message.content);
        }

        // 4. Calcular NEXUS Score (média ponderada)
        const nexusScore = calculateNEXUSScore(analyses);

        // 5. Atualizar briefing com análises
        await updateBriefingAnalysis(briefing.id, {
          analyses,
          nexusScore,
          qualification,
          status: 'completed'
        });

        // 6. Notificar proprietário
        await notifyOwner({
          title: `📊 [Synesis] Novo Briefing: ${input.demand}`,
          content: `Usuário ${ctx.user.name} enviou um briefing sobre "${input.demand}". NEXUS Score: ${nexusScore.value}🟢 - Plataforma Synesis`
        });

        console.log('✅ [Synesis Briefing] Processado com sucesso:', briefing.id);

        return {
          success: true,
          briefingId: briefing.id,
          nexusScore: nexusScore.value,
          status: 'completed'
        };

      } catch (error) {
        console.error('❌ [Synesis Briefing] Erro ao processar:', error);
        throw error;
      }
    }),

  /**
   * Obter análises de um briefing
   * GET /api/trpc/briefing.getAnalysis
   */
  getAnalysis: protectedProcedure
    .input(z.object({ briefingId: z.string() }))
    .query(async ({ input, ctx }) => {
      try {
        const analysis = await getBriefingAnalysis(input.briefingId);

        if (!analysis) {
          throw new Error('Briefing não encontrado');
        }

        // Verificar permissão
        if (analysis.userId !== ctx.user.id && ctx.user.role !== 'admin') {
          throw new Error('Acesso negado');
        }

        return analysis;

      } catch (error) {
        console.error('❌ [Synesis Briefing] Erro ao obter análises:', error);
        throw error;
      }
    }),

  /**
   * Obter histórico de briefings do usuário
   * GET /api/trpc/briefing.getHistory
   */
  getHistory: protectedProcedure
    .query(async ({ ctx }) => {
      try {
        const briefings = await getUserBriefings(ctx.user.id);
        return briefings;
      } catch (error) {
        console.error('❌ [Synesis Briefing] Erro ao obter histórico:', error);
        throw error;
      }
    })
});

// ============================================
// DASHBOARD ROUTER
// ============================================

const dashboardRouter = router({
  /**
   * Obter análises completas (8 experts)
   * GET /api/trpc/dashboard.getFullAnalysis
   */
  getFullAnalysis: protectedProcedure
    .input(z.object({ briefingId: z.string() }))
    .query(async ({ input, ctx }) => {
      try {
        const analysis = await getBriefingAnalysis(input.briefingId);

        if (!analysis) {
          throw new Error('Briefing não encontrado');
        }

        // Verificar permissão e plano
        if (analysis.userId !== ctx.user.id && ctx.user.role !== 'admin') {
          throw new Error('Acesso negado');
        }

        // Se plano é Partner, retornar todas as análises
        if (ctx.user.plan === 'partner') {
          return {
            experts: analysis.analyses,
            nexusScore: analysis.nexusScore
          };
        }

        // Se plano é Consultant, retornar apenas 3 experts
        const selectedExperts = ['IAR', 'EED', 'NEXUS']; // 3 experts padrão
        const filteredAnalyses = Object.fromEntries(
          Object.entries(analysis.analyses).filter(([code]) => selectedExperts.includes(code))
        );

        return {
          experts: filteredAnalyses,
          nexusScore: analysis.nexusScore,
          plan: 'consultant',
          message: 'Upgrade para Partner para acessar todos os 8 experts'
        };

      } catch (error) {
        console.error('❌ [Synesis Dashboard] Erro ao obter análises completas:', error);
        throw error;
      }
    }),

  /**
   * Obter resumos dos experts (para Consultant)
   * GET /api/trpc/dashboard.getSummaryAnalysis
   */
  getSummaryAnalysis: protectedProcedure
    .input(z.object({ briefingId: z.string() }))
    .query(async ({ input, ctx }) => {
      try {
        const analysis = await getBriefingAnalysis(input.briefingId);

        if (!analysis) {
          throw new Error('Briefing não encontrado');
        }

        // Retornar resumos (primeiras 100 caracteres)
        const summaries = Object.fromEntries(
          Object.entries(analysis.analyses).map(([code, data]: [string, any]) => [
            code,
            {
              code,
              analise: data.analise.substring(0, 100) + '...',
              score: data.score,
              risco: data.risco,
              fullAvailable: false
            }
          ])
        );

        return {
          experts: summaries,
          nexusScore: analysis.nexusScore,
          plan: 'consultant'
        };

      } catch (error) {
        console.error('❌ [Synesis Dashboard] Erro ao obter resumos:', error);
        throw error;
      }
    }),

  /**
   * Obter NEXUS Score
   * GET /api/trpc/dashboard.getNEXUSScore
   */
  getNEXUSScore: protectedProcedure
    .input(z.object({ briefingId: z.string() }))
    .query(async ({ input, ctx }) => {
      try {
        const analysis = await getBriefingAnalysis(input.briefingId);

        if (!analysis) {
          throw new Error('Briefing não encontrado');
        }

        return analysis.nexusScore;

      } catch (error) {
        console.error('❌ [Synesis Dashboard] Erro ao obter NEXUS Score:', error);
        throw error;
      }
    }),

  /**
   * Obter dados do usuário
   * GET /api/trpc/dashboard.getUserData
   */
  getUserData: protectedProcedure
    .query(async ({ ctx }) => {
      try {
        return {
          id: ctx.user.id,
          name: ctx.user.name,
          email: ctx.user.email,
          plan: ctx.user.plan || 'consultant',
          stripeCustomerId: ctx.user.stripeCustomerId,
          createdAt: ctx.user.createdAt,
          lastSignedIn: ctx.user.lastSignedIn
        };

      } catch (error) {
        console.error('❌ [Synesis Dashboard] Erro ao obter dados do usuário:', error);
        throw error;
      }
    })
});

// ============================================
// UPSELL ROUTER
// ============================================

const upsellRouter = router({
  /**
   * Adicionar expert individual (R$50)
   * POST /api/trpc/upsell.addExpertUpsell
   */
  addExpertUpsell: protectedProcedure
    .input(z.object({
      briefingId: z.string(),
      expertCode: ExpertCodesSchema
    }))
    .mutation(async ({ input, ctx }) => {
      try {
        console.log('📤 [Synesis Upsell] Novo upsell de expert:', {
          userId: ctx.user.id,
          expertCode: input.expertCode,
          price: 'R$50'
        });

        // Verificar se já tem acesso ao expert
        const analysis = await getBriefingAnalysis(input.briefingId);
        
        if (ctx.user.plan === 'partner') {
          throw new Error('Você já tem acesso a todos os experts com o plano Partner');
        }

        // Criar sessão Stripe para upsell
        const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
        
        const session = await stripe.checkout.sessions.create({
          payment_method_types: ['card'],
          line_items: [
            {
              price_data: {
                currency: 'brl',
                product_data: {
                  name: `Expert ${input.expertCode} - Análise Completa`,
                  description: `Acesso à análise completa do expert ${getExpertName(input.expertCode)}`
                },
                unit_amount: 5000 // R$50 em centavos
              },
              quantity: 1
            }
          ],
          mode: 'payment',
          success_url: `${process.env.FRONTEND_URL}/dashboard/${input.briefingId}?upsell=success`,
          cancel_url: `${process.env.FRONTEND_URL}/dashboard/${input.briefingId}?upsell=cancelled`,
          metadata: {
            userId: ctx.user.id,
            briefingId: input.briefingId,
            expertCode: input.expertCode,
            type: 'expert_upsell'
          }
        });

        console.log('✅ [Synesis Upsell] Sessão Stripe criada:', session.id);

        return {
          success: true,
          checkoutUrl: session.url,
          sessionId: session.id
        };

      } catch (error) {
        console.error('❌ [Synesis Upsell] Erro ao criar upsell:', error);
        throw error;
      }
    }),

  /**
   * Obter análise completa de um expert específico
   * GET /api/trpc/upsell.getExpertFullAnalysis
   */
  getExpertFullAnalysis: protectedProcedure
    .input(z.object({
      briefingId: z.string(),
      expertCode: ExpertCodesSchema
    }))
    .query(async ({ input, ctx }) => {
      try {
        const analysis = await getBriefingAnalysis(input.briefingId);

        if (!analysis) {
          throw new Error('Briefing não encontrado');
        }

        // Verificar se tem acesso
        const hasAccess = ctx.user.plan === 'partner' || 
                         (analysis.upsells && analysis.upsells.includes(input.expertCode));

        if (!hasAccess) {
          throw new Error(`Acesso negado. Faça upsell de R$50 para acessar ${input.expertCode}`);
        }

        return {
          expertCode: input.expertCode,
          expertName: getExpertName(input.expertCode),
          analysis: analysis.analyses[input.expertCode],
          hasAccess: true
        };

      } catch (error) {
        console.error('❌ [Synesis Upsell] Erro ao obter análise do expert:', error);
        throw error;
      }
    })
});

// ============================================
// REPORTS ROUTER
// ============================================

const reportsRouter = router({
  /**
   * Gerar relatório em PDF
   * GET /api/trpc/reports.generatePDF
   */
  generatePDF: protectedProcedure
    .input(z.object({ briefingId: z.string() }))
    .query(async ({ input, ctx }) => {
      try {
        const analysis = await getBriefingAnalysis(input.briefingId);

        if (!analysis) {
          throw new Error('Briefing não encontrado');
        }

        // Gerar PDF com pdfGenerator
        const pdfBuffer = await generatePDF({
          briefingId: input.briefingId,
          demand: analysis.demand,
          nexusScore: analysis.nexusScore,
          analyses: analysis.analyses,
          userName: ctx.user.name,
          userEmail: ctx.user.email
        });

        return pdfBuffer;

      } catch (error) {
        console.error('❌ [Synesis Reports] Erro ao gerar PDF:', error);
        throw error;
      }
    }),

  /**
   * Gerar relatório em CSV
   * GET /api/trpc/reports.generateCSV
   */
  generateCSV: protectedProcedure
    .input(z.object({ briefingId: z.string() }))
    .query(async ({ input, ctx }) => {
      try {
        const analysis = await getBriefingAnalysis(input.briefingId);

        if (!analysis) {
          throw new Error('Briefing não encontrado');
        }

        // Gerar CSV
        let csv = 'Expert,Score,Risco,Análise\n';
        
        for (const [code, data] of Object.entries(analysis.analyses)) {
          const row = [
            code,
            (data as any).score,
            (data as any).risco,
            `"${(data as any).analise.replace(/"/g, '""')}"`
          ].join(',');
          csv += row + '\n';
        }

        return csv;

      } catch (error) {
        console.error('❌ [Synesis Reports] Erro ao gerar CSV:', error);
        throw error;
      }
    }),

  /**
   * Gerar relatório em Texto
   * GET /api/trpc/reports.generateText
   */
  generateText: protectedProcedure
    .input(z.object({ briefingId: z.string() }))
    .query(async ({ input, ctx }) => {
      try {
        const analysis = await getBriefingAnalysis(input.briefingId);

        if (!analysis) {
          throw new Error('Briefing não encontrado');
        }

        // Gerar texto formatado
        let text += `RELATÓRIO ESTRATÉGICO - SYNESIS\n`;        text += `${'='.repeat(50)}\n\n`;
        text += `Demanda: ${analysis.demand}\n`;
        text += `NEXUS Score: ${analysis.nexusScore.value} (${analysis.nexusScore.color})\n`;
        text += `Data: ${new Date().toLocaleDateString('pt-BR')}\n\n`;

        for (const [code, data] of Object.entries(analysis.analyses)) {
          text += `\n${code} - ${getExpertName(code)}\n`;
          text += `${'-'.repeat(40)}\n`;
          text += `Score: ${(data as any).score}/100\n`;
          text += `Risco: ${(data as any).risco}\n`;
          text += `Análise:\n${(data as any).analise}\n`;
          text += `Recomendações:\n`;
          (data as any).recomendacoes.forEach((rec: string) => {
            text += `- ${rec}\n`;
          });
        }

        return text;

      } catch (error) {
        console.error('❌ [Synesis Reports] Erro ao gerar texto:', error);
        throw error;
      }
    })
});

// ============================================
// UTILITÁRIOS
// ============================================

/**
 * Obter nome completo do expert
 */
function getExpertName(code: string): string {
  const experts: Record<string, string> = {
    'IAR': 'Intelligent Analysis & Research',
    'EED': 'Entrepreneurial Exploration & Design',
    'CFO': 'Chief Financial Officer',
    'MKTG': 'Marketing Strategy',
    'TEND': 'Trend Analysis',
    'COO': 'Chief Operating Officer',
    'MONITOR': 'Performance Monitor',
    'NEXUS': 'Neural Executive System'
  };
  return experts[code] || code;
}

/**
 * Calcular NEXUS Score (média ponderada dos experts)
 */
function calculateNEXUSScore(analyses: Record<string, any>) {
  const scores = Object.values(analyses).map((a: any) => a.score);
  const average = scores.reduce((a, b) => a + b, 0) / scores.length;

  let color = 'red';
  if (average >= 75) color = 'green';
  else if (average >= 50) color = 'orange';

  return {
    value: Math.round(average),
    color,
    interpretation: color === 'green' ? 'Alta Confiança' : color === 'orange' ? 'Confiança Moderada' : 'Baixa Confiança'
  };
}

// ============================================
// EXPORTAR ROUTERS
// ============================================

export const synesisRouter = router({
  briefing: briefingRouter,
  dashboard: dashboardRouter,
  upsell: upsellRouter,
  reports: reportsRouter
});

export type SynesisRouter = typeof synesisRouter;
