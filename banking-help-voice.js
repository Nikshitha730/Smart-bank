// Banking Help Voice Assistant
// Specialized voice assistant for customer banking help and support

class BankingHelpVoiceAssistant {
    constructor() {
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.isListening = false;
        this.isSupported = false;
        this.apiKey = null;
        this.aiProvider = 'cohere';
        this.helpCategories = {
            accounts: {
                keywords: ['account', 'open', 'close', 'balance', 'create', 'new account', 'account type'],
                responses: [
                    "To open a new account, you can visit any SmartBank branch or use our mobile app. We offer checking, savings, and business accounts.",
                    "You can check your account balance through our mobile app, online banking, or by calling our customer service.",
                    "SmartBank offers three types of accounts: Checking for daily transactions, Savings for earning interest, and Business for commercial needs."
                ]
            },
            transactions: {
                keywords: ['transfer', 'send', 'deposit', 'withdraw', 'payment', 'money'],
                responses: [
                    "You can transfer money using our mobile app, online banking, or by visiting a branch. Transfers between SmartBank accounts are instant.",
                    "Deposits can be made at any branch, ATM, or through mobile check deposit in our app.",
                    "Withdrawals are available at ATMs nationwide, bank branches, or through cashback at participating retailers."
                ]
            },
            loans: {
                keywords: ['loan', 'credit', 'mortgage', 'interest', 'borrow', 'financing'],
                responses: [
                    "SmartBank offers personal loans, auto loans, home mortgages, and business loans. Interest rates vary by loan type and credit score.",
                    "Current interest rates for personal loans start at 6.99% APR for qualified borrowers.",
                    "To apply for a loan, you can visit any branch or start your application online through our secure portal."
                ]
            },
            security: {
                keywords: ['security', 'fraud', 'lost', 'stolen', 'password', 'protect'],
                responses: [
                    "If your card is lost or stolen, please call us immediately at 1-800-SMARTBANK to freeze your account.",
                    "Never share your password or PIN with anyone. SmartBank employees will never ask for this information.",
                    "Enable two-factor authentication in your mobile app for extra security on your account."
                ]
            },
            fees: {
                keywords: ['fee', 'charge', 'cost', 'price', 'monthly fee'],
                responses: [
                    "Basic checking accounts have no monthly minimum balance requirements and no monthly maintenance fees.",
                    "ATM withdrawals at SmartBank machines are free. Other banks may charge a fee.",
                    "Wire transfers have a $25 fee for domestic transfers and $45 for international transfers."
                ]
            },
            digital: {
                keywords: ['app', 'mobile', 'online', 'digital', 'website', 'bill pay'],
                responses: [
                    "The SmartBank mobile app is available for iOS and Android. You can download it from the App Store or Google Play.",
                    "Online banking allows you to check balances, transfer funds, pay bills, and view statements 24/7.",
                    "Bill Pay is a free service that lets you pay bills online. Just add your payees and schedule payments."
                ]
            }
        };
        
        this.faqData = [
            {
                question: "How do I open a new account?",
                answer: "You can open a new account by visiting any SmartBank branch with valid ID and proof of address, or start the process online through our website. You'll need to be at least 18 years old and have a Social Security number.",
                category: "accounts"
            },
            {
                question: "What are the different types of accounts?",
                answer: "SmartBank offers Checking accounts for daily transactions, Savings accounts with competitive interest rates, and Business accounts for commercial banking needs. Each has different features and benefits.",
                category: "accounts"
            },
            {
                question: "How do I transfer money to another account?",
                answer: "You can transfer money through our mobile app, online banking portal, or by visiting a branch. Transfers between SmartBank accounts are instant, while external transfers take 1-3 business days.",
                category: "transactions"
            },
            {
                question: "What are the current interest rates?",
                answer: "Interest rates vary by product. Current rates: Savings accounts up to 2.5% APY, Personal loans starting at 6.99% APR, Mortgage rates from 5.5% APR. Rates are subject to change based on market conditions.",
                category: "loans"
            },
            {
                question: "How do I report a lost or stolen card?",
                answer: "Immediately call 1-800-SMARTBANK to report your lost or stolen card. We'll freeze the account and issue a new card. You can also lock your card temporarily through the mobile app.",
                category: "security"
            },
            {
                question: "Is online banking secure?",
                answer: "Yes, SmartBank uses industry-standard encryption and multi-factor authentication. We also monitor accounts 24/7 for suspicious activity. Never share your login credentials with anyone.",
                category: "security"
            },
            {
                question: "What are the monthly fees?",
                answer: "Basic checking accounts have no monthly fees with direct deposit. Savings accounts are fee-free. Business accounts may have monthly maintenance fees based on balance and transaction volume.",
                category: "fees"
            },
            {
                question: "How do I set up bill pay?",
                answer: "Log into online banking or the mobile app, select Bill Pay, and add your payees. You can schedule one-time or recurring payments. Bill Pay is free for all SmartBank customers.",
                category: "digital"
            },
            {
                question: "What is the daily withdrawal limit?",
                answer: "ATM withdrawal limits are $500 per day for most accounts. You can request a temporary increase for emergencies by calling customer service.",
                category: "transactions"
            },
            {
                question: "How do I close an account?",
                answer: "To close an account, visit any branch with proper identification or call customer service. All funds must be withdrawn and automatic payments transferred before closure.",
                category: "accounts"
            }
        ];
        
        this.initialize();
    }

    initialize() {
        this.checkBrowserSupport();
        this.setupVoiceRecognition();
        this.setupEventListeners();
        this.loadFAQ();
        this.setupChatInterface();
    }

    checkBrowserSupport() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (SpeechRecognition) {
            this.isSupported = true;
            console.log('Voice recognition supported for banking help');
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
            this.updateVoiceUI('Listening... Ask your banking question');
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
                this.processHelpQuestion(transcript, confidence);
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
        // Voice button
        const voiceButton = document.getElementById('voiceButton');
        if (voiceButton) {
            voiceButton.addEventListener('click', () => {
                this.toggleVoiceRecognition();
            });
        }

        // Help question buttons
        document.querySelectorAll('.help-question-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const question = btn.dataset.question;
                this.processHelpQuestion(question, 1.0);
            });
        });

        // Help category buttons
        document.querySelectorAll('.help-category').forEach(category => {
            category.addEventListener('click', () => {
                const categoryName = category.dataset.category;
                this.showCategoryHelp(categoryName);
            });
        });

        // Chat form
        const chatForm = document.getElementById('chatForm');
        if (chatForm) {
            chatForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const input = document.getElementById('chatInput');
                const question = input.value.trim();
                if (question) {
                    this.processHelpQuestion(question, 1.0);
                    input.value = '';
                }
            });
        }

        // Clear chat button
        const clearChat = document.getElementById('clearChat');
        if (clearChat) {
            clearChat.addEventListener('click', () => {
                this.clearChatMessages();
            });
        }
    }

    setupChatInterface() {
        // Initialize chat with welcome message
        this.addChatMessage('Hello! I\'m your SmartBank Help Assistant. I can help you with any banking questions. You can ask me about accounts, transactions, loans, security, fees, or digital banking. How can I help you today?', 'ai');
    }

    loadFAQ() {
        const faqSection = document.getElementById('faqSection');
        if (!faqSection) return;

        faqSection.innerHTML = '';
        this.faqData.forEach((faq, index) => {
            const faqItem = document.createElement('div');
            faqItem.className = 'faq-item';
            faqItem.innerHTML = `
                <div class="flex items-start justify-between cursor-pointer" onclick="bankingHelp.toggleFAQ(${index})">
                    <div class="flex-1">
                        <h4 class="font-semibold text-gray-900 dark:text-white mb-2">${faq.question}</h4>
                        <p class="text-gray-600 dark:text-gray-400 text-sm hidden" id="faq-answer-${index}">${faq.answer}</p>
                    </div>
                    <i data-lucide="chevron-down" class="w-5 h-5 text-gray-500 transition-transform" id="faq-icon-${index}"></i>
                </div>
            `;
            faqSection.appendChild(faqItem);
        });

        // Reinitialize Lucide icons
        lucide.createIcons();
    }

    toggleFAQ(index) {
        const answer = document.getElementById(`faq-answer-${index}`);
        const icon = document.getElementById(`faq-icon-${index}`);
        
        if (answer.classList.contains('hidden')) {
            answer.classList.remove('hidden');
            icon.style.transform = 'rotate(180deg)';
        } else {
            answer.classList.add('hidden');
            icon.style.transform = 'rotate(0deg)';
        }
    }

    async processHelpQuestion(question, confidence) {
        console.log(`Help question: "${question}" (confidence: ${confidence})`);
        
        this.updateVoiceUI(`Processing: "${question}"`);
        this.addChatMessage(question, 'user');

        try {
            // Try AI processing first
            let response = await this.processWithAI(question);
            
            if (!response) {
                // Fallback to pattern matching
                response = this.getHelpResponse(question);
            }
            
            this.addChatMessage(response, 'ai');
            this.speak(response);
            this.updateVoiceUI(response);
            
        } catch (error) {
            console.error('Help processing error:', error);
            const fallbackResponse = this.getHelpResponse(question);
            this.addChatMessage(fallbackResponse, 'ai');
            this.speak(fallbackResponse);
            this.updateVoiceUI(fallbackResponse);
        }
    }

    async processWithAI(question) {
        if (this.aiProvider === 'mock') {
            return null;
        }

        // TODO: Add real AI processing here
        // For now, use pattern matching
        return null;
    }

    getHelpResponse(question) {
        const lowerQuestion = question.toLowerCase();
        
        // Check for category matches
        for (const [category, data] of Object.entries(this.helpCategories)) {
            for (const keyword of data.keywords) {
                if (lowerQuestion.includes(keyword)) {
                    return data.responses[Math.floor(Math.random() * data.responses.length)];
                }
            }
        }
        
        // Check FAQ matches
        for (const faq of this.faqData) {
            if (lowerQuestion.includes(faq.question.toLowerCase()) || 
                lowerQuestion.includes(faq.category.toLowerCase())) {
                return faq.answer;
            }
        }
        
        // Default responses for common banking questions
        const defaultResponses = [
            "I can help you with account management, transactions, loans, security, fees, and digital banking. What specific banking topic would you like to know about?",
            "For more detailed information about your specific situation, I recommend visiting a SmartBank branch or calling our customer service at 1-800-SMARTBANK.",
            "SmartBank offers comprehensive banking services including checking and savings accounts, loans, credit cards, and digital banking. What would you like to learn more about?",
            "You can find detailed information about all our services on our website or by speaking with a banking representative at any branch."
        ];
        
        return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
    }

    showCategoryHelp(category) {
        const categoryData = this.helpCategories[category];
        if (categoryData) {
            const response = categoryData.responses[Math.floor(Math.random() * categoryData.responses.length)];
            this.addChatMessage(`About ${category}: ${response}`, 'ai');
            this.speak(response);
        }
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
        this.updateVoiceUI('Click to ask your question');
        this.showVoiceWaves(false);
        
        const voiceButton = document.getElementById('voiceButton');
        if (voiceButton) {
            voiceButton.classList.remove('listening');
        }
    }

    speak(text) {
        if (this.synthesis) {
            // Cancel any ongoing speech
            this.synthesis.cancel();
            
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 0.9;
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
                waves.classList.add('active');
            } else {
                waves.classList.remove('active');
            }
        }
    }

    addChatMessage(message, sender) {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-bubble ${sender}-bubble`;
        messageDiv.innerHTML = `<p>${message}</p>`;
        
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    clearChatMessages() {
        const chatMessages = document.getElementById('chatMessages');
        if (chatMessages) {
            chatMessages.innerHTML = '';
            this.addChatMessage('Chat cleared. How can I help you with your banking questions?', 'ai');
        }
    }

    showUnsupportedMessage() {
        const message = `
Voice recognition is not supported in your browser.

Please use:
• Google Chrome (recommended)
• Microsoft Edge
• Safari (limited support)

Alternative: Use the text chat or click the help categories below.
        `;
        
        this.showNotification(message, 'warning');
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg max-w-sm ${
            type === 'error' ? 'bg-red-500' : 
            type === 'warning' ? 'bg-yellow-500' : 
            'bg-blue-500'
        } text-white`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Remove after 5 seconds
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    // Public methods
    setAPIKey(apiKey, provider = 'cohere') {
        this.apiKey = apiKey;
        this.aiProvider = provider;
        console.log(`Banking help API key configured for ${provider}`);
    }
}

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit for other scripts to load
    setTimeout(() => {
        window.bankingHelp = new BankingHelpVoiceAssistant();
        
        // Try to connect to existing API key
        if (window.COHERE_API_KEY) {
            window.bankingHelp.setAPIKey(window.COHERE_API_KEY, 'cohere');
        }
        
        console.log('Banking Help Voice Assistant initialized');
    }, 1000);
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BankingHelpVoiceAssistant;
}
