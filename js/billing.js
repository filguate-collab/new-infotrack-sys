const pastDueEl = document.getElementById("past-due");
const totalDueEl = document.getElementById("total-due");
const nextPayment = document.getElementById("next-payment");
const historyList = document.getElementById("history-list");
let selectedUser = JSON.parse(localStorage.getItem("selectedUser"));
const transactionsArray = selectedUser.transactions;
const { pastDue, balance, paymentDay } = selectedUser;
console.log(transactionsArray);

pastDueEl.textContent = `$${pastDue}`;
totalDueEl.textContent = `$${balance}`;
nextPayment.textContent = paymentDay;

//let balanceAmount = 0;
let transactionsCode = "";

transactionsArray.forEach((transaction) => {
  const { date, type, desc, amount, balance } = transaction;
  //balanceAmount += amount;
  const classAtribute = amount < 0 ? "amount debit" : "amount credit";

  transactionsCode += `
     <li>
        <span class="date">${date}</span>
        <span class="type">${type}</span>
         <span class="description">${desc}</span>
        <span class="${classAtribute}">${amount}</span>
         <span class="balance">${balance}</span>
     </li>
    `;
});
historyList.innerHTML = transactionsCode;
console.log(historyList);

document.addEventListener("click", (e) => {
  console.log(e.target.id);
  if (e.target.id === "close-page") {
    e.preventDefault();
    closeWindow();
  }
});

function closeWindow() {
  setTimeout(() => {
    window.location.href = "about:blank";
    window.close();
  }, 500);
}
