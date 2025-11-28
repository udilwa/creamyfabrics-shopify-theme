/**
 * Performance Optimization Module for Shopify Theme
 * Handles lazy loading, image optimization, and resource management
 */

class PerformanceOptimizer {
  constructor() {
    this.init();
  }

  init() {
    this.setupLazyLoading();
    this.setupImageOptimization();
    this.setupResourceHints();
    this.setupPreloading();
    this.setupIntersectionObserver();
  }

  /**
   * Setup lazy loading for images with fallback support
   */
  setupLazyLoading() {
    // Check for native lazy loading support
    const supportsNativeLazyLoading = 'loading' in HTMLImageElement.prototype;

    if (supportsNativeLazyLoading) {
      // Use native lazy loading
      const images = document.querySelectorAll('img[data-src]');
      images.forEach(img => {
        img.src = img.dataset.src;
        img.srcset = img.dataset.srcset || '';
        img.loading = 'lazy';
        img.classList.add('lazyloaded');
      });
    } else {
      // Fallback to Intersection Observer
      this.setupIntersectionObserver();
    }

    // Setup background image lazy loading
    const bgElements = document.querySelectorAll('[data-bg]');
    bgElements.forEach(element => {
      this.loadBackgroundImage(element);
    });
  }

  /**
   * Setup Intersection Observer for lazy loading
   */
  setupIntersectionObserver() {
    if (!('IntersectionObserver' in window)) {
      // Fallback: load all images immediately
      this.loadAllImages();
      return;
    }

    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const element = entry.target;
          
          if (element.tagName === 'IMG') {
            this.loadImage(element);
          } else if (element.dataset.bg) {
            this.loadBackgroundImage(element);
          }
          
          observer.unobserve(element);
        }
      });
    }, {
      rootMargin: '50px 0px',
      threshold: 0.01
    });

    // Observe images with data-src
    const lazyImages = document.querySelectorAll('img[data-src]');
    lazyImages.forEach(img => imageObserver.observe(img));

    // Observe elements with data-bg
    const lazyBackgrounds = document.querySelectorAll('[data-bg]');
    lazyBackgrounds.forEach(element => imageObserver.observe(element));
  }

  /**
   * Load individual image
   */
  loadImage(img) {
    if (img.dataset.src) {
      const tempImg = new Image();
      tempImg.onload = () => {
        img.src = img.dataset.src;
        if (img.dataset.srcset) {
          img.srcset = img.dataset.srcset;
        }
        img.classList.add('lazyloaded');
        img.classList.remove('lazyload');
        
        // Trigger custom event
        img.dispatchEvent(new CustomEvent('lazyloaded', { detail: img }));
      };
      tempImg.src = img.dataset.src;
    }
  }

  /**
   * Load background image
   */
  loadBackgroundImage(element) {
    if (element.dataset.bg) {
      const tempImg = new Image();
      tempImg.onload = () => {
        element.style.backgroundImage = `url(${element.dataset.bg})`;
        element.classList.add('lazyloaded');
        element.classList.remove('lazyload');
        
        // Trigger custom event
        element.dispatchEvent(new CustomEvent('lazyloaded', { detail: element }));
      };
      tempImg.src = element.dataset.bg;
    }
  }

  /**
   * Load all images immediately (fallback)
   */
  loadAllImages() {
    const images = document.querySelectorAll('img[data-src]');
    images.forEach(img => this.loadImage(img));
    
    const bgElements = document.querySelectorAll('[data-bg]');
    bgElements.forEach(element => this.loadBackgroundImage(element));
  }

  /**
   * Setup image optimization with WebP support detection
   */
  setupImageOptimization() {
    // Check for WebP support
    this.supportsWebP().then(supported => {
      if (supported) {
        this.optimizeImagesForWebP();
      }
    });

    // Setup responsive images
    this.setupResponsiveImages();
  }

  /**
   * Check if browser supports WebP
   */
  supportsWebP() {
    return new Promise(resolve => {
      const webP = new Image();
      webP.onload = webP.onerror = () => {
        resolve(webP.height === 2);
      };
      webP.src = 'data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA';
    });
  }

  /**
   * Optimize images for WebP
   */
  optimizeImagesForWebP() {
    const images = document.querySelectorAll('img[data-webp]');
    images.forEach(img => {
      if (img.dataset.webp) {
        const originalSrc = img.src;
        const originalSrcset = img.srcset;
        
        img.src = img.dataset.webp;
        if (img.dataset.webpSrcset) {
          img.srcset = img.dataset.webpSrcset;
        }
        
        // Fallback on error
        img.onerror = () => {
          img.src = originalSrc;
          img.srcset = originalSrcset;
        };
      }
    });
  }

  /**
   * Setup responsive images with srcset and sizes
   */
  setupResponsiveImages() {
    const images = document.querySelectorAll('img[data-responsive]');
    images.forEach(img => {
      if (img.dataset.srcset && img.dataset.sizes) {
        img.srcset = img.dataset.srcset;
        img.sizes = img.dataset.sizes;
      }
    });
  }

  /**
   * Setup resource hints (preconnect, dns-prefetch, preload)
   */
  setupResourceHints() {
    // Preconnect to external domains
    const externalDomains = [
      'https://fonts.googleapis.com',
      'https://fonts.gstatic.com',
      'https://cdn.shopify.com'
    ];

    externalDomains.forEach(domain => {
      this.addResourceHint(domain, 'preconnect');
    });

    // DNS prefetch for analytics and other third-party services
    const dnsPrefetchDomains = [
      'https://www.google-analytics.com',
      'https://connect.facebook.net'
    ];

    dnsPrefetchDomains.forEach(domain => {
      this.addResourceHint(domain, 'dns-prefetch');
    });
  }

  /**
   * Add resource hint to head
   */
  addResourceHint(href, rel) {
    const link = document.createElement('link');
    link.rel = rel;
    link.href = href;
    document.head.appendChild(link);
  }

  /**
   * Setup preloading for critical resources
   */
  setupPreloading() {
    // Preload critical images
    const criticalImages = document.querySelectorAll('img[data-critical]');
    criticalImages.forEach(img => {
      if (img.dataset.src) {
        this.addPreloadResource(img.dataset.src, 'image');
      }
    });

    // Preload critical fonts
    const criticalFonts = [
      'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'
    ];

    criticalFonts.forEach(font => {
      this.addPreloadResource(font, 'style');
    });
  }

  /**
   * Add preload resource
   */
  addPreloadResource(href, as) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.href = href;
    link.as = as;
    document.head.appendChild(link);
  }

  /**
   * Setup performance monitoring
   */
  setupPerformanceMonitoring() {
    if ('PerformanceObserver' in window) {
      // Monitor Largest Contentful Paint
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        console.log('LCP:', lastEntry.startTime);
      });
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

      // Monitor First Input Delay
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          console.log('FID:', entry.processingStart - entry.startTime);
        });
      });
      fidObserver.observe({ entryTypes: ['first-input'] });

      // Monitor Cumulative Layout Shift
      const clsObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (!entry.hadRecentInput) {
            console.log('CLS:', entry.value);
          }
        });
      });
      clsObserver.observe({ entryTypes: ['layout-shift'] });
    }
  }

  /**
   * Debounce function for performance
   */
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  /**
   * Throttle function for performance
   */
  throttle(func, limit) {
    let inThrottle;
    return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }
}

// Initialize performance optimizer when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new PerformanceOptimizer();
  });
} else {
  new PerformanceOptimizer();
}

// Export for use in other scripts
window.PerformanceOptimizer = PerformanceOptimizer;