// Voice Assistant Integration for SmartBank Project
// This file adds voice assistant capabilities to your existing project

class VoiceAssistantIntegration {
    constructor() {
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.isListening = false;
        this.isSupported = false;
        this.smartBank = null;
        this.apiKey = null; // Add your API key here
        this.aiProvider = 'cohere'; // 'cohere', 'openai', 'claude', 'mock'
        
        this.initialize();
    }

    initialize() {
        this.checkBrowserSupport();
        this.setupVoiceRecognition();
        this.setupEventListeners();
        this.createVoiceUI();
    }

    checkBrowserSupport() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (SpeechRecognition) {
            this.isSupported = true;
            console.log('Voice recognition supported');
        } else {
            console.log('Voice recognition not supported in this browser');
            this.showUnsupportedMessage();
        }
    }

    setupVoiceRecognition() {
        if (!this.isSupported) return;

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        // Configuration
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';
        this.recognition.maxAlternatives = 1;

        // Event handlers
        this.recognition.onstart = () => {
            this.isListening = true;
            this.updateVoiceUI('Listening... Speak clearly');
            this.showVoiceWaves(true);
        };

        this.recognition.onresult = (event) => {
            const current = event.resultIndex;
            const transcript = event.results[current][0].transcript;
            const confidence = event.results[current][0].confidence;
            
            // Show interim results
            document.getElementById('voiceTranscript').textContent = transcript;
            
            // Process final result
            if (event.results[current].isFinal) {
                this.processVoiceCommand(transcript, confidence);
            }
        };

        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            let errorMessage = 'Voice recognition error';
            
            switch (event.error) {
                case 'no-speech':
                    errorMessage = 'No speech detected. Please try again.';
                    break;
                case 'audio-capture':
                    errorMessage = 'Microphone not available. Please check permissions.';
                    break;
                case 'not-allowed':
                    errorMessage = 'Microphone permission denied. Please allow microphone access.';
                    break;
                case 'network':
                    errorMessage = 'Network error. Please check your connection.';
                    break;
            }
            
            this.updateVoiceUI(errorMessage);
            this.stopListening();
        };

        this.recognition.onend = () => {
            this.stopListening();
        };
    }

    setupEventListeners() {
        // Find existing elements or create them
        this.setupVoiceButton();
        this.setupQuickCommands();
    }

    createVoiceUI() {
        // Create voice assistant UI if it doesn't exist
        if (!document.getElementById('voiceAssistant')) {
            const voiceHTML = `
                <div id="voiceAssistant" class="colorful-card rounded-2xl p-6 mb-8">
                    <div class="flex items-center justify-between mb-6">
                        <div>
                            <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">AI Voice Assistant</h2>
                            <p class="text-gray-600 dark:text-gray-400">Click the microphone and speak your command</p>
                        </div>
                        <div class="flex items-center gap-2">
                            <span class="ai-badge">
                                <i data-lucide="mic" class="w-3 h-3"></i>
                                Voice Ready
                            </span>
                        </div>
                    </div>
                    
                    <!-- Voice Controls -->
                    <div class="flex items-center gap-4 mb-6">
                        <button id="voiceButton" class="voice-button relative">
                            <i data-lucide="mic" class="w-6 h-6"></i>
                            <div class="absolute inset-0 rounded-full bg-white opacity-0 voice-pulse"></div>
                        </button>
                        <div class="flex-1">
                            <div id="voiceStatus" class="text-sm text-gray-600 dark:text-gray-400 mb-1">Click to start voice command</div>
                            <div id="voiceTranscript" class="text-lg font-medium text-gray-900 dark:text-white min-h-[24px]"></div>
                        </div>
                        <button id="voiceSettings" class="p-2 rounded-lg hover:bg-white/20 transition-colors">
                            <i data-lucide="settings" class="w-5 h-5 text-gray-600 dark:text-gray-400"></i>
                        </button>
                    </div>
                    
                    <!-- Voice Waves Visualization -->
                    <div id="voiceWaves" class="hidden flex items-center justify-center gap-1 h-12 mb-4">
                        <div class="w-1 bg-gradient-to-t from-red-500 to-cyan-500 rounded-full voice-wave" style="height: 20px;"></div>
                        <div class="w-1 bg-gradient-to-t from-red-500 to-cyan-500 rounded-full voice-wave" style="height: 32px;"></div>
                        <div class="w-1 bg-gradient-to-t from-red-500 to-cyan-500 rounded-full voice-wave" style="height: 24px;"></div>
                        <div class="w-1 bg-gradient-to-t from-red-500 to-cyan-500 rounded-full voice-wave" style="height: 36px;"></div>
                        <div class="w-1 bg-gradient-to-t from-red-500 to-cyan-500 rounded-full voice-wave" style="height: 28px;"></div>
                    </div>
                    
                    <!-- Quick Voice Commands -->
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <button class="voice-command-btn px-3 py-2 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded-lg text-sm font-medium hover:bg-purple-200 dark:hover:bg-purple-800 transition-colors" data-command="check balance">
                            <i data-lucide="wallet" class="w-4 h-4 inline mr-2"></i>
                            Check Balance
                        </button>
                        <button class="voice-command-btn px-3 py-2 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-medium hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors" data-command="transfer money">
                            <i data-lucide="send" class="w-4 h-4 inline mr-2"></i>
                            Transfer Money
                        </button>
                        <button class="voice-command-btn px-3 py-2 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-lg text-sm font-medium hover:bg-green-200 dark:hover:bg-green-800 transition-colors" data-command="create account">
                            <i data-lucide="plus" class="w-4 h-4 inline mr-2"></i>
                            Create Account
                        </button>
                        <button class="voice-command-btn px-3 py-2 bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300 rounded-lg text-sm font-medium hover:bg-orange-200 dark:hover:bg-orange-800 transition-colors" data-command="recent transactions">
                            <i data-lucide="clock" class="w-4 h-4 inline mr-2"></i>
                            Recent Activity
                        </button>
                    </div>
                </div>
            `;

            // Insert into dashboard
            const dashboard = document.getElementById('dashboardPage');
            if (dashboard) {
                dashboard.insertAdjacentHTML('afterbegin', voiceHTML);
            }
        }

        // Add voice button styles
        this.addVoiceStyles();
    }

    addVoiceStyles() {
        if (document.getElementById('voice-styles')) return;

        const styles = document.createElement('style');
        styles.id = 'voice-styles';
        styles.textContent = `
            /* Voice Assistant Styles */
            .voice-button {
                background: linear-gradient(135deg, #ff6b6b 0%, #4ecdc4 100%);
                color: white;
                border: none;
                padding: 16px;
                border-radius: 50%;
                width: 64px;
                height: 64px;
                font-weight: 600;
                transition: all 0.3s ease;
                box-shadow: 0 8px 32px rgba(255, 107, 107, 0.4);
                position: relative;
                cursor: pointer;
            }
            
            .voice-button:hover {
                transform: scale(1.1);
                box-shadow: 0 12px 48px rgba(255, 107, 107, 0.6);
            }
            
            .voice-button.listening {
                animation: pulse-ring 1.5s infinite;
            }
            
            @keyframes pulse-ring {
                0% {
                    transform: scale(0.8);
                    opacity: 1;
                }
                50% {
                    transform: scale(1.2);
                    opacity: 0.5;
                }
                100% {
                    transform: scale(1.4);
                    opacity: 0;
                }
            }
            
            .voice-wave {
                animation: voice-wave 0.3s ease-in-out infinite alternate;
            }
            
            .voice-wave:nth-child(2) { animation-delay: 0.1s; }
            .voice-wave:nth-child(3) { animation-delay: 0.2s; }
            .voice-wave:nth-child(4) { animation-delay: 0.3s; }
            .voice-wave:nth-child(5) { animation-delay: 0.4s; }
            
            @keyframes voice-wave {
                0%, 100% { transform: scaleY(1); }
                50% { transform: scaleY(2); }
            }
            
            .ai-badge {
                background: linear-gradient(135deg, #ff6b6b 0%, #4ecdc4 100%);
                color: white;
                padding: 4px 12px;
                border-radius: 20px;
                font-size: 12px;
                font-weight: 600;
                display: inline-flex;
                align-items: center;
                gap: 4px;
            }
            
            .voice-command-btn {
                transition: all 0.2s ease;
            }
            
            .voice-command-btn:hover {
                transform: translateY(-2px);
            }
        `;
        document.head.appendChild(styles);
    }

    setupVoiceButton() {
        const voiceButton = document.getElementById('voiceButton');
        if (voiceButton) {
            voiceButton.addEventListener('click', () => {
                this.toggleVoiceRecognition();
            });
        }

        const voiceSettings = document.getElementById('voiceSettings');
        if (voiceSettings) {
            voiceSettings.addEventListener('click', () => {
                this.showVoiceSettings();
            });
        }
    }

    setupQuickCommands() {
        document.querySelectorAll('.voice-command-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const command = btn.dataset.command;
                this.executeCommand(command);
            });
        });
    }

    toggleVoiceRecognition() {
        if (!this.isSupported) {
            this.showNotification('Voice recognition not supported in this browser', 'error');
            return;
        }

        if (this.isListening) {
            this.stopListening();
        } else {
            this.startListening();
        }
    }

    startListening() {
        if (this.recognition && !this.isListening) {
            try {
                this.recognition.start();
            } catch (error) {
                console.error('Failed to start speech recognition:', error);
                this.updateVoiceUI('Failed to start voice recognition');
            }
        }
    }

    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
        this.isListening = false;
        this.updateVoiceUI('Click to start voice command');
        this.showVoiceWaves(false);
        
        const voiceButton = document.getElementById('voiceButton');
        if (voiceButton) {
            voiceButton.classList.remove('listening');
        }
    }

    async processVoiceCommand(transcript, confidence) {
        console.log(`Voice command: "${transcript}" (confidence: ${confidence})`);
        
        this.updateVoiceUI(`Processing: "${transcript}"`);
        this.showNotification('Processing voice command...', 'info');

        try {
            // Process with AI or use pattern matching
            const result = await this.processWithAI(transcript);
            
            if (result) {
                await this.executeAction(result.action, result.parameters);
                this.speak(result.response);
                this.updateVoiceUI(result.response);
                this.showNotification(result.response, 'success');
            } else {
                // Fallback to pattern matching
                this.executeCommand(transcript.toLowerCase());
            }
        } catch (error) {
            console.error('Command processing error:', error);
            const errorMessage = 'Sorry, I had trouble processing that command. Please try again.';
            this.speak(errorMessage);
            this.updateVoiceUI(errorMessage);
            this.showNotification(errorMessage, 'error');
        }
    }

    async processWithAI(transcript) {
        if (this.aiProvider === 'mock') {
            return this.mockAIResponse(transcript);
        }

        // TODO: Add real AI integration here
        // For now, use pattern matching
        return this.patternMatchCommand(transcript);
    }

    async executeAction(action, parameters) {
        // Find the SmartBank instance
        if (!this.smartBank) {
            this.smartBank = window.smartBank || window.smartBankAI;
        }

        if (!this.smartBank) {
            console.error('SmartBank instance not found');
            return;
        }

        switch (action) {
            case 'check_balance':
                await this.checkBalance(parameters);
                break;
            case 'transfer_money':
                await this.transferMoney(parameters);
                break;
            case 'create_account':
                await this.createAccount(parameters);
                break;
            case 'show_transactions':
                await this.showTransactions(parameters);
                break;
            case 'show_dashboard':
                this.smartBank.navigateToPage('dashboard');
                break;
            default:
                console.log('Unknown action:', action);
        }
    }

    executeCommand(command) {
        const actions = {
            'check balance': () => {
                const totalBalance = this.smartBank?.accounts?.reduce((sum, acc) => sum + acc.balance, 0) || 0;
                const response = `Your total balance is $${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
                this.speak(response);
                this.updateVoiceUI(response);
                this.showNotification(response, 'success');
            },
            'transfer money': () => {
                const response = 'To transfer money, please go to the Transfer page and select the accounts and amount.';
                this.speak(response);
                this.smartBank?.navigateToPage('transfer');
            },
            'create account': () => {
                const response = 'To create an account, click the Create Account button or specify what type of account you want.';
                this.speak(response);
                this.smartBank?.showCreateAccountModal?.();
            },
            'recent transactions': () => {
                const transactions = this.smartBank?.transactions?.slice(0, 3) || [];
                const response = `Your recent transactions include: ${transactions.map(t => t.description).join(', ')}`;
                this.speak(response);
                this.smartBank?.navigateToPage('transactions');
            },
            'show dashboard': () => {
                const response = 'Showing your dashboard with account overview and recent activity.';
                this.speak(response);
                this.smartBank?.navigateToPage('dashboard');
            }
        };

        // Find matching action
        for (const [key, action] of Object.entries(actions)) {
            if (command.includes(key)) {
                action();
                return;
            }
        }

        // Default response
        const response = 'I can help you check balance, transfer money, create accounts, and view transactions. What would you like to do?';
        this.speak(response);
        this.updateVoiceUI(response);
    }

    patternMatchCommand(transcript) {
        const lowerTranscript = transcript.toLowerCase();

        if (lowerTranscript.includes('balance') || lowerTranscript.includes('how much')) {
            return {
                action: 'check_balance',
                parameters: {},
                response: 'I can check your account balance for you.'
            };
        }

        if (lowerTranscript.includes('transfer') || lowerTranscript.includes('send')) {
            return {
                action: 'transfer_money',
                parameters: {},
                response: 'I can help you transfer money between accounts.'
            };
        }

        if (lowerTranscript.includes('create') && lowerTranscript.includes('account')) {
            return {
                action: 'create_account',
                parameters: {},
                response: 'I can help you create a new account.'
            };
        }

        if (lowerTranscript.includes('recent') || lowerTranscript.includes('transactions')) {
            return {
                action: 'show_transactions',
                parameters: {},
                response: 'I can show you your recent transactions.'
            };
        }

        if (lowerTranscript.includes('dashboard') || lowerTranscript.includes('home')) {
            return {
                action: 'show_dashboard',
                parameters: {},
                response: 'I can show you your dashboard.'
            };
        }

        return null;
    }

    mockAIResponse(transcript) {
        const responses = [
            {
                action: 'check_balance',
                parameters: {},
                response: 'I can check your account balance for you.'
            },
            {
                action: 'transfer_money',
                parameters: {},
                response: 'I can help you transfer money between accounts.'
            },
            {
                action: 'create_account',
                parameters: {},
                response: 'I can help you create a new account.'
            }
        ];

        return responses[Math.floor(Math.random() * responses.length)];
    }

    async checkBalance(parameters) {
        const totalBalance = this.smartBank?.accounts?.reduce((sum, acc) => sum + acc.balance, 0) || 0;
        const response = `Your total balance is $${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
        return response;
    }

    async transferMoney(parameters) {
        // Navigate to transfer page
        this.smartBank?.navigateToPage('transfer');
        return 'Please go to the transfer page to complete the money transfer.';
    }

    async createAccount(parameters) {
        // Show create account modal
        this.smartBank?.showCreateAccountModal?.();
        return 'Please fill in the account creation form.';
    }

    async showTransactions(parameters) {
        // Navigate to transactions page
        this.smartBank?.navigateToPage('transactions');
        return 'Here are your recent transactions.';
    }

    speak(text) {
        if (this.synthesis) {
            // Cancel any ongoing speech
            this.synthesis.cancel();
            
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 1.0;
            utterance.pitch = 1.0;
            utterance.volume = 1.0;
            utterance.lang = 'en-US';
            
            this.synthesis.speak(utterance);
        }
    }

    updateVoiceUI(message) {
        const voiceStatus = document.getElementById('voiceStatus');
        const voiceTranscript = document.getElementById('voiceTranscript');
        
        if (voiceStatus) voiceStatus.textContent = message;
        if (voiceTranscript) voiceTranscript.textContent = message;
    }

    showVoiceWaves(show) {
        const waves = document.getElementById('voiceWaves');
        if (waves) {
            if (show) {
                waves.classList.remove('hidden');
            } else {
                waves.classList.add('hidden');
            }
        }
    }

    showVoiceSettings() {
        const settings = `
Voice Assistant Settings:
• Provider: ${this.aiProvider}
• Language: English (US)
• Status: ${this.isSupported ? 'Supported' : 'Not Supported'}
• API Key: ${this.apiKey ? 'Configured' : 'Not configured'}

To add real AI processing:
1. Get API key from Cohere, OpenAI, or Claude
2. Update the apiKey in this file
3. Set aiProvider to your chosen service
        `;
        
        alert(settings);
    }

    showUnsupportedMessage() {
        const message = `
Voice recognition is not supported in your browser.

Please use:
• Google Chrome (recommended)
• Microsoft Edge
• Safari (limited support)

Alternative: Use the text chat assistant instead.
        `;
        
        this.showNotification(message, 'warning');
    }

    showNotification(message, type = 'info') {
        // Try to use existing notification system
        if (window.smartBank?.showNotification) {
            window.smartBank.showNotification(message, type);
        } else {
            // Fallback notification
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }

    // Public methods for external use
    setAPIKey(apiKey, provider = 'cohere') {
        this.apiKey = apiKey;
        this.aiProvider = provider;
        console.log(`API key configured for ${provider}`);
    }

    setSmartBankInstance(smartBankInstance) {
        this.smartBank = smartBankInstance;
    }
}

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit for other scripts to load
    setTimeout(() => {
        window.voiceAssistant = new VoiceAssistantIntegration();
        
        // Try to connect to existing SmartBank instance
        if (window.smartBank || window.smartBankAI) {
            window.voiceAssistant.setSmartBankInstance(window.smartBank || window.smartBankAI);
        }
        
        console.log('Voice Assistant initialized');
    }, 1000);
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VoiceAssistantIntegration;
}
