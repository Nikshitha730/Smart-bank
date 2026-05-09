/**
 * SmartBank Voice Assistant
 * Integrates Web Speech API with Cohere AI for voice-controlled banking
 */

class SmartBankVoiceAssistant {
    constructor() {
        // API Key is now stored securely in Vercel Environment Variables
        // Frontend calls serverless endpoint instead of direct API
        this.isListening = false;
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        
        // Initialize speech recognition
        this.initSpeechRecognition();
        
        // Create UI elements
        this.createUI();
        
        console.log('SmartBank Voice Assistant initialized');
    }
    
    /**
     * Initialize Web Speech API for speech-to-text
     */
    initSpeechRecognition() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            console.error('Web Speech API not supported in this browser');
            this.showStatus('Voice not supported - use Chrome', 'error');
            return;
        }
        
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';
        
        this.recognition.onstart = () => {
            this.isListening = true;
            this.updateMicButton(true);
            this.showStatus('Listening... speak your command', 'listening');
            this.showVoiceWaves(true);
        };
        
        this.recognition.onresult = (event) => {
            const transcript = event.results[event.resultIndex][0].transcript;
            this.showTranscript(transcript);
            
            if (event.results[event.resultIndex].isFinal) {
                this.processCommand(transcript);
            }
        };
        
        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            this.handleSpeechError(event.error);
        };
        
        this.recognition.onend = () => {
            this.isListening = false;
            this.updateMicButton(false);
            this.showVoiceWaves(false);
            if (!this.processing) {
                this.showStatus('Click microphone to start', 'idle');
            }
        };
    }
    
    /**
     * Create floating UI elements
     */
    createUI() {
        // Floating microphone button
        this.micButton = document.createElement('button');
        this.micButton.id = 'voiceAssistantMic';
        this.micButton.innerHTML = '🎤';
        this.micButton.style.cssText = `
            position: fixed;
            bottom: 30px;
            right: 30px;
            width: 70px;
            height: 70px;
            border-radius: 50%;
            background: linear-gradient(135deg, #a855f7 0%, #d8b4fe 100%);
            border: 3px solid white;
            color: white;
            font-size: 28px;
            cursor: pointer;
            box-shadow: 0 10px 40px rgba(168, 85, 247, 0.4);
            z-index: 1000;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            justify-content: center;
        `;
        
        this.micButton.addEventListener('click', () => this.toggleListening());
        this.micButton.addEventListener('mouseenter', () => {
            if (!this.isListening) {
                this.micButton.style.transform = 'scale(1.1)';
            }
        });
        this.micButton.addEventListener('mouseleave', () => {
            this.micButton.style.transform = 'scale(1)';
        });
        
        document.body.appendChild(this.micButton);
        
        // Status overlay
        this.statusOverlay = document.createElement('div');
        this.statusOverlay.id = 'voiceAssistantStatus';
        this.statusOverlay.style.cssText = `
            position: fixed;
            bottom: 110px;
            right: 30px;
            background: rgba(0, 0, 0, 0.85);
            backdrop-filter: blur(10px);
            color: white;
            padding: 15px 20px;
            border-radius: 15px;
            font-size: 14px;
            max-width: 300px;
            z-index: 1000;
            opacity: 0;
            transition: opacity 0.3s ease;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
            border: 1px solid rgba(255, 255, 255, 0.1);
        `;
        
        document.body.appendChild(this.statusOverlay);
        
        // Voice waves animation
        this.voiceWaves = document.createElement('div');
        this.voiceWaves.id = 'voiceAssistantWaves';
        this.voiceWaves.style.cssText = `
            position: fixed;
            bottom: 110px;
            right: 80px;
            display: none;
            align-items: center;
            gap: 4px;
            z-index: 1000;
        `;
        
        for (let i = 0; i < 5; i++) {
            const wave = document.createElement('div');
            wave.style.cssText = `
                width: 4px;
                background: linear-gradient(to top, #a855f7, #d8b4fe);
                border-radius: 2px;
                height: ${20 + i * 10}px;
                animation: voiceWave 0.5s ease-in-out infinite alternate;
                animation-delay: ${i * 0.1}s;
            `;
            this.voiceWaves.appendChild(wave);
        }
        
        document.body.appendChild(this.voiceWaves);
        
        // Add CSS animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes voiceWave {
                0% { transform: scaleY(0.5); opacity: 0.5; }
                100% { transform: scaleY(1); opacity: 1; }
            }
            @keyframes pulse {
                0%, 100% { transform: scale(1); opacity: 1; }
                50% { transform: scale(1.05); opacity: 0.8; }
            }
            @keyframes listeningPulse {
                0%, 100% { box-shadow: 0 0 0 0 rgba(168, 85, 247, 0.7); }
                50% { box-shadow: 0 0 0 20px rgba(168, 85, 247, 0); }
            }
        `;
        document.head.appendChild(style);
        
        // Show initial status
        this.showStatus('Click 🎤 to start voice assistant', 'idle');
        setTimeout(() => this.hideStatus(), 5000);
    }
    
    /**
     * Toggle speech recognition on/off
     */
    toggleListening() {
        if (!this.recognition) {
            this.showStatus('Voice not supported - use Chrome browser', 'error');
            return;
        }
        
        if (this.isListening) {
            this.recognition.stop();
        } else {
            try {
                this.recognition.start();
            } catch (error) {
                console.error('Failed to start recognition:', error);
                this.showStatus('Error starting voice recognition', 'error');
            }
        }
    }
    
    /**
     * Update microphone button appearance
     */
    updateMicButton(listening) {
        if (listening) {
            this.micButton.style.animation = 'listeningPulse 1.5s infinite';
            this.micButton.style.background = 'linear-gradient(135deg, #ff6b6b 0%, #ee5a5a 100%)';
        } else {
            this.micButton.style.animation = 'none';
            this.micButton.style.background = 'linear-gradient(135deg, #a855f7 0%, #d8b4fe 100%)';
        }
    }
    
    /**
     * Show/hide voice waves animation
     */
    showVoiceWaves(show) {
        this.voiceWaves.style.display = show ? 'flex' : 'none';
    }
    
    /**
     * Show transcript in status
     */
    showTranscript(text) {
        this.statusOverlay.innerHTML = `<strong>You:</strong> "${text}"`;
        this.statusOverlay.style.opacity = '1';
    }
    
    /**
     * Show status message
     */
    showStatus(message, type = 'idle') {
        let icon = '';
        switch (type) {
            case 'listening':
                icon = '🎤 ';
                break;
            case 'thinking':
                icon = '🧠 ';
                break;
            case 'speaking':
                icon = '🔊 ';
                break;
            case 'error':
                icon = '⚠️ ';
                break;
            default:
                icon = '💡 ';
        }
        
        this.statusOverlay.innerHTML = icon + message;
        this.statusOverlay.style.opacity = '1';
        
        if (type === 'error') {
            setTimeout(() => this.hideStatus(), 5000);
        }
    }
    
    /**
     * Hide status overlay
     */
    hideStatus() {
        this.statusOverlay.style.opacity = '0';
    }
    
    /**
     * Handle speech recognition errors
     */
    handleSpeechError(error) {
        let message = 'Voice recognition error';
        
        switch (error) {
            case 'no-speech':
                message = 'No speech detected. Please try again.';
                break;
            case 'audio-capture':
                message = 'Microphone not available. Check permissions.';
                break;
            case 'not-allowed':
                message = 'Microphone access denied. Please allow access.';
                break;
            case 'network':
                message = 'Network error. Check connection.';
                break;
            case 'aborted':
                message = 'Voice recognition stopped.';
                break;
        }
        
        this.showStatus(message, 'error');
    }
    
    /**
     * Process voice command with Cohere AI
     */
    async processCommand(command) {
        this.processing = true;
        this.showStatus('Thinking...', 'thinking');
        
        try {
            // Call Cohere API
            const response = await this.callCohereAPI(command);
            
            // Handle the AI response
            this.handleAIResponse(response, command);
            
        } catch (error) {
            console.error('Cohere API error:', error);
            
            // Fallback to local processing
            const fallbackResponse = this.getFallbackResponse(command);
            this.speak(fallbackResponse);
            this.showStatus(fallbackResponse, 'speaking');
            this.executeBankingCommand(command);
        } finally {
            this.processing = false;
        }
    }
    
    /**
     * Call Cohere API via serverless endpoint for AI response
     */
    async callCohereAPI(command) {
        const systemPrompt = `You are SmartBank Assistant, an AI voice assistant for a banking dashboard.

Available banking features:
- Check Balance: Check account balance by account number
- Create Account: Open a new bank account with name, type, and initial balance
- Deposit: Add money to an existing account
- Withdraw: Remove money from an account (if sufficient balance)
- Transfer: Move money between two accounts
- Loan Calculator: Calculate loan payments and interest
- Budgeting: Track expenses and set budgets
- Bill Pay: Schedule and manage bill payments
- Credit Cards: View and manage credit cards

Respond concisely (under 50 words). Be helpful and professional. If the user wants to perform an action, acknowledge it and guide them.`;

        // Call Vercel serverless function instead of direct API
        const response = await fetch('/api/cohere', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: command,
                preamble: systemPrompt,
                temperature: 0.7,
                max_tokens: 100
            })
        });
        
        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }
        
        const data = await response.json();
        return data.response;
    }
    
    /**
     * Handle AI response and execute actions
     */
    handleAIResponse(response, originalCommand) {
        // Speak the response
        this.speak(response);
        this.showStatus(response, 'speaking');
        
        // Execute banking command based on intent
        setTimeout(() => {
            this.executeBankingCommand(originalCommand);
        }, 1000);
    }
    
    /**
     * Execute banking commands based on voice input
     */
    executeBankingCommand(command) {
        const lower = command.toLowerCase();
        
        // Navigate and execute based on command
        if (lower.includes('balance') || lower.includes('check')) {
            this.navigateToSection('dashboard');
            // Focus on balance input
            setTimeout(() => {
                const input = document.getElementById('balance-accno') || document.getElementById('details-accno');
                if (input) input.focus();
            }, 300);
            
        } else if (lower.includes('create') && lower.includes('account')) {
            this.navigateToSection('create');
            setTimeout(() => {
                const input = document.getElementById('create-name');
                if (input) input.focus();
            }, 300);
            
        } else if (lower.includes('transfer')) {
            this.navigateToSection('transfer');
            setTimeout(() => {
                const input = document.getElementById('transfer-from');
                if (input) input.focus();
            }, 300);
            
        } else if (lower.includes('deposit')) {
            this.navigateToSection('transactions');
            setTimeout(() => {
                const input = document.getElementById('deposit-accno');
                if (input) input.focus();
            }, 300);
            
        } else if (lower.includes('withdraw')) {
            this.navigateToSection('transactions');
            setTimeout(() => {
                const input = document.getElementById('withdraw-accno');
                if (input) input.focus();
            }, 300);
            
        } else if (lower.includes('account') && (lower.includes('list') || lower.includes('show'))) {
            this.navigateToSection('accounts');
            
        } else if (lower.includes('loan')) {
            this.navigateToSection('loans');
            
        } else if (lower.includes('budget')) {
            this.navigateToSection('budget');
            
        } else if (lower.includes('calculator') || lower.includes('interest')) {
            this.navigateToSection('calculator');
            
        } else if (lower.includes('bill')) {
            this.navigateToSection('bills');
            
        } else if (lower.includes('card')) {
            this.navigateToSection('cards');
            
        } else if (lower.includes('detail')) {
            this.navigateToSection('details');
        }
    }
    
    /**
     * Navigate to a section
     */
    navigateToSection(sectionId) {
        // Trigger navigation through existing app
        const navBtn = document.querySelector(`[data-section="${sectionId}"]`);
        if (navBtn) {
            navBtn.click();
        } else {
            // Fallback: manually switch sections
            document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            
            const section = document.getElementById(sectionId);
            if (section) {
                section.classList.add('active');
                const btn = document.querySelector(`[data-section="${sectionId}"]`);
                if (btn) btn.classList.add('active');
                
                // Update title
                const titleMap = {
                    'dashboard': 'Dashboard',
                    'accounts': 'Account List',
                    'create': 'Create Account',
                    'transactions': 'Deposit / Withdraw',
                    'transfer': 'Transfer',
                    'loans': 'Loans',
                    'calculator': 'Interest Calculator',
                    'budget': 'Budgeting',
                    'details': 'Account Details',
                    'cards': 'Credit Cards',
                    'bills': 'Bill Pay'
                };
                
                const titleEl = document.getElementById('section-title');
                if (titleEl) {
                    titleEl.textContent = titleMap[sectionId] || sectionId;
                }
            }
        }
        
        this.showStatus(`Navigated to ${sectionId}`, 'idle');
        setTimeout(() => this.hideStatus(), 3000);
    }
    
    /**
     * Get fallback response when API fails
     */
    getFallbackResponse(command) {
        const lower = command.toLowerCase();
        
        if (lower.includes('balance')) {
            return "I'll help you check your balance. Please provide your account number.";
        } else if (lower.includes('create') || lower.includes('new account')) {
            return "Let's create a new account. Please fill in your details.";
        } else if (lower.includes('transfer')) {
            return "I'll help you transfer money. Please provide the from and to accounts.";
        } else if (lower.includes('deposit')) {
            return "Let's deposit money. Please provide your account number and amount.";
        } else if (lower.includes('withdraw')) {
            return "I'll help you withdraw money. Please provide your account number and amount.";
        } else {
            return "I can help you with banking tasks like checking balance, creating accounts, transfers, deposits, and withdrawals.";
        }
    }
    
    /**
     * Text-to-speech
     */
    speak(text) {
        if (!this.synthesis) return;
        
        // Cancel any ongoing speech
        this.synthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        utterance.lang = 'en-US';
        
        this.synthesis.speak(utterance);
    }
    
    /**
     * Stop speaking
     */
    stopSpeaking() {
        if (this.synthesis) {
            this.synthesis.cancel();
        }
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.voiceAssistant = new SmartBankVoiceAssistant();
});

// Also initialize on load in case DOM is already loaded
if (document.readyState === 'complete' || document.readyState === 'interactive') {
    window.voiceAssistant = new SmartBankVoiceAssistant();
}
