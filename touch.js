// Touch gestures and swipe support for SmartBank
class TouchGestures {
    constructor() {
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.touchEndX = 0;
        this.touchEndY = 0;
        this.swipeThreshold = 50;
        this.sidebar = null;
        this.init();
    }

    init() {
        // Wait for DOM to load
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupGestures());
        } else {
            this.setupGestures();
        }
    }

    setupGestures() {
        this.sidebar = document.querySelector('.sidebar');
        const main = document.querySelector('.main');
        
        if (!this.sidebar || !main) return;

        // Add touch event listeners
        main.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: true });
        main.addEventListener('touchend', (e) => this.handleTouchEnd(e), { passive: true });
        
        // Add swipe indicators
        this.addSwipeIndicators();
    }

    handleTouchStart(e) {
        this.touchStartX = e.changedTouches[0].screenX;
        this.touchStartY = e.changedTouches[0].screenY;
    }

    handleTouchEnd(e) {
        this.touchEndX = e.changedTouches[0].screenX;
        this.touchEndY = e.changedTouches[0].screenY;
        this.handleSwipe();
    }

    handleSwipe() {
        const deltaX = this.touchEndX - this.touchStartX;
        const deltaY = this.touchEndY - this.touchStartY;
        
        // Check if it's a horizontal swipe
        if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > this.swipeThreshold) {
            if (deltaX > 0) {
                // Swipe right - open sidebar
                this.openSidebar();
            } else {
                // Swipe left - close sidebar
                this.closeSidebar();
            }
        }
    }

    openSidebar() {
        if (this.sidebar && !this.sidebar.classList.contains('open')) {
            this.sidebar.classList.add('open');
            this.showSwipeIndicator('open');
        }
    }

    closeSidebar() {
        if (this.sidebar && this.sidebar.classList.contains('open')) {
            this.sidebar.classList.remove('open');
            this.showSwipeIndicator('close');
        }
    }

    addSwipeIndicators() {
        // Create swipe indicator element
        const indicator = document.createElement('div');
        indicator.id = 'swipe-indicator';
        indicator.style.cssText = `
            position: fixed;
            top: 50%;
            left: 20px;
            transform: translateY(-50%);
            background: rgba(245, 158, 11, 0.9);
            color: #111827;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: 600;
            opacity: 0;
            transition: opacity 0.3s ease;
            pointer-events: none;
            z-index: 1000;
        `;
        document.body.appendChild(indicator);
    }

    showSwipeIndicator(action) {
        const indicator = document.getElementById('swipe-indicator');
        if (!indicator) return;

        if (action === 'open') {
            indicator.textContent = 'Swipe right to open menu';
            indicator.style.left = '20px';
        } else {
            indicator.textContent = 'Swipe left to close menu';
            indicator.style.left = 'auto';
            indicator.style.right = '20px';
        }

        indicator.style.opacity = '1';
        setTimeout(() => {
            indicator.style.opacity = '0';
        }, 2000);
    }
}

// Initialize touch gestures
new TouchGestures();

// Add haptic feedback for mobile devices
class HapticFeedback {
    static light() {
        if (navigator.vibrate) {
            navigator.vibrate(10);
        }
    }

    static medium() {
        if (navigator.vibrate) {
            navigator.vibrate(25);
        }
    }

    static heavy() {
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    }

    static success() {
        if (navigator.vibrate) {
            navigator.vibrate([10, 50, 10]);
        }
    }

    static error() {
        if (navigator.vibrate) {
            navigator.vibrate([100, 50, 100]);
        }
    }
}

// Enhanced button interactions
document.addEventListener('DOMContentLoaded', () => {
    // Add touch feedback to buttons
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        button.addEventListener('touchstart', () => {
            button.style.transform = 'scale(0.95)';
            HapticFeedback.light();
        }, { passive: true });

        button.addEventListener('touchend', () => {
            button.style.transform = 'scale(1)';
            HapticFeedback.light();
        }, { passive: true });
    });

    // Add ripple effect to buttons
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.5);
                left: ${x}px;
                top: ${y}px;
                pointer-events: none;
                transform: scale(0);
                animation: ripple 0.6s ease-out;
            `;

            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);

            setTimeout(() => ripple.remove(), 600);
        });
    });
});

// Add ripple animation to CSS
const rippleCSS = `
@keyframes ripple {
    to {
        transform: scale(4);
        opacity: 0;
    }
}
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = rippleCSS;
document.head.appendChild(styleSheet);
