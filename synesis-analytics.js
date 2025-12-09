/**
 * Synesis Analytics & Tracking System
 * Sistema completo de rastreamento de eventos, conversões e comportamento de usuários
 */

class SynesisAnalytics {
  constructor(config = {}) {
    this.config = {
      enableLocalStorage: true,
      enableConsoleLog: true,
      enableServerSync: false,
      serverEndpoint: config.serverEndpoint || '/api/analytics',
      sessionId: this.generateSessionId(),
      userId: config.userId || null,
      ...config
    };

    this.events = [];
    this.sessionStart = Date.now();
    this.pageViews = 0;
    this.conversions = 0;
    this.scrollDepth = 0;
    this.timeOnPage = 0;

    this.initializeTracking();
  }

  generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  initializeTracking() {
    // Track page load
    window.addEventListener('load', () => this.trackPageLoad());

    // Track scroll depth
    window.addEventListener('scroll', () => this.trackScrollDepth());

    // Track time on page
    setInterval(() => {
      this.timeOnPage = Math.floor((Date.now() - this.sessionStart) / 1000);
    }, 1000);

    // Track before unload
    window.addEventListener('beforeunload', () => this.trackSessionEnd());

    // Intercept clicks
    document.addEventListener('click', (e) => this.trackClick(e));

    // Intercept form submissions
    document.addEventListener('submit', (e) => this.trackFormSubmit(e));

    // Intercept link clicks
    document.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') {
        this.trackLinkClick(e.target.href);
      }
    });

    this.log('✅ Analytics initialized', { sessionId: this.config.sessionId });
  }

  trackPageLoad() {
    this.pageViews++;
    const event = {
      type: 'page_load',
      url: window.location.href,
      title: document.title,
      referrer: document.referrer,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString()
    };
    this.recordEvent(event);
  }

  trackScrollDepth() {
    const scrollPercent = Math.round(
      (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
    );

    if (scrollPercent > this.scrollDepth) {
      this.scrollDepth = scrollPercent;

      if (scrollPercent % 25 === 0) {
        const event = {
          type: 'scroll_depth',
          depth: scrollPercent,
          timestamp: new Date().toISOString()
        };
        this.recordEvent(event);
      }
    }
  }

  trackClick(e) {
    const target = e.target.closest('[data-event]');
    if (!target) return;

    const eventName = target.getAttribute('data-event');
    const event = {
      type: 'click',
      eventName,
      element: target.tagName,
      text: target.textContent.substring(0, 100),
      timestamp: new Date().toISOString()
    };
    this.recordEvent(event);
  }

  trackFormSubmit(e) {
    const form = e.target;
    const event = {
      type: 'form_submit',
      formId: form.id || 'unknown',
      formName: form.name || 'unknown',
      fieldCount: form.elements.length,
      timestamp: new Date().toISOString()
    };
    this.recordEvent(event);
  }

  trackLinkClick(href) {
    const event = {
      type: 'link_click',
      href,
      isExternal: !href.includes(window.location.hostname),
      timestamp: new Date().toISOString()
    };
    this.recordEvent(event);
  }

  trackSessionEnd() {
    const event = {
      type: 'session_end',
      duration: this.timeOnPage,
      pageViews: this.pageViews,
      conversions: this.conversions,
      scrollDepth: this.scrollDepth,
      timestamp: new Date().toISOString()
    };
    this.recordEvent(event);
  }

  trackConversion(conversionType, value = null) {
    this.conversions++;
    const event = {
      type: 'conversion',
      conversionType,
      value,
      timestamp: new Date().toISOString()
    };
    this.recordEvent(event);
    this.log(`💰 Conversion tracked: ${conversionType}`, { value });
  }

  trackCTAClick(ctaName, tier) {
    const event = {
      type: 'cta_click',
      ctaName,
      tier,
      timestamp: new Date().toISOString()
    };
    this.recordEvent(event);
    this.trackConversion('cta_click', tier);
  }

  trackDemandSelect(demand) {
    const event = {
      type: 'demand_select',
      demand,
      timestamp: new Date().toISOString()
    };
    this.recordEvent(event);
  }

  trackFAQToggle(question) {
    const event = {
      type: 'faq_toggle',
      question: question.substring(0, 100),
      timestamp: new Date().toISOString()
    };
    this.recordEvent(event);
  }

  trackBriefingSubmit(briefingData) {
    const event = {
      type: 'briefing_submit',
      demand: briefingData.demand,
      textLength: briefingData.text?.length || 0,
      timestamp: new Date().toISOString()
    };
    this.recordEvent(event);
    this.trackConversion('briefing_submit');
  }

  recordEvent(event) {
    const fullEvent = {
      ...event,
      sessionId: this.config.sessionId,
      userId: this.config.userId,
      timestamp: event.timestamp || new Date().toISOString()
    };

    this.events.push(fullEvent);

    if (this.config.enableLocalStorage) {
      this.saveToLocalStorage(fullEvent);
    }

    if (this.config.enableServerSync) {
      this.syncToServer(fullEvent);
    }

    this.log(`📊 Event recorded: ${event.type}`, fullEvent);
  }

  saveToLocalStorage(event) {
    try {
      const key = `synesis_event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem(key, JSON.stringify(event));
    } catch (error) {
      console.warn('⚠️ LocalStorage full or unavailable', error);
    }
  }

  async syncToServer(event) {
    try {
      const response = await fetch(this.config.serverEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event)
      });

      if (!response.ok) {
        console.warn('⚠️ Server sync failed', response.status);
      }
    } catch (error) {
      console.warn('⚠️ Server sync error', error);
    }
  }

  getSessionSummary() {
    return {
      sessionId: this.config.sessionId,
      duration: this.timeOnPage,
      pageViews: this.pageViews,
      conversions: this.conversions,
      scrollDepth: this.scrollDepth,
      eventCount: this.events.length,
      startTime: new Date(this.sessionStart).toISOString(),
      endTime: new Date().toISOString()
    };
  }

  getEventsByType(type) {
    return this.events.filter(event => event.type === type);
  }

  getConversionRate() {
    return this.pageViews > 0 ? (this.conversions / this.pageViews * 100).toFixed(2) : 0;
  }

  exportEvents() {
    return {
      sessionSummary: this.getSessionSummary(),
      events: this.events,
      conversionRate: this.getConversionRate()
    };
  }

  log(message, data = {}) {
    if (this.config.enableConsoleLog) {
      console.log(`🔍 [Synesis Analytics] ${message}`, data);
    }
  }
}

// Initialize analytics globally
const synesisAnalytics = new SynesisAnalytics({
  enableLocalStorage: true,
  enableConsoleLog: true,
  enableServerSync: false // Ativar quando tiver backend
});

// Export para uso em outros scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SynesisAnalytics;
}

console.log('✅ Synesis Analytics loaded');
