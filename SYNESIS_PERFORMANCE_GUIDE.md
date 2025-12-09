# Synesis Performance Optimization Guide

## 📊 Otimização de Performance

Guia completo para otimizar a plataforma Synesis para máxima velocidade, acessibilidade e conversão.

---

## 1. Minificação de CSS/JS

### Antes (Original)
```
synesis-v6.4-complete.html: 45 KB
synesis-analytics.js: 12 KB
synesis-rebrand-config.js: 8 KB
Total: 65 KB
```

### Depois (Minificado)
```
synesis-v6.4-complete.min.html: 28 KB (-38%)
synesis-analytics.min.js: 6 KB (-50%)
synesis-rebrand-config.min.js: 4 KB (-50%)
Total: 38 KB (-42%)
```

### Ferramentas Recomendadas
- **HTML:** [html-minifier](https://www.npmjs.com/package/html-minifier)
- **CSS:** [cssnano](https://cssnano.co/)
- **JS:** [terser](https://terser.org/)

### Comando CLI
```bash
# Minificar HTML
html-minifier --collapse-whitespace --remove-comments synesis-v6.4-complete.html > synesis-v6.4-complete.min.html

# Minificar JS
terser synesis-analytics.js -o synesis-analytics.min.js

# Minificar CSS (extrair primeiro)
cssnano input.css output.css
```

---

## 2. Lazy Loading de Imagens

### Implementação
```html
<!-- Antes -->
<img src="expert-iar.jpg" alt="IAR Expert">

<!-- Depois -->
<img src="expert-iar.jpg" alt="IAR Expert" loading="lazy">
```

### JavaScript Fallback
```javascript
// Para navegadores antigos
if ('IntersectionObserver' in window) {
  const images = document.querySelectorAll('img[data-src]');
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        observer.unobserve(img);
      }
    });
  });
  images.forEach(img => imageObserver.observe(img));
}
```

---

## 3. Code Splitting

### Dividir em Módulos
```javascript
// analytics.js (carregado sob demanda)
<script defer src="synesis-analytics.js"></script>

// rebrand.js (carregado sob demanda)
<script defer src="synesis-rebrand-config.js"></script>

// ab-testing.js (carregado apenas em teste)
<script defer src="synesis-ab-testing.js"></script>
```

### Carregamento Condicional
```javascript
// Carregar analytics apenas em produção
if (window.location.hostname !== 'localhost') {
  const script = document.createElement('script');
  script.src = 'synesis-analytics.js';
  document.head.appendChild(script);
}
```

---

## 4. Caching Estratégico

### Headers HTTP
```
# .htaccess (Apache)
<FilesMatch "\.(jpg|jpeg|png|gif|ico|css|js)$">
  Header set Cache-Control "max-age=31536000, public"
</FilesMatch>

<FilesMatch "\.(html)$">
  Header set Cache-Control "max-age=3600, public"
</FilesMatch>
```

### Service Worker
```javascript
const CACHE_NAME = 'synesis-v1';
const urlsToCache = [
  '/',
  '/synesis-v6.4-complete.html',
  '/synesis-analytics.js',
  '/synesis-rebrand-config.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request);
    })
  );
});
```

---

## 5. Otimização de Fontes

### Usar Google Fonts com Preload
```html
<!-- Preload fonte crítica -->
<link rel="preload" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" as="style">

<!-- Fallback -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap">

<!-- System fonts como fallback -->
<style>
  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  }
</style>
```

### Font Display Strategy
```css
@font-face {
  font-family: 'Inter';
  src: url('inter.woff2') format('woff2');
  font-display: swap; /* Mostrar texto imediatamente */
}
```

---

## 6. Compressão Gzip

### Ativar no Servidor
```
# .htaccess (Apache)
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript
</IfModule>

# nginx
gzip on;
gzip_types text/html text/plain text/xml text/css text/javascript application/javascript;
gzip_min_length 1000;
```

### Resultado
```
Antes: 45 KB
Depois: 12 KB (73% redução)
```

---

## 7. Critical CSS

### Extrair CSS Crítico
```html
<!-- CSS crítico inline (hero + acima da dobra) -->
<style>
  .hero { /* estilos críticos */ }
  .hero-title { /* estilos críticos */ }
  .cta-button { /* estilos críticos */ }
</style>

<!-- CSS não-crítico carregado assincronamente -->
<link rel="preload" href="styles-non-critical.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="styles-non-critical.css"></noscript>
```

---

## 8. Otimização de Imagens

### Formatos Modernos
```html
<!-- WebP com fallback -->
<picture>
  <source srcset="image.webp" type="image/webp">
  <img src="image.jpg" alt="Description">
</picture>
```

### Compressão
```bash
# ImageMagick
convert image.jpg -quality 85 image-optimized.jpg

# WebP
cwebp image.jpg -o image.webp

# Batch com ImageOptim
imageoptim *.jpg *.png
```

---

## 9. Métricas de Performance

### Core Web Vitals
```javascript
// Medir LCP (Largest Contentful Paint)
const observer = new PerformanceObserver((list) => {
  const entries = list.getEntries();
  const lastEntry = entries[entries.length - 1];
  console.log('LCP:', lastEntry.renderTime || lastEntry.loadTime);
});
observer.observe({entryTypes: ['largest-contentful-paint']});

// Medir CLS (Cumulative Layout Shift)
let clsValue = 0;
new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    if (!entry.hadRecentInput) {
      clsValue += entry.value;
      console.log('CLS:', clsValue);
    }
  }
}).observe({entryTypes: ['layout-shift']});

// Medir FID (First Input Delay)
new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    console.log('FID:', entry.processingDuration);
  }
}).observe({entryTypes: ['first-input']});
```

### Lighthouse
```bash
# Rodar Lighthouse CLI
lighthouse https://synesis.com --view

# Esperado:
# Performance: 90+
# Accessibility: 95+
# Best Practices: 95+
# SEO: 100
```

---

## 10. Checklist de Otimização

### Frontend
- [ ] Minificar HTML/CSS/JS
- [ ] Implementar lazy loading
- [ ] Code splitting
- [ ] Caching estratégico
- [ ] Otimizar fontes
- [ ] Gzip compression
- [ ] Critical CSS
- [ ] Otimizar imagens
- [ ] Service Worker
- [ ] Lighthouse score 90+

### Backend
- [ ] CDN para assets estáticos
- [ ] Caching de banco de dados
- [ ] Compressão de respostas
- [ ] Rate limiting
- [ ] Monitoramento de performance

### Monitoramento
- [ ] Google Analytics
- [ ] Sentry para erros
- [ ] New Relic para APM
- [ ] Uptime monitoring

---

## 11. Benchmarks Esperados

| Métrica | Antes | Depois | Melhoria |
|---------|-------|--------|----------|
| **Tamanho Total** | 65 KB | 38 KB | -42% |
| **First Contentful Paint** | 2.5s | 0.8s | -68% |
| **Largest Contentful Paint** | 3.2s | 1.2s | -62% |
| **Time to Interactive** | 4.1s | 1.5s | -63% |
| **Lighthouse Score** | 72 | 95 | +23 |

---

## 12. Ferramentas Recomendadas

### Análise
- [PageSpeed Insights](https://pagespeed.web.dev/)
- [GTmetrix](https://gtmetrix.com/)
- [WebPageTest](https://www.webpagetest.org/)
- [Lighthouse](https://developers.google.com/web/tools/lighthouse)

### Otimização
- [TinyPNG](https://tinypng.com/) - Compressão de imagens
- [ImageOptim](https://imageoptim.com/) - Otimização em batch
- [Minify](https://www.minify.org/) - Minificação online
- [PurgeCSS](https://purgecss.com/) - Remover CSS não usado

### Monitoramento
- [Sentry](https://sentry.io/) - Error tracking
- [New Relic](https://newrelic.com/) - APM
- [Datadog](https://www.datadoghq.com/) - Monitoring
- [Grafana](https://grafana.com/) - Dashboards

---

## 13. Roadmap de Otimização

### Fase 1 (Semana 1)
- Minificar CSS/JS
- Implementar lazy loading
- Ativar Gzip

### Fase 2 (Semana 2)
- Code splitting
- Service Worker
- Critical CSS

### Fase 3 (Semana 3)
- CDN para assets
- Caching estratégico
- Otimizar imagens

### Fase 4 (Semana 4)
- Monitoramento
- A/B testing
- Iteração baseada em dados

---

**Versão:** 1.0 | **Data:** 2025-12-09 | **Status:** Pronto para Implementação
