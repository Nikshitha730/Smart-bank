/**
 * voice.js - Web Speech API Integration
 * Handles speech recognition for voice commands
 * 
 * This module manages:
 * - Speech recognition initialization
 * - Voice-to-text conversion
 * - UI updates for voice status
 * - Error handling for speech recognition
 */

class VoiceAssistant {
    constructor() {
        this.recognition = null;
        this.isListening = false;
        this.onResult = null;
        this.onError = null;
        this.onStatusChange = null;
        
        this.initRecognition();
    }

    /**
     * Initialize Web Speech API
     * Creates SpeechRecognition instance with configuration
     */
    initRecognition() {
        // Check if browser supports Speech Recognition
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            console.error('Speech Recognition not supported in this browser');
            this.handleError('Voice recognition not supported. Please use Chrome browser.');
            return;
        }

        // Create recognition instance
        this.recognition = new SpeechRecognition();
        
        // Configure recognition settings
        this.recognition.continuous = false;  // Stop after one command
        this.recognition.interimResults = true;  // Show results as user speaks
        this.recognition.lang = 'en-US';  // Language
        this.recognition.maxAlternatives = 1;  // Only one result needed

        // Set up event handlers
        this.recognition.onstart = this.handleStart.bind(this);
        this.recognition.onresult = this.handleResult.bind(this);
        this.recognition.onerror = this.handleError.bind(this);
        this.recognition.onend = this.handleEnd.bind(this);

        console.log('Voice recognition initialized successfully');
    }

    /**
     * Start voice recognition
     * Activates the microphone and begins listening
     */
    startListening() {
        if (!this.recognition) {
            this.handleError('Voice recognition not available');
            return;
        }

        if (this.isListening) {
            console.log('Already listening, stopping first');
            this.stopListening();
            return;
        }

        try {
            this.recognition.start();
        } catch (error) {
            console.error('Failed to start speech recognition:', error);
            this.handleError('Failed to start voice recognition. Please try again.');
        }
    }

    /**
     * Stop voice recognition
     * Deactivates the microphone
     */
    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
    }

    /**
     * Handle recognition start event
     * Updates UI to show listening state
     */
    handleStart() {
        this.isListening = true;
        console.log('Voice recognition started');
        
        if (this.onStatusChange) {
            this.onStatusChange('listening', 'Listening... Speak your command');
        }
    }

    /**
     * Handle speech recognition results
     * Processes recognized text and sends to callback
     * @param {Event} event - Speech recognition event
     */
    handleResult(event) {
        const current = event.resultIndex;
        const result = event.results[current];
        
        if (!result) return;

        const transcript = result[0].transcript;
        const confidence = result[0].confidence;

        console.log(`Recognized: "${transcript}" (confidence: ${confidence})`);

        // Update UI with interim results
        if (this.onStatusChange && !result.isFinal) {
            this.onStatusChange('listening', `Hearing: "${transcript}"`);
        }

        // Process final result
        if (result.isFinal) {
            console.log(`Final result: "${transcript}"`);
            
            if (this.onResult) {
                this.onResult(transcript, confidence);
            }
        }
    }

    /**
     * Handle recognition errors
     * Provides user-friendly error messages
     * @param {Event} event - Error event
     */
    handleError(event) {
        console.error('Speech recognition error:', event.error);
        
        let errorMessage = 'Voice recognition error';
        
        // Provide specific error messages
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
                errorMessage = 'Network error. Please check your internet connection.';
                break;
            case 'aborted':
                errorMessage = 'Voice recognition was aborted.';
                break;
            default:
                errorMessage = `Voice recognition error: ${event.error}`;
        }

        this.isListening = false;

        if (this.onError) {
            this.onError(errorMessage);
        }

        if (this.onStatusChange) {
            this.onStatusChange('error', errorMessage);
        }
    }

    /**
     * Handle recognition end event
     * Updates UI to show ready state
     */
    handleEnd() {
        this.isListening = false;
        console.log('Voice recognition ended');
        
        if (this.onStatusChange) {
            this.onStatusChange('ready', 'Click to start voice assistant');
        }
    }

    /**
     * Set callback for speech results
     * @param {Function} callback - Function to call with recognized text
     */
    setOnResult(callback) {
        this.onResult = callback;
    }

    /**
     * Set callback for errors
     * @param {Function} callback - Function to call with error message
     */
    setOnError(callback) {
        this.onError = callback;
    }

    /**
     * Set callback for status changes
     * @param {Function} callback - Function to call with status updates
     */
    setOnStatusChange(callback) {
        this.onStatusChange = callback;
    }

    /**
     * Check if voice recognition is available
     * @returns {boolean} - True if available
     */
    isAvailable() {
        return this.recognition !== null;
    }
}

// Create global instance
const voiceAssistant = new VoiceAssistant();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VoiceAssistant;
}
