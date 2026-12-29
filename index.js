const form = document.querySelector(".add")
const incomeList = document.querySelector("ul.income-list")
const expenseList = document.querySelector("ul.expense-list")

const balance = document.getElementById("balance")
const income = document.getElementById("income")
const expense = document.getElementById("expense")

let transactions = loadTransactions();

function loadTransactions() {
    try {
        const saved = JSON.parse(localStorage.getItem("transactions"));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", currencyDisplay: "narrowSymbol" });

function formatAmount(amount) {
    return naira.format(amount);
}

function updateStatistics() {
    const updatedIncome = transactions
                    .filter(transaction=> transaction.amount > 0)  
                    .reduce((total, transaction) => 
                    total += transaction.amount, 0)
    

    const updatedExpense = transactions
                    .filter(transaction=> transaction.amount < 0)  
                    .reduce((total, transaction)=>total += Math.abs(transaction.amount), 0)

     const updatedBalance =  updatedIncome - updatedExpense
     balance.textContent = formatAmount(updatedBalance)
     income.textContent = formatAmount( updatedIncome) ;
     expense.textContent = formatAmount(updatedExpense);
}


// Built with textContent, so a source name containing HTML is shown as text and never run.
function createItem({ id, source, amount, time }) {
    const item = document.createElement("li");
    item.dataset.id = id;

    const details = document.createElement("p");
    const name = document.createElement("span");
    name.textContent = source;
    const when = document.createElement("span");
    when.className = "time";
    when.textContent = time;
    details.append(name, when);

    const value = document.createElement("span");
    value.textContent = formatAmount(Math.abs(amount));

    const remove = document.createElement("i");
    remove.className = "bi bi-trash delete";

    item.append(details, value, remove);
    return item;
}

function addTransactionDOM(transaction) {
    const list = transaction.amount > 0 ? incomeList : expenseList;
    list.append(createItem(transaction));
}

function addTransaction (source,amount){
    const time = new Date()
    const transaction ={
        id: Math.max(0, ...transactions.map(t => t.id)) + 1,
        source: source ,
        amount:amount ,
        time: `${time.toLocaleTimeString()} ${time.toLocaleDateString()}`
    }
    transactions.push(transaction)
localStorage.setItem("transactions", JSON.stringify(transactions))
addTransactionDOM(transaction)
updateStatistics()
}

form.addEventListener("submit", event =>{
    event.preventDefault()
    if (form.source.value.trim() === "" || !Number(form.amount.value)) {
        return alert("Enter a source and an amount other than 0")
    }
    addTransaction(form.source.value.trim(),Number(form.amount.value))
    updateStatistics()
    form.reset()
});

function getTransaction() {
    transactions.forEach(addTransactionDOM);
}


function deleteTransaction(id) {
    transactions= transactions.filter(transaction => {
        return transaction.id !== id

    })
    localStorage.setItem("transactions", JSON.stringify( transactions))
}

incomeList.addEventListener("click", event =>{
    if (event.target.classList.contains("delete")) {
        event.target.parentElement.remove()
        deleteTransaction(Number(event.target.parentElement.dataset.id))
        updateStatistics()
    }
} )

expenseList.addEventListener("click", event =>{
    if (event.target.classList.contains("delete")) {
        event.target.parentElement.remove()
        deleteTransaction(Number(event.target.parentElement.dataset.id))
        updateStatistics()
    }

} )


function init() {
    updateStatistics()
    getTransaction()
}

init()