const COUNTER_ID = 110912532;

type GoalValue = string | number | boolean;
type GoalParams = Record<string, GoalValue>;

interface PapperAnalytics {
  track: (goal: string, params?: GoalParams) => void;
}

declare global {
  interface Window {
    ym?: (...args: unknown[]) => unknown;
    papperAnalytics?: PapperAnalytics;
  }
}

const initAnalytics = () => {
  const path = window.location.pathname;
  const articleMatch = path.match(/^\/articles\/([^/]+)\/?$/);
  const pageKind = articleMatch
    ? 'article'
    : path === '/'
      ? 'home'
      : path.startsWith('/search')
        ? 'search'
        : path.startsWith('/labs')
          ? 'labs'
          : path.startsWith('/categories')
            ? 'category'
            : path.startsWith('/tags')
              ? 'tag'
              : 'page';

  const pageParams: GoalParams = {
    page_path: path,
    page_kind: pageKind,
  };

  if (articleMatch) pageParams.article_slug = decodeURIComponent(articleMatch[1]);

  const track = (goal: string, params: GoalParams = {}) => {
    const payload = { ...pageParams, ...params };

    try {
      window.ym?.(COUNTER_ID, 'reachGoal', goal, payload);
    } catch (error) {
      if (import.meta.env.DEV) console.warn('Papper analytics goal was not queued', error);
    } finally {
      window.dispatchEvent(new CustomEvent('papper:goal', { detail: { goal, params: payload } }));
    }
  };

  window.papperAnalytics = { track };

  const sent = new Set<string>();
  const trackOnce = (key: string, goal: string, params: GoalParams = {}) => {
    if (sent.has(key)) return;
    sent.add(key);
    track(goal, params);
  };

  const placementFor = (element: Element) => {
    if (element.closest('.site-header')) return 'header';
    if (element.closest('.site-footer')) return 'footer';
    if (element.closest('.home-hero')) return 'hero';
    if (element.closest('.channel-cta')) return 'channel_cta';
    if (element.closest('.search-results')) return 'search_results';
    if (element.closest('.article-aside')) return 'article_aside';
    if (element.closest('.article-content')) return 'article_content';
    if (element.closest('.related')) return 'related';
    if (element.closest('.article-card')) return 'article_card';
    if (element.closest('.taxonomy')) return 'taxonomy';
    if (element.closest('.lab-list')) return 'lab_list';
    return 'content';
  };

  const linkParams = (anchor: HTMLAnchorElement): GoalParams => {
    const url = new URL(anchor.href, window.location.href);
    return {
      placement: placementFor(anchor),
      target_host: url.hostname,
      target_path: `${url.pathname}${url.hash}`,
    };
  };

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;

    const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
    if (!anchor) return;

    const url = new URL(anchor.href, window.location.href);
    const params = linkParams(anchor);

    if (url.hostname === 't.me' && url.pathname.startsWith('/share/')) {
      track('article_share', { ...params, telegram_target: 'share' });
      return;
    }

    if (url.hostname === 't.me' && url.pathname.startsWith('/losvprode')) {
      const telegramTarget = url.pathname.replace(/\/$/, '').split('/').length > 2 ? 'post' : 'channel';
      track('telegram_open', { ...params, telegram_target: telegramTarget });
      return;
    }

    if (anchor.closest('.demo-block__source')) {
      track('demo_source_open', params);
      return;
    }

    if (anchor.closest('.demo-block')) {
      track('demo_open', params);
      return;
    }

    if (anchor.closest('.article-aside nav')) {
      track('toc_click', { ...params, heading_id: url.hash.slice(1) || 'unknown' });
      return;
    }

    if (anchor.closest('.search-results')) {
      track('search_result_open', params);
      return;
    }

    if (anchor.closest('.related')) {
      track('related_open', params);
      return;
    }

    if (url.origin === window.location.origin && url.pathname === '/search/') {
      track('search_open', params);
      return;
    }

    if (url.origin === window.location.origin && url.pathname === '/rss.xml') {
      track('rss_open', params);
      return;
    }

    if (url.origin === window.location.origin && url.pathname.startsWith('/categories/')) {
      track('category_open', params);
      return;
    }

    if (url.origin === window.location.origin && url.pathname.startsWith('/tags/')) {
      track('tag_open', params);
      return;
    }

    if (url.origin === window.location.origin && /^\/articles\/[^/]+\/?$/.test(url.pathname)) {
      track('article_select', params);
      return;
    }

    if (url.origin !== window.location.origin) {
      track('external_open', params);
      return;
    }

    if (anchor.closest('.site-header, .site-footer')) {
      track('nav_click', params);
    }
  });

  const searchInput = document.querySelector<HTMLInputElement>('#search');
  if (searchInput) {
    let searchTimer = 0;
    searchInput.addEventListener('input', () => {
      window.clearTimeout(searchTimer);
      const queryLength = searchInput.value.trim().length;
      if (queryLength < 2) return;

      searchTimer = window.setTimeout(() => {
        const resultsCount = document.querySelectorAll('[data-results] > a').length;
        const params = {
          query_length: queryLength,
          results_count: resultsCount,
          has_results: resultsCount > 0,
        };
        track('search_use', params);
        if (resultsCount === 0) track('search_empty', params);
      }, 900);
    });
  }

  const articleContent = document.querySelector<HTMLElement>('.article-content');
  if (!articleContent) return;

  trackOnce('article-open', 'article_open');

  document.addEventListener('copy', () => {
    const selection = window.getSelection();
    const anchorNode = selection?.anchorNode;
    if (!selection || selection.isCollapsed || !anchorNode || !articleContent.contains(anchorNode)) return;

    const rangeNode = selection.rangeCount > 0 ? selection.getRangeAt(0).commonAncestorContainer : anchorNode;
    const rangeElement = rangeNode.nodeType === Node.ELEMENT_NODE ? rangeNode as Element : rangeNode.parentElement;
    const contentType = rangeElement?.closest('pre, code') ? 'code' : 'text';
    trackOnce(`content-copy-${contentType}`, 'content_copy', { content_type: contentType });
  });

  const demo = document.querySelector<HTMLElement>('.article-page .demo-block');
  if (demo && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.5)) return;
      trackOnce('demo-view', 'demo_view');
      observer.disconnect();
    }, { threshold: 0.5 });
    observer.observe(demo);
  }

  let maxDepth = 0;
  let visibleSeconds = 0;

  const maybeTrackEngagement = () => {
    if (visibleSeconds >= 45 && maxDepth >= 0.5) {
      trackOnce('article-engaged', 'article_engaged', {
        visible_seconds: visibleSeconds,
        max_depth: Math.round(maxDepth * 100),
      });
    }
  };

  const updateReadingDepth = () => {
    const rect = articleContent.getBoundingClientRect();
    const contentTop = window.scrollY + rect.top;
    const viewportBottom = window.scrollY + window.innerHeight;
    const depth = Math.min(1, Math.max(0, (viewportBottom - contentTop) / Math.max(rect.height, 1)));
    maxDepth = Math.max(maxDepth, depth);

    if (maxDepth >= 0.25) trackOnce('article-depth-25', 'article_depth_25', { depth: 25 });
    if (maxDepth >= 0.5) trackOnce('article-depth-50', 'article_depth_50', { depth: 50 });
    if (maxDepth >= 0.75) trackOnce('article-depth-75', 'article_depth_75', { depth: 75 });
    if (maxDepth >= 0.9) trackOnce('article-complete', 'article_complete', { depth: 90 });
    maybeTrackEngagement();
  };

  window.addEventListener('scroll', updateReadingDepth, { passive: true });
  window.addEventListener('resize', updateReadingDepth, { passive: true });
  updateReadingDepth();

  const readingTimer = window.setInterval(() => {
    if (!document.hidden) visibleSeconds += 1;

    if (visibleSeconds >= 15) trackOnce('article-time-15', 'article_time_15', { seconds: 15 });
    if (visibleSeconds >= 60) trackOnce('article-time-60', 'article_time_60', { seconds: 60 });
    if (visibleSeconds >= 180) {
      trackOnce('article-time-180', 'article_time_180', { seconds: 180 });
      window.clearInterval(readingTimer);
    }

    maybeTrackEngagement();
  }, 1000);
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAnalytics, { once: true });
} else {
  initAnalytics();
}

export {};
