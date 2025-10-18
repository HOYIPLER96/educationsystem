// PWA Installation and Management
class PWAInstaller {
    constructor() {
        this.deferredPrompt = null;
        this.isInstalled = false;
        this.isStandalone = window.matchMedia('(display-mode: standalone)').matches;
        
        this.init();
    }
    
    init() {
        // Check if app is already installed
        this.checkInstallationStatus();
        
        // Listen for beforeinstallprompt event
        window.addEventListener('beforeinstallprompt', (e) => {
            console.log('PWA: beforeinstallprompt event fired');
            e.preventDefault();
            this.deferredPrompt = e;
            this.showInstallButton();
        });
        
        // Listen for appinstalled event
        window.addEventListener('appinstalled', () => {
            console.log('PWA: App was installed');
            this.isInstalled = true;
            this.hideInstallButton();
            this.showInstallSuccessMessage();
        });
        
        // Check if running in standalone mode
        if (this.isStandalone) {
            console.log('PWA: Running in standalone mode');
            this.isInstalled = true;
            this.hideInstallButton();
        }
        
        // Register service worker
        this.registerServiceWorker();
        
        // Add install button to navigation
        this.addInstallButton();
    }
    
    checkInstallationStatus() {
        // Check if app is installed by looking at display mode
        if (window.matchMedia('(display-mode: standalone)').matches) {
            this.isInstalled = true;
        }
        
        // Check if app is installed on iOS
        if (window.navigator.standalone === true) {
            this.isInstalled = true;
        }
    }
    
    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('./sw.js');
                console.log('PWA: Service Worker registered successfully', registration);
                
                // Check for updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            this.showUpdateAvailable();
                        }
                    });
                });
                
            } catch (error) {
                console.error('PWA: Service Worker registration failed', error);
            }
        }
    }
    
    addInstallButton() {
        // Add install button to navigation if not already installed
        if (!this.isInstalled) {
            const navMenu = document.querySelector('.nav-menu');
            if (navMenu) {
                const installButton = document.createElement('a');
                installButton.href = '#';
                installButton.className = 'nav-link install-btn';
                installButton.innerHTML = '📱 Install App';
                installButton.style.display = 'none';
                installButton.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.installApp();
                });
                
                navMenu.appendChild(installButton);
            }
        }
    }
    
    showInstallButton() {
        const installButton = document.querySelector('.install-btn');
        if (installButton) {
            installButton.style.display = 'block';
            installButton.style.animation = 'fadeIn 0.5s ease-in';
        }
    }
    
    hideInstallButton() {
        const installButton = document.querySelector('.install-btn');
        if (installButton) {
            installButton.style.display = 'none';
        }
    }
    
    async installApp() {
        if (this.deferredPrompt) {
            // Show the install prompt
            this.deferredPrompt.prompt();
            
            // Wait for the user to respond to the prompt
            const { outcome } = await this.deferredPrompt.userChoice;
            console.log(`PWA: User response to install prompt: ${outcome}`);
            
            // Clear the deferredPrompt
            this.deferredPrompt = null;
            
            if (outcome === 'accepted') {
                this.showInstallSuccessMessage();
            }
        } else {
            // Fallback for browsers that don't support beforeinstallprompt
            this.showInstallInstructions();
        }
    }
    
    showInstallInstructions() {
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
        const isAndroid = /Android/.test(navigator.userAgent);
        
        let instructions = '';
        
        if (isIOS) {
            instructions = `
                <div class="install-instructions">
                    <h3>📱 Install on iOS</h3>
                    <ol>
                        <li>Tap the Share button <span style="font-size: 20px;">📤</span> in Safari</li>
                        <li>Scroll down and tap "Add to Home Screen"</li>
                        <li>Tap "Add" to install the app</li>
                    </ol>
                </div>
            `;
        } else if (isAndroid) {
            instructions = `
                <div class="install-instructions">
                    <h3>📱 Install on Android</h3>
                    <ol>
                        <li>Tap the menu button <span style="font-size: 20px;">⋮</span> in Chrome</li>
                        <li>Select "Add to Home screen" or "Install app"</li>
                        <li>Tap "Add" or "Install" to install the app</li>
                    </ol>
                </div>
            `;
        } else {
            instructions = `
                <div class="install-instructions">
                    <h3>📱 Install App</h3>
                    <p>Look for the install button in your browser's address bar or menu.</p>
                    <p>You can also add this page to your bookmarks for quick access.</p>
                </div>
            `;
        }
        
        this.showModal('Install App', instructions);
    }
    
    showInstallSuccessMessage() {
        const message = `
            <div class="install-success">
                <h3>🎉 App Installed Successfully!</h3>
                <p>The Collection Management App has been installed on your device.</p>
                <p>You can now access it from your home screen or app drawer.</p>
                <div class="success-features">
                    <h4>App Features:</h4>
                    <ul>
                        <li>✅ Works offline</li>
                        <li>✅ Fast loading</li>
                        <li>✅ Native app experience</li>
                        <li>✅ Push notifications</li>
                    </ul>
                </div>
            </div>
        `;
        
        this.showModal('Installation Complete', message);
    }
    
    showUpdateAvailable() {
        const message = `
            <div class="update-available">
                <h3>🔄 Update Available</h3>
                <p>A new version of the app is available.</p>
                <p>Would you like to update now?</p>
                <div class="update-actions">
                    <button class="btn btn-primary" onclick="pwaInstaller.updateApp()">Update Now</button>
                    <button class="btn btn-secondary" onclick="pwaInstaller.closeModal()">Later</button>
                </div>
            </div>
        `;
        
        this.showModal('Update Available', message);
    }
    
    async updateApp() {
        if ('serviceWorker' in navigator) {
            const registration = await navigator.serviceWorker.getRegistration();
            if (registration && registration.waiting) {
                registration.waiting.postMessage({ type: 'SKIP_WAITING' });
                window.location.reload();
            }
        }
        this.closeModal();
    }
    
    showModal(title, content) {
        // Remove existing modal if any
        const existingModal = document.querySelector('.pwa-modal');
        if (existingModal) {
            existingModal.remove();
        }
        
        // Create modal
        const modal = document.createElement('div');
        modal.className = 'pwa-modal';
        modal.innerHTML = `
            <div class="pwa-modal-content">
                <div class="pwa-modal-header">
                    <h2>${title}</h2>
                    <button class="pwa-modal-close" onclick="pwaInstaller.closeModal()">&times;</button>
                </div>
                <div class="pwa-modal-body">
                    ${content}
                </div>
            </div>
        `;
        
        // Add styles
        const style = document.createElement('style');
        style.textContent = `
            .pwa-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
                animation: fadeIn 0.3s ease;
            }
            
            .pwa-modal-content {
                background: white;
                border-radius: 12px;
                max-width: 400px;
                width: 90%;
                max-height: 80vh;
                overflow-y: auto;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
            }
            
            .pwa-modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 20px;
                border-bottom: 1px solid #eee;
            }
            
            .pwa-modal-header h2 {
                margin: 0;
                color: #333;
            }
            
            .pwa-modal-close {
                background: none;
                border: none;
                font-size: 24px;
                cursor: pointer;
                color: #999;
                padding: 0;
                width: 30px;
                height: 30px;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            
            .pwa-modal-body {
                padding: 20px;
            }
            
            .install-instructions ol,
            .success-features ul {
                text-align: left;
                margin: 15px 0;
            }
            
            .install-instructions li,
            .success-features li {
                margin: 8px 0;
            }
            
            .update-actions {
                display: flex;
                gap: 10px;
                margin-top: 20px;
            }
            
            .update-actions .btn {
                flex: 1;
                padding: 10px;
                border: none;
                border-radius: 6px;
                cursor: pointer;
                font-size: 14px;
            }
            
            .btn-primary {
                background: #667eea;
                color: white;
            }
            
            .btn-secondary {
                background: #f0f0f0;
                color: #333;
            }
            
            @media (max-width: 768px) {
                .pwa-modal-content {
                    width: 95%;
                    margin: 10px;
                }
                
                .pwa-modal-header,
                .pwa-modal-body {
                    padding: 15px;
                }
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(modal);
        
        // Close on background click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal();
            }
        });
    }
    
    closeModal() {
        const modal = document.querySelector('.pwa-modal');
        if (modal) {
            modal.remove();
        }
    }
    
    // Check if app can be installed
    canInstall() {
        return this.deferredPrompt !== null && !this.isInstalled;
    }
    
    // Get installation status
    getInstallationStatus() {
        return {
            isInstalled: this.isInstalled,
            isStandalone: this.isStandalone,
            canInstall: this.canInstall()
        };
    }
}

// Initialize PWA installer when DOM is loaded
let pwaInstaller;
document.addEventListener('DOMContentLoaded', () => {
    pwaInstaller = new PWAInstaller();
});

// Export for global access
window.pwaInstaller = pwaInstaller;

