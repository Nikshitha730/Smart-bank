/**
 * cohere.js - Cohere API Integration
 * Handles NLP command understanding using Cohere AI
 * 
 * This module manages:
 * - Cohere API calls for intent extraction
 * - Parsing user voice commands
 * - Extracting parameters (account numbers, amounts, names)
 * - Error handling for API failures
 */

class CohereAssistant {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.baseUrl = 'https://api.cohere.ai/v1/generate';
        this.model = 'command';
        
        // Validate API key
        if (!this.apiKey || this.apiKey === 'YOUR_API_KEY_HERE') {
            console.warn('Cohere API key not configured. Using fallback pattern matching.');
        }
    }

    /**
     * Process voice command using Cohere AI
     * Extracts intent and parameters from natural language
     * @param {string} command - User's voice command
     * @returns {Promise<Object>} - Parsed intent and parameters
     */
    async processCommand(command) {
        console.log(`Processing command: "${command}"`);

        // Try Cohere API first
        if (this.apiKey && this.apiKey !== 'YOUR_API_KEY_HERE') {
            try {
                const result = await this.callCohereAPI(command);
                return this.parseCohereResponse(result, command);
            } catch (error) {
                console.error('Cohere API error, using fallback:', error);
                // Fall back to pattern matching
                return this.fallbackParse(command);
            }
        } else {
            // Use pattern matching if no API key
            console.log('Using fallback pattern matching');
            return this.fallbackParse(command);
        }
    }

    /**
     * Call Cohere Generate API
     * Sends command to Cohere for intent extraction
     * @param {string} command - User's voice command
     * @returns {Promise<string>} - Cohere API response
     */
    async callCohereAPI(command) {
        const prompt = this.buildPrompt(command);
        
        const requestBody = {
            model: this.model,
            prompt: prompt,
            max_tokens: 100,
            temperature: 0.3,
            k: 0,
            p: 0.75,
            frequency_penalty: 0,
            presence_penalty: 0,
            stop_sequences: [],
            return_likelihoods: 'NONE'
        };

        const response = await fetch(this.baseUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKey}`,
                'Cohere-Version': '2022-12-07'
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            throw new Error(`Cohere API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        return data.generations[0].text.trim();
    }

    /**
     * Build prompt for Cohere API
     * Structures the request for intent extraction
     * @param {string} command - User's voice command
     * @returns {string} - Formatted prompt
     */
    buildPrompt(command) {
        return `You are a banking assistant. Extract the intent and parameters from this voice command: "${command}"

Available intents:
- check_balance: Check account balance. Parameters: accountNo
- create_account: Create new account. Parameters: name
- deposit: Deposit money to account. Parameters: accountNo, amount
- withdraw: Withdraw money from account. Parameters: accountNo, amount
- transfer: Transfer money between accounts. Parameters: fromAcc, toAcc, amount

Return ONLY in this JSON format:
{
  "intent": "intent_name",
  "accountNo": "account_number",
  "fromAcc": "from_account_number",
  "toAcc": "to_account_number",
  "amount": "amount",
  "name": "customer_name"
}

If a parameter is not found, set it to null. Extract numbers from text.`;
    }

    /**
     * Parse Cohere API response
     * Extracts intent and parameters from API response
     * @param {string} response - Cohere API response text
     * @param {string} originalCommand - Original user command
     * @returns {Object} - Parsed intent and parameters
     */
    parseCohereResponse(response, originalCommand) {
        try {
            // Try to parse JSON response
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                return {
                    intent: parsed.intent,
                    accountNo: parsed.accountNo || null,
                    fromAcc: parsed.fromAcc || null,
                    toAcc: parsed.toAcc || null,
                    amount: parsed.amount || null,
                    name: parsed.name || null,
                    originalCommand: originalCommand,
                    confidence: 0.9
                };
            }
        } catch (error) {
            console.error('Failed to parse Cohere response:', error);
        }

        // Fallback to pattern matching if parsing fails
        return this.fallbackParse(originalCommand);
    }

    /**
     * Fallback pattern matching
 * Extracts intent and parameters using regex patterns
     * @param {string} command - User's voice command
     * @returns {Object} - Parsed intent and parameters
     */
    fallbackParse(command) {
        const lowerCommand = command.toLowerCase();
        
        let intent = 'unknown';
        let accountNo = null;
        let fromAcc = null;
        let toAcc = null;
        let amount = null;
        let name = null;

        // Extract account numbers (4-6 digits)
        const accountPattern = /(?:account\s*)?(\d{4,6})/gi;
        const accounts = [...command.matchAll(accountPattern)];
        
        if (accounts.length > 0) {
            accountNo = accounts[0][1];
        }

        // Extract amounts
        const amountPattern = /(?:\$\s*)?(\d+(?:\.\d{1,2})?)/g;
        const amounts = [...command.matchAll(amountPattern)];
        
        if (amounts.length > 0) {
            amount = amounts[0][1];
        }

        // Extract names (after "for" or "to")
        const namePattern = /(?:for|to)\s+([a-zA-Z]+)/i;
        const nameMatch = command.match(namePattern);
        if (nameMatch) {
            name = nameMatch[1];
        }

        // Determine intent based on keywords
        if (lowerCommand.includes('check') || lowerCommand.includes('balance')) {
            intent = 'check_balance';
        } else if (lowerCommand.includes('create') || lowerCommand.includes('open') || lowerCommand.includes('new account')) {
            intent = 'create_account';
        } else if (lowerCommand.includes('deposit')) {
            intent = 'deposit';
        } else if (lowerCommand.includes('withdraw')) {
            intent = 'withdraw';
        } else if (lowerCommand.includes('transfer') || lowerCommand.includes('send')) {
            intent = 'transfer';
            
            // For transfer, extract from and to accounts
            if (accounts.length >= 2) {
                fromAcc = accounts[0][1];
                toAcc = accounts[1][1];
            }
        }

        console.log(`Fallback parse result: intent=${intent}, accountNo=${accountNo}, amount=${amount}`);

        return {
            intent,
            accountNo,
            fromAcc,
            toAcc,
            amount,
            name,
            originalCommand: command,
            confidence: 0.7
        };
    }

    /**
     * Generate human-readable response
     * Creates a natural language response for the user
     * @param {string} intent - The detected intent
     * @param {Object} params - Extracted parameters
     * @param {Object} result - Result from banking action
     * @returns {string} - Human-readable response
     */
    generateResponse(intent, params, result) {
        switch (intent) {
            case 'check_balance':
                return `Your balance is ₹${result.balance}`;
            case 'create_account':
                return `Account created successfully for ${params.name}. Account number: ${result.accountNo}`;
            case 'deposit':
                return `Deposited ₹${params.amount} to account ${params.accountNo}. New balance: ₹${result.balance}`;
            case 'withdraw':
                return `Withdrew ₹${params.amount} from account ${params.accountNo}. New balance: ₹${result.balance}`;
            case 'transfer':
                return `Transferred ₹${params.amount} from account ${params.fromAcc} to account ${params.toAcc}. Transfer successful.`;
            default:
                return 'I didn\'t understand that command. Please try again.';
        }
    }

    /**
     * Set API key
     * @param {string} apiKey - Cohere API key
     */
    setApiKey(apiKey) {
        this.apiKey = apiKey;
    }
}

// Create global instance with placeholder API key
const cohereAssistant = new CohereAssistant('YOUR_API_KEY_HERE');

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CohereAssistant;
}
