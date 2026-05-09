// SmartBank App JavaScript

alert('Script loaded');

const STORAGE_KEY = 'smartBankData';
const THEME_KEY = 'smartBankTheme';
const SESSION_KEY = 'smartBankSession';
const LOGIN_LOCK_KEY = 'smartBankLoginLock';
const SMS_API_KEY = 'smartBankSmsApiKey';

const state = {
  accounts: [],
  lastAction: 'No actions yet',
  recentActions: [],
  currentUser: null,
  loans: [],
  expenses: [],
  cards: [],
  bills: [],
  smsApiKey: ''
};

function getSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function getLoginLock() {
  try {
    const raw = localStorage.getItem(LOGIN_LOCK_KEY);
    return raw ? JSON.parse(raw) : { failedAttempts: 0, lockedUntil: 0 };
  } catch {
    return { failedAttempts: 0, lockedUntil: 0 };
  }
}

function setLoginLock(lock) {
  localStorage.setItem(LOGIN_LOCK_KEY, JSON.stringify(lock));
}

function setAuthUI(isLoggedIn, username) {
  const loginScreen = document.getElementById('login-screen');
  const app = document.getElementById('app');
  const logoutBtn = document.getElementById('logout-btn');
  const userPill = document.getElementById('user-pill');

  if (loginScreen) loginScreen.style.display = isLoggedIn ? 'none' : 'flex';
  if (app) app.style.display = isLoggedIn ? 'flex' : 'none';

  if (logoutBtn) logoutBtn.style.display = isLoggedIn ? 'inline-flex' : 'none';
  if (userPill) {
    userPill.style.display = isLoggedIn ? 'inline-flex' : 'none';
    userPill.textContent = isLoggedIn ? `User: ${username}` : '';
  }
}

function renderApp() {
  if (typeof updateDashboard === 'function') updateDashboard();
  if (typeof renderAccountsList === 'function') renderAccountsList();
  if (typeof renderLoansList === 'function') renderLoansList();
  if (typeof renderBudgetSummary === 'function') renderBudgetSummary();
  if (typeof renderCardsList === 'function') renderCardsList();
  if (typeof renderBillsList === 'function') renderBillsList();
  if (typeof populateBillFromAccounts === 'function') populateBillFromAccounts();
}

function createAccount(accNo, name, type, balance) {
  return {
    accNo,
    name,
    type,
    balance,
    transactions: [],
    deposit(amount) {
      if (amount > 0) {
        this.balance += amount;
        this.transactions.push({
          type: 'deposit',
          amount,
          date: new Date().toISOString(),
          balance: this.balance
        });
        return true;
      }
      return false;
    },
    withdraw(amount) {
      if (amount > 0 && this.balance >= amount) {
        this.balance -= amount;
        this.transactions.push({
          type: 'withdraw',
          amount,
          date: new Date().toISOString(),
          balance: this.balance
        });
        return true;
      }
      return false;
    },
    transfer(toAccount, amount) {
      if (this.withdraw(amount)) {
        toAccount.deposit(amount);
        return true;
      }
      return false;
    }
  };
}

function saveToLocalStorage() {
  console.log('Saving data:', state);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadFromLocalStorage() {
  const data = localStorage.getItem(STORAGE_KEY);
  console.log('Loading data from localStorage:', data);
  if (data) {
    const parsed = JSON.parse(data);
    console.log('Parsed data:', parsed);
    state.accounts = parsed.accounts.map(accData => {
      const acc = createAccount(accData.accNo, accData.name, accData.type, accData.balance);
      acc.transactions = accData.transactions || [];
      return acc;
    });
    state.lastAction = parsed.lastAction || 'No actions yet';
    state.recentActions = parsed.recentActions || [];
    state.loans = parsed.loans || [];
    state.expenses = parsed.expenses || [];
    state.cards = parsed.cards || [];
    state.bills = parsed.bills || [];
    console.log('Loaded state:', state);
  } else {
    console.log('No data in localStorage');
  }
}

function findAccount(accNo) {
  return state.accounts.find(acc => acc.accNo === accNo);
}

function setLastAction(action) {
  state.lastAction = action;
  document.getElementById('last-action').textContent = action;
}

function addRecentAction(action) {
  state.recentActions.unshift(action);
  if (state.recentActions.length > 5) {
    state.recentActions.pop();
  }
  const list = document.getElementById('recent-actions');
  list.innerHTML = '';
  state.recentActions.forEach(act => {
    const li = document.createElement('li');
    li.textContent = act;
    list.appendChild(li);
  });
}

let activeDetailsAccNo = null;
let transactionChartInstance = null;

function formatTxLabel(tx) {
  const d = tx.date ? new Date(tx.date) : new Date();
  const dateStr = isNaN(d.getTime()) ? '' : d.toLocaleString();
  const base = `${tx.type}`;
  const amountStr = typeof tx.amount === 'number' ? `$${tx.amount.toFixed(2)}` : '';
  return `${base} ${amountStr} ${dateStr}`.trim();
}

function getFilteredSortedTransactions(acc) {
  const searchEl = document.getElementById('history-search');
  const sortEl = document.getElementById('history-sort');

  const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
  const sort = sortEl ? sortEl.value : 'newest';

  let rows = Array.isArray(acc.transactions) ? [...acc.transactions] : [];

  if (q) {
    rows = rows.filter(tx => {
      const hay = `${tx.type} ${tx.amount ?? ''} ${tx.date ?? ''}`.toLowerCase();
      return hay.includes(q);
    });
  }

  const byDate = (a, b) => (new Date(a.date).getTime() || 0) - (new Date(b.date).getTime() || 0);
  const byAmount = (a, b) => (Number(a.amount) || 0) - (Number(b.amount) || 0);

  if (sort === 'oldest') rows.sort(byDate);
  if (sort === 'newest') rows.sort((a, b) => byDate(b, a));
  if (sort === 'amount_asc') rows.sort(byAmount);
  if (sort === 'amount_desc') rows.sort((a, b) => byAmount(b, a));

  return rows;
}

function renderTransactionHistory(acc) {
  const historyOutput = document.getElementById('history-output');
  const exportBtn = document.getElementById('export-transactions');
  const controls = document.getElementById('history-controls');

  if (controls) controls.style.display = 'flex';
  if (exportBtn) exportBtn.style.display = 'inline-flex';

  if (!historyOutput) return;

  const rows = getFilteredSortedTransactions(acc);
  if (!rows.length) {
    historyOutput.innerHTML = '<div>No transactions found</div>';
    return;
  }

  historyOutput.innerHTML = '<ul>' + rows.map(tx => `<li>${formatTxLabel(tx)}</li>`).join('') + '</ul>';
}

function renderTransactionChart(acc) {
  const canvas = document.getElementById('transaction-chart');
  if (!canvas || typeof Chart !== 'function') return;

  const rows = Array.isArray(acc.transactions) ? [...acc.transactions] : [];
  rows.sort((a, b) => (new Date(a.date).getTime() || 0) - (new Date(b.date).getTime() || 0));

  const labels = rows.map(tx => {
    const d = tx.date ? new Date(tx.date) : new Date();
    return isNaN(d.getTime()) ? '' : d.toLocaleDateString();
  });

  const balances = rows.map(tx => (typeof tx.balance === 'number' ? tx.balance : null));
  const hasBalances = balances.some(v => typeof v === 'number');

  const amounts = rows.map(tx => {
    const a = Number(tx.amount) || 0;
    if (tx.type === 'withdraw') return -a;
    return a;
  });

  const dataset = hasBalances
    ? { label: 'Balance', data: balances, borderColor: 'rgba(245, 158, 11, 0.9)', backgroundColor: 'rgba(245, 158, 11, 0.15)', tension: 0.3 }
    : { label: 'Net Amount', data: amounts, borderColor: 'rgba(245, 158, 11, 0.9)', backgroundColor: 'rgba(245, 158, 11, 0.15)', tension: 0.3 };

  if (transactionChartInstance) {
    transactionChartInstance.destroy();
  }

  transactionChartInstance = new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [dataset]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: true }
      },
      scales: {
        x: { ticks: { color: '#9ca3af' } },
        y: { ticks: { color: '#9ca3af' } }
      }
    }
  });
}

function exportTransactionsCsv(acc) {
  const rows = getFilteredSortedTransactions(acc);
  const header = ['Date', 'Type', 'Amount', 'Balance'];
  const data = rows.map(tx => {
    const d = tx.date ? new Date(tx.date) : null;
    const dateStr = d && !isNaN(d.getTime()) ? d.toISOString() : '';
    const type = tx.type ?? '';
    const amount = typeof tx.amount === 'number' ? tx.amount.toFixed(2) : '';
    const balance = typeof tx.balance === 'number' ? tx.balance.toFixed(2) : '';
    return [dateStr, type, amount, balance];
  });

  const esc = v => {
    const s = String(v ?? '');
    if (s.includes('"') || s.includes(',') || s.includes('\n')) return '"' + s.replaceAll('"', '""') + '"';
    return s;
  };

  const csv = [header, ...data].map(row => row.map(esc).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `transactions_${acc.accNo}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function notify(message, type = 'success') {
  const modal = document.getElementById('confirm-modal');
  const title = document.getElementById('confirm-title');
  const subtitle = document.getElementById('confirm-subtitle');
  const msg = document.getElementById('confirm-message');

  const loginScreen = document.getElementById('login-screen');
  const app = document.getElementById('app');
  const appHidden = app && (getComputedStyle(app).display === 'none');
  const loginVisible = loginScreen && (getComputedStyle(loginScreen).display !== 'none');

  if (loginVisible || appHidden || !modal || !title || !subtitle || !msg) {
    if (type === 'error') {
      alert('Error: ' + message);
    } else {
      alert(message);
    }
    return;
  }

  title.textContent = type === 'error' ? '❌ Error' : '✅ Success';
  subtitle.textContent = 'SmartBank';
  msg.textContent = type === 'error' ? 'Error: ' + message : message;
  modal.style.display = 'flex';
}

function setLoading(button, isLoading) {
  if (isLoading) {
    button.disabled = true;
    button.dataset.originalText = button.textContent;
    button.textContent = 'Loading...';
  } else {
    button.disabled = false;
    button.textContent = button.dataset.originalText;
  }
}

// Account Details + CSV Export
const detailsForm = document.getElementById('details-form');
const historySearch = document.getElementById('history-search');
const historySort = document.getElementById('history-sort');
const exportTxBtn = document.getElementById('export-transactions');
const checkBalanceForm = document.getElementById('check-balance-form');

function renderAccountDetails(acc) {
  const detailsOutput = document.getElementById('details-output');
  if (!detailsOutput) return;

  detailsOutput.innerHTML = `
    <div><strong>${acc.name}</strong> (${acc.type})</div>
    <div>Account #: ${acc.accNo}</div>
    <div>Current Balance: $${acc.balance.toFixed(2)}</div>
  `;
}

function rerenderDetails() {
  if (!activeDetailsAccNo) return;
  const acc = findAccount(activeDetailsAccNo);
  if (!acc) return;
  renderAccountDetails(acc);
  renderTransactionHistory(acc);
  renderTransactionChart(acc);
}

if (detailsForm) {
  detailsForm.addEventListener('submit', e => {
    e.preventDefault();
    const accNo = Number(document.getElementById('details-accno').value);
    const acc = findAccount(accNo);
    const controls = document.getElementById('history-controls');
    const exportBtn = document.getElementById('export-transactions');
    const historyOutput = document.getElementById('history-output');
    const detailsOutput = document.getElementById('details-output');

    if (!acc) {
      activeDetailsAccNo = null;
      if (controls) controls.style.display = 'none';
      if (exportBtn) exportBtn.style.display = 'none';
      if (detailsOutput) detailsOutput.innerHTML = '';
      if (historyOutput) historyOutput.innerHTML = '';
      notify('Account not found', 'error');
      return;
    }

    activeDetailsAccNo = accNo;
    rerenderDetails();
  });
}

if (historySearch) {
  historySearch.addEventListener('input', () => rerenderDetails());
}

if (historySort) {
  historySort.addEventListener('change', () => rerenderDetails());
}

if (exportTxBtn) {
  exportTxBtn.addEventListener('click', () => {
    if (!activeDetailsAccNo) return notify('View an account first', 'error');
    const acc = findAccount(activeDetailsAccNo);
    if (!acc) return notify('Account not found', 'error');
    exportTransactionsCsv(acc);
  });
}

if (checkBalanceForm) {
  checkBalanceForm.addEventListener('submit', e => {
    e.preventDefault();
    const accNo = Number(document.getElementById('check-balance-accno').value);
    const acc = findAccount(accNo);
    if (!acc) return notify('Account not found', 'error');
    notify(`Balance for ${acc.name} (${acc.accNo}) is $${acc.balance.toFixed(2)}`);
    checkBalanceForm.reset();
  });
}

// async function generateAIInsights(apiKey) {
//   const output = document.getElementById('ai-insights-output');
//   output.innerHTML = '<div>Loading AI insights...</div>';

//   const allTxs = state.accounts.flatMap(acc => acc.transactions.map(tx => ({ ...tx, account: acc.name })));
//   if (!allTxs.length) {
//     output.innerHTML = '<div>No transactions to analyze</div>';
//     return;
//   }

//   const txList = allTxs.map(tx => `Account: ${tx.account}, Type: ${tx.type}, Amount: $${tx.amount}, Date: ${tx.date || 'N/A'}`).join('; ');
//   const prompt = `Analyze these bank transactions. Categorize each by type (deposit, withdraw, transfer, bill, loan). Show spending trends. Provide 3 budget tips. Transactions: ${txList}`;

//   try {
//     const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
//       method: 'POST',
//       headers: {
//         'Authorization': `Bearer ${apiKey}`,
//         'Content-Type': 'application/json'
//       },
//       body: JSON.stringify({
//         model: 'llama3-8b-8192',
//         messages: [{ role: 'user', content: prompt }]
//       })
//     });

//     if (!res.ok) throw new Error(`API error: ${res.status}`);

//     const data = await res.json();
//     const insights = data.choices[0].message.content;
//     output.innerHTML = `<div>${insights.replace(/\n/g, '<br>')}</div>`;
//   } catch (err) {
//     output.innerHTML = `<div>Error: ${err.message}</div>`;
//   }
// }

// if (aiInsightsForm) {
//   aiInsightsForm.addEventListener('submit', e => {
//     e.preventDefault();
//     const apiKey = document.getElementById('groq-api-key').value.trim();
//     if (!apiKey) return notify('Please enter Groq API key', 'error');
//     generateAIInsights(apiKey);
//   });
// }

// Dashboard
function updateDashboard() {
  const totalAccounts = state.accounts.length;
  const totalBalance = state.accounts.reduce((sum, acc) => sum + acc.balance, 0);
  const totalTransactions = state.accounts.reduce((sum, acc) => sum + acc.transactions.length, 0);

  document.getElementById('total-accounts').textContent = totalAccounts;
  document.getElementById('total-balance').textContent = '$' + totalBalance.toFixed(2);
  document.getElementById('total-transactions').textContent = totalTransactions;
}

// Account List
function renderAccountsList() {
  const list = document.getElementById('accounts-list');
  if (!list) return;

  const searchEl = document.getElementById('search-accounts');
  const filterEl = document.getElementById('filter-type');
  const searchTerm = (searchEl ? searchEl.value : '').toLowerCase();
  const filterType = filterEl ? filterEl.value : '';

  const filtered = state.accounts.filter(acc => {
    const matchesSearch = acc.name.toLowerCase().includes(searchTerm) || acc.accNo.toString().includes(searchTerm);
    const matchesType = !filterType || acc.type === filterType;
    return matchesSearch && matchesType;
  });

  list.innerHTML = '';
  if (!filtered.length) {
    list.innerHTML = '<div>No accounts found</div>';
    return;
  }

  filtered.forEach(acc => {
    const item = document.createElement('div');
    item.className = 'account-item';
    item.innerHTML = `
      <div class="account-info">
        <div><strong>${acc.name}</strong> (${acc.type})</div>
        <div>Account #${acc.accNo}</div>
      </div>
      <div class="account-balance">$${acc.balance.toFixed(2)}</div>
    `;
    list.appendChild(item);
  });
}

// Create Account
const createForm = document.getElementById('create-form');
if (createForm) createForm.addEventListener('submit', e => {
  e.preventDefault();
  const accNo = Number(document.getElementById('create-accno').value);
  const name = document.getElementById('create-name').value.trim();
  const type = document.getElementById('create-type').value;
  const balance = Number(document.getElementById('create-balance').value);

  if (!name || balance < 0) {
    return notify('Invalid input', 'error');
  }

  if (findAccount(accNo)) {
    return notify('Account number already exists', 'error');
  }

  const acc = createAccount(accNo, name, type, balance + 10);
  state.accounts.push(acc);
  saveToLocalStorage();
  renderAccountsList();
  populateBillFromAccounts();
  notify(`Account created for ${name} with $10 welcome bonus`);

  const createdModal = document.getElementById('account-created-modal');
  const createdDetails = document.getElementById('account-created-details');
  if (createdModal && createdDetails) {
    createdDetails.textContent = `Account: ${acc.name} (${acc.accNo}) • Type: ${acc.type} • Opening Balance: $${acc.balance.toFixed(2)}`;
    createdModal.style.display = 'flex';
  }

  createForm.reset();

  const msg = `Created account for ${name}`;
  setLastAction(msg);
  addRecentAction(msg);
  updateDashboard();
});

// Deposit
const depositForm = document.getElementById('deposit-form');
if (depositForm) depositForm.addEventListener('submit', e => {
  e.preventDefault();
  const accNo = Number(document.getElementById('deposit-accno').value);
  const amount = Number(document.getElementById('deposit-amount').value);

  const acc = findAccount(accNo);
  if (!acc) {
    return notify('Account not found', 'error');
  }

  if (acc.deposit(amount)) {
    saveToLocalStorage();
    renderAccountsList();
    notify(`Deposited $${amount.toFixed(2)} to account ${accNo}`);
    depositForm.reset();

    const msg = `Deposited $${amount.toFixed(2)} from ${acc.name}`;
    setLastAction(msg);
    addRecentAction(msg);
    updateDashboard();
  } else {
    notify('Invalid amount', 'error');
  }
});

// Withdraw
const withdrawForm = document.getElementById('withdraw-form');
if (withdrawForm) withdrawForm.addEventListener('submit', e => {
  e.preventDefault();
  const accNo = Number(document.getElementById('withdraw-accno').value);
  const amount = Number(document.getElementById('withdraw-amount').value);

  const acc = findAccount(accNo);
  if (!acc) {
    return notify('Account not found', 'error');
  }

  if (acc.withdraw(amount)) {
    saveToLocalStorage();
    renderAccountsList();
    notify(`Withdrew $${amount.toFixed(2)} from account ${accNo}`);
    withdrawForm.reset();

    const msg = `Withdrew $${amount.toFixed(2)} from ${acc.name}`;
    setLastAction(msg);
    addRecentAction(msg);
    updateDashboard();
  } else {
    notify('Insufficient balance or invalid amount', 'error');
  }
});

// Transfer - Direct transfer without OTP
const transferForm = document.getElementById('transfer-form');
if (transferForm) transferForm.addEventListener('submit', e => {
  e.preventDefault();
  const fromAccNo = Number(document.getElementById('transfer-from').value);
  const toAccNo = Number(document.getElementById('transfer-to').value);
  const amount = Number(document.getElementById('transfer-amount').value);

  const fromAcc = findAccount(fromAccNo);
  const toAcc = findAccount(toAccNo);

  if (!fromAcc || !toAcc) {
    return notify('Account not found', 'error');
  }

  if (fromAcc.transfer(toAcc, amount)) {
    saveToLocalStorage();
    renderAccountsList();
    notify(`Transferred $${amount.toFixed(2)} from ${fromAcc.accNo} to ${toAcc.accNo}`);

    // Show transfer success modal
    const transferModal = document.getElementById('transfer-modal');
    const transferDetails = document.getElementById('transfer-details');
    if (transferModal && transferDetails) {
      transferDetails.textContent = `Transferred $${amount.toFixed(2)} from ${fromAcc.name} (${fromAcc.accNo}) to ${toAcc.name} (${toAcc.accNo})`;
      transferModal.style.display = 'flex';
    }

    const msg = `Transferred $${amount.toFixed(2)} from ${fromAcc.name} to ${toAcc.name}`;
    setLastAction(msg);
    addRecentAction(msg);
    updateDashboard();
    transferForm.reset();
  } else {
    notify('Transfer failed - insufficient balance', 'error');
  }
});

// Loans
function renderLoansList() {
  const list = document.getElementById('loans-list');
  if (!list) return;

  list.innerHTML = '';
  if (!state.loans.length) {
    list.innerHTML = '<div>No loans yet</div>';
    return;
  }

  state.loans.forEach(loan => {
    const item = document.createElement('div');
    item.className = 'loan-item';
    item.innerHTML = `
      <div class="loan-info">
        <div><strong>$${loan.amount.toFixed(2)}</strong> - ${loan.purpose}</div>
        <div>Account: ${loan.accNo} | Duration: ${loan.duration} months</div>
        <div>EMI: $${loan.emi.toFixed(2)} | Status: ${loan.status}</div>
      </div>
    `;
    list.appendChild(item);
  });
}

const loanForm = document.getElementById('loan-form');
if (loanForm) loanForm.addEventListener('submit', e => {
  e.preventDefault();
  const accNo = Number(document.getElementById('loan-accno').value);
  const amount = Number(document.getElementById('loan-amount').value);
  const duration = Number(document.getElementById('loan-duration').value);
  const purpose = document.getElementById('loan-purpose').value;

  const acc = findAccount(accNo);
  if (!acc) {
    return notify('Account not found', 'error');
  }

  const interestRate = 0.1; // 10%
  const totalInterest = amount * interestRate * (duration / 12);
  const totalPayable = amount + totalInterest;
  const emi = totalPayable / duration;

  const loan = {
    id: Date.now(),
    accNo,
    amount,
    duration,
    purpose,
    emi,
    totalPayable,
    status: 'pending'
  };

  state.loans.push(loan);
  saveToLocalStorage();
  renderLoansList();
  notify(`Loan application submitted for $${amount.toFixed(2)}`);
  loanForm.reset();

  const msg = `Applied for loan of $${amount.toFixed(2)}`;
  setLastAction(msg);
  addRecentAction(msg);
});

// Budgeting
function renderBudgetSummary() {
  const summary = document.getElementById('budget-summary');
  if (!summary) return;

  const totalExpenses = state.expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const totalIncome = state.accounts.reduce((sum, acc) => sum + acc.transactions.filter(t => t.type === 'deposit').reduce((s, t) => s + t.amount, 0), 0);

  summary.innerHTML = `
    <div>Total Income: $${totalIncome.toFixed(2)}</div>
    <div>Total Expenses: $${totalExpenses.toFixed(2)}</div>
    <div>Net Balance: $${(totalIncome - totalExpenses).toFixed(2)}</div>
  `;
}

// Interest Calculator
const calculatorForm = document.getElementById('calculator-form') || document.getElementById('interest-form');
if (calculatorForm) calculatorForm.addEventListener('submit', e => {
  e.preventDefault();
  const principal = Number(document.getElementById('principal').value);
  const rate = Number(document.getElementById('rate').value) / 100;
  const time = Number(document.getElementById('time').value);

  const interest = principal * rate * time;
  const total = principal + interest;

  const resultEl = document.getElementById('interest-result') || document.getElementById('interest-results');
  if (resultEl) {
    resultEl.innerHTML = `
      <p>Interest: $${interest.toFixed(2)}</p>
      <p>Total Amount: $${total.toFixed(2)}</p>
    `;
  }
});

// Credit Cards
function renderCardsList() {
  const list = document.getElementById('cards-list');
  if (!list) return;

  list.innerHTML = '';
  if (!state.cards.length) {
    list.innerHTML = '<div>No credit cards yet</div>';
    return;
  }

  state.cards.forEach(card => {
    const item = document.createElement('div');
    item.className = 'card-item';
    item.innerHTML = `
      <div class="card-info">
        <div><strong>${card.type} Card</strong></div>
        <div>Limit: $${card.limit.toFixed(2)}</div>
        <div>Balance: $${card.balance.toFixed(2)}</div>
        <div>Status: ${card.status}</div>
      </div>
    `;
    list.appendChild(item);
  });
}

const cardForm = document.getElementById('card-form');
if (cardForm) cardForm.addEventListener('submit', e => {
  e.preventDefault();
  const type = document.getElementById('card-type').value;
  const limit = Number(document.getElementById('card-limit').value);

  if (limit < 500 || limit > 50000) {
    return notify('Credit limit must be between $500 and $50,000', 'error');
  }

  const card = {
    id: Date.now(),
    type: type.toUpperCase(),
    limit,
    balance: 0,
    status: 'approved',
    appliedDate: new Date().toISOString()
  };

  state.cards.push(card);
  saveToLocalStorage();
  renderCardsList();
  notify(`Credit card application approved! Limit: $${limit.toFixed(2)}`);
  cardForm.reset();

  const msg = `Applied for ${type} credit card with $${limit.toFixed(2)} limit`;
  setLastAction(msg);
  addRecentAction(msg);
});

// Bill Pay
function populateBillFromAccounts() {
  const select = document.getElementById('bill-from-account');
  if (!select) return;
  select.innerHTML = '<option value="">Select Account</option>';
  state.accounts.forEach(acc => {
    const option = document.createElement('option');
    option.value = acc.accNo;
    option.textContent = `${acc.name} (${acc.accNo}) - $${acc.balance.toFixed(2)}`;
    select.appendChild(option);
  });
}

function renderBillsList() {
  const list = document.getElementById('bills-list');
  if (!list) return;

  list.innerHTML = '';
  if (!state.bills.length) {
    list.innerHTML = '<div>No bill payments yet</div>';
    return;
  }

  state.bills.forEach(bill => {
    const item = document.createElement('div');
    item.className = 'bill-item';
    item.innerHTML = `
      <div class="bill-info">
        <div><strong>${bill.type} Bill</strong></div>
        <div>Account: ${bill.account}</div>
        <div>Amount: $${bill.amount.toFixed(2)}</div>
        <div>From: Account ${bill.fromAcc}</div>
        <div>Date: ${new Date(bill.date).toLocaleDateString()}</div>
      </div>
    `;
    list.appendChild(item);
  });
}

const billForm = document.getElementById('bill-form');
if (billForm) billForm.addEventListener('submit', e => {
  e.preventDefault();
  const type = document.getElementById('bill-type').value;
  const account = document.getElementById('bill-account').value.trim();
  const amount = Number(document.getElementById('bill-amount').value);
  const fromAccNo = Number(document.getElementById('bill-from-account').value);
  const fromAcc = findAccount(fromAccNo);
  if (!fromAcc) return notify('From account not found', 'error');
  if (amount <= 0) return notify('Invalid amount', 'error');
  if (!fromAcc.withdraw(amount)) {
    return notify('Insufficient balance', 'error');
  }

  const bill = {
    id: Date.now(),
    type: type.charAt(0).toUpperCase() + type.slice(1),
    account,
    amount,
    fromAcc: fromAccNo,
    date: new Date().toISOString()
  };
  state.bills.push(bill);
  saveToLocalStorage();
  renderBillsList();
  notify(`Bill payment of $${amount.toFixed(2)} for ${type} successful`);
  billForm.reset();

  const msg = `Paid $${amount.toFixed(2)} bill for ${type}`;
  setLastAction(msg);
  addRecentAction(msg);
  updateDashboard();
});

// Navigation
const navButtons = document.querySelectorAll('.nav-btn');
const sections = document.querySelectorAll('.section');
const sectionTitle = document.getElementById('section-title');

navButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    navButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const target = btn.dataset.section;
    sections.forEach(sec => {
      sec.classList.toggle('active', sec.id === target);
    });

    if (target === 'bills') populateBillFromAccounts();

    sectionTitle.textContent = btn.textContent;
  });
});

const hamburger = document.getElementById('hamburger');
if (hamburger) {
  hamburger.addEventListener('click', () => {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) sidebar.classList.toggle('d-block');
  });
}

// Account Created Modal Close Button
const closeAccountCreatedBtn = document.getElementById('close-account-created');
const accountCreatedModal = document.getElementById('account-created-modal');
console.log('Close button found:', closeAccountCreatedBtn);
console.log('Modal found:', accountCreatedModal);

function closeAccountCreatedModal() {
  if (accountCreatedModal) {
    accountCreatedModal.style.display = 'none';
    console.log('Modal closed via function');
  }
}

if (closeAccountCreatedBtn && accountCreatedModal) {
  closeAccountCreatedBtn.addEventListener('click', function(e) {
    console.log('Close button clicked!');
    e.preventDefault();
    e.stopPropagation();
    closeAccountCreatedModal();
  });
  closeAccountCreatedBtn.onclick = function() {
    console.log('Close button onclick triggered!');
    closeAccountCreatedModal();
    return false;
  };
  console.log('Event listeners attached to close button');
} else {
  console.error('Close button or modal not found:', closeAccountCreatedBtn, accountCreatedModal);
}

// Close modal when clicking outside
if (accountCreatedModal) {
  accountCreatedModal.addEventListener('click', function(e) {
    if (e.target === accountCreatedModal) {
      console.log('Clicked outside modal, closing...');
      closeAccountCreatedModal();
    }
  });
}

// Global function for inline HTML onclick
window.closeAccountModal = closeAccountCreatedModal;

// Escape key to close modal
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape' && accountCreatedModal && accountCreatedModal.style.display === 'flex') {
    console.log('Escape pressed, closing modal');
    closeAccountCreatedModal();
  }
});

console.log('Account Created modal handlers setup complete');

// Login
const loginBtn = document.getElementById('login-btn');
console.log('loginBtn:', loginBtn);

const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', e => {
    e.preventDefault();
  });
}

if (loginBtn) {
  console.log('Adding login event listener');
  loginBtn.addEventListener('click', () => {
    console.log('Login button clicked');
    const usernameEl = document.getElementById('username');
    const passwordEl = document.getElementById('password');

    const username = (usernameEl ? usernameEl.value : '').trim();
    const password = (passwordEl ? passwordEl.value : '').trim();

    console.log('Username:', username, 'Password:', password);

    const lock = getLoginLock();
    const now = Date.now();
    if (lock.lockedUntil && now < lock.lockedUntil) {
      const seconds = Math.ceil((lock.lockedUntil - now) / 1000);
      notify('Too many attempts. Try again in ' + seconds + 's.', 'error');
      return;
    }

    if (username === 'admin' && password === 'password') {
      console.log('Admin login successful - Redirecting to admin dashboard');
      
      // Set admin session
      state.currentUser = { username, isAdmin: true };
      setSession({ username, loginAt: Date.now(), isAdmin: true });
      setLoginLock({ failedAttempts: 0, lockedUntil: 0 });
      
      // Set admin flags for dashboard access
      sessionStorage.setItem('isAdmin', 'true');
      sessionStorage.setItem('adminUsername', username);
      sessionStorage.setItem('loginTime', Date.now().toString());
      
      // Show success message
      notify('Admin login successful! Redirecting to dashboard...', 'success');
      
      // Immediate redirect to admin dashboard
      setTimeout(() => {
        window.location.href = 'admin-dashboard.html';
      }, 500);
    } else {
      console.log('Invalid credentials');
      const nextAttempts = (lock.failedAttempts || 0) + 1;
      const newLock = { failedAttempts: nextAttempts, lockedUntil: 0 };
      if (nextAttempts >= 3) {
        newLock.lockedUntil = Date.now() + 30000;
        newLock.failedAttempts = 0;
      }
      setLoginLock(newLock);
      notify('Invalid credentials!', 'error');
    }
  });
} else {
  console.error('loginBtn not found');
}

const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    state.currentUser = null;
    clearSession();
    setAuthUI(false, '');
  });
}

// Theme Toggle
const themeToggle = document.getElementById('theme-toggle');
if (themeToggle) {
  // Check for saved theme preference
  const savedTheme = localStorage.getItem('smartBankTheme') || 'dark';
  document.documentElement.classList.add(savedTheme);
  themeToggle.textContent = savedTheme === 'dark' ? '🌙' : '☀️';

  themeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.classList.contains('dark');
    if (isDark) {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      localStorage.setItem('smartBankTheme', 'light');
      themeToggle.textContent = '☀️';
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
      localStorage.setItem('smartBankTheme', 'dark');
      themeToggle.textContent = '🌙';
    }
  });
}

// Transfer Modal Close Button
const closeTransferBtn = document.getElementById('close-transfer');
const transferModal = document.getElementById('transfer-modal');
if (closeTransferBtn && transferModal) {
  closeTransferBtn.addEventListener('click', function(e) {
    e.preventDefault();
    e.stopPropagation();
    transferModal.style.display = 'none';
  });
  // Close on outside click
  transferModal.addEventListener('click', function(e) {
    if (e.target === transferModal) {
      transferModal.style.display = 'none';
    }
  });
  // Close on Escape key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && transferModal.style.display === 'flex') {
      transferModal.style.display = 'none';
    }
  });
}

// Initial render
loadFromLocalStorage();

const existingSession = getSession();
if (existingSession && existingSession.username) {
  state.currentUser = { username: existingSession.username };
  setAuthUI(true, existingSession.username);
  renderApp();
} else {
  setAuthUI(false, '');
}
