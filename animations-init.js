/**
 * Orion_Oportunizze v6.2 - Inicialização de Animações
 * Fade-in/slide-up cards + IntersectionObserver para scroll
 * Tamanho: ~1.5 KB | Créditos: ~20
 */

(function() {
  'use strict';

  /**
   * Inicializar animações dos cards ao carregar página
   */
  function initCardAnimations() {
    // Selecionar cards dos planos (adaptar seletores conforme necessário)
    const tierCards = document.querySelectorAll('.tier-card, .plan-card');
    
    // Adicionar classe de animação
    tierCards.forEach((card, index) => {
      card.classList.add('card-animate');
      // Stagger: delay baseado na posição
      card.style.animationDelay = `${index * 0.1}s`;
    });

    console.log(`✅ Animações inicializadas para ${tierCards.length} cards`);
  }

  /**
   * Inicializar IntersectionObserver para animações ao scroll
   * (Opcional: ativa animações quando cards entram no viewport)
   */
  function initScrollAnimations() {
    // Verificar suporte IntersectionObserver
    if (!('IntersectionObserver' in window)) {
      console.warn('IntersectionObserver não suportado; usando animações ao load');
      return;
    }

    // Configurar observer
    const observerOptions = {
      threshold: 0.1, // Dispara quando 10% do elemento está visível
      rootMargin: '0px 0px -50px 0px' // Ativa um pouco antes de entrar
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // Adicionar classe quando entra no viewport
          entry.target.classList.add('in-view');
          // Parar de observar (opcional)
          // observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    // Observar cards com classe scroll-animate
    const scrollCards = document.querySelectorAll('.card-scroll-animate');
    scrollCards.forEach((card) => {
      observer.observe(card);
    });

    console.log(`✅ IntersectionObserver ativado para ${scrollCards.length} cards`);
  }

  /**
   * Inicializar badge "Mais Popular" no card Partner
   */
  function initPopularBadge() {
    // Selecionar card Partner (adaptar seletor conforme necessário)
    const partnerCard = document.querySelector('.tier-card.partner, .plan-card.partner');
    
    if (partnerCard) {
      // Verificar se badge já existe
      if (!partnerCard.querySelector('.badge-popular')) {
        // Criar badge
        const badge = document.createElement('div');
        badge.className = 'badge-popular';
        badge.textContent = 'Mais Popular';
        
        // Inserir no topo do card
        partnerCard.style.position = 'relative';
        partnerCard.insertBefore(badge, partnerCard.firstChild);
        
        console.log('✅ Badge "Mais Popular" adicionado ao card Partner');
      }
    } else {
      console.warn('Card Partner não encontrado; badge não adicionado');
    }
  }

  /**
   * Função principal de inicialização
   */
  function init() {
    // Aguardar DOM estar pronto
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
      return;
    }

    console.log('🚀 Inicializando animações Orion_Oportunizze v6.2...');

    // Executar inicializações
    initCardAnimations();
    initScrollAnimations();
    initPopularBadge();

    console.log('✅ Todas as animações inicializadas');
  }

  // Iniciar
  init();

  /**
   * Exportar para uso externo (se necessário)
   */
  window.OrionAnimations = {
    initCardAnimations,
    initScrollAnimations,
    initPopularBadge
  };
})();
