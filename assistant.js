// SmartBank Voice Assistant - Full Implementation
// API Key is now stored securely in Vercel Environment Variables
// Frontend calls serverless endpoint instead of direct API

const voiceTrigger = document.getElementById('voice-trigger');
const aiStatus = document.getElementById('ai-status');

let recognition = null;
let isListening = false;

// Initialize Speech Recognition
if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    
    recognition.onstart = () => {
        isListening = true;
        voiceTrigger.style.transform = 'scale(1.1)';
        voiceTrigger.style.background = 'linear-gradient(135deg, #ff6b6b 0%, #ee5a5a 100%)';
        showStatus('🎤 Listening...');
    };
    
    recognition.onresult = (event) => {
        const transcript = event.results[event.resultIndex][0].transcript;
        showStatus(`You said: "${transcript}"`);
        
        if (event.results[event.resultIndex].isFinal) {
            processCommand(transcript);
        }
    };
    
    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        let errorMessage = 'Error: ';
        
        switch (event.error) {
            case 'no-speech':
                errorMessage += 'No speech detected';
                break;
            case 'audio-capture':
                errorMessage += 'Microphone not available';
                break;
            case 'not-allowed':
                errorMessage += 'Microphone permission denied';
                break;
            default:
                errorMessage += event.error;
        }
        
        showStatus(errorMessage);
        stopListening();
    };
    
    recognition.onend = () => {
        stopListening();
    };
} else {
    showStatus('Voice recognition not supported in this browser');
}

// Toggle listening on button click
voiceTrigger.addEventListener('click', () => {
    if (!recognition) {
        showStatus('Voice recognition not supported');
        return;
    }
    
    if (isListening) {
        recognition.stop();
    } else {
        try {
            recognition.start();
        } catch (e) {
            console.error('Failed to start:', e);
            showStatus('Failed to start voice recognition');
        }
    }
});

// Stop listening helper
function stopListening() {
    isListening = false;
    voiceTrigger.style.transform = 'scale(1)';
    voiceTrigger.style.background = 'linear-gradient(135deg, #a855f7 0%, #d8b4fe 100%)';
}

// Show status message
function showStatus(message) {
    aiStatus.textContent = message;
    aiStatus.style.display = 'block';
    
    // Hide after 5 seconds if not listening
    if (!isListening) {
        setTimeout(() => {
            if (!isListening) {
                aiStatus.style.display = 'none';
            }
        }, 5000);
    }
}

// Process voice command with Cohere API via serverless endpoint
async function processCommand(command) {
    showStatus('🧠 Thinking...');

    try {
        // Call Vercel serverless function instead of direct API
        const response = await fetch('/api/cohere', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: command,
                preamble: `You are SmartBank Assistant, an AI voice assistant for a banking dashboard.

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

Respond concisely (under 50 words). Be helpful and professional. If the user wants to perform an action, acknowledge it and guide them.`
            })
        });

        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }
        
        const data = await response.json();
        const aiResponse = data.response;
        
        showStatus(`🤖 ${aiResponse}`);
        speak(aiResponse);
        
        // Navigate based on command
        setTimeout(() => navigateBasedOnCommand(command), 1000);
        
    } catch (error) {
        console.error('Cohere API error:', error);
        const fallback = getFallbackResponse(command);
        showStatus(`🤖 ${fallback}`);
        speak(fallback);
        setTimeout(() => navigateBasedOnCommand(command), 1000);
    }
}

// Navigate to section based on command
function navigateBasedOnCommand(command) {
    const lower = command.toLowerCase();
    let targetSection = '';
    
    if (lower.includes('balance') || lower.includes('check')) {
        targetSection = 'dashboard';
    } else if (lower.includes('create') && lower.includes('account')) {
        targetSection = 'create';
    } else if (lower.includes('transfer')) {
        targetSection = 'transfer';
    } else if (lower.includes('deposit')) {
        targetSection = 'transactions';
    } else if (lower.includes('withdraw')) {
        targetSection = 'transactions';
    } else if (lower.includes('account') && (lower.includes('list') || lower.includes('show'))) {
        targetSection = 'accounts';
    } else if (lower.includes('loan')) {
        targetSection = 'loans';
    } else if (lower.includes('budget')) {
        targetSection = 'budget';
    } else if (lower.includes('calculator') || lower.includes('interest')) {
        targetSection = 'calculator';
    } else if (lower.includes('bill')) {
        targetSection = 'bills';
    } else if (lower.includes('card')) {
        targetSection = 'cards';
    } else if (lower.includes('detail')) {
        targetSection = 'details';
    }
    
    if (targetSection) {
        navigateToSection(targetSection);
    }
}

// Navigate to section
function navigateToSection(sectionId) {
    const navBtn = document.querySelector(`[data-section="${sectionId}"]`);
    if (navBtn) {
        navBtn.click();
    } else {
        // Manual navigation
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        
        const section = document.getElementById(sectionId);
        if (section) {
            section.classList.add('active');
            const btn = document.querySelector(`[data-section="${sectionId}"]`);
            if (btn) btn.classList.add('active');
            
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
            
            showStatus(`Navigated to ${sectionId}`);
        }
    }
}

// Fallback response when API fails
function getFallbackResponse(command) {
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

// Text-to-speech
function speak(text) {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        utterance.lang = 'en-US';
        window.speechSynthesis.speak(utterance);
    }
}

console.log('Voice Assistant loaded');
