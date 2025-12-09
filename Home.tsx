import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, ChevronLeft, ChevronRight, HelpCircle } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

// Dados dos tooltips para cada item dos planos
const tooltipData = {
  consultant: {
    analyses: "Plano Consultant inclui análises completas de apenas 3 experts selecionados automaticamente pelo NEXUS. Ideal para validação rápida.",
    nexusScore: "O NEXUS Score varia de 0-100 e indica a viabilidade geral do seu projeto baseado nas análises dos 3 experts selecionados.",
    teasers: "Você recebe resumos breves (teasers) dos outros 5 experts. Para análises completas deles, você pode fazer upsell por R$50 cada.",
    upsell: "Adicione qualquer expert individual por R$50 para obter sua análise completa. Perfeito para aprofundar em áreas específicas.",
  },
  partner: {
    analyses: "Plano Partner inclui análises completas de todos os 8 experts (IAR, EED, CFO, MKTG, TEND, COO, MONITOR, NEXUS). Cobertura 360°.",
    strategic: "Você recebe um plano estratégico detalhado que integra as análises de todos os 8 experts em uma visão coerente e executável.",
    roadmap: "Roadmap executável de 90 dias com milestones, responsabilidades e KPIs. Pronto para ser implementado pelo seu time.",
    report: "Relatório consolidado completo em PDF com todas as análises, recomendações, riscos e oportunidades em um documento profissional.",
  },
};

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedExpert, setSelectedExpert] = useState<any>(null);
  
  const { data: experts = [] } = trpc.experts.list.useQuery();

  // Auto-slide carousel
  useEffect(() => {
    if (isPaused || experts.length === 0) return;
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % experts.length);
    }, 4000);
    
    return () => clearInterval(interval);
  }, [isPaused, experts.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % experts.length);
  };