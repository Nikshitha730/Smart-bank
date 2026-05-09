// SmartBank AI Voice-Powered Banking Dashboard with Gen AI and Agentic AI
class SmartBankAI {
    constructor() {
        this.currentUser = null;
        this.accounts = [];
        this.transactions = [];
        this.theme = 'dark';
        this.voiceAssistant = new VoiceAssistant();
        this.genAI = new GenerativeAI();
        this.agenticAI = new AgenticAI();
        this.chatbot = new AIChatbot();
        this.api = new BankingAPI();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadTheme();
        this.initializeData();
        this.setupCharts();
        this.initializeVoiceFeatures();
    }

    setupEventListeners() {
        // Login form
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Logout
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.handleLogout();
        });

        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Sidebar navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.dataset.page;
                this.navigateToPage(page);
            });
        });

        // Mobile menu
        document.getElementById('menuToggle').addEventListener('click', () => {
            this.toggleSidebar();
        });

        document.getElementById('closeSidebar').addEventListener('click', () => {
            this.toggleSidebar();
        });

        // Voice assistant
        document.getElementById('voiceButton').addEventListener('click', () => {
            this.voiceAssistant.toggleVoiceRecognition();
        });

        document.getElementById('voiceSettings').addEventListener('click', () => {
            this.showVoiceSettings();
        });

        // Quick voice commands
        document.querySelectorAll('.voice-command-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const command = btn.dataset.command;
                this.voiceAssistant.executeCommand(command);
            });
        });

        // Chatbot
        document.getElementById('chatToggle').addEventListener('click', () => {
            this.chatbot.toggle();
        });

        document.getElementById('closeChat').addEventListener('click', () => {
            this.chatbot.hide();
        });

        document.getElementById('chatForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.chatbot.sendMessage();
        });

        // Create account button
        document.getElementById('createAccountBtn').addEventListener('click', () => {
            this.showCreateAccountModal();
        });

        // Transfer form
        document.getElementById('transferForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleTransfer(e);
        });
    }

    initializeVoiceFeatures() {
        // Initialize Web Speech API
        this.voiceAssistant.initialize();
        
        // Add voice commands to UI
        this.updateVoiceUI();
    }

    updateVoiceUI() {
        const voiceButton = document.getElementById('voiceButton');
        const voiceStatus = document.getElementById('voiceStatus');
        const voiceTranscript = document.getElementById('voiceTranscript');
        
        if (this.voiceAssistant.isSupported) {
            voiceStatus.textContent = 'Click to start voice command';
            voiceButton.disabled = false;
        } else {
            voiceStatus.textContent = 'Voice not supported in this browser';
            voiceButton.disabled = true;
        }
    }

    async handleLogin() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        this.showLoading();

        try {
            const response = await this.api.login(username, password);
            
            if (response.success) {
                this.currentUser = response.user;
                this.accounts = response.accounts;
                this.transactions = response.transactions;
                
                this.showDashboard();
                this.showNotification('Welcome back, ' + this.currentUser.name + '! AI Assistant is ready.', 'success');
                
                // Initialize AI features after login
                this.genAI.initialize(this.currentUser);
                this.agenticAI.initialize(this.accounts, this.transactions);
            } else {
                this.showNotification('Login failed. Please try again.', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showNotification('Connection error. Please try again.', 'error');
        } finally {
            this.hideLoading();
        }
    }

    handleLogout() {
        this.currentUser = null;
        this.accounts = [];
        this.transactions = [];
        
        document.getElementById('loginScreen').classList.remove('hidden');
        document.getElementById('dashboard').classList.add('hidden');
        
        this.showNotification('Logged out successfully', 'info');
    }

    showDashboard() {
        document.getElementById('loginScreen').classList.add('hidden');
        document.getElementById('dashboard').classList.remove('hidden');
        
        this.updateDashboardData();
        this.loadAccounts();
        this.loadTransactions();
        this.initializeCharts();
    }

    navigateToPage(page) {
        // Hide all pages
        document.querySelectorAll('.page-content').forEach(p => {
            p.classList.add('hidden');
        });

        // Show selected page
        const targetPage = document.getElementById(page + 'Page');
        if (targetPage) {
            targetPage.classList.remove('hidden');
        }

        // Update navigation active state
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('bg-white/20', 'text-white');
            item.classList.add('text-white/80');
        });

        const activeItem = document.querySelector(`[data-page="${page}"]`);
        if (activeItem) {
            activeItem.classList.add('bg-white/20', 'text-white');
            activeItem.classList.remove('text-white/80');
        }

        // Load page-specific data
        this.loadPageData(page);
    }

    loadPageData(page) {
        switch(page) {
            case 'accounts':
                this.loadAccounts();
                break;
            case 'transactions':
                this.loadTransactions();
                break;
            case 'analytics':
                this.loadAnalytics();
                break;
            case 'ai-workflows':
                this.loadAIWorkflows();
                break;
            case 'transfer':
                this.loadTransferOptions();
                break;
        }
    }

    updateDashboardData() {
        const totalBalance = this.accounts.reduce((sum, acc) => sum + acc.balance, 0);
        const monthlyIncome = this.calculateMonthlyIncome();
        const monthlyExpenses = this.calculateMonthlyExpenses();

        // Update stats cards
        const balanceElements = document.querySelectorAll('.text-3xl');
        if (balanceElements[0]) balanceElements[0].textContent = '$' + totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 });
        if (balanceElements[1]) balanceElements[1].textContent = this.accounts.length;
        if (balanceElements[2]) balanceElements[2].textContent = '$' + monthlyIncome.toLocaleString('en-US', { minimumFractionDigits: 2 });
        if (balanceElements[3]) balanceElements[3].textContent = '$' + monthlyExpenses.toLocaleString('en-US', { minimumFractionDigits: 2 });
    }

    calculateMonthlyIncome() {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        
        return this.transactions
            .filter(t => {
                const date = new Date(t.date);
                return t.amount > 0 && 
                       date.getMonth() === currentMonth && 
                       date.getFullYear() === currentYear;
            })
            .reduce((sum, t) => sum + t.amount, 0);
    }

    calculateMonthlyExpenses() {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        
        return this.transactions
            .filter(t => {
                const date = new Date(t.date);
                return t.amount < 0 && 
                       date.getMonth() === currentMonth && 
                       date.getFullYear() === currentYear;
            })
            .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    }

    loadAccounts() {
        const container = document.getElementById('accountsGrid');
        if (!container) return;

        container.innerHTML = this.accounts.map(account => `
            <div class="colorful-card rounded-2xl p-6 hover:shadow-2xl transition-all duration-300 group cursor-pointer">
                <div class="flex items-center justify-between mb-4">
                    <div class="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                        <i data-lucide="credit-card" class="w-7 h-7 text-white"></i>
                    </div>
                    <span class="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 text-xs font-medium rounded-full">
                        Active
                    </span>
                </div>
                <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">${account.type}</h3>
                <p class="text-2xl font-bold text-gray-900 dark:text-white mb-4">$${account.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                <div class="space-y-2">
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600 dark:text-gray-400">Account Number</span>
                        <span class="text-gray-900 dark:text-white font-medium">${account.accountNumber}</span>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600 dark:text-gray-400">Interest Rate</span>
                        <span class="text-gray-900 dark:text-white font-medium">${account.interestRate}%</span>
                    </div>
                </div>
                <div class="mt-4 flex gap-2">
                    <button class="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">
                        View Details
                    </button>
                </div>
            </div>
        `).join('');

        // Re-initialize icons
        lucide.createIcons();
    }

    loadTransactions() {
        const tbody = document.getElementById('transactionsTableBody');
        if (!tbody) return;

        tbody.innerHTML = this.transactions.map(transaction => `
            <tr class="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    ${new Date(transaction.date).toLocaleDateString()}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    ${transaction.description}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    <span class="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 dark:bg-gray-700">
                        ${transaction.category}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium ${
                    transaction.amount > 0 
                        ? 'text-green-600 dark:text-green-400' 
                        : 'text-red-600 dark:text-red-400'
                }">
                    ${transaction.amount > 0 ? '+' : ''}$${Math.abs(transaction.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
            </tr>
        `).join('');

        // Re-initialize icons
        lucide.createIcons();
    }

    loadTransferOptions() {
        const select = document.getElementById('fromAccount');
        if (!select) return;

        select.innerHTML = '<option value="">Select Account</option>' + 
            this.accounts.map(account => `
                <option value="${account.id}">${account.type} - $${account.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</option>
            `).join('');
    }

    loadAIWorkflows() {
        // AI workflows are already in the HTML, just add event listeners
        document.querySelectorAll('#aiWorkflowsPage button').forEach(btn => {
            btn.addEventListener('click', () => {
                const workflowName = btn.closest('.colorful-card').querySelector('h3').textContent;
                this.startAIWorkflow(workflowName);
            });
        });
    }

    async startAIWorkflow(workflowName) {
        this.showLoading();
        this.showNotification(`Starting ${workflowName} workflow...`, 'info');
        
        try {
            const result = await this.agenticAI.executeWorkflow(workflowName);
            
            if (result.success) {
                this.showNotification(`${workflowName} completed successfully!`, 'success');
                this.chatbot.addMessage(`I've completed the ${workflowName} workflow. ${result.message}`, 'bot');
            } else {
                this.showNotification(`${workflowName} failed: ${result.message}`, 'error');
            }
        } catch (error) {
            console.error('Workflow error:', error);
            this.showNotification('Workflow failed. Please try again.', 'error');
        } finally {
            this.hideLoading();
        }
    }

    async handleTransfer(e) {
        const fromAccountId = document.getElementById('fromAccount').value;
        const toAccount = document.getElementById('toAccount').value;
        const amount = parseFloat(document.getElementById('transferAmount').value);

        if (!fromAccountId || !toAccount || !amount || amount <= 0) {
            this.showNotification('Please fill in all transfer fields', 'error');
            return;
        }

        this.showLoading();

        try {
            const response = await this.api.transfer(fromAccountId, toAccount, amount);
            
            if (response.success) {
                // Update account balances
                const fromAccount = this.accounts.find(acc => acc.id == fromAccountId);
                const toAccount = this.accounts.find(acc => acc.accountNumber === toAccount);
                
                if (fromAccount && toAccount) {
                    fromAccount.balance -= amount;
                    toAccount.balance += amount;
                }

                // Add transaction record
                this.transactions.unshift({
                    id: Date.now(),
                    date: new Date().toISOString(),
                    description: `Transfer to ${toAccount}`,
                    category: 'Transfer',
                    amount: -amount
                });

                this.updateDashboardData();
                this.loadAccounts();
                e.target.reset();
                this.showNotification(`Transfer of $${amount.toFixed(2)} successful!`, 'success');
                
                // AI feedback
                this.chatbot.addMessage(`Transfer completed! $${amount.toFixed(2)} has been transferred successfully.`, 'bot');
            } else {
                this.showNotification('Transfer failed: ' + response.message, 'error');
            }
        } catch (error) {
            console.error('Transfer error:', error);
            this.showNotification('Transfer failed. Please try again.', 'error');
        } finally {
            this.hideLoading();
        }
    }

    showCreateAccountModal() {
        // For demo, just show notification
        this.showNotification('Create account feature coming soon! Try voice command: "Create a savings account"', 'info');
        this.voiceAssistant.executeCommand('create account');
    }

    showVoiceSettings() {
        this.showNotification('Voice settings: Language: English, Accent: US, Speed: Normal', 'info');
    }

    initializeCharts() {
        // Balance Overview Chart
        const balanceCtx = document.getElementById('balanceChart');
        if (balanceCtx) {
            new Chart(balanceCtx, {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'Balance',
                        data: [30000, 32000, 31000, 35000, 38000, 45231],
                        borderColor: 'rgb(102, 126, 234)',
                        backgroundColor: 'rgba(102, 126, 234, 0.1)',
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: false,
                            ticks: {
                                callback: function(value) {
                                    return '$' + value.toLocaleString();
                                }
                            }
                        }
                    }
                }
            });
        }
    }

    loadAnalytics() {
        // Category Chart
        const categoryCtx = document.getElementById('categoryChart');
        if (categoryCtx) {
            new Chart(categoryCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment'],
                    datasets: [{
                        data: [1200, 800, 1500, 2000, 600],
                        backgroundColor: [
                            'rgb(239, 68, 68)',
                            'rgb(59, 130, 246)',
                            'rgb(34, 197, 94)',
                            'rgb(168, 85, 247)',
                            'rgb(251, 146, 60)'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            });
        }

        // Income vs Expense Chart
        const incomeExpenseCtx = document.getElementById('incomeExpenseChart');
        if (incomeExpenseCtx) {
            new Chart(incomeExpenseCtx, {
                type: 'bar',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'Income',
                        data: [5000, 5200, 4800, 5500, 5300, 6000],
                        backgroundColor: 'rgba(34, 197, 94, 0.8)'
                    }, {
                        label: 'Expenses',
                        data: [3200, 3500, 3100, 3800, 3600, 4000],
                        backgroundColor: 'rgba(239, 68, 68, 0.8)'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: function(value) {
                                    return '$' + value.toLocaleString();
                                }
                            }
                        }
                    }
                }
            });
        }
    }

    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        sidebar.classList.toggle('-translate-x-full');
    }

    toggleTheme() {
        this.theme = this.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.classList.toggle('dark');
        localStorage.setItem('theme', this.theme);
        
        // Update theme toggle icon
        const sunIcon = document.querySelector('#themeToggle .lucide-sun');
        const moonIcon = document.querySelector('#themeToggle .lucide-moon');
        
        if (this.theme === 'dark') {
            sunIcon?.classList.add('hidden');
            moonIcon?.classList.remove('hidden');
        } else {
            sunIcon?.classList.remove('hidden');
            moonIcon?.classList.add('hidden');
        }
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('theme') || 'dark';
        this.theme = savedTheme;
        
        if (savedTheme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }

    showNotification(message, type = 'info') {
        const container = document.getElementById('notifications');
        const notification = document.createElement('div');
        
        const bgColor = {
            success: 'bg-green-500',
            error: 'bg-red-500',
            warning: 'bg-yellow-500',
            info: 'bg-blue-500'
        }[type];

        notification.className = `${bgColor} text-white px-4 py-3 rounded-lg shadow-lg notification-enter flex items-center gap-3`;
        notification.innerHTML = `
            <i data-lucide="${type === 'success' ? 'check-circle' : type === 'error' ? 'x-circle' : 'info'}" class="w-5 h-5"></i>
            <span>${message}</span>
        `;

        container.appendChild(notification);
        lucide.createIcons();

        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    showLoading() {
        document.getElementById('loadingOverlay').classList.remove('hidden');
    }

    hideLoading() {
        document.getElementById('loadingOverlay').classList.add('hidden');
    }

    initializeData() {
        // Mock data for demonstration
        this.accounts = [
            {
                id: 1,
                type: 'Savings Account',
                name: 'My Primary Savings',
                balance: 25000.00,
                accountNumber: '1234567890',
                interestRate: 2.5
            },
            {
                id: 2,
                type: 'Checking Account',
                name: 'Daily Checking',
                balance: 15231.89,
                accountNumber: '0987654321',
                interestRate: 0.1
            },
            {
                id: 3,
                type: 'Business Account',
                name: 'Business Operations',
                balance: 5000.00,
                accountNumber: '5678901234',
                interestRate: 1.8
            }
        ];

        this.transactions = [
            { id: 1, date: '2024-01-15', description: 'Salary Deposit', category: 'Salary', amount: 3500.00 },
            { id: 2, date: '2024-01-14', description: 'Grocery Store', category: 'Food', amount: -125.50 },
            { id: 3, date: '2024-01-13', description: 'Transfer to John', category: 'Transfer', amount: -500.00 },
            { id: 4, date: '2024-01-12', description: 'Electric Bill', category: 'Bills', amount: -89.99 },
            { id: 5, date: '2024-01-11', description: 'Restaurant', category: 'Food', amount: -45.67 },
            { id: 6, date: '2024-01-10', description: 'Gas Station', category: 'Transport', amount: -65.00 },
            { id: 7, date: '2024-01-09', description: 'Online Shopping', category: 'Shopping', amount: -234.99 },
            { id: 8, date: '2024-01-08', description: 'Freelance Payment', category: 'Salary', amount: 1200.00 }
        ];
    }
}

// Voice Assistant Class
class VoiceAssistant {
    constructor() {
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.isListening = false;
        this.isSupported = false;
        this.smartBank = null;
    }

    initialize() {
        // Check for Web Speech API support
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (SpeechRecognition) {
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = true;
            this.recognition.lang = 'en-US';
            
            this.setupRecognitionEvents();
            this.isSupported = true;
        } else {
            this.isSupported = false;
        }
    }

    setupRecognitionEvents() {
        this.recognition.onstart = () => {
            this.isListening = true;
            this.updateUI('Listening... Say a command!');
            this.showVoiceWaves(true);
            document.getElementById('voiceButton').classList.add('listening');
        };

        this.recognition.onresult = (event) => {
            const current = event.resultIndex;
            const transcript = event.results[current][0].transcript;
            
            document.getElementById('voiceTranscript').textContent = transcript;
            
            if (event.results[current].isFinal) {
                this.processCommand(transcript);
            }
        };

        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            this.updateUI('Error: ' + event.error);
            this.stopListening();
        };

        this.recognition.onend = () => {
            this.stopListening();
        };
    }

    toggleVoiceRecognition() {
        if (!this.isSupported) {
            this.smartBank?.showNotification('Voice recognition not supported in this browser', 'error');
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
            this.recognition.start();
        }
    }

    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
        this.isListening = false;
        this.updateUI('Click to start voice command');
        this.showVoiceWaves(false);
        document.getElementById('voiceButton').classList.remove('listening');
    }

    async processCommand(transcript) {
        const command = transcript.toLowerCase().trim();
        
        this.updateUI('Processing: ' + transcript);
        this.smartBank?.showNotification('Processing voice command...', 'info');
        
        try {
            // Use Gen AI to understand and process the command
            const result = await this.smartBank?.genAI.processCommand(command);
            
            if (result) {
                this.executeAction(result.action, result.parameters);
                this.speak(result.response);
            } else {
                // Fallback to simple command matching
                this.executeCommand(command);
            }
        } catch (error) {
            console.error('Command processing error:', error);
            this.speak('Sorry, I had trouble processing that command. Please try again.');
        }
    }

    executeCommand(command) {
        const actions = {
            'check balance': () => {
                const totalBalance = this.smartBank?.accounts.reduce((sum, acc) => sum + acc.balance, 0) || 0;
                const response = `Your total balance is $${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
                this.speak(response);
                this.smartBank?.showNotification(response, 'success');
            },
            'transfer money': () => {
                const response = 'To transfer money, please go to the Transfer page and select the accounts and amount.';
                this.speak(response);
                this.smartBank?.navigateToPage('transfer');
            },
            'create account': () => {
                const response = 'To create an account, click the Create Account button or say what type of account you want to create.';
                this.speak(response);
                this.smartBank?.showCreateAccountModal();
            },
            'recent transactions': () => {
                const transactions = this.smartBank?.transactions.slice(0, 3) || [];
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
    }

    async executeAction(action, parameters) {
        switch (action) {
            case 'check_balance':
                const balance = this.smartBank?.accounts.reduce((sum, acc) => sum + acc.balance, 0) || 0;
                this.smartBank?.showNotification(`Balance: $${balance.toLocaleString()}`, 'success');
                break;
                
            case 'transfer_money':
                if (parameters.amount && parameters.to) {
                    await this.smartBank?.handleTransfer({
                        target: {
                            elements: {
                                fromAccount: { value: parameters.from || '1' },
                                toAccount: { value: parameters.to },
                                transferAmount: { value: parameters.amount }
                            }
                        }
                    });
                }
                break;
                
            case 'create_account':
                this.smartBank?.showCreateAccountModal();
                break;
                
            case 'show_transactions':
                this.smartBank?.navigateToPage('transactions');
                break;
        }
    }

    speak(text) {
        if (this.synthesis) {
            // Cancel any ongoing speech
            this.synthesis.cancel();
            
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 1.0;
            utterance.pitch = 1.0;
            utterance.volume = 1.0;
            
            this.synthesis.speak(utterance);
        }
    }

    updateUI(message) {
        document.getElementById('voiceStatus').textContent = message;
    }

    showVoiceWaves(show) {
        const waves = document.getElementById('voiceWaves');
        if (show) {
            waves.classList.remove('hidden');
        } else {
            waves.classList.add('hidden');
        }
    }

    setSmartBank(smartBank) {
        this.smartBank = smartBank;
    }
}

// Generative AI Class
class GenerativeAI {
    constructor() {
        this.userContext = null;
        this.conversationHistory = [];
    }

    initialize(user) {
        this.userContext = user;
    }

    async processCommand(command) {
        // Simulate Gen AI processing
        const patterns = {
            balance: {
                action: 'check_balance',
                response: 'I can check your account balance for you.'
            },
            transfer: {
                action: 'transfer_money',
                response: 'I can help you transfer money between accounts.'
            },
            create: {
                action: 'create_account',
                response: 'I can help you create a new account.'
            },
            recent: {
                action: 'show_transactions',
                response: 'I can show you your recent transactions.'
            }
        };

        for (const [key, pattern] of Object.entries(patterns)) {
            if (command.includes(key)) {
                return pattern;
            }
        }

        return null;
    }

    async generateResponse(prompt, context = {}) {
        // Simulate Gen AI response generation
        const responses = [
            'I understand you want to ' + prompt + '. Let me help you with that.',
            'Based on your request, I can assist you with ' + prompt + '.',
            'I can process your request for ' + prompt + '. What specific details would you like?'
        ];

        return responses[Math.floor(Math.random() * responses.length)];
    }

    async analyzeFinancialData(data) {
        // Simulate financial analysis
        return {
            insights: [
                'Your spending is within recommended limits',
                'Consider increasing your emergency fund',
                'Your savings rate is excellent'
            ],
            recommendations: [
                'Reduce entertainment expenses by 10%',
                'Increase retirement contributions',
                'Consider high-yield savings account'
            ]
        };
    }
}

// Agentic AI Class
class AgenticAI {
    constructor() {
        this.workflows = new Map();
        this.currentWorkflow = null;
        this.accounts = [];
        this.transactions = [];
    }

    initialize(accounts, transactions) {
        this.accounts = accounts;
        this.transactions = transactions;
        this.setupWorkflows();
    }

    setupWorkflows() {
        this.workflows.set('Smart Budget', {
            description: 'Analyze spending and create budget',
            execute: async () => {
                // Simulate budget analysis
                const totalSpent = this.transactions
                    .filter(t => t.amount < 0)
                    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
                
                return {
                    success: true,
                    message: `Budget created! Your monthly spending is $${totalSpent.toLocaleString()}. I recommend reducing entertainment by 15%.`
                };
            }
        });

        this.workflows.set('Investment Advisor', {
            description: 'Provide investment recommendations',
            execute: async () => {
                return {
                    success: true,
                    message: 'Based on your profile, I recommend: 60% stocks, 30% bonds, 10% alternatives. Consider index funds for diversification.'
                };
            }
        });

        this.workflows.set('Fraud Detection', {
            description: 'Monitor for suspicious transactions',
            execute: async () => {
                // Simulate fraud detection
                const suspiciousTransactions = this.transactions.filter(t => 
                    Math.abs(t.amount) > 1000
                );
                
                return {
                    success: true,
                    message: `Fraud scan complete. ${suspiciousTransactions.length} large transactions reviewed. No suspicious activity detected.`
                };
            }
        });

        this.workflows.set('Bill Automation', {
            description: 'Automate bill payments',
            execute: async () => {
                return {
                    success: true,
                    message: 'Bill automation set up! 3 recurring bills scheduled. Estimated savings: $50/month on late fees.'
                };
            }
        });

        this.workflows.set('Financial Planning', {
            description: 'Create comprehensive financial plan',
            execute: async () => {
                const totalBalance = this.accounts.reduce((sum, acc) => sum + acc.balance, 0);
                return {
                    success: true,
                    message: `Financial plan created! With $${totalBalance.toLocaleString()} total assets, you\'re on track for retirement by age 65.`
                };
            }
        });

        this.workflows.set('Credit Score Boost', {
            description: 'Optimize credit score',
            execute: async () => {
                return {
                    success: true,
                    message: 'Credit optimization plan ready! Pay down credit cards to 30% utilization, set up autopay, and dispute any errors.'
                };
            }
        });
    }

    async executeWorkflow(workflowName) {
        const workflow = this.workflows.get(workflowName);
        if (!workflow) {
            return { success: false, message: 'Workflow not found' };
        }

        this.currentWorkflow = workflowName;
        
        try {
            const result = await workflow.execute();
            return result;
        } catch (error) {
            console.error('Workflow execution error:', error);
            return { success: false, message: 'Workflow execution failed' };
        } finally {
            this.currentWorkflow = null;
        }
    }

    async autonomousTask(task) {
        // Simulate autonomous task execution
        const tasks = {
            'optimize_portfolio': () => this.executeWorkflow('Investment Advisor'),
            'detect_anomalies': () => this.executeWorkflow('Fraud Detection'),
            'budget_optimization': () => this.executeWorkflow('Smart Budget')
        };

        if (tasks[task]) {
            return await tasks[task]();
        }

        return { success: false, message: 'Task not recognized' };
    }
}

// Enhanced AI Chatbot Class
class AIChatbot {
    constructor() {
        this.isOpen = false;
        this.messages = [];
        this.isTyping = false;
    }

    toggle() {
        this.isOpen = !this.isOpen;
        const chatWindow = document.getElementById('chatWindow');
        
        if (this.isOpen) {
            chatWindow.classList.remove('hidden');
            document.getElementById('chatInput').focus();
        } else {
            chatWindow.classList.add('hidden');
        }
    }

    hide() {
        this.isOpen = false;
        document.getElementById('chatWindow').classList.add('hidden');
    }

    async sendMessage() {
        const input = document.getElementById('chatInput');
        const message = input.value.trim();
        
        if (!message || this.isTyping) return;

        // Add user message
        this.addMessage(message, 'user');
        input.value = '';

        // Show typing indicator
        this.showTypingIndicator();

        // Simulate AI response with Gen AI
        setTimeout(() => {
            this.hideTypingIndicator();
            const response = this.generateAdvancedResponse(message);
            this.addMessage(response, 'bot');
            
            // Speak response if voice is available
            if (window.smartBank?.voiceAssistant) {
                window.smartBank.voiceAssistant.speak(response);
            }
        }, 1500);
    }

    addMessage(message, sender) {
        const messagesContainer = document.getElementById('chatMessages');
        const messageDiv = document.createElement('div');
        
        if (sender === 'user') {
            messageDiv.className = 'chat-bubble flex items-start gap-3 justify-end';
            messageDiv.innerHTML = `
                <div class="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl p-3 max-w-[80%]">
                    <p class="text-sm">${message}</p>
                </div>
                <div class="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                    <i data-lucide="user" class="w-5 h-5 text-gray-600"></i>
                </div>
            `;
        } else {
            messageDiv.className = 'chat-bubble flex items-start gap-3';
            messageDiv.innerHTML = `
                <div class="w-8 h-8 bg-gradient-to-r from-red-500 to-cyan-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <i data-lucide="brain" class="w-6 h-6 text-white"></i>
                </div>
                <div class="bg-gradient-to-r from-red-100 to-cyan-100 dark:from-red-900/20 dark:to-cyan-900/20 rounded-xl p-3 max-w-[80%]">
                    <p class="text-sm text-gray-800 dark:text-gray-200">${message}</p>
                </div>
            `;
        }

        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        lucide.createIcons();
    }

    showTypingIndicator() {
        this.isTyping = true;
        const messagesContainer = document.getElementById('chatMessages');
        const typingDiv = document.createElement('div');
        typingDiv.id = 'typingIndicator';
        typingDiv.className = 'chat-bubble flex items-start gap-3';
        typingDiv.innerHTML = `
            <div class="w-8 h-8 bg-gradient-to-r from-red-500 to-cyan-500 rounded-full flex items-center justify-center flex-shrink-0">
                <i data-lucide="brain" class="w-6 h-6 text-white"></i>
            </div>
            <div class="bg-gradient-to-r from-red-100 to-cyan-100 dark:from-red-900/20 dark:to-cyan-900/20 rounded-xl p-3">
                <div class="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;
        
        messagesContainer.appendChild(typingDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        lucide.createIcons();
    }

    hideTypingIndicator() {
        this.isTyping = false;
        const indicator = document.getElementById('typingIndicator');
        if (indicator) {
            indicator.remove();
        }
    }

    generateAdvancedResponse(message) {
        const lowerMessage = message.toLowerCase();
        
        // Enhanced AI responses with Gen AI capabilities
        if (lowerMessage.includes('analyze') && lowerMessage.includes('spending')) {
            return 'I\'ve analyzed your spending patterns. You spend 35% on bills, 25% on food, 20% on transport, and 20% on entertainment. I recommend reducing entertainment by 10% to boost savings.';
        }
        
        if (lowerMessage.includes('investment') && lowerMessage.includes('advice')) {
            return 'Based on your risk profile and financial goals, I recommend a diversified portfolio: 60% equity index funds, 30% bonds, 10% alternatives. Consider dollar-cost averaging for consistent investing.';
        }
        
        if (lowerMessage.includes('fraud') || lowerMessage.includes('security')) {
            return 'I\'ve enabled advanced fraud monitoring on your accounts. I\'ll alert you of any suspicious transactions. Your current security score is 92/100.';
        }
        
        if (lowerMessage.includes('budget') && lowerMessage.includes('help')) {
            return 'I can create a personalized budget for you! Based on your income and spending, I recommend the 50/30/20 rule: 50% needs, 30% wants, 20% savings. Would you like me to set this up?';
        }
        
        if (lowerMessage.includes('retirement') || lowerMessage.includes('future')) {
            return 'Your retirement planning looks good! At your current savings rate, you\'re on track for retirement by age 65. Consider increasing contributions by 2% to retire 3 years earlier.';
        }
        
        if (lowerMessage.includes('voice') && lowerMessage.includes('command')) {
            return 'You can use voice commands like: "Check my balance", "Transfer $500 to savings", "Create new account", "Show recent transactions", or "Start budget workflow". Click the microphone to try!';
        }
        
        if (lowerMessage.includes('workflow') || lowerMessage.includes('automate')) {
            return 'I can run automated workflows: Smart Budget analysis, Investment advice, Fraud detection, Bill automation, Financial planning, and Credit score optimization. Which would you like to start?';
        }
        
        // Voice assistant specific
        if (lowerMessage.includes('voice') || lowerMessage.includes('speak')) {
            return 'I support voice commands! Click the microphone button and say commands like "Check balance" or "Transfer money". I\'ll respond both in text and speech!';
        }
        
        // Default enhanced response
        return 'I\'m your advanced AI banking assistant with voice capabilities, generative AI, and agentic workflows. I can analyze your finances, automate tasks, provide investment advice, and execute complex banking operations. What would you like to explore today?';
    }
}

// Banking API Class (same as before)
class BankingAPI {
    constructor() {
        this.baseURL = 'https://api.smartbank.com/v1';
        this.token = null;
    }

    async login(username, password) {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    user: { id: 1, name: username, email: 'user@example.com' },
                    accounts: [
                        { id: 1, type: 'Savings Account', name: 'My Primary Savings', balance: 25000.00, accountNumber: '1234567890', interestRate: 2.5 },
                        { id: 2, type: 'Checking Account', name: 'Daily Checking', balance: 15231.89, accountNumber: '0987654321', interestRate: 0.1 },
                        { id: 3, type: 'Business Account', name: 'Business Operations', balance: 5000.00, accountNumber: '5678901234', interestRate: 1.8 }
                    ],
                    transactions: [
                        { id: 1, date: '2024-01-15', description: 'Salary Deposit', category: 'Salary', amount: 3500.00 },
                        { id: 2, date: '2024-01-14', description: 'Grocery Store', category: 'Food', amount: -125.50 }
                    ]
                });
            }, 1000);
        });
    }

    async transfer(fromAccountId, toAccount, amount) {
        return new Promise((resolve) => {
            setTimeout(() => {
                if (amount > 0 && amount < 10000) {
                    resolve({ success: true, message: 'Transfer completed' });
                } else {
                    resolve({ success: false, message: 'Invalid amount' });
                }
            }, 1500);
        });
    }
}

// Initialize app and make it globally accessible
let smartBankAI;
document.addEventListener('DOMContentLoaded', () => {
    smartBankAI = new SmartBankAI();
    smartBankAI.voiceAssistant.setSmartBank(smartBankAI);
    window.smartBankAI = smartBankAI;
    window.smartBank = smartBankAI; // For compatibility
});
