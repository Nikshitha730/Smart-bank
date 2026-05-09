/**
 * actions.js - Banking Function Triggers
 * Handles execution of banking operations based on voice commands
 * 
 * This module manages:
 * - Check balance function
 * - Create account function
 * - Deposit function
 * - Withdraw function
 * - Transfer function
 * - Integration with existing app.js functions
 */

class BankingActions {
    constructor() {
        // Reference to existing app state and functions
        this.accounts = window.state?.accounts || [];
        this.transactions = window.state?.transactions || [];
    }

    /**
     * Check account balance
     * @param {string} accountNo - Account number to check
     * @returns {Object} - Result with balance information
     */
    checkBalance(accountNo) {
        console.log(`Checking balance for account ${accountNo}`);
        
        // Find account
        const account = this.accounts.find(acc => acc.accountNo === accountNo);
        
        if (!account) {
            throw new Error(`Account ${accountNo} not found`);
        }

        return {
            success: true,
            accountNo: accountNo,
            balance: account.balance || 0,
            message: `Account ${accountNo} has balance ₹${account.balance}`
        };
    }

    /**
     * Create new account
     * @param {string} name - Customer name
     * @returns {Object} - Result with new account details
     */
    createAccount(name) {
        console.log(`Creating account for ${name}`);
        
        // Generate new account number
        const accountNo = this.generateAccountNumber();
        const initialBalance = 1000; // Default initial balance
        
        // Create new account object
        const newAccount = {
            accountNo,
            name,
            balance: initialBalance,
            createdAt: new Date().toISOString()
        };

        // Add to accounts array
        this.accounts.push(newAccount);
        
        // Update global state if available
        if (window.state) {
            window.state.accounts = this.accounts;
        }

        return {
            success: true,
            accountNo,
            name,
            balance: initialBalance,
            message: `Account created successfully for ${name}`
        };
    }

    /**
     * Deposit money to account
     * @param {string} accountNo - Account number
     * @param {number} amount - Amount to deposit
     * @returns {Object} - Result with updated balance
     */
    deposit(accountNo, amount) {
        console.log(`Depositing ₹${amount} to account ${accountNo}`);
        
        // Find account
        const account = this.accounts.find(acc => acc.accountNo === accountNo);
        
        if (!account) {
            throw new Error(`Account ${accountNo} not found`);
        }

        // Validate amount
        const depositAmount = parseFloat(amount);
        if (isNaN(depositAmount) || depositAmount <= 0) {
            throw new Error('Invalid deposit amount');
        }

        // Update balance
        const oldBalance = account.balance || 0;
        account.balance = oldBalance + depositAmount;

        // Record transaction
        this.recordTransaction(accountNo, 'deposit', depositAmount, oldBalance, account.balance);

        // Update global state if available
        if (window.state) {
            window.state.accounts = this.accounts;
        }

        return {
            success: true,
            accountNo,
            amount: depositAmount,
            oldBalance,
            balance: account.balance,
            message: `Deposited ₹${depositAmount} to account ${accountNo}`
        };
    }

    /**
     * Withdraw money from account
     * @param {string} accountNo - Account number
     * @param {number} amount - Amount to withdraw
     * @returns {Object} - Result with updated balance
     */
    withdraw(accountNo, amount) {
        console.log(`Withdrawing ₹${amount} from account ${accountNo}`);
        
        // Find account
        const account = this.accounts.find(acc => acc.accountNo === accountNo);
        
        if (!account) {
            throw new Error(`Account ${accountNo} not found`);
        }

        // Validate amount
        const withdrawAmount = parseFloat(amount);
        if (isNaN(withdrawAmount) || withdrawAmount <= 0) {
            throw new Error('Invalid withdrawal amount');
        }

        // Check sufficient balance
        const currentBalance = account.balance || 0;
        if (withdrawAmount > currentBalance) {
            throw new Error(`Insufficient balance. Current balance: ₹${currentBalance}`);
        }

        // Update balance
        const oldBalance = currentBalance;
        account.balance = oldBalance - withdrawAmount;

        // Record transaction
        this.recordTransaction(accountNo, 'withdraw', withdrawAmount, oldBalance, account.balance);

        // Update global state if available
        if (window.state) {
            window.state.accounts = this.accounts;
        }

        return {
            success: true,
            accountNo,
            amount: withdrawAmount,
            oldBalance,
            balance: account.balance,
            message: `Withdrew ₹${withdrawAmount} from account ${accountNo}`
        };
    }

    /**
     * Transfer money between accounts
     * @param {string} fromAcc - Source account number
     * @param {string} toAcc - Destination account number
     * @param {number} amount - Amount to transfer
     * @returns {Object} - Result with updated balances
     */
    transfer(fromAcc, toAcc, amount) {
        console.log(`Transferring ₹${amount} from ${fromAcc} to ${toAcc}`);
        
        // Find accounts
        const fromAccount = this.accounts.find(acc => acc.accountNo === fromAcc);
        const toAccount = this.accounts.find(acc => acc.accountNo === toAcc);
        
        if (!fromAccount) {
            throw new Error(`Source account ${fromAcc} not found`);
        }

        if (!toAccount) {
            throw new Error(`Destination account ${toAcc} not found`);
        }

        // Validate amount
        const transferAmount = parseFloat(amount);
        if (isNaN(transferAmount) || transferAmount <= 0) {
            throw new Error('Invalid transfer amount');
        }

        // Check sufficient balance in source account
        const fromBalance = fromAccount.balance || 0;
        if (transferAmount > fromBalance) {
            throw new Error(`Insufficient balance in source account. Current balance: ₹${fromBalance}`);
        }

        // Perform transfer
        const oldFromBalance = fromBalance;
        const oldToBalance = toAccount.balance || 0;
        
        fromAccount.balance = oldFromBalance - transferAmount;
        toAccount.balance = oldToBalance + transferAmount;

        // Record transactions
        this.recordTransaction(fromAcc, 'transfer_out', transferAmount, oldFromBalance, fromAccount.balance, toAcc);
        this.recordTransaction(toAcc, 'transfer_in', transferAmount, oldToBalance, toAccount.balance, fromAcc);

        // Update global state if available
        if (window.state) {
            window.state.accounts = this.accounts;
        }

        return {
            success: true,
            fromAcc,
            toAcc,
            amount: transferAmount,
            fromBalance: fromAccount.balance,
            toBalance: toAccount.balance,
            message: `Transferred ₹${transferAmount} from account ${fromAcc} to account ${toAcc}`
        };
    }

    /**
     * Generate random account number
     * @returns {string} - 6-digit account number
     */
    generateAccountNumber() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    /**
     * Record transaction
     * @param {string} accountNo - Account number
     * @param {string} type - Transaction type
     * @param {number} amount - Transaction amount
     * @param {number} oldBalance - Balance before transaction
     * @param {number} newBalance - Balance after transaction
     * @param {string} relatedAccount - Related account (for transfers)
     */
    recordTransaction(accountNo, type, amount, oldBalance, newBalance, relatedAccount = null) {
        const transaction = {
            accountNo,
            type,
            amount,
            oldBalance,
            newBalance,
            relatedAccount,
            timestamp: new Date().toISOString()
        };

        this.transactions.push(transaction);

        // Update global state if available
        if (window.state) {
            window.state.transactions = this.transactions;
        }
    }

    /**
     * Execute action based on intent
     * @param {string} intent - Action intent
     * @param {Object} params - Action parameters
     * @returns {Promise<Object>} - Result of action
     */
    async executeAction(intent, params) {
        console.log(`Executing action: ${intent}`, params);

        try {
            switch (intent) {
                case 'check_balance':
                    return this.checkBalance(params.accountNo);
                
                case 'create_account':
                    return this.createAccount(params.name);
                
                case 'deposit':
                    return this.deposit(params.accountNo, params.amount);
                
                case 'withdraw':
                    return this.withdraw(params.accountNo, params.amount);
                
                case 'transfer':
                    return this.transfer(params.fromAcc, params.toAcc, params.amount);
                
                default:
                    throw new Error(`Unknown intent: ${intent}`);
            }
        } catch (error) {
            console.error('Action execution error:', error);
            return {
                success: false,
                error: error.message,
                message: `Error: ${error.message}`
            };
        }
    }

    /**
     * Update accounts reference
     * Call this when accounts are updated externally
     * @param {Array} accounts - Updated accounts array
     */
    updateAccounts(accounts) {
        this.accounts = accounts;
    }
}

// Create global instance
const bankingActions = new BankingActions();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BankingActions;
}
