
//Generate array for transaction list
let transactions = [];

//Save & Load data from local storage
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

function loadTransactions() {
    const saved = localStorage.getItem("transactions");
    if (saved) transactions = JSON.parse(saved);
}

//Core Operations of Data (Add, Remove, etc.)
function addTransactions(type, description, amount) {
    if(!description || amount <= 0) return false;

    transactions.push({
        //Generates unique id number based on current time in milliseconds
        id: Date.now(),
        type,
        description,
        amount: +amount,
        date: new Date().toLocaleDateString(),
    });

    saveTransactions();
    return true;
}

function removeTransactions(id) {
    transactions = transactions.filter((t) => t.id !== id);
    saveTransactions();
}

//Calculations & Formatting
function getTotalTransactions() {
    const income = transactions.filter((t) => t.type === "income");
    const expenses = transactions.filter((t) => t.type === "expense");

    return {
        income,
        expenses,
        //Accumulate value of each transaction into one sum, starting at 0
        incomeTotal: income.reduce((sum, t) => sum + t.amount, 0),
        expenseTotal: expenses.reduce((sum, t) => sum + t.amount, 0),
        get balance() {
            return this.incomeTotal - this.expenseTotal;
        },
    };
}

function moneyFormat(amount) {
    return `$${(+amount).toFixed(2)}`;
}

//Generates HTML structure for transaction items
function createTransactionHTML(t) {
    const sign = t.type === "income" ? "+" : "-";
    return `
        <div class="transaction__item ${t.type}">
            <div class="transaction__info">
                <div class="transaction__description">${t.description}</div>
                <div class="transaction__date">${t.date}</div>
                <div class="transaction__category">${
                    t.type === "income" ? "Income" : "Expense"
                }</div>
            </div>
            <div class="transaction__amount ${t.type}">
                ${sign}${moneyFormat(t.amount)}
            </div>
            <button class="transaction__item--delete" onclick="handleRemoveTransaction(${t.id})">X</button>
        </div>
    `;
}

function renderTransactions() {
    const totals = getTotalTransactions();

    //Show transactions
    document.getElementById("incomeItems").innerHTML = 
    totals.income.length ? totals.income.map((transaction) => createTransactionHTML(transaction)).join("") : 
    `<div class="transaction__items--placeholder">No income recorded</div>`;
    
    document.getElementById("expenseItems").innerHTML = 
    totals.expenses.length ? totals.expenses.map((transaction) => createTransactionHTML(transaction)).join("") : 
    `<div class="transaction__items--placeholder">No expenses recorded</div>`;

    //Show balance
    const balanceEl = document.getElementById("balanceAmount");
    balanceEl.textContent = moneyFormat(totals.balance);
    balanceEl.style.color = totals.balance >= 0 ? "#4ad469" : "#dc3545";

    //Show summary
    const count = transactions.length;
    document.getElementById("balanceChange").textContent = count ? 
    `${count} transaction${count > 1 ? "s" : ""}
     • Income: ${moneyFormat(totals.incomeTotal)}
     • Expenses: ${moneyFormat(totals.expenseTotal)}` : "No transactions listed this month";
}

//Show quick notification on errors or success when inputting
function showNotification(message) {
    const div = document.createElement("div");
    div.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 200;
        background: #28a745;
        color: white;
        padding: 12px 20px;
        border-radius: 6px;
    `;
    div.textContent = message;
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 3000);
}

//Process inputs from quick add section
function handleAddTransactions() {
    const desc = document.getElementById("descriptionInput").value;
    const amount = document.getElementById("amountInput").value;
    const type = document.getElementById("transactionType").value;

    if(addTransactions(type, desc, amount)) {
        document.getElementById("descriptionInput").value = "";
        document.getElementById("amountInput").value = "";
        showNotification(`Added ${moneyFormat(amount)} of ${type}`);
        renderTransactions();
    } else {
        showNotification("Please fill all fields correctly");
    }
}

//Removes specific transaction and updates display
function handleRemoveTransaction(id) {
    removeTransactions(id);
    showNotification("Transaction Removed");
    renderTransactions();
}

//Initializes application once all elements loaded, sets up saved transactions
document.addEventListener("DOMContentLoaded", () => {
    //Load existing data
    loadTransactions();
    renderTransactions();

    //Connect buttons to functions
    document.getElementById("quickAddBtn").onclick = handleAddTransactions;

    //Handle Income and Expense buttons
    document.querySelectorAll(".add-transaction__btn").forEach((btn) => {
        btn.onclick = () => {
            const type = btn.dataset.type;
            const desc = prompt(`Enter ${type} description:`);
            const amount = prompt(`Enter amount ($):`);

            if (desc && amount && addTransactions(type, desc, amount)) {
                showNotification(`Added ${type}`);
                renderTransactions();
            } else {
                showNotification(`Invalid Input`);
            }
        };
    });
});