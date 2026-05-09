# Voice Assistant API Integration Guide

## Overview
Complete guide for integrating APIs to power the SmartBank AI Voice Assistant with Cohere, OpenAI, Claude, and other AI services.

## Table of Contents
1. [Required APIs & Services](#required-apis--services)
2. [API Keys Setup](#api-keys-setup)
3. [Cohere AI Integration](#cohere-ai-integration)
4. [OpenAI Integration](#openai-integration)
5. [Claude (Anthropic) Integration](#claude-anthropic-integration)
6. [Voice Recognition APIs](#voice-recognition-apis)
7. [Banking API Integration](#banking-api-integration)
8. [Code Implementation](#code-implementation)
9. [Security Best Practices](#security-best-practices)
10. [Cost Management](#cost-management)

---

## Required APIs & Services

### AI Services (Choose One or Multiple)
- **Cohere AI** - Excellent for text generation and understanding
- **OpenAI GPT-4** - Most capable model for complex tasks
- **Anthropic Claude** - Great for conversational AI
- **Google Gemini** - Good alternative with competitive pricing

### Voice Services
- **Web Speech API** - Free, built into browsers (limited)
- **Google Cloud Speech-to-Text** - High accuracy, paid
- **Azure Speech Services** - Enterprise-grade, paid
- **AssemblyAI** - Specialized in speech, paid

### Optional Enhancements
- **ElevenLabs** - Realistic voice synthesis
- **Stripe API** - Payment processing
- **Plaid API** - Bank account connection
- **Twilio** - SMS/voice notifications

---

## API Keys Setup

### Step 1: Get API Keys

#### Cohere AI
```bash
# 1. Sign up at https://cohere.com/
# 2. Go to Dashboard > API Keys
# 3. Create new API key
# 4. Copy key: "cohere-xxxxxxxxxxxxxxxx"
```

#### OpenAI
```bash
# 1. Sign up at https://platform.openai.com/
# 2. Go to API Keys section
# 3. Create new secret key
# 4. Copy key: "sk-xxxxxxxxxxxxxxxx"
```

#### Anthropic Claude
```bash
# 1. Sign up at https://console.anthropic.com/
# 2. Go to API Keys
# 3. Generate new key
# 4. Copy key: "sk-ant-xxxxxxxxxxxxxxxx"
```

#### Google Cloud Speech
```bash
# 1. Create Google Cloud project
# 2. Enable Cloud Speech-to-Text API
# 3. Create service account key
# 4. Download JSON credentials
```

### Step 2: Environment Setup
Create `.env` file for development:
```env
# AI Services
COHERE_API_KEY=cohere-your-api-key-here
OPENAI_API_KEY=sk-openai-key-here
ANTHROPIC_API_KEY=sk-ant-claude-key-here

# Voice Services
GOOGLE_CLOUD_CREDENTIALS=path/to/credentials.json
AZURE_SPEECH_KEY=azure-speech-key-here

# Banking APIs
PLAID_CLIENT_ID=plaid-client-id
PLAID_SECRET=plaid-secret
STRIPE_SECRET_KEY=sk-stripe-key-here

# Application
NODE_ENV=development
API_BASE_URL=http://localhost:8000
```

---

## Cohere AI Integration

### Setup & Installation
```bash
# Install Cohere SDK
npm install @cohereai/cohere-js

# Or use CDN
<script src="https://cdn.jsdelivr.net/npm/@cohereai/cohere-js"></script>
```

### Basic Integration
```javascript
import { CohereClient } from '@cohereai/cohere-js';

class CohereAIIntegration {
    constructor(apiKey) {
        this.client = new CohereClient({ apiKey });
    }

    async processVoiceCommand(transcript, context = {}) {
        try {
            const prompt = this.buildPrompt(transcript, context);
            
            const response = await this.client.generate({
                model: 'command',
                prompt: prompt,
                maxTokens: 300,
                temperature: 0.7,
                k: 0,
                p: 0.75,
                frequencyPenalty: 0,
                presencePenalty: 0,
                stopSequences: [],
                returnLikelihoods: 'NONE'
            });

            return this.parseResponse(response.generations[0].text);
        } catch (error) {
            console.error('Cohere API error:', error);
            return { error: 'Failed to process command' };
        }
    }

    buildPrompt(transcript, context) {
        return `You are a helpful banking assistant. Process the following voice command and respond with appropriate action.

User: "${transcript}"
Context: ${JSON.stringify(context)}

Respond in JSON format:
{
  "action": "check_balance|transfer_money|create_account|show_transactions",
  "parameters": {
    "amount": 0,
    "from_account": "",
    "to_account": "",
    "account_type": ""
  },
  "response": "Natural language response to user",
  "confidence": 0.95
}`;
    }

    parseResponse(response) {
        try {
            return JSON.parse(response);
        } catch (error) {
            return {
                action: 'unknown',
                response: response,
                confidence: 0.5
            };
        }
    }

    async generateFinancialAdvice(userProfile, transactions) {
        const prompt = `Analyze this user's financial data and provide personalized advice:

User Profile: ${JSON.stringify(userProfile)}
Recent Transactions: ${JSON.stringify(transactions.slice(0, 10))}

Provide advice on:
1. Spending patterns
2. Savings recommendations
3. Investment suggestions
4. Budget optimization

Response format: JSON with insights array and recommendations array`;

        const response = await this.client.generate({
            model: 'command',
            prompt: prompt,
            maxTokens: 500,
            temperature: 0.3
        });

        return JSON.parse(response.generations[0].text);
    }
}
```

### Advanced Cohere Features
```javascript
class AdvancedCohereAI extends CohereAIIntegration {
    async classifyIntent(transcript) {
        const response = await this.client.classify({
            model: 'embed-english-v2.0',
            inputs: [transcript],
            examples: [
                { text: "What's my balance?", label: "check_balance" },
                { text: "Transfer $500 to savings", label: "transfer_money" },
                { text: "Create a new account", label: "create_account" },
                { text: "Show recent transactions", label: "show_transactions" }
            ]
        });

        return response.classifications[0];
    }

    async generateEmbeddings(texts) {
        const response = await this.client.embed({
            model: 'embed-english-v2.0',
            texts: texts
        });

        return response.embeddings;
    }

    async detectFraudulentTransaction(transaction, userHistory) {
        const prompt = `Analyze this transaction for potential fraud:

Transaction: ${JSON.stringify(transaction)}
User History: ${JSON.stringify(userHistory)}

Respond with fraud risk score (0-1) and reasoning:
{
  "risk_score": 0.15,
  "reasoning": "Transaction pattern matches user behavior",
  "recommendation": "allow"
}`;

        const response = await this.client.generate({
            model: 'command',
            prompt: prompt,
            maxTokens: 200,
            temperature: 0.1
        });

        return JSON.parse(response.generations[0].text);
    }
}
```

---

## OpenAI Integration

### Setup & Installation
```bash
# Install OpenAI SDK
npm install openai

# Or use CDN
<script src="https://cdn.jsdelivr.net/npm/openai"></script>
```

### Basic Integration
```javascript
import OpenAI from 'openai';

class OpenAIIntegration {
    constructor(apiKey) {
        this.client = new OpenAI({ apiKey });
    }

    async processVoiceCommand(transcript, context = {}) {
        try {
            const systemPrompt = `You are a helpful banking AI assistant. Process voice commands and respond with structured JSON.
            
            Available actions:
            - check_balance: Return account balance
            - transfer_money: Transfer between accounts
            - create_account: Create new account
            - show_transactions: Show recent transactions
            - pay_bills: Pay outstanding bills
            - investment_advice: Provide investment recommendations
            
            Always respond with valid JSON containing action, parameters, response, and confidence.`;

            const response = await this.client.chat.completions.create({
                model: 'gpt-4',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: `User said: "${transcript}". Context: ${JSON.stringify(context)}` }
                ],
                max_tokens: 300,
                temperature: 0.7,
                response_format: { type: 'json_object' }
            });

            return JSON.parse(response.choices[0].message.content);
        } catch (error) {
            console.error('OpenAI API error:', error);
            return { error: 'Failed to process command' };
        }
    }

    async generatePersonalizedAdvice(userProfile, financialData) {
        const response = await this.client.chat.completions.create({
            model: 'gpt-4',
            messages: [
                {
                    role: 'system',
                    content: 'You are a certified financial advisor. Provide personalized, actionable financial advice.'
                },
                {
                    role: 'user',
                    content: `Analyze this financial data and provide comprehensive advice:
                    
                    User Profile: ${JSON.stringify(userProfile)}
                    Financial Data: ${JSON.stringify(financialData)}
                    
                    Include:
                    1. Financial health assessment
                    2. Specific recommendations
                    3. Risk analysis
                    4. Action plan`
                }
            ],
            max_tokens: 800,
            temperature: 0.3
        });

        return response.choices[0].message.content;
    }

    async analyzeSpendingPatterns(transactions) {
        const response = await this.client.chat.completions.create({
            model: 'gpt-4',
            messages: [
                {
                    role: 'system',
                    content: 'Analyze spending patterns and provide insights.'
                },
                {
                    role: 'user',
                    content: `Analyze these transactions: ${JSON.stringify(transactions)}
                    
                    Provide:
                    1. Spending categories breakdown
                    2. Unusual patterns
                    3. Optimization opportunities
                    4. Budget recommendations`
                }
            ],
            max_tokens: 600,
            temperature: 0.2
        });

        return response.choices[0].message.content;
    }
}
```

### OpenAI Function Calling
```javascript
class OpenAIFunctionCalling extends OpenAIIntegration {
    async processWithFunctions(transcript) {
        const tools = [
            {
                type: 'function',
                function: {
                    name: 'check_balance',
                    description: 'Check account balance',
                    parameters: {
                        type: 'object',
                        properties: {
                            account_type: {
                                type: 'string',
                                enum: ['checking', 'savings', 'business', 'all']
                            }
                        }
                    }
                }
            },
            {
                type: 'function',
                function: {
                    name: 'transfer_money',
                    description: 'Transfer money between accounts',
                    parameters: {
                        type: 'object',
                        properties: {
                            from_account: { type: 'string' },
                            to_account: { type: 'string' },
                            amount: { type: 'number' }
                        },
                        required: ['from_account', 'to_account', 'amount']
                    }
                }
            },
            {
                type: 'function',
                function: {
                    name: 'create_account',
                    description: 'Create new bank account',
                    parameters: {
                        type: 'object',
                        properties: {
                            account_type: {
                                type: 'string',
                                enum: ['checking', 'savings', 'business', 'investment']
                            },
                            initial_deposit: { type: 'number' }
                        }
                    }
                }
            }
        ];

        const response = await this.client.chat.completions.create({
            model: 'gpt-4',
            messages: [
                { role: 'system', content: 'You are a banking assistant. Use the available functions to help users.' },
                { role: 'user', content: transcript }
            ],
            tools: tools,
            tool_choice: 'auto'
        });

        const message = response.choices[0].message;
        
        if (message.tool_calls) {
            return await this.executeToolCalls(message.tool_calls);
        }

        return { response: message.content };
    }

    async executeToolCalls(toolCalls) {
        const results = [];
        
        for (const toolCall of toolCalls) {
            const functionName = toolCall.function.name;
            const functionArgs = JSON.parse(toolCall.function.arguments);
            
            switch (functionName) {
                case 'check_balance':
                    results.push(await this.checkBalance(functionArgs.account_type));
                    break;
                case 'transfer_money':
                    results.push(await this.transferMoney(functionArgs));
                    break;
                case 'create_account':
                    results.push(await this.createAccount(functionArgs));
                    break;
            }
        }

        return results;
    }
}
```

---

## Claude (Anthropic) Integration

### Setup & Installation
```bash
# Install Anthropic SDK
npm install @anthropic-ai/sdk

# Or use CDN
<script src="https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk"></script>
```

### Basic Integration
```javascript
import Anthropic from '@anthropic-ai/sdk';

class ClaudeIntegration {
    constructor(apiKey) {
        this.client = new Anthropic({ apiKey });
    }

    async processVoiceCommand(transcript, context = {}) {
        try {
            const response = await this.client.messages.create({
                model: 'claude-3-sonnet-20240229',
                max_tokens: 300,
                temperature: 0.7,
                messages: [
                    {
                        role: 'user',
                        content: `You are a helpful banking AI assistant. Process this voice command and respond with structured JSON.

User said: "${transcript}"
Context: ${JSON.stringify(context)}

Available actions: check_balance, transfer_money, create_account, show_transactions, pay_bills, investment_advice

Respond with JSON:
{
  "action": "action_name",
  "parameters": {...},
  "response": "Natural language response",
  "confidence": 0.95,
  "next_steps": ["step1", "step2"]
}`
                    }
                ]
            });

            return JSON.parse(response.content[0].text);
        } catch (error) {
            console.error('Claude API error:', error);
            return { error: 'Failed to process command' };
        }
    }

    async generateFinancialInsights(userProfile, transactions) {
        const response = await this.client.messages.create({
            model: 'claude-3-sonnet-20240229',
            max_tokens: 1000,
            temperature: 0.3,
            messages: [
                {
                    role: 'user',
                    content: `As a financial advisor, analyze this data and provide comprehensive insights:

User Profile: ${JSON.stringify(userProfile)}
Recent Transactions: ${JSON.stringify(transactions.slice(0, 20))}

Provide analysis on:
1. Financial health score (0-100)
2. Spending patterns analysis
3. Savings rate assessment
4. Risk tolerance evaluation
5. Specific recommendations
6. Goal setting advice

Format as detailed JSON with sections for each analysis area.`
                }
            ]
        });

        return response.content[0].text;
    }

    async conversationalBanking(userMessage, conversationHistory = []) {
        const messages = [
            {
                role: 'user',
                content: `You are Claude, a friendly and knowledgeable banking assistant. Help users with their banking needs in a conversational manner.

Previous conversation: ${JSON.stringify(conversationHistory)}

Current user message: "${userMessage}"

Respond naturally and helpfully. If you need to perform actions, indicate what you'll do.`
            }
        ];

        const response = await this.client.messages.create({
            model: 'claude-3-sonnet-20240229',
            max_tokens: 500,
            temperature: 0.8,
            messages: messages
        });

        return response.content[0].text;
    }
}
```

---

## Voice Recognition APIs

### Option 1: Web Speech API (Free, Built-in)
```javascript
class WebSpeechRecognition {
    constructor() {
        this.recognition = null;
        this.isSupported = false;
        this.setupRecognition();
    }

    setupRecognition() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (SpeechRecognition) {
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = true;
            this.recognition.lang = 'en-US';
            this.isSupported = true;
            
            this.setupEventHandlers();
        }
    }

    setupEventHandlers() {
        this.recognition.onstart = () => console.log('Speech recognition started');
        this.recognition.onresult = (event) => this.handleResult(event);
        this.recognition.onerror = (event) => console.error('Speech error:', event.error);
        this.recognition.onend = () => console.log('Speech recognition ended');
    }

    handleResult(event) {
        const current = event.resultIndex;
        const transcript = event.results[current][0].transcript;
        
        if (event.results[current].isFinal) {
            this.onFinalResult(transcript);
        } else {
            this.onInterimResult(transcript);
        }
    }

    async startListening() {
        if (!this.isSupported) {
            throw new Error('Speech recognition not supported');
        }
        
        return new Promise((resolve, reject) => {
            this.recognition.onresult = (event) => {
                const transcript = event.results[event.resultIndex][0].transcript;
                if (event.results[event.resultIndex].isFinal) {
                    resolve(transcript);
                }
            };
            
            this.recognition.onerror = reject;
            this.recognition.start();
        });
    }
}
```

### Option 2: Google Cloud Speech-to-Text
```javascript
class GoogleSpeechRecognition {
    constructor(credentials) {
        this.credentials = credentials;
        this.isInitialized = false;
    }

    async initialize() {
        // Load Google Cloud libraries
        const script = document.createElement('script');
        script.src = 'https://www.gstatic.com/jsapi/google.js';
        document.head.appendChild(script);
        
        await new Promise(resolve => {
            script.onload = resolve;
        });

        google.load('client', '1', {
            callback: () => {
                google.client.init({
                    apiKey: this.credentials.apiKey,
                    discoveryDocs: ['https://speech.googleapis.com/$discovery/rest?version=v1']
                }).then(() => {
                    this.isInitialized = true;
                });
            }
        });
    }

    async recognizeSpeech(audioBlob) {
        if (!this.isInitialized) {
            await this.initialize();
        }

        const base64Audio = await this.blobToBase64(audioBlob);
        
        const request = {
            config: {
                encoding: 'WEBM_OPUS',
                sampleRateHertz: 48000,
                languageCode: 'en-US'
            },
            audio: {
                content: base64Audio.split(',')[1]
            }
        };

        const response = await gapi.client.speech.speech.recognize(request);
        return response.result.results[0].alternatives[0].transcript;
    }

    blobToBase64(blob) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.readAsDataURL(blob);
        });
    }
}
```

### Option 3: AssemblyAI (High Accuracy)
```javascript
class AssemblyAIRecognition {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.baseURL = 'https://api.assemblyai.com/v2';
    }

    async transcribeAudio(audioBlob) {
        // Upload audio
        const uploadUrl = await this.uploadAudio(audioBlob);
        
        // Start transcription
        const transcript = await this.startTranscription(uploadUrl);
        
        return transcript;
    }

    async uploadAudio(audioBlob) {
        const response = await fetch(`${this.baseURL}/upload`, {
            method: 'POST',
            headers: {
                'Authorization': this.apiKey,
                'Content-Type': 'application/octet-stream'
            },
            body: audioBlob
        });

        const data = await response.json();
        return data.upload_url;
    }

    async startTranscription(audioUrl) {
        const response = await fetch(`${this.baseURL}/transcript`, {
            method: 'POST',
            headers: {
                'Authorization': this.apiKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                audio_url: audioUrl,
                language_code: 'en',
                punctuate: true,
                format_text: true,
                auto_highlights: true,
                sentiment_analysis: true
            })
        });

        const transcript = await response.json();
        return await this.pollTranscription(transcript.id);
    }

    async pollTranscription(transcriptId) {
        const maxAttempts = 60;
        let attempts = 0;

        while (attempts < maxAttempts) {
            const response = await fetch(`${this.baseURL}/transcript/${transcriptId}`, {
                headers: { 'Authorization': this.apiKey }
            });

            const transcript = await response.json();

            if (transcript.status === 'completed') {
                return transcript.text;
            } else if (transcript.status === 'error') {
                throw new Error('Transcription failed');
            }

            await new Promise(resolve => setTimeout(resolve, 1000));
            attempts++;
        }

        throw new Error('Transcription timeout');
    }
}
```

---

## Banking API Integration

### Plaid API (Bank Account Connection)
```javascript
class PlaidIntegration {
    constructor(clientId, secret) {
        this.clientId = clientId;
        this.secret = secret;
        this.environment = 'sandbox'; // or 'development', 'production'
    }

    async initializePlaidLink() {
        // Load Plaid Link script
        const script = document.createElement('script');
        script.src = 'https://cdn.plaid.com/link/v2/stable/link-initialize.js';
        document.head.appendChild(script);

        await new Promise(resolve => {
            script.onload = resolve;
        });

        return new Promise((resolve, reject) => {
            const handler = Plaid.create({
                token: await this.createLinkToken(),
                onSuccess: async (public_token) => {
                    const accessToken = await this.exchangePublicToken(public_token);
                    resolve(accessToken);
                },
                onLoad: () => console.log('Plaid Link loaded'),
                onExit: (err, metadata) => {
                    if (err) reject(err);
                },
                receivedRedirectUri: null,
                countryCodes: ['US'],
                language: 'en',
                products: ['auth', 'transactions'],
                webhook: 'https://your-domain.com/plaid-webhook'
            });

            handler.open();
        });
    }

    async createLinkToken() {
        const response = await fetch('/api/plaid/create_link_token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                client_id: this.clientId,
                secret: this.secret,
                products: ['auth', 'transactions'],
                country_codes: ['US'],
                language: 'en',
                user: { client_user_id: 'user-123' }
            })
        });

        const data = await response.json();
        return data.link_token;
    }

    async exchangePublicToken(publicToken) {
        const response = await fetch('/api/plaid/exchange_token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                client_id: this.clientId,
                secret: this.secret,
                public_token: publicToken
            })
        });

        const data = await response.json();
        return data.access_token;
    }

    async getTransactions(accessToken, startDate, endDate) {
        const response = await fetch('/api/plaid/transactions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                client_id: this.clientId,
                secret: this.secret,
                access_token: accessToken,
                start_date: startDate,
                end_date: endDate
            })
        });

        return await response.json();
    }
}
```

### Stripe API (Payment Processing)
```javascript
class StripeIntegration {
    constructor(secretKey) {
        this.stripe = Stripe(secretKey);
    }

    async createPaymentIntent(amount, currency = 'usd') {
        const response = await fetch('/api/create-payment-intent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                amount: amount * 100, // Convert to cents
                currency: currency,
                payment_method_types: ['card']
            })
        });

        const { client_secret } = await response.json();
        return client_secret;
    }

    async confirmPayment(clientSecret, paymentMethodId) {
        const { error, paymentIntent } = await this.stripe.confirmCardPayment(clientSecret, {
            payment_method: paymentMethodId
        });

        if (error) {
            throw error;
        }

        return paymentIntent;
    }

    async setupBankTransfer(amount, recipientAccount) {
        const response = await fetch('/api/bank-transfer', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                amount: amount * 100,
                currency: 'usd',
                recipient_account: recipientAccount
            })
        });

        return await response.json();
    }
}
```

---

## Code Implementation

### Complete Voice Assistant Integration
```javascript
class SmartBankVoiceAssistant {
    constructor(config) {
        this.config = config;
        this.aiProvider = this.initializeAIProvider();
        this.speechRecognition = this.initializeSpeechRecognition();
        this.speechSynthesis = window.speechSynthesis;
        this.isListening = false;
    }

    initializeAIProvider() {
        switch (this.config.aiProvider) {
            case 'cohere':
                return new CohereAIIntegration(this.config.cohereApiKey);
            case 'openai':
                return new OpenAIIntegration(this.config.openaiApiKey);
            case 'claude':
                return new ClaudeIntegration(this.config.anthropicApiKey);
            default:
                throw new Error('Unsupported AI provider');
        }
    }

    initializeSpeechRecognition() {
        switch (this.config.speechProvider) {
            case 'web':
                return new WebSpeechRecognition();
            case 'google':
                return new GoogleSpeechRecognition(this.config.googleCredentials);
            case 'assemblyai':
                return new AssemblyAIRecognition(this.config.assemblyApiKey);
            default:
                return new WebSpeechRecognition();
        }
    }

    async startListening() {
        if (this.isListening) return;

        this.isListening = true;
        this.updateUI('Listening...');

        try {
            const transcript = await this.speechRecognition.startListening();
            await this.processCommand(transcript);
        } catch (error) {
            console.error('Speech recognition error:', error);
            this.updateUI('Error: ' + error.message);
        } finally {
            this.isListening = false;
            this.updateUI('Click to start');
        }
    }

    async processCommand(transcript) {
        this.updateUI('Processing: ' + transcript);

        try {
            // Get user context
            const context = await this.getUserContext();
            
            // Process with AI
            const result = await this.aiProvider.processVoiceCommand(transcript, context);
            
            // Execute action
            if (result.action && result.action !== 'unknown') {
                await this.executeAction(result);
            }
            
            // Speak response
            this.speak(result.response || 'I processed your command');
            
            // Update UI
            this.updateUI(result.response);
            
        } catch (error) {
            console.error('Command processing error:', error);
            this.speak('Sorry, I had trouble processing that command');
        }
    }

    async executeAction(result) {
        switch (result.action) {
            case 'check_balance':
                await this.checkBalance(result.parameters);
                break;
            case 'transfer_money':
                await this.transferMoney(result.parameters);
                break;
            case 'create_account':
                await this.createAccount(result.parameters);
                break;
            case 'show_transactions':
                await this.showTransactions(result.parameters);
                break;
        }
    }

    async checkBalance(parameters) {
        const balance = await this.api.getBalance(parameters.account_type);
        this.updateDashboard({ balance });
        return balance;
    }

    async transferMoney(parameters) {
        const result = await this.api.transferMoney(
            parameters.from_account,
            parameters.to_account,
            parameters.amount
        );
        this.updateDashboard({ lastTransfer: result });
        return result;
    }

    speak(text) {
        if (this.speechSynthesis) {
            this.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 1.0;
            utterance.pitch = 1.0;
            utterance.volume = 1.0;
            this.speechSynthesis.speak(utterance);
        }
    }

    updateUI(message) {
        document.getElementById('voiceStatus').textContent = message;
        document.getElementById('voiceTranscript').textContent = message;
    }
}
```

### Configuration and Initialization
```javascript
// Configuration
const config = {
    aiProvider: 'cohere', // 'cohere', 'openai', 'claude'
    speechProvider: 'web', // 'web', 'google', 'assemblyai'
    
    // API Keys (load from environment variables)
    cohereApiKey: process.env.COHERE_API_KEY,
    openaiApiKey: process.env.OPENAI_API_KEY,
    anthropicApiKey: process.env.ANTHROPIC_API_KEY,
    assemblyApiKey: process.env.ASSEMBLY_API_KEY,
    googleCredentials: process.env.GOOGLE_CLOUD_CREDENTIALS,
    
    // Feature flags
    enableVoiceSynthesis: true,
    enableBankingAPIs: true,
    enableRealTimeData: false
};

// Initialize the voice assistant
document.addEventListener('DOMContentLoaded', () => {
    const voiceAssistant = new SmartBankVoiceAssistant(config);
    
    // Setup UI event listeners
    document.getElementById('voiceButton').addEventListener('click', () => {
        voiceAssistant.startListening();
    });
    
    // Make globally available
    window.voiceAssistant = voiceAssistant;
});
```

---

## Security Best Practices

### API Key Security
```javascript
// Never expose API keys in frontend code
// Use backend proxy for API calls

class SecureAPIProxy {
    constructor(baseURL) {
        this.baseURL = baseURL;
    }

    async callAIProvider(prompt, context) {
        // Call your backend instead of direct API
        const response = await fetch(`${this.baseURL}/api/ai/process`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${await this.getAuthToken()}`
            },
            body: JSON.stringify({ prompt, context })
        });

        return await response.json();
    }

    async getAuthToken() {
        // Get JWT token from secure storage
        return localStorage.getItem('authToken');
    }
}
```

### Environment Variables
```bash
# .env file (never commit to version control)
COHERE_API_KEY=cohere-xxxxxxxxxxxxxxxx
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxx
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxx
ASSEMBLY_API_KEY=xxxxxxxxxxxxxxxx
GOOGLE_APPLICATION_CREDENTIALS=path/to/credentials.json

# Backend only
STRIPE_SECRET_KEY=sk_live_xxxxxxxxxxxxxx
PLAID_SECRET_KEY=xxxxxxxxxxxxxxxx
```

### Request Validation
```javascript
class RequestValidator {
    static validateVoiceCommand(transcript) {
        // Sanitize input
        const cleanTranscript = transcript.trim().toLowerCase();
        
        // Check for sensitive information
        const sensitivePatterns = [
            /\b\d{4}\s?\d{4}\s?\d{4}\s?\d{4}\b/, // Credit cards
            /\b\d{3}-\d{2}-\d{4}\b/, // SSN
            /\b\d{3}-\d{3}-\d{4}\b/ // Phone numbers
        ];

        for (const pattern of sensitivePatterns) {
            if (pattern.test(cleanTranscript)) {
                throw new Error('Sensitive information detected');
            }
        }

        return cleanTranscript;
    }

    static validateTransferParameters(params) {
        if (!params.amount || params.amount <= 0) {
            throw new Error('Invalid amount');
        }
        
        if (params.amount > 10000) {
            throw new Error('Amount exceeds daily limit');
        }
        
        return true;
    }
}
```

---

## Cost Management

### API Usage Tracking
```javascript
class APIUsageTracker {
    constructor() {
        this.usage = {
            cohere: { requests: 0, tokens: 0, cost: 0 },
            openai: { requests: 0, tokens: 0, cost: 0 },
            claude: { requests: 0, tokens: 0, cost: 0 }
        };
    }

    trackUsage(provider, tokens, model) {
        const rates = {
            cohere: { command: 0.0015 },
            openai: { 'gpt-4': 0.03, 'gpt-3.5-turbo': 0.002 },
            claude: { 'claude-3-sonnet': 0.015 }
        };

        const cost = tokens * rates[provider][model] / 1000;
        
        this.usage[provider].requests++;
        this.usage[provider].tokens += tokens;
        this.usage[provider].cost += cost;

        this.checkBudgetLimits();
    }

    checkBudgetLimits() {
        const dailyBudget = 10; // $10 per day
        const totalCost = Object.values(this.usage).reduce((sum, usage) => sum + usage.cost, 0);
        
        if (totalCost > dailyBudget) {
            console.warn('Daily API budget exceeded');
            // Implement budget exceeded logic
        }
    }

    getUsageReport() {
        return {
            usage: this.usage,
            totalCost: Object.values(this.usage).reduce((sum, usage) => sum + usage.cost, 0),
            recommendations: this.generateRecommendations()
        };
    }
}
```

### Cost Optimization Strategies
```javascript
class CostOptimizer {
    // Use cheaper models for simple tasks
    static selectOptimalModel(complexity) {
        if (complexity === 'low') {
            return { provider: 'openai', model: 'gpt-3.5-turbo' };
        } else if (complexity === 'medium') {
            return { provider: 'cohere', model: 'command' };
        } else {
            return { provider: 'openai', model: 'gpt-4' };
        }
    }

    // Cache responses to avoid repeated API calls
    static async getCachedResponse(promptHash) {
        const cached = localStorage.getItem(`ai_cache_${promptHash}`);
        if (cached) {
            const { timestamp, response } = JSON.parse(cached);
            if (Date.now() - timestamp < 3600000) { // 1 hour cache
                return response;
            }
        }
        return null;
    }

    static async cacheResponse(promptHash, response) {
        const cacheData = {
            timestamp: Date.now(),
            response: response
        };
        localStorage.setItem(`ai_cache_${promptHash}`, JSON.stringify(cacheData));
    }
}
```

---

## Quick Start Checklist

### Required API Keys:
- [ ] **Cohere API Key** (Recommended for banking)
- [ ] **OpenAI API Key** (Alternative)
- [ ] **Anthropic API Key** (Alternative)
- [ ] **Google Cloud Credentials** (For enhanced voice)

### Optional Integrations:
- [ ] **Plaid API** (Real bank connections)
- [ ] **Stripe API** (Payment processing)
- [ ] **ElevenLabs API** (Premium voice synthesis)

### Setup Steps:
1. [ ] Sign up for chosen AI service
2. [ ] Get API keys
3. [ ] Set up environment variables
4. [ ] Configure voice assistant
5. [ ] Test basic functionality
6. [ ] Add banking features
7. [ ] Deploy to production

---

**This guide provides everything needed to implement a professional AI voice banking assistant with real API integrations!**
