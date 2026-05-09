// Performance optimization and lazy loading for SmartBank
class PerformanceOptimizer {
    constructor() {
        this.init();
    }

    init() {
        this.setupLazyLoading();
        this.setupIntersectionObserver();
        this.setupResourceHints();
        this.optimizeImages();
        this.setupVirtualScrolling();
        this.setupDebouncing();
    }

    // Lazy loading for images and content
    setupLazyLoading() {
        const lazyImages = document.querySelectorAll('img[data-src]');
        const lazySections = document.querySelectorAll('.section[data-lazy]');

        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });

        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const section = entry.target;
                    section.classList.add('loaded');
                    sectionObserver.unobserve(section);
                }
            });
        });

        lazyImages.forEach(img => imageObserver.observe(img));
        lazySections.forEach(section => sectionObserver.observe(section));
    }

    // Intersection Observer for animations
    setupIntersectionObserver() {
        const animatedElements = document.querySelectorAll('.card, .panel');

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        animatedElements.forEach(el => observer.observe(el));
    }

    // Resource hints for better loading
    setupResourceHints() {
        // Preload critical resources
        const criticalResources = [
            'https://cdn.jsdelivr.net/npm/chart.js',
            'style.css',
            'app.js'
        ];

        criticalResources.forEach(resource => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.href = resource;
            
            if (resource.endsWith('.css')) {
                link.as = 'style';
            } else if (resource.endsWith('.js')) {
                link.as = 'script';
            }
            
            document.head.appendChild(link);
        });

        // DNS prefetch for external domains
        const externalDomains = [
            'https://cdn.jsdelivr.net'
        ];

        externalDomains.forEach(domain => {
            const link = document.createElement('link');
            link.rel = 'dns-prefetch';
            link.href = domain;
            document.head.appendChild(link);
        });
    }

    // Optimize images and media
    optimizeImages() {
        const images = document.querySelectorAll('img');
        
        images.forEach(img => {
            // Add loading="lazy" to images
            if (!img.hasAttribute('loading')) {
                img.loading = 'lazy';
            }

            // Add error handling
            img.addEventListener('error', () => {
                img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjZTJlOGYwIi8+CjxwYXRoIGQ9Ik0yMCAxNkMxNy44IDE2IDE2IDE3LjggMTYgMjBDMTYgMjIuMiAxNy44IDI0IDIwIDI0QzIyLjIgMjQgMjQgMjIuMiAyNCAyMEMyNCAxNy44IDIyLjIgMTYgMjAgMTZaIiBmaWxsPSIjOTNhM2FmIi8+Cjwvc3ZnPg==';
            });
        });
    }

    // Virtual scrolling for large lists
    setupVirtualScrolling() {
        const largeLists = document.querySelectorAll('.accounts-list, .history-list');
        
        largeLists.forEach(list => {
            if (list.children.length > 50) {
                this.createVirtualScroll(list);
            }
        });
    }

    createVirtualScroll(container) {
        const itemHeight = 60;
        const visibleItems = Math.ceil(container.clientHeight / itemHeight);
        const totalItems = container.children.length;
        
        container.style.height = `${visibleItems * itemHeight}px`;
        container.style.overflow = 'auto';
        
        const viewport = document.createElement('div');
        viewport.style.height = `${totalItems * itemHeight}px`;
        viewport.style.position = 'relative';
        
        container.parentNode.insertBefore(viewport, container);
        container.remove();
        
        // Implementation would continue with actual virtual scrolling logic
    }

    // Debounce functions for better performance
    setupDebouncing() {
        // Debounce search inputs
        const searchInputs = document.querySelectorAll('input[type="search"]');
        
        searchInputs.forEach(input => {
            let timeout;
            input.addEventListener('input', (e) => {
                clearTimeout(timeout);
                timeout = setTimeout(() => {
                    this.handleSearch(e.target.value);
                }, 300);
            });
        });

        // Debounce resize events
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                this.handleResize();
            }, 250);
        });
    }

    handleSearch(query) {
        // Implement search functionality
        console.log('Searching:', query);
    }

    handleResize() {
        // Handle responsive adjustments
        this.adjustLayoutForScreenSize();
    }

    adjustLayoutForScreenSize() {
        const width = window.innerWidth;
        
        if (width < 768) {
            document.body.classList.add('mobile-view');
        } else {
            document.body.classList.remove('mobile-view');
        }
    }

    // Cache API responses
    async cacheResponse(url, data) {
        if ('caches' in window) {
            const cache = await caches.open('smartbank-api-cache');
            const response = new Response(JSON.stringify(data));
            await cache.put(url, response);
        }
    }

    async getCachedResponse(url) {
        if ('caches' in window) {
            const cache = await caches.open('smartbank-api-cache');
            const response = await cache.match(url);
            return response ? await response.json() : null;
        }
        return null;
    }
}

// Web Worker for heavy computations
class WorkerManager {
    constructor() {
        this.worker = null;
        this.initWorker();
    }

    initWorker() {
        const workerCode = `
            self.onmessage = function(e) {
                const { type, data } = e.data;
                
                switch(type) {
                    case 'calculateInterest':
                        const result = calculateCompoundInterest(data.principal, data.rate, data.time);
                        self.postMessage({ type: 'interestResult', data: result });
                        break;
                    
                    case 'processTransactions':
                        const processed = processLargeDataset(data);
                        self.postMessage({ type: 'transactionsProcessed', data: processed });
                        break;
                }
            };
            
            function calculateCompoundInterest(principal, rate, time) {
                return principal * Math.pow(1 + rate/100, time);
            }
            
            function processLargeDataset(data) {
                // Process large datasets without blocking UI
                return data.map(item => ({
                    ...item,
                    processed: true,
                    timestamp: Date.now()
                }));
            }
        `;

        const blob = new Blob([workerCode], { type: 'application/javascript' });
        this.worker = new Worker(URL.createObjectURL(blob));
    }

    calculateInterest(principal, rate, time) {
        return new Promise((resolve) => {
            this.worker.onmessage = (e) => {
                if (e.data.type === 'interestResult') {
                    resolve(e.data.data);
                }
            };
            
            this.worker.postMessage({
                type: 'calculateInterest',
                data: { principal, rate, time }
            });
        });
    }

    processTransactions(transactions) {
        return new Promise((resolve) => {
            this.worker.onmessage = (e) => {
                if (e.data.type === 'transactionsProcessed') {
                    resolve(e.data.data);
                }
            };
            
            this.worker.postMessage({
                type: 'processTransactions',
                data: transactions
            });
        });
    }
}

// Initialize performance optimizations
const performanceOptimizer = new PerformanceOptimizer();
const workerManager = new WorkerManager();

// Export for use in other modules
window.SmartBankPerformance = {
    PerformanceOptimizer,
    WorkerManager,
    performanceOptimizer,
    workerManager
};
