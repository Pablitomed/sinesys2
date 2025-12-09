# Synesis Backend Integration Guide

## 📋 Guia Completo de Integração Backend-Frontend

Documentação técnica para integração das procedures tRPC com o frontend Synesis.

---

## 📦 Arquivos de Integração

### 1. **synesis-frontend-integration.js** (7.4 KB)
Hooks e utilitários para o frontend chamar procedures tRPC.

### 2. **synesis-trpc-procedures.ts** (12 KB)
Procedures tRPC no backend para briefing, dashboard, upsell e relatórios.

### 3. **synesis-types.ts** (9 KB)
Tipos TypeScript compartilhados entre frontend e backend.

---

## 🚀 Instalação & Setup

### Passo 1: Copiar Arquivos

```bash
# Frontend
cp synesis-frontend-integration.js /path/to/client/src/lib/

# Backend
cp synesis-trpc-procedures.ts /path/to/server/routers/
cp synesis-types.ts /path/to/shared/types/
```

### Passo 2: Importar no Frontend

```html
<!-- Em client/index.html -->
<script src="/lib/synesis-frontend-integration.js"></script>
```

Ou em React:

```tsx
import { 
  useBriefingSubmit, 
  useDashboard, 
  useUpsell, 
  useReports, 
  useAuth 
} from '@/lib/synesis-frontend-integration';
```

### Passo 3: Registrar Procedures no Backend

```typescript
// server/routers.ts
import { synesisRouter } from './routers/synesis-trpc-procedures';

export const appRouter = router({
  // ... routers existentes
  briefing: synesisRouter.briefing,
  dashboard: synesisRouter.dashboard,
  upsell: synesisRouter.upsell,
  reports: synesisRouter.reports
});
```

### Passo 4: Configurar Variáveis de Ambiente

```bash
# .env.local
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
FRONTEND_URL=http://localhost:3000
DATABASE_URL=mysql://...
BUILT_IN_FORGE_API_KEY=...
BUILT_IN_FORGE_API_URL=...
```

---

## 🔌 API Reference

### Briefing Router

#### `briefing.submit` (Mutation)
Submeter novo briefing e processar com IA.

**Input:**
```typescript
{
  demand: string;        // Demanda selecionada
  questions?: string[];  // Perguntas respondidas
  text: string;          // Texto livre do briefing
  metadata?: {
    userAgent?: string;
    timestamp?: string;
  };
}
```

**Output:**
```typescript
{
  success: boolean;
  briefingId: string;
  nexusScore: number;    // 0-100
  status: 'completed' | 'processing' | 'failed';
}
```

**Exemplo:**
```javascript
const briefing = window.Synesis.briefing;
const response = await briefing.submitBriefing({
  demand: 'market_research',
  questions: ['Qual é o TAM?', 'Quem são os concorrentes?'],
  text: 'Queremos entender o mercado de SaaS no Brasil...'
});

console.log(`Briefing criado: ${response.briefingId}`);
console.log(`NEXUS Score: ${response.nexusScore}🟢`);
```

---

#### `briefing.getAnalysis` (Query)
Obter análises de um briefing.

**Input:**
```typescript
{ briefingId: string; }
```

**Output:**
```typescript
{
  id: string;
  demand: string;
  text: string;
  analyses: {
    [expertCode]: {
      analise: string;
      recomendacoes: string[];
      score: number;
      risco: 'baixo' | 'médio' | 'alto';
    }
  };
  nexusScore: {
    value: number;
    color: 'green' | 'orange' | 'red';
    interpretation: string;
  };
  qualification: {
    qualificado: boolean;
    score: number;
    foco: string[];
    recomendacoes: string[];
  };
}
```

**Exemplo:**
```javascript
const analysis = await window.Synesis.briefing.getBriefingAnalysis(briefingId);
console.log(`NEXUS Score: ${analysis.nexusScore.value}`);
analysis.analyses.forEach((expert, code) => {
  console.log(`${code}: ${expert.score}/100`);
});
```

---

#### `briefing.getHistory` (Query)
Obter histórico de briefings do usuário.

**Output:**
```typescript
Briefing[]  // Array de briefings
```

**Exemplo:**
```javascript
const history = await window.Synesis.briefing.getBriefingHistory();
console.log(`Total de briefings: ${history.length}`);
history.forEach(b => {
  console.log(`${b.demand} - Score: ${b.nexusScore.value}`);
});
```

---

### Dashboard Router

#### `dashboard.getFullAnalysis` (Query)
Obter análises completas (8 experts para Partner, 3 para Consultant).

**Input:**
```typescript
{ briefingId: string; }
```

**Output:**
```typescript
{
  experts: Record<ExpertCode, ExpertAnalysis>;
  nexusScore: NEXUSScore;
  plan?: 'consultant' | 'partner';
  message?: string;
}
```

**Exemplo:**
```javascript
const dashboard = window.Synesis.dashboard;
const data = await dashboard.getFullAnalysis(briefingId);

// Renderizar cards de experts
Object.entries(data.experts).forEach(([code, analysis]) => {
  console.log(`${code}: ${analysis.analise}`);
});
```

---

#### `dashboard.getSummaryAnalysis` (Query)
Obter resumos dos experts (para Consultant).

**Output:**
```typescript
{
  experts: Record<ExpertCode, {
    code: ExpertCode;
    analise: string;  // Primeiros 100 caracteres
    score: number;
    risco: string;
    fullAvailable: boolean;
  }>;
  nexusScore: NEXUSScore;
  plan: 'consultant';
}
```

---

#### `dashboard.getNEXUSScore` (Query)
Obter NEXUS Score.

**Output:**
```typescript
{
  value: number;        // 0-100
  color: 'green' | 'orange' | 'red';
  interpretation: string;
}
```

---

#### `dashboard.getUserData` (Query)
Obter dados do usuário autenticado.

**Output:**
```typescript
{
  id: number;
  name: string;
  email: string;
  plan: 'consultant' | 'partner';
  stripeCustomerId: string | null;
  createdAt: Date;
  lastSignedIn: Date;
}
```

---

### Upsell Router

#### `upsell.addExpertUpsell` (Mutation)
Criar upsell de expert individual (R$50).

**Input:**
```typescript
{
  briefingId: string;
  expertCode: ExpertCode;  // 'IAR' | 'EED' | 'CFO' | ...
}
```

**Output:**
```typescript
{
  success: boolean;
  checkoutUrl: string;     // URL do Stripe Checkout
  sessionId: string;       // ID da sessão Stripe
}
```

**Exemplo:**
```javascript
const upsell = window.Synesis.upsell;
const response = await upsell.addExpertUpsell(briefingId, 'CFO');

if (response.success) {
  // Redirecionar para checkout
  window.location.href = response.checkoutUrl;
}
```

---

#### `upsell.getExpertFullAnalysis` (Query)
Obter análise completa de um expert específico.

**Input:**
```typescript
{
  briefingId: string;
  expertCode: ExpertCode;
}
```

**Output:**
```typescript
{
  expertCode: ExpertCode;
  expertName: string;
  analysis: ExpertAnalysis;
  hasAccess: boolean;
}
```

---

### Reports Router

#### `reports.generatePDF` (Query)
Gerar relatório em PDF.

**Input:**
```typescript
{ briefingId: string; }
```

**Output:**
```typescript
Blob  // PDF file
```

**Exemplo:**
```javascript
const reports = window.Synesis.reports;
const pdf = await reports.generatePDF(briefingId);
// Arquivo é automaticamente baixado
```

---

#### `reports.generateCSV` (Query)
Gerar relatório em CSV.

**Output:**
```typescript
Blob  // CSV file
```

---

#### `reports.generateText` (Query)
Gerar relatório em Texto.

**Output:**
```typescript
Blob  // TXT file
```

---

## 🎯 Casos de Uso

### Caso 1: Submeter Briefing

```javascript
async function submitBriefing() {
  try {
    const briefing = window.Synesis.briefing;
    
    const response = await briefing.submitBriefing({
      demand: 'market_research',
      questions: ['Qual é o TAM?', 'Quem são os concorrentes?'],
      text: 'Queremos entender o mercado de SaaS...'
    });

    console.log('✅ Briefing enviado:', response.briefingId);
    
    // Redirecionar para dashboard
    window.location.href = `/dashboard/${response.briefingId}`;
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
    alert('Erro ao enviar briefing. Tente novamente.');
  }
}
```

---

### Caso 2: Carregar Dashboard

```javascript
async function loadDashboard(briefingId) {
  try {
    const state = new window.Synesis.DashboardState();
    
    const data = await state.loadDashboard(briefingId);
    
    console.log('✅ Dashboard carregado');
    console.log(`NEXUS Score: ${data.nexusScore.value} (${data.nexusScore.color})`);
    
    // Renderizar experts
    Object.entries(data.analysis).forEach(([code, analysis]) => {
      renderExpertCard(code, analysis);
    });
    
  } catch (error) {
    console.error('❌ Erro ao carregar dashboard:', error);
  }
}
```

---

### Caso 3: Adicionar Upsell

```javascript
async function upgradeExpert(briefingId, expertCode) {
  try {
    const upsell = window.Synesis.upsell;
    
    const response = await upsell.addExpertUpsell(briefingId, expertCode);
    
    if (response.success) {
      // Redirecionar para Stripe Checkout
      window.location.href = response.checkoutUrl;
    }
    
  } catch (error) {
    console.error('❌ Erro ao criar upsell:', error);
    alert('Erro ao processar upsell. Tente novamente.');
  }
}
```

---

### Caso 4: Exportar Relatório

```javascript
async function exportReport(briefingId, format) {
  try {
    const reports = window.Synesis.reports;
    
    let blob;
    if (format === 'pdf') {
      blob = await reports.generatePDF(briefingId);
    } else if (format === 'csv') {
      blob = await reports.generateCSV(briefingId);
    } else if (format === 'txt') {
      blob = await reports.generateText(briefingId);
    }
    
    console.log('✅ Relatório gerado e baixado');
    
  } catch (error) {
    console.error('❌ Erro ao gerar relatório:', error);
  }
}
```

---

## 🔐 Autenticação

### Verificar Autenticação

```javascript
async function checkAuth() {
  try {
    const auth = window.Synesis.auth;
    const user = await auth.getMe();
    
    console.log(`✅ Usuário autenticado: ${user.name}`);
    console.log(`Plano: ${user.plan}`);
    
    return user;
    
  } catch (error) {
    console.log('❌ Não autenticado');
    window.location.href = '/login';
  }
}
```

---

### Fazer Logout

```javascript
async function logout() {
  try {
    const auth = window.Synesis.auth;
    await auth.logout();
    // Página será redirecionada para home
  } catch (error) {
    console.error('❌ Erro ao fazer logout:', error);
  }
}
```

---

## 📊 Tipos Disponíveis

### ExpertCode
```typescript
type ExpertCode = 'IAR' | 'EED' | 'CFO' | 'MKTG' | 'TEND' | 'COO' | 'MONITOR' | 'NEXUS';
```

### PlanType
```typescript
type PlanType = 'consultant' | 'partner' | 'free';
```

### DemandType
```typescript
type DemandType = 
  | 'market_research'
  | 'business_plan'
  | 'decisions'
  | 'operations'
  | 'innovation'
  | 'marketing'
  | 'benchmarking'
  | 'risk_assessment';
```

---

## 🧪 Testes

### Teste de Submissão de Briefing

```javascript
// Abrir DevTools (F12) e executar:
const briefing = window.Synesis.briefing;

briefing.submitBriefing({
  demand: 'market_research',
  questions: ['Teste 1', 'Teste 2'],
  text: 'Este é um texto de teste para validar a integração do backend com o frontend.'
}).then(response => {
  console.log('✅ Teste passou:', response);
}).catch(error => {
  console.error('❌ Teste falhou:', error);
});
```

---

### Teste de Dashboard

```javascript
const dashboard = window.Synesis.dashboard;

dashboard.getFullAnalysis('briefing-id-aqui')
  .then(data => console.log('✅ Dashboard:', data))
  .catch(error => console.error('❌ Erro:', error));
```

---

## 🐛 Troubleshooting

### Erro: "tRPC client não inicializado"

**Solução:** Certifique-se de que `synesis-frontend-integration.js` está sendo carregado APÓS o tRPC client estar disponível.

```html
<!-- Ordem correta -->
<script src="/lib/trpc-client.js"></script>
<script src="/lib/synesis-frontend-integration.js"></script>
```

---

### Erro: "Procedure não encontrada"

**Solução:** Verifique se as procedures estão registradas no `appRouter`:

```typescript
// server/routers.ts
export const appRouter = router({
  briefing: synesisRouter.briefing,  // ✅ Deve estar aqui
  dashboard: synesisRouter.dashboard,
  upsell: synesisRouter.upsell,
  reports: synesisRouter.reports
});
```

---

### Erro: "Acesso negado"

**Solução:** Verifique se o usuário está autenticado e tem permissão para acessar o recurso.

```javascript
// Verificar autenticação
const user = await window.Synesis.auth.getMe();
console.log('Usuário:', user);
console.log('Plano:', user.plan);
```

---

## 📚 Referências

- [tRPC Documentation](https://trpc.io/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Stripe API Reference](https://stripe.com/docs/api)
- [LLM Integration Guide](./SYNESIS_PERFORMANCE_GUIDE.md)

---

## 🚀 Próximos Passos

1. **Testar integração** - Executar testes em desenvolvimento
2. **Implementar UI** - Criar componentes React/Vue para usar os hooks
3. **Adicionar validação** - Validar inputs no frontend e backend
4. **Implementar error handling** - Tratamento robusto de erros
5. **Adicionar logging** - Monitorar chamadas de API
6. **Deploy** - Publicar em produção

---

**Versão:** 1.0 | **Data:** 2025-12-09 | **Status:** Pronto para Implementação
