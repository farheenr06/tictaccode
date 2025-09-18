// Main application initialization and global utilities
class STEMLearningApp {
    constructor() {
        this.version = '1.0.0';
        this.isOnline = navigator.onLine;
        this.init();
    }

    init() {
        this.setupGlobalEventListeners();
        this.initializeLanguageManager();
        this.setupOfflineHandling();
        this.setupAccessibility();
        this.addGlobalStyles();
        this.initializeServiceWorker();
    }

    setupGlobalEventListeners() {
        // Global click handler for closing dropdowns
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.language-toggle')) {
                document.querySelectorAll('.lang-dropdown').forEach(dropdown => {
                    dropdown.classList.add('hidden');
                });
            }
        });

        // Global ESC key handler for closing modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const activeModal = document.querySelector('.modal.active');
                if (activeModal) {
                    activeModal.classList.remove('active');
                    setTimeout(() => {
                        activeModal.style.display = 'none';
                    }, 300);
                }
            }
        });

        // Handle browser back button
        window.addEventListener('popstate', (e) => {
            // Handle navigation state changes
            this.handleNavigation();
        });

        // Online/offline status handling
        window.addEventListener('online', () => {
            this.handleConnectionChange(true);
        });

        window.addEventListener('offline', () => {
            this.handleConnectionChange(false);
        });
    }

    initializeLanguageManager() {
        // Initialize language management
        if (typeof LanguageManager !== 'undefined') {
            window.languageManager = new LanguageManager();
        }
    }

    setupOfflineHandling() {
        // Cache critical resources for offline use
        if ('serviceWorker' in navigator) {
            this.registerServiceWorker();
        }

        // Handle offline data storage
        this.setupOfflineStorage();
    }

    async registerServiceWorker() {
        try {
            // Note: In a real application, you'd create a service-worker.js file
            console.log('Service Worker would be registered here for offline functionality');
        } catch (error) {
            console.log('Service Worker registration failed:', error);
        }
    }

    initializeServiceWorker() {
        // Register service worker for offline functionality
        if ('serviceWorker' in navigator && 'caches' in window) {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('SW registered: ', registration);
                })
                .catch(registrationError => {
                    console.log('SW registration failed: ', registrationError);
                });
        }
    }

    setupOfflineStorage() {
        // Setup IndexedDB or localStorage for offline data
        this.initializeOfflineDB();
    }

    initializeOfflineDB() {
        // In a real app, this would set up IndexedDB
        const offlineData = {
            userProgress: JSON.parse(localStorage.getItem('offlineUserProgress') || '{}'),
            gameStates: JSON.parse(localStorage.getItem('offlineGameStates') || '{}'),
            achievements: JSON.parse(localStorage.getItem('offlineAchievements') || '[]')
        };
        
        // Store reference for other components to use
        window.offlineData = offlineData;
    }

    handleConnectionChange(isOnline) {
        this.isOnline = isOnline;
        
        if (isOnline) {
            this.handleOnline();
        } else {
            this.handleOffline();
        }
    }

    handleOnline() {
        // Remove offline indicators
        document.querySelectorAll('.offline-indicator').forEach(indicator => {
            indicator.remove();
        });

        // Sync offline data
        this.syncOfflineData();

        // Show connection restored message
        this.showConnectionMessage('Connection restored! Syncing data...', 'success');
    }

    handleOffline() {
        // Show offline indicator
        this.showOfflineIndicator();
        
        // Switch to offline mode
        this.enableOfflineMode();
    }

    showOfflineIndicator() {
        // Don't show multiple indicators
        if (document.querySelector('.offline-indicator')) return;

        const indicator = document.createElement('div');
        indicator.className = 'offline-indicator';
        indicator.innerHTML = `
            <div class="offline-content">
                <i class="fas fa-wifi-slash"></i>
                <span>You're offline. Changes will be saved locally and synced when connection is restored.</span>
                <button onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        // Add styles
        indicator.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 20px;
            right: 20px;
            background: linear-gradient(135deg, #374151, #4b5563);
            color: white;
            border-radius: 12px;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
            z-index: 9999;
            animation: slideInUp 0.4s ease-out;
        `;

        // Style the content
        const contentStyles = `
            .offline-content {
                display: flex;
                align-items: center;
                padding: 16px;
                gap: 12px;
            }
            .offline-content i:first-child {
                font-size: 20px;
                color: #fbbf24;
            }
            .offline-content span {
                flex: 1;
                font-size: 14px;
                line-height: 1.4;
            }
            .offline-content button {
                background: none;
                border: none;
                color: white;
                cursor: pointer;
                padding: 4px;
                border-radius: 4px;
                transition: background-color 0.2s;
            }
            .offline-content button:hover {
                background: rgba(255, 255, 255, 0.1);
            }
        `;

        // Add styles to document
        if (!document.getElementById('offline-styles')) {
            const styleSheet = document.createElement('style');
            styleSheet.id = 'offline-styles';
            styleSheet.textContent = contentStyles;
            document.head.appendChild(styleSheet);
        }

        document.body.appendChild(indicator);
    }

    enableOfflineMode() {
        // Enable offline functionality
        document.body.classList.add('offline-mode');
        
        // Store offline mode state
        localStorage.setItem('offlineMode', 'true');
    }

    async syncOfflineData() {
        const offlineData = this.getOfflineData();
        
        if (Object.keys(offlineData).length === 0) return;

        try {
            // Simulate API sync
            console.log('Syncing offline data...', offlineData);
            
            // In a real app, you would send this data to your backend
            await this.simulateSync(offlineData);
            
            // Clear offline data after successful sync
            this.clearOfflineData();
            
            // Show success message
            this.showConnectionMessage('Data synchronized successfully!', 'success');
        } catch (error) {
            console.error('Sync failed:', error);
            this.showConnectionMessage('Sync failed. Will retry later.', 'error');
        }
    }

    getOfflineData() {
        return {
            progress: JSON.parse(localStorage.getItem('offlineUserProgress') || '{}'),
            gameStates: JSON.parse(localStorage.getItem('offlineGameStates') || '{}'),
            achievements: JSON.parse(localStorage.getItem('offlineAchievements') || '[]'),
            timestamp: new Date().toISOString()
        };
    }

    clearOfflineData() {
        localStorage.removeItem('offlineUserProgress');
        localStorage.removeItem('offlineGameStates');
        localStorage.removeItem('offlineAchievements');
        localStorage.removeItem('offlineMode');
        document.body.classList.remove('offline-mode');
    }

    async simulateSync(data) {
        // Simulate network delay
        return new Promise((resolve) => {
            setTimeout(resolve, 1500);
        });
    }

    showConnectionMessage(message, type) {
        const notification = document.createElement('div');
        notification.className = `connection-message ${type}`;
        notification.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'}"></i>
            <span>${message}</span>
        `;
        
        const bgColor = type === 'success' ? '#10b981' : '#f59e0b';
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${bgColor};
            color: white;
            padding: 12px 16px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 14px;
            font-weight: 500;
            z-index: 10000;
            animation: slideInRight 0.3s ease-out;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 4000);
    }

    setupAccessibility() {
        // Add keyboard navigation support
        this.setupKeyboardNavigation();
        
        // Setup screen reader support
        this.setupScreenReaderSupport();
        
        // Add focus indicators
        this.addFocusIndicators();
    }

    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            // Tab navigation enhancements
            if (e.key === 'Tab') {
                this.handleTabNavigation(e);
            }
            
            // Enter key for button activation
            if (e.key === 'Enter') {
                const focusedElement = document.activeElement;
                if (focusedElement && focusedElement.classList.contains('tab-btn')) {
                    focusedElement.click();
                }
            }
        });
    }

    setupScreenReaderSupport() {
        // Add ARIA labels where needed
        document.querySelectorAll('button:not([aria-label])').forEach(button => {
            const text = button.textContent.trim();
            if (text) {
                button.setAttribute('aria-label', text);
            }
        });

        // Add ARIA roles
        document.querySelectorAll('.modal').forEach(modal => {
            modal.setAttribute('role', 'dialog');
            modal.setAttribute('aria-modal', 'true');
        });
    }

    addFocusIndicators() {
        // Add high-contrast focus indicators for accessibility
        const focusStyle = document.createElement('style');
        focusStyle.textContent = `
            .focus-visible,
            *:focus-visible {
                outline: 3px solid #3b82f6 !important;
                outline-offset: 2px !important;
            }
            
            .modal:focus-visible {
                outline: none !important;
            }
            
            .modal .modal-content:focus-visible {
                outline: 3px solid #3b82f6 !important;
                outline-offset: -3px !important;
            }
        `;
        document.head.appendChild(focusStyle);
    }

    handleTabNavigation(e) {
        // Enhanced tab navigation for modals
        const activeModal = document.querySelector('.modal.active');
        if (activeModal) {
            const focusableElements = activeModal.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            
            if (e.shiftKey) {
                if (document.activeElement === firstElement) {
                    lastElement.focus();
                    e.preventDefault();
                }
            } else {
                if (document.activeElement === lastElement) {
                    firstElement.focus();
                    e.preventDefault();
                }
            }
        }
    }

    addGlobalStyles() {
        // Add additional animation keyframes
        const globalStyles = document.createElement('style');
        globalStyles.textContent = `
            @keyframes slideInUp {
                from {
                    opacity: 0;
                    transform: translateY(20px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            @keyframes slideOutDown {
                from {
                    opacity: 1;
                    transform: translateY(0);
                }
                to {
                    opacity: 0;
                    transform: translateY(20px);
                }
            }
            
            @keyframes slideInRight {
                from {
                    opacity: 0;
                    transform: translateX(20px);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            
            @keyframes slideOutRight {
                from {
                    opacity: 1;
                    transform: translateX(0);
                }
                to {
                    opacity: 0;
                    transform: translateX(20px);
                }
            }
            
            @keyframes pulse {
                0%, 100% {
                    opacity: 1;
                }
                50% {
                    opacity: 0.5;
                }
            }
            
            .pulse {
                animation: pulse 2s ease-in-out infinite;
            }
            
            /* Loading states */
            .loading {
                position: relative;
                pointer-events: none;
            }
            
            .loading::after {
                content: '';
                position: absolute;
                top: 50%;
                left: 50%;
                width: 20px;
                height: 20px;
                margin: -10px 0 0 -10px;
                border: 2px solid transparent;
                border-top: 2px solid currentColor;
                border-radius: 50%;
                animation: spin 1s linear infinite;
            }
            
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
            
            /* Offline mode styles */
            .offline-mode {
                filter: grayscale(0.3);
            
            }
            
            .offline-mode .online-only {
                opacity: 0.5;
                pointer-events: none;
            }
            
            /* High contrast mode support */
            @media (prefers-contrast: high) {
                :root {
                    --gray-100: #ffffff;
                    --gray-200: #e5e5e5;
                    --gray-800: #000000;
                    --gray-900: #000000;
                }
                
                .card {
                    border: 2px solid #000000;
                }
                
                button {
                    border: 2px solid currentColor;
                }
            }
            
            /* Reduced motion support */
            @media (prefers-reduced-motion: reduce) {
                *,
                *::before,
                *::after {
                    animation-duration: 0.01ms !important;
                    animation-iteration-count: 1 !important;
                    transition-duration: 0.01ms !important;
                }
            }
            
            /* Print styles */
            @media print {
                .no-print,
                .modal,
                .offline-indicator,
                .connection-message,
                button {
                    display: none !important;
                }
                
                body {
                    background: white !important;
                    color: black !important;
                }
                
                .card {
                    box-shadow: none !important;
                    border: 1px solid #000 !important;
                }
            }
        `;
        document.head.appendChild(globalStyles);
    }

    handleNavigation() {
        // Handle navigation state changes
        const currentPath = window.location.pathname;
        
        // Update active states based on current page
        if (currentPath.includes('student-home')) {
            document.body.className = 'student-page';
        } else if (currentPath.includes('teacher-dashboard')) {
            document.body.className = 'teacher-page';
        } else {
            document.body.className = 'login-page';
        }
    }

    // Utility methods for other components to use
    static showNotification(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };
        
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            warning: '#f59e0b',
            info: '#3b82f6'
        };
        
        notification.innerHTML = `
            <i class="fas ${icons[type]}"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${colors[type]};
            color: white;
            padding: 12px 16px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            gap: 12px;
            font-size: 14px;
            font-weight: 500;
            z-index: 10000;
            animation: slideInRight 0.3s ease-out;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            max-width: 400px;
        `;
        
        // Style the close button
        const closeBtn = notification.querySelector('button');
        closeBtn.style.cssText = `
            background: none;
            border: none;
            color: white;
            cursor: pointer;
            padding: 4px;
            border-radius: 4px;
            transition: background-color 0.2s;
        `;
        
        document.body.appendChild(notification);
        
        // Auto-remove after duration
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, duration);
    }

    static formatTimeAgo(timestamp) {
        const now = new Date();
        const time = new Date(timestamp);
        const diffInSeconds = Math.floor((now - time) / 1000);
        
        if (diffInSeconds < 60) return 'Just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
        return `${Math.floor(diffInSeconds / 86400)} days ago`;
    }

    static saveToOfflineStorage(key, data) {
        try {
            localStorage.setItem(`offline_${key}`, JSON.stringify({
                data: data,
                timestamp: new Date().toISOString(),
                synced: false
            }));
        } catch (error) {
            console.error('Failed to save offline data:', error);
        }
    }

    static getFromOfflineStorage(key) {
        try {
            const stored = localStorage.getItem(`offline_${key}`);
            return stored ? JSON.parse(stored) : null;
        } catch (error) {
            console.error('Failed to retrieve offline data:', error);
            return null;
        }
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.stemApp = new STEMLearningApp();
});

// Export utilities for global use
if (typeof window !== 'undefined') {
    window.STEMLearningApp = STEMLearningApp;
    
    // Global utility functions
    window.showNotification = STEMLearningApp.showNotification;
    window.formatTimeAgo = STEMLearningApp.formatTimeAgo;
    window.saveToOfflineStorage = STEMLearningApp.saveToOfflineStorage;
    window.getFromOfflineStorage = STEMLearningApp.getFromOfflineStorage;
}