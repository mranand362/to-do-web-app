// src/hooks/useAnalytics.js
import { useEffect, useRef } from "react";

class AnalyticsService {
  constructor() {
    this.endpoint = "/api/analytics";
    this.isDev = import.meta.env.DEV;
  }

  trackPageView(pageName) {
    // Google Analytics 4
    if (typeof window !== "undefined" && window.gtag && !this.isDev) {
      window.gtag("config", import.meta.env.VITE_GA_ID, {
        page_path: pageName,
        page_title: pageName,
      });
    }

    // Custom analytics endpoint
    this.sendToEndpoint({
      type: "page_view",
      page: pageName,
      timestamp: Date.now(),
      url: window.location.href,
      referrer: document.referrer,
    });
  }

  trackEvent(event) {
    if (typeof window !== "undefined" && window.gtag && !this.isDev) {
      window.gtag("event", event.action, {
        event_category: event.category,
        event_label: event.label,
        value: event.value,
      });
    }

    this.sendToEndpoint({
      type: "event",
      ...event,
      timestamp: Date.now(),
    });
  }

  sendToEndpoint(data) {
    // Don't send in development
    if (this.isDev) return;
    
    // Use sendBeacon for better performance on unload
    const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
    
    if (navigator.sendBeacon) {
      navigator.sendBeacon(this.endpoint, blob);
    } else {
      fetch(this.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        keepalive: true,
      }).catch(() => {});
    }
  }
}

// Singleton instance
const analyticsService = new AnalyticsService();

export const useAnalytics = (pageName) => {
  const hasTracked = useRef(false);

  useEffect(() => {
    if (!hasTracked.current) {
      analyticsService.trackPageView(pageName);
      hasTracked.current = true;
    }
  }, [pageName]);

  return {
    trackEvent: analyticsService.trackEvent.bind(analyticsService),
    trackPageView: analyticsService.trackPageView.bind(analyticsService),
  };
};