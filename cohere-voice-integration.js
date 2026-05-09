// Cohere AI Voice Assistant Integration for SmartBank
// This file adds real Cohere AI processing to your voice assistant

class CohereVoiceAssistant {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.baseURL = 'https://api.cohere.ai/v1';
        this.model = 'command'; // Cohere's command model for instructions
        this.voiceAssistant = null;
        this.initialize();
    }

    initialize() {
        // Load Cohere SDK or use fetch API
        this.loadCohereSDK();
        this.setupVoiceAssistant();
    }

    loadCohereSDK() {
        // Option 1: Load Cohere SDK from CDN
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/@cohereai/cohere-js';
        script.onload = () => {
            console.log('Cohere SDK loaded');
            this.cohereSDK = window.Cohere;
        };
        document.head.appendChild(script);
    }

    setupVoiceAssistant() {
        // Wait for existing voice assistant to initialize
        setTimeout(() => {
            if (window.voiceAssistant) {
                this.voiceAssistant = window.voiceAssistant;
                this.voiceAssistant.setAPIKey(this.apiKey, 'cohere');
                this.overrideProcessWithAI();
                console.log('Cohere integration ready');
            }
        }, 2000);
    }

    overrideProcessWithAI() {
        // Override the processWithAI method to use Cohere
        const originalProcess = this.voiceAssistant.processWithAI.bind(this.voiceAssistant);
        
        this.voiceAssistant.processWithAI = async (transcript) => {
            try {
                const result = await this.processWithCohere(transcript);
                return result;
            } catch (error) {
                console.error('Cohere processing failed, falling back:', error);
                return await originalProcess(transcript);
            }
        };
    }

    async processWithCohere(transcript) {
        const prompt = this.buildBankingPrompt(transcript);
        
        try {
            let response;
            
            // Use Cohere SDK if available, otherwise use fetch
            if (this.cohereSDK) {
                response = await this.processWithSDK(prompt);
            } else {
                response = await this.processWithFetch(prompt);
            }
            
            return this.parseCohereResponse(response);
            
        } catch (error) {
            console.error('Cohere API error:', error);
            throw error;
        }
    }

    buildBankingPrompt(transcript) {
        return `You are a helpful banking assistant. Process the user's voice command and respond with structured JSON.

User said: "${transcript}"

Available actions:
- check_balance: Check account balance
- transfer_money: Transfer money between accounts  
- create_account: Create new bank account
- show_transactions: Show recent transactions
- pay_bills: Pay outstanding bills
- investment_advice: Provide investment recommendations
- show_dashboard: Navigate to dashboard
- show_accounts: Navigate to accounts page

Respond ONLY with JSON in this format:
{
  "action": "action_name",
  "parameters": {
    "amount": 0,
    "from_account": "",
    "to_account": "",
    "account_type": "",
    "bill_type": ""
  },
  "response": "Natural language response to user",
  "confidence": 0.95,
  "next_steps": ["step1", "step2"]
}

Examples:
User: "What's my balance?"
Response: {"action": "check_balance", "parameters": {}, "response": "I'll check your account balance for you.", "confidence": 0.98, "next_steps": ["fetch_balance"]}

User: "Transfer $500 to savings"  
Response: {"action": "transfer_money", "parameters": {"amount": 500, "to_account": "savings"}, "response": "I'll help you transfer $500 to your savings account.", "confidence": 0.95, "next_steps": ["navigate_to_transfer", "prefill_form"]}`;
    }

    async processWithSDK(prompt) {
        const cohere = new this.cohereSDK.CohereClient({ apiKey: this.apiKey });
        
        const response = await cohere.generate({
            model: this.model,
            prompt: prompt,
            maxTokens: 300,
            temperature: 0.3,
            k: 0,
            p: 0.75,
            frequencyPenalty: 0,
            presencePenalty: 0,
            stopSequences: [],
            returnLikelihoods: 'NONE'
        });

        return response.generations[0].text;
    }

    async processWithFetch(prompt) {
        const response = await fetch(`${this.baseURL}/generate`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json',
                'Cohere-Version': '2024-05-21'
            },
            body: JSON.stringify({
                model: this.model,
                prompt: prompt,
                maxTokens: 300,
                temperature: 0.3,
                k: 0,
                p: 0.75,
                frequencyPenalty: 0,
                presencePenalty: 0,
                stopSequences: [],
                returnLikelihoods: 'NONE'
            })
        });

        if (!response.ok) {
            throw new Error(`Cohere API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        return data.generations[0].text;
    }

    parseCohereResponse(response) {
        try {
            // Extract JSON from response
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('No JSON found in Cohere response');
            }

            const parsed = JSON.parse(jsonMatch[0]);
            
            // Validate required fields
            if (!parsed.action || !parsed.response) {
                throw new Error('Invalid response format');
            }

            return {
                action: parsed.action,
                parameters: parsed.parameters || {},
                response: parsed.response,
                confidence: parsed.confidence || 0.8,
                nextSteps: parsed.next_steps || []
            };

        } catch (error) {
            console.error('Failed to parse Cohere response:', error);
            console.log('Raw response:', response);
            
            // Fallback response
            return {
                action: 'unknown',
                parameters: {},
                response: 'I understand you want help with banking, but I need more specific information.',
                confidence: 0.3,
                nextSteps: []
            };
        }
    }

    // Advanced banking-specific methods
    async getFinancialAdvice(userProfile, transactions) {
        const prompt = `As a financial advisor, analyze this user's data and provide personalized advice:

User Profile: ${JSON.stringify(userProfile)}
Recent Transactions: ${JSON.stringify(transactions.slice(0, 10))}

Provide advice on:
1. Spending patterns analysis
2. Savings recommendations  
3. Investment suggestions
4. Budget optimization
5. Financial health score (0-100)

Respond with JSON:
{
  "analysis": {
    "spending_patterns": "analysis here",
    "savings_rate": "percentage",
    "financial_health_score": 85
  },
  "recommendations": [
    "recommendation 1",
    "recommendation 2"
  ],
  "insights": [
    "insight 1", 
    "insight 2"
  ]
}`;

        try {
            const response = await this.processWithCohere(prompt);
            return JSON.parse(response);
        } catch (error) {
            console.error('Financial advice failed:', error);
            return null;
        }
    }

    async detectIntent(transcript) {
        const prompt = `Classify the user's intent from this banking command: "${transcript}"

Possible intents:
- balance_inquiry: User wants to check balance
- money_transfer: User wants to transfer money
- account_creation: User wants to create account
- transaction_inquiry: User wants to see transactions
- bill_payment: User wants to pay bills
- investment_inquiry: User wants investment advice
- navigation: User wants to navigate to a page
- general_help: User needs general assistance

Respond with JSON:
{
  "intent": "intent_name",
  "confidence": 0.95,
  "entities": {
    "amount": 500,
    "account_type": "savings",
    "destination": "checking"
  }
}`;

        try {
            const response = await this.processWithCohere(prompt);
            return JSON.parse(response);
        } catch (error) {
            console.error('Intent detection failed:', error);
            return { intent: 'general_help', confidence: 0.3, entities: {} };
        }
    }

    async generateNaturalResponse(userMessage, context = {}) {
        const prompt = `You are a friendly banking assistant. Respond naturally to this user message:

User: "${userMessage}"
Context: ${JSON.stringify(context)}

Guidelines:
- Be helpful and professional
- Keep responses concise but informative
- If action is needed, explain what you'll do
- Use banking terminology appropriately

Response:`;

        try {
            const response = await this.processWithCohere(prompt);
            return response.trim();
        } catch (error) {
            console.error('Natural response failed:', error);
            return "I'm here to help with your banking needs. Could you please tell me more about what you'd like to do?";
        }
    }
}

// Easy setup function
function setupCohereVoiceAssistant(apiKey) {
    if (!apiKey) {
        console.error('Cohere API key is required');
        return null;
    }

    // Create Cohere integration
    const cohereAssistant = new CohereVoiceAssistant(apiKey);
    
    // Make globally available
    window.cohereVoiceAssistant = cohereAssistant;
    
    console.log('Cohere Voice Assistant initialized');
    return cohereAssistant;
}

// Auto-setup if API key is provided
document.addEventListener('DOMContentLoaded', () => {
    // Check for API key in various places
    const apiKey = 
        localStorage.getItem('cohere_api_key') ||
        window.COHERE_API_KEY ||
        'your-api-key-here'; // Replace with actual key

    if (apiKey && apiKey !== 'your-api-key-here') {
        setupCohereVoiceAssistant(apiKey);
    } else {
        console.log('Cohere API key not found. Voice assistant will use pattern matching.');
        console.log('To enable Cohere AI:');
        console.log('1. Get API key from https://cohere.com/');
        console.log('2. Set window.COHERE_API_KEY = "your-key"');
        console.log('3. Or call setupCohereVoiceAssistant("your-key")');
    }
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CohereVoiceAssistant, setupCohereVoiceAssistant };
}
