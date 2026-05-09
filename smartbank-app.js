// SmartBank AI-Powered Banking Dashboard
class SmartBank {
    constructor() {
        this.currentUser = null;
        this.accounts = [];
        this.transactions = [];
        this.theme = 'dark';
        this.chatbot = new AIChatbot();
        this.api = new BankingAPI();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadTheme();
        this.initializeData();
        this.setupCharts();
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

        // Transfer form
        const transferForm = document.querySelector('#transferPage form');
        if (transferForm) {
            transferForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleTransfer(e);
            });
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
                this.showNotification('Welcome back, ' + this.currentUser.name + '!', 'success');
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
            item.classList.remove('bg-blue-50', 'dark:bg-blue-900/20', 'text-blue-600', 'dark:text-blue-400');
            item.classList.add('text-gray-700', 'dark:text-gray-300');
        });

        const activeItem = document.querySelector(`[data-page="${page}"]`);
        if (activeItem) {
            activeItem.classList.add('bg-blue-50', 'dark:bg-blue-900/20', 'text-blue-600', 'dark:text-blue-400');
            activeItem.classList.remove('text-gray-700', 'dark:text-gray-300');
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
        }
    }

    updateDashboardData() {
        // Update stats cards
        const totalBalance = this.accounts.reduce((sum, acc) => sum + acc.balance, 0);
        const monthlyIncome = this.calculateMonthlyIncome();
        const monthlyExpenses = this.calculateMonthlyExpenses();

        // Update DOM with animations
        this.animateValue('balance-amount', totalBalance);
        this.animateValue('accounts-count', this.accounts.length);
        this.animateValue('income-amount', monthlyIncome);
        this.animateValue('expenses-amount', monthlyExpenses);
    }

    animateValue(elementId, value) {
        const element = document.getElementById(elementId);
        if (!element) return;

        const duration = 1000;
        const start = 0;
        const increment = value / (duration / 16);
        let current = start;

        const timer = setInterval(() => {
            current += increment;
            if (current >= value) {
                current = value;
                clearInterval(timer);
            }
            element.textContent = '$' + current.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        }, 16);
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
                        borderColor: 'rgb(59, 130, 246)',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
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

    loadAccounts() {
        const container = document.querySelector('#accountsPage .grid');
        if (!container) return;

        container.innerHTML = this.accounts.map(account => `
            <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200">
                <div class="flex items-center justify-between mb-4">
                    <div class="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                        <i data-lucide="credit-card" class="w-6 h-6 text-white"></i>
                    </div>
                    <span class="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 text-xs font-medium rounded-full">
                        Active
                    </span>
                </div>
                <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">${account.type}</h3>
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
                        Deposit
                    </button>
                    <button class="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        Withdraw
                    </button>
                </div>
            </div>
        `).join('');

        // Re-initialize icons
        lucide.createIcons();
    }

    loadTransactions() {
        const container = document.querySelector('#transactionsPage .bg-white, #transactionsPage .dark\\:bg-gray-800');
        if (!container) return;

        const recentTransactions = this.transactions.slice(0, 10);
        
        container.innerHTML = `
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead class="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Description</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Amount</th>
                        </tr>
                    </thead>
                    <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        ${recentTransactions.map(transaction => `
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
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    async handleTransfer(e) {
        const formData = new FormData(e.target);
        const fromAccount = formData.get('fromAccount');
        const toAccount = formData.get('toAccount');
        const amount = parseFloat(formData.get('amount'));

        this.showLoading();

        try {
            const response = await this.api.transfer(fromAccount, toAccount, amount);
            
            if (response.success) {
                this.showNotification(`Transfer of $${amount.toFixed(2)} successful!`, 'success');
                e.target.reset();
                this.updateDashboardData();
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
                balance: 25000.00,
                accountNumber: '1234567890',
                interestRate: 2.5
            },
            {
                id: 2,
                type: 'Checking Account',
                balance: 15231.89,
                accountNumber: '0987654321',
                interestRate: 0.1
            },
            {
                id: 3,
                type: 'Business Account',
                balance: 5000.00,
                accountNumber: '5678901234',
                interestRate: 1.8
            }
        ];

        this.transactions = [
            { id: 1, date: '2024-01-15', description: 'Salary Deposit', category: 'Income', amount: 3500.00 },
            { id: 2, date: '2024-01-14', description: 'Grocery Store', category: 'Food', amount: -125.50 },
            { id: 3, date: '2024-01-13', description: 'Transfer to John', category: 'Transfer', amount: -500.00 },
            { id: 4, date: '2024-01-12', description: 'Electric Bill', category: 'Bills', amount: -89.99 },
            { id: 5, date: '2024-01-11', description: 'Restaurant', category: 'Food', amount: -45.67 },
            { id: 6, date: '2024-01-10', description: 'Gas Station', category: 'Transport', amount: -65.00 },
            { id: 7, date: '2024-01-09', description: 'Online Shopping', category: 'Shopping', amount: -234.99 },
            { id: 8, date: '2024-01-08', description: 'Freelance Payment', category: 'Income', amount: 1200.00 }
        ];
    }
}

// AI Chatbot Class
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

        // Simulate AI response
        setTimeout(() => {
            this.hideTypingIndicator();
            const response = this.generateResponse(message);
            this.addMessage(response, 'bot');
            
            // Check if AI should perform an action
            this.checkForAction(message);
        }, 1500);
    }

    addMessage(message, sender) {
        const messagesContainer = document.getElementById('chatMessages');
        const messageDiv = document.createElement('div');
        
        if (sender === 'user') {
            messageDiv.className = 'chat-bubble flex items-start gap-3 justify-end';
            messageDiv.innerHTML = `
                <div class="bg-blue-600 text-white rounded-lg p-3 max-w-[80%]">
                    <p class="text-sm">${message}</p>
                </div>
                <div class="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                    <i data-lucide="user" class="w-5 h-5 text-gray-600"></i>
                </div>
            `;
        } else {
            messageDiv.className = 'chat-bubble flex items-start gap-3';
            messageDiv.innerHTML = `
                <div class="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center flex-shrink-0">
                    <i data-lucide="bot" class="w-5 h-5 text-blue-600 dark:text-blue-400"></i>
                </div>
                <div class="bg-gray-100 dark:bg-gray-700 rounded-lg p-3 max-w-[80%]">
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
            <div class="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center flex-shrink-0">
                <i data-lucide="bot" class="w-5 h-5 text-blue-600 dark:text-blue-400"></i>
            </div>
            <div class="bg-gray-100 dark:bg-gray-700 rounded-lg p-3">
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

    generateResponse(message) {
        const lowerMessage = message.toLowerCase();
        
        // Balance inquiries
        if (lowerMessage.includes('balance') || lowerMessage.includes('how much')) {
            return 'Your total balance is $45,231.89 across 3 accounts. Would you like to see the breakdown?';
        }
        
        // Recent transactions
        if (lowerMessage.includes('recent') || lowerMessage.includes('transactions')) {
            return 'You have 8 recent transactions. Your latest was a Salary Deposit of $3,500.00 on January 15th.';
        }
        
        // Transfer requests
        if (lowerMessage.includes('transfer') || lowerMessage.includes('send')) {
            return 'I can help you transfer money! Please specify the amount and recipient. For example: "Transfer $500 to John"';
        }
        
        // Budget tips
        if (lowerMessage.includes('budget') || lowerMessage.includes('save')) {
            return 'Based on your spending patterns, I recommend reducing entertainment expenses by 20% to save an extra $120 per month.';
        }
        
        // Account information
        if (lowerMessage.includes('account') || lowerMessage.includes('accounts')) {
            return 'You have 3 active accounts: Savings ($25,000), Checking ($15,231.89), and Business ($5,000).';
        }
        
        // Financial insights
        if (lowerMessage.includes('insight') || lowerMessage.includes('advice')) {
            return 'Your savings rate is 23% which is excellent! Consider increasing your emergency fund to cover 6 months of expenses.';
        }
        
        // Help
        if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
            return 'I can help you check balances, review transactions, transfer money, provide budget tips, and give financial insights. What would you like to know?';
        }
        
        // Default response
        return 'I understand you\'re asking about: "' + message + '". I can help with balances, transactions, transfers, and financial advice. How can I assist you?';
    }

    checkForAction(message) {
        const lowerMessage = message.toLowerCase();
        
        // Check for transfer action
        if (lowerMessage.includes('transfer') || lowerMessage.includes('send')) {
            // Extract amount and recipient (simplified)
            const amountMatch = message.match(/\$(\d+(?:\.\d{2})?)/);
            if (amountMatch) {
                const amount = parseFloat(amountMatch[1]);
                this.performTransfer(amount, 'Auto-detected recipient');
            }
        }
    }

    performTransfer(amount, recipient) {
        // Simulate transfer action
        setTimeout(() => {
            this.addMessage(`I've initiated a transfer of $${amount.toFixed(2)} to ${recipient}. Please confirm this transaction.`, 'bot');
        }, 1000);
    }
}

// Banking API Class
class BankingAPI {
    constructor() {
        this.baseURL = 'https://api.smartbank.com/v1';
        this.token = null;
    }

    async login(username, password) {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    user: { id: 1, name: username, email: 'user@example.com' },
                    accounts: [
                        { id: 1, type: 'Savings Account', balance: 25000.00, accountNumber: '1234567890', interestRate: 2.5 },
                        { id: 2, type: 'Checking Account', balance: 15231.89, accountNumber: '0987654321', interestRate: 0.1 }
                    ],
                    transactions: [
                        { id: 1, date: '2024-01-15', description: 'Salary Deposit', category: 'Income', amount: 3500.00 },
                        { id: 2, date: '2024-01-14', description: 'Grocery Store', category: 'Food', amount: -125.50 }
                    ]
                });
            }, 1000);
        });
    }

    async transfer(fromAccount, toAccount, amount) {
        // Simulate API call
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

    async getAccounts() {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    accounts: [
                        { id: 1, type: 'Savings Account', balance: 25000.00, accountNumber: '1234567890', interestRate: 2.5 },
                        { id: 2, type: 'Checking Account', balance: 15231.89, accountNumber: '0987654321', interestRate: 0.1 }
                    ]
                });
            }, 500);
        });
    }

    async getTransactions() {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    transactions: [
                        { id: 1, date: '2024-01-15', description: 'Salary Deposit', category: 'Income', amount: 3500.00 },
                        { id: 2, date: '2024-01-14', description: 'Grocery Store', category: 'Food', amount: -125.50 }
                    ]
                });
            }, 500);
        });
    }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    new SmartBank();
});
