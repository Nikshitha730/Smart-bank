// Complete SmartBank AI-Powered Banking Dashboard with Full Features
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

        // Create account buttons
        document.getElementById('createAccountBtn').addEventListener('click', () => {
            this.showCreateAccountModal();
        });

        document.getElementById('createAccountBtn2').addEventListener('click', () => {
            this.showCreateAccountModal();
        });

        // Create account modal
        document.getElementById('closeCreateAccountModal').addEventListener('click', () => {
            this.hideCreateAccountModal();
        });

        document.getElementById('cancelCreateAccount').addEventListener('click', () => {
            this.hideCreateAccountModal();
        });

        document.getElementById('createAccountForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleCreateAccount(e);
        });

        // Add transaction buttons
        document.getElementById('addTransactionBtn').addEventListener('click', () => {
            this.showAddTransactionModal();
        });

        // Add transaction modal
        document.getElementById('closeAddTransactionModal').addEventListener('click', () => {
            this.hideAddTransactionModal();
        });

        document.getElementById('cancelAddTransaction').addEventListener('click', () => {
            this.hideAddTransactionModal();
        });

        document.getElementById('addTransactionForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAddTransaction(e);
        });

        // Account details modal
        document.getElementById('closeAccountDetailsModal').addEventListener('click', () => {
            this.hideAccountDetailsModal();
        });

        document.getElementById('depositBtn').addEventListener('click', () => {
            this.handleDeposit();
        });

        document.getElementById('withdrawBtn').addEventListener('click', () => {
            this.handleWithdraw();
        });

        document.getElementById('deleteAccountBtn').addEventListener('click', () => {
            this.handleDeleteAccount();
        });

        // Transfer form
        document.getElementById('transferForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleTransfer(e);
        });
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
            case 'transfer':
                this.loadTransferOptions();
                break;
        }
    }

    updateDashboardData() {
        const totalBalance = this.accounts.reduce((sum, acc) => sum + acc.balance, 0);
        const monthlyIncome = this.calculateMonthlyIncome();
        const monthlyExpenses = this.calculateMonthlyExpenses();

        // Update stats cards (simplified for now)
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

    showCreateAccountModal() {
        document.getElementById('createAccountModal').classList.remove('hidden');
    }

    hideCreateAccountModal() {
        document.getElementById('createAccountModal').classList.add('hidden');
        document.getElementById('createAccountForm').reset();
    }

    async handleCreateAccount(e) {
        const formData = new FormData(e.target);
        const accountData = {
            type: formData.get('accountType') || document.getElementById('accountType').value,
            name: formData.get('accountName') || document.getElementById('accountName').value,
            balance: parseFloat(formData.get('initialDeposit') || document.getElementById('initialDeposit').value) || 0
        };

        this.showLoading();

        try {
            const response = await this.api.createAccount(accountData);
            
            if (response.success) {
                this.accounts.push(response.account);
                this.updateDashboardData();
                this.loadAccounts();
                this.hideCreateAccountModal();
                this.showNotification('Account created successfully!', 'success');
            } else {
                this.showNotification('Failed to create account: ' + response.message, 'error');
            }
        } catch (error) {
            console.error('Create account error:', error);
            this.showNotification('Connection error. Please try again.', 'error');
        } finally {
            this.hideLoading();
        }
    }

    showAddTransactionModal() {
        document.getElementById('addTransactionModal').classList.remove('hidden');
    }

    hideAddTransactionModal() {
        document.getElementById('addTransactionModal').classList.add('hidden');
        document.getElementById('addTransactionForm').reset();
    }

    async handleAddTransaction(e) {
        const formData = new FormData(e.target);
        const transactionType = document.getElementById('transactionType').value;
        const transactionData = {
            type: transactionType,
            description: formData.get('transactionDescription') || document.getElementById('transactionDescription').value,
            category: formData.get('transactionCategory') || document.getElementById('transactionCategory').value,
            amount: parseFloat(formData.get('transactionAmount') || document.getElementById('transactionAmount').value),
            date: new Date().toISOString()
        };

        // Adjust amount based on transaction type
        if (transactionType === 'expense') {
            transactionData.amount = -Math.abs(transactionData.amount);
        }

        this.showLoading();

        try {
            const response = await this.api.addTransaction(transactionData);
            
            if (response.success) {
                this.transactions.unshift(response.transaction);
                this.updateDashboardData();
                this.loadTransactions();
                this.hideAddTransactionModal();
                this.showNotification('Transaction added successfully!', 'success');
            } else {
                this.showNotification('Failed to add transaction: ' + response.message, 'error');
            }
        } catch (error) {
            console.error('Add transaction error:', error);
            this.showNotification('Connection error. Please try again.', 'error');
        } finally {
            this.hideLoading();
        }
    }

    loadAccounts() {
        const container = document.getElementById('accountsGrid');
        if (!container) return;

        container.innerHTML = this.accounts.map(account => `
            <div class="colorful-card rounded-2xl p-6 hover:shadow-2xl transition-all duration-300 group cursor-pointer" onclick="smartBank.showAccountDetails(${account.id})">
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
                    <button class="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors" onclick="event.stopPropagation(); smartBank.showAccountDetails(${account.id})">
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
                <td class="px-6 py-4 whitespace-nowrap text-sm">
                    <button class="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300" onclick="smartBank.deleteTransaction(${transaction.id})">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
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

    showAccountDetails(accountId) {
        const account = this.accounts.find(acc => acc.id === accountId);
        if (!account) return;

        const content = document.getElementById('accountDetailsContent');
        content.innerHTML = `
            <div class="space-y-4">
                <div class="flex items-center gap-4">
                    <div class="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                        <i data-lucide="credit-card" class="w-8 h-8 text-white"></i>
                    </div>
                    <div>
                        <h4 class="text-xl font-bold text-gray-900 dark:text-white">${account.type}</h4>
                        <p class="text-gray-600 dark:text-gray-400">${account.name}</p>
                    </div>
                </div>
                
                <div class="grid grid-cols-2 gap-4">
                    <div class="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                        <p class="text-sm text-gray-600 dark:text-gray-400 mb-1">Current Balance</p>
                        <p class="text-2xl font-bold text-gray-900 dark:text-white">$${account.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                    </div>
                    <div class="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                        <p class="text-sm text-gray-600 dark:text-gray-400 mb-1">Account Number</p>
                        <p class="text-lg font-medium text-gray-900 dark:text-white">${account.accountNumber}</p>
                    </div>
                </div>
                
                <div class="grid grid-cols-2 gap-4">
                    <div class="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                        <p class="text-sm text-gray-600 dark:text-gray-400 mb-1">Interest Rate</p>
                        <p class="text-lg font-medium text-gray-900 dark:text-white">${account.interestRate}%</p>
                    </div>
                    <div class="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                        <p class="text-sm text-gray-600 dark:text-gray-400 mb-1">Status</p>
                        <p class="text-lg font-medium text-green-600 dark:text-green-400">Active</p>
                    </div>
                </div>
                
                <input type="hidden" id="selectedAccountId" value="${account.id}">
            </div>
        `;

        document.getElementById('accountDetailsModal').classList.remove('hidden');
        lucide.createIcons();
    }

    hideAccountDetailsModal() {
        document.getElementById('accountDetailsModal').classList.add('hidden');
    }

    async handleDeposit() {
        const accountId = document.getElementById('selectedAccountId').value;
        const amount = prompt('Enter deposit amount:');
        
        if (!amount || parseFloat(amount) <= 0) return;

        this.showLoading();

        try {
            const response = await this.api.deposit(accountId, parseFloat(amount));
            
            if (response.success) {
                const account = this.accounts.find(acc => acc.id == accountId);
                if (account) {
                    account.balance += parseFloat(amount);
                }

                this.transactions.unshift({
                    id: Date.now(),
                    date: new Date().toISOString(),
                    description: 'Deposit',
                    category: 'Deposit',
                    amount: parseFloat(amount)
                });

                this.updateDashboardData();
                this.loadAccounts();
                this.hideAccountDetailsModal();
                this.showNotification(`Deposit of $${parseFloat(amount).toFixed(2)} successful!`, 'success');
            } else {
                this.showNotification('Deposit failed: ' + response.message, 'error');
            }
        } catch (error) {
            console.error('Deposit error:', error);
            this.showNotification('Deposit failed. Please try again.', 'error');
        } finally {
            this.hideLoading();
        }
    }

    async handleWithdraw() {
        const accountId = document.getElementById('selectedAccountId').value;
        const amount = prompt('Enter withdrawal amount:');
        
        if (!amount || parseFloat(amount) <= 0) return;

        this.showLoading();

        try {
            const response = await this.api.withdraw(accountId, parseFloat(amount));
            
            if (response.success) {
                const account = this.accounts.find(acc => acc.id == accountId);
                if (account) {
                    account.balance -= parseFloat(amount);
                }

                this.transactions.unshift({
                    id: Date.now(),
                    date: new Date().toISOString(),
                    description: 'Withdrawal',
                    category: 'Withdrawal',
                    amount: -parseFloat(amount)
                });

                this.updateDashboardData();
                this.loadAccounts();
                this.hideAccountDetailsModal();
                this.showNotification(`Withdrawal of $${parseFloat(amount).toFixed(2)} successful!`, 'success');
            } else {
                this.showNotification('Withdrawal failed: ' + response.message, 'error');
            }
        } catch (error) {
            console.error('Withdrawal error:', error);
            this.showNotification('Withdrawal failed. Please try again.', 'error');
        } finally {
            this.hideLoading();
        }
    }

    async handleDeleteAccount() {
        const accountId = document.getElementById('selectedAccountId').value;
        
        if (!confirm('Are you sure you want to delete this account? This action cannot be undone.')) {
            return;
        }

        this.showLoading();

        try {
            const response = await this.api.deleteAccount(accountId);
            
            if (response.success) {
                this.accounts = this.accounts.filter(acc => acc.id != accountId);
                this.updateDashboardData();
                this.loadAccounts();
                this.hideAccountDetailsModal();
                this.showNotification('Account deleted successfully', 'success');
            } else {
                this.showNotification('Failed to delete account: ' + response.message, 'error');
            }
        } catch (error) {
            console.error('Delete account error:', error);
            this.showNotification('Delete failed. Please try again.', 'error');
        } finally {
            this.hideLoading();
        }
    }

    async deleteTransaction(transactionId) {
        if (!confirm('Are you sure you want to delete this transaction?')) {
            return;
        }

        this.showLoading();

        try {
            const response = await this.api.deleteTransaction(transactionId);
            
            if (response.success) {
                this.transactions = this.transactions.filter(t => t.id !== transactionId);
                this.updateDashboardData();
                this.loadTransactions();
                this.showNotification('Transaction deleted successfully', 'success');
            } else {
                this.showNotification('Failed to delete transaction: ' + response.message, 'error');
            }
        } catch (error) {
            console.error('Delete transaction error:', error);
            this.showNotification('Delete failed. Please try again.', 'error');
        } finally {
            this.hideLoading();
        }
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
                <div class="w-8 h-8 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <i data-lucide="bot" class="w-6 h-6 text-white"></i>
                </div>
                <div class="bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-3 max-w-[80%]">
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
            <div class="w-8 h-8 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center flex-shrink-0">
                <i data-lucide="bot" class="w-6 h-6 text-white"></i>
            </div>
            <div class="bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-3">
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
        
        // Create account
        if (lowerMessage.includes('create') && lowerMessage.includes('account')) {
            return 'I can help you create a new account! Click the "Create Account" button in the header or go to the Accounts page. You can choose from Savings, Checking, Business, or Investment accounts.';
        }
        
        // Balance inquiries
        if (lowerMessage.includes('balance') || lowerMessage.includes('how much')) {
            const totalBalance = smartBank.accounts.reduce((sum, acc) => sum + acc.balance, 0);
            return `Your total balance is $${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })} across ${smartBank.accounts.length} accounts. Would you like to see the breakdown?`;
        }
        
        // Recent transactions
        if (lowerMessage.includes('recent') || lowerMessage.includes('transactions')) {
            return `You have ${smartBank.transactions.length} transactions. Your latest was a ${smartBank.transactions[0].description} of ${smartBank.transactions[0].amount > 0 ? '+' : ''}$${Math.abs(smartBank.transactions[0].amount).toLocaleString()} on ${new Date(smartBank.transactions[0].date).toLocaleDateString()}.`;
        }
        
        // Transfer requests
        if (lowerMessage.includes('transfer') || lowerMessage.includes('send')) {
            return 'I can help you transfer money! Go to the Transfer page and select the from account, enter the recipient, and specify the amount. For example: "Transfer $500 to savings account"';
        }
        
        // Deposit/Withdraw
        if (lowerMessage.includes('deposit') || lowerMessage.includes('withdraw')) {
            return 'To deposit or withdraw money, go to the Accounts page, click on any account to view details, then use the Deposit or Withdraw buttons.';
        }
        
        // Add transactions
        if (lowerMessage.includes('add') && lowerMessage.includes('transaction')) {
            return 'I can help you add transactions! Go to the Transactions page and click "Add Transaction". You can add income or expense transactions with categories.';
        }
        
        // Budget tips
        if (lowerMessage.includes('budget') || lowerMessage.includes('save')) {
            return 'Based on your spending patterns, I recommend reducing entertainment expenses by 20% to save an extra $120 per month. Your current savings rate is excellent at 23%!';
        }
        
        // Account information
        if (lowerMessage.includes('account') || lowerMessage.includes('accounts')) {
            return `You have ${smartBank.accounts.length} active accounts: ${smartBank.accounts.map(acc => acc.type).join(', ')}. Total balance: $${smartBank.accounts.reduce((sum, acc) => sum + acc.balance, 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
        }
        
        // Financial insights
        if (lowerMessage.includes('insight') || lowerMessage.includes('advice')) {
            return 'Your savings rate is 23% which is excellent! Consider increasing your emergency fund to cover 6 months of expenses. Your monthly income exceeds expenses by $4,215.42.';
        }
        
        // Help
        if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
            return 'I can help you: Create accounts, Check balances, View transactions, Transfer money, Add transactions, Deposit/withdraw funds, Provide budget tips, and Give financial insights. What would you like to do?';
        }
        
        // Default response
        return 'I understand you\'re asking about: "' + message + '". I can help with creating accounts, checking balances, making transfers, adding transactions, and financial advice. How can I assist you?';
    }

    checkForAction(message) {
        const lowerMessage = message.toLowerCase();
        
        // Check for transfer action
        if (lowerMessage.includes('transfer') || lowerMessage.includes('send')) {
            // Extract amount and recipient (simplified)
            const amountMatch = message.match(/\$(\d+(?:\.\d{2})?)/);
            if (amountMatch) {
                const amount = parseFloat(amountMatch[1]);
                this.addMessage(`I can help you transfer $${amount.toFixed(2)}. Please go to the Transfer page to complete this transaction.`, 'bot');
            }
        }
        
        // Check for create account action
        if (lowerMessage.includes('create') && lowerMessage.includes('account')) {
            this.addMessage('Opening the Create Account modal for you...', 'bot');
            setTimeout(() => {
                smartBank.showCreateAccountModal();
            }, 1000);
        }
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

    async createAccount(accountData) {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                const newAccount = {
                    id: Date.now(),
                    type: accountData.type,
                    name: accountData.name,
                    balance: accountData.balance,
                    accountNumber: Math.floor(Math.random() * 10000000000).toString().padStart(10, '0'),
                    interestRate: accountData.type === 'Savings' ? 2.5 : accountData.type === 'Checking' ? 0.1 : 1.8
                };
                resolve({ success: true, account: newAccount });
            }, 800);
        });
    }

    async addTransaction(transactionData) {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                const newTransaction = {
                    id: Date.now(),
                    ...transactionData,
                    date: new Date().toISOString()
                };
                resolve({ success: true, transaction: newTransaction });
            }, 500);
        });
    }

    async transfer(fromAccountId, toAccount, amount) {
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

    async deposit(accountId, amount) {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                if (amount > 0 && amount < 50000) {
                    resolve({ success: true, message: 'Deposit completed' });
                } else {
                    resolve({ success: false, message: 'Invalid deposit amount' });
                }
            }, 1000);
        });
    }

    async withdraw(accountId, amount) {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                if (amount > 0 && amount < 10000) {
                    resolve({ success: true, message: 'Withdrawal completed' });
                } else {
                    resolve({ success: false, message: 'Invalid withdrawal amount' });
                }
            }, 1000);
        });
    }

    async deleteAccount(accountId) {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({ success: true, message: 'Account deleted' });
            }, 800);
        });
    }

    async deleteTransaction(transactionId) {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({ success: true, message: 'Transaction deleted' });
            }, 500);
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

// Initialize app and make it globally accessible
let smartBank;
document.addEventListener('DOMContentLoaded', () => {
    smartBank = new SmartBank();
    window.smartBank = smartBank; // Make it globally accessible for onclick handlers
});
