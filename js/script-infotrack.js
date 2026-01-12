import {
  render,
  loadNotes,
  getNotes,
  renderNotes,
  getNextPaymentDate,
  showPopUp,
  launchPopUp,
  closePopUp,
} from "/js/api-test.js";

const userAccountNumber = localStorage.getItem("userAccountNumber");
const phoneNumber = localStorage.getItem("phoneNumber");
const arrayStr = localStorage.getItem("array");
const importedArray = JSON.parse(arrayStr);
const memoModal = document.getElementById("memo-modal");
let popUp = document.getElementById("multiuse-popup");
let selectedUser = importedArray.find(
  (user) => user.accountNumber == userAccountNumber
);
localStorage.setItem("selectedUser", JSON.stringify(selectedUser));
let isOverride = false;
let notes = [];

async function init() {
  await loadNotes();
  notes = getNotes();

  renderCustomer();
  styleBalances();
}

function renderCustomer() {
  if (selectedUser) {
    selectedUser.phone = phoneNumber;
    selectedUser.nextPayDate = getNextPaymentDate(selectedUser.paymentDay);
    console.log(phoneNumber);
  }

  render(selectedUser);
}

init();

window.addEventListener("storage", (e) => {
  if (!e.key) return;

  // ===== CAMBIOS DE USUARIO =====
  if (e.key === "selectedUser") {
    const updatedUser = JSON.parse(e.newValue);
    const lastChange = localStorage.getItem("lastChange");

    selectedUser = updatedUser;
    renderCustomer();

    if (lastChange === "insurance") {
      createAndRenderNote(
        "Plan",
        "Add Ons",
        `User: 584758, added insurance: ${selectedUser.insurance}`
      );
    }

    if (lastChange === "plan") {
      createAndRenderNote(
        "Plan",
        "Rate",
        `User: 584758, plan changed: ${selectedUser.plan}`
      );
    }

    return;
  }

  // ===== TICKET CREADO =====
  if (e.key === "lastTicketNumber") {
    console.log("Ticket change detected 🎫");
    console.log("newValue:", e.newValue);

    createAndRenderNote(
      "Technical",
      "Ticket",
      `User: 584758, created ticket: ${e.newValue}`
    );

    return;
  }
});

document.addEventListener("click", (element) => {
  console.log(element.target.id);
  switch (element.target.id) {
    case "phone-edit":
      updatePhoneNumber();
      break;
    case "accept-new-number":
      acceptChange();
      break;
    case "reject-new-number":
      render(selectedUser);
      break;
    case "email-edit":
      updateEmail();
      break;
    case "accept-new-email":
      updateEmail();
      break;
    case "reject-new-email":
      render(selectedUser);
      break;
    case "pay":
      openPaymentPopUp();
      break;
    case "pay-now":
      element.preventDefault;
      const amount = document.getElementById("amount-to-pay").value;
      createAndRenderNote(
        `Payment`,
        `Payment`,
        `User: 586954. Payment Received for the amount of: $${amount}, Confirmation number: 9658695`
      );
      const newBalance = (selectedUser.balance -= amount);
      const newPastDue = (selectedUser.pastDue -= amount);
      if (newPastDue < 0) {
        selectedUser.pastDue = 0;
      }

      launchPopUp(popUp, `Payment Success! Your new balance is ${newBalance}`);
      render(selectedUser);
      styleBalances();
      break;
    case "verify":
      element.preventDefault();
      verifyAccount(element);
      break;
    case "send-verification":
      showPopUp(popUp);
      sendVerificationCode();
      break;
    case "reconnect":
      reconnect();
      break;
    case "accept-verification-code":
      if (document.getElementById("code-input").value != 0) {
        selectedUser.isOverride = true;
        verifyAccount(element);
      }
      break;
    case "reject-verification-code":
      closePopUp(popUp);
      break;
    case "floating-memo":
      memoModal.style.display = "block";
      break;
    case "save-memo":
      const type = document.getElementById("memo-type").value;
      const category = document.getElementById("memo-category").value;
      const noteBody = document.getElementById("memo-text").value;
      if (type && category && noteBody) {
        createAndRenderNote(type, category, noteBody);
        memoModal.style.display = "none";
      }
      break;
    case "cancel-memo":
      memoModal.style.display = "none";
      break;
  }
});

function updatePhoneNumber() {
  document.getElementById("phone").innerHTML = `
        <div>
        <label for="new-phone-el">Enter new phone number.</label>
        <input type="text" id="new-phone-el">
        <i class="fa-solid fa-check" id="accept-new-number"></i>
        <i class="fa-solid fa-xmark" id="reject-new-number"></i>
        </div>
      `;
}

function acceptChange() {
  const newPhoneNumber = document.getElementById("new-phone-el").value;
  if (!newPhoneNumber) {
    launchPopUp(popUp, "Enter the new number.");
  } else if (newPhoneNumber.length != 10) {
    launchPopUp(popUp, "Verify phone number, it must be 10 digits.");
  } else {
    selectedUser.phone = newPhoneNumber;
    document.getElementById(
      "phone"
    ).innerHTML = `<p>${selectedUser.phone.replace(
      /(\d{3})(\d{3})(\d{4})/,
      "($1) $2-$3"
    )}</p> <i class="fa-solid fa-pencil" id="phone-edit"></i>`;

    launchPopUp(
      popUp,
      `The phone number has been updated to: ${newPhoneNumber.replace(
        /(\d{3})(\d{3})(\d{4})/,
        "($1) $2-$3"
      )}`
    );
    createAndRenderNote(
      "Change",
      "Technical → System Error",
      `User: 586954. Updated phone number.`
    );
  }
}

function updateEmail() {
  document.getElementById("email").innerHTML = `
        <div>
        <label for="new-email-el">Enter new email address.</label>
        <input type="email" id="new-email-el">
        <i class="fa-solid fa-check" id="accept-new-email"></i>
        <i class="fa-solid fa-xmark" id="reject-new-email"></i>
        </div>
      `;
}

function acceptChangeEmail() {
  const newEmail = document.getElementById("new-email-el").value;
  if (!newEmail) {
    popUp.textContent = "Enter the new email.";
  } else {
    selectedUser.email = newEmail;
    document.getElementById("email").innerHTML = `<p >${selectedUser.email}</p>
          <i class="fa-solid fa-pencil " id="email-edit"></i>`;

    launchPopUp(popUp, `The email address has been updated to: ${newEmail}`);

    createAndRenderNote(
      "Change",
      "Technical → System Error",
      `User: 586954. Updated email.`
    );
  }
}

function openPaymentPopUp() {
  let defaultTemplate = `
    <h1>Payment Details</h1>
   <label for="card">Card</label>
  <input type="radio" name="payment-method" id="card-option" value="card" checked>
  <label for="bank-account">Bank Account</label>
  <input type="radio" name="payment-method" id="bank-account-option" value="bank">
  <div id="body"></div>
  `;
  let paymentFormCard = `
    <form>
  <label for="card-holder-name">Card Holder Name:</label>
  <input type="text" placeholder="Michael Brown" id="card-holder-name">
  <label for="card-number">Card Number:</label>
  <input type="number" placeholder="1234 5678 9012 3456" id="card-number">
  <label for="expiry-date">Expiry Date:</label>
  <input type="text" placeholder="MM/YY" id="expiry-date">
  <label for="cvv">CVV:</label>
  <input type="text" placeholder="123" id="cvv">
  <label for="billing-zip">Billing ZIP:</label>
  <input type="text" placeholder="78586" id="billing-zip">
  <label for="amount-to-pay">Amount:</label>
  <input type="number" placeholder="100.00" id="amount-to-pay">
  </form>
  <button id="pay-now">Pay Now</button>
  `;
  let paymentFormBank = `
  <form>
  <label for="routing-number">Routing Number:</label>
  <input type="number" placeholder="012345678" id="routing-number">
  <label for="account-number">Account Number:</label>
  <input type="number" placeholder="123456789" id="account-number">
  <label for="amount-to-pay">Amount:</label>
  <input type="number" placeholder="100.00" id="amount-to-pay">
  </form>
  <button id="pay-now">Pay Now</button>
  `;

  showPopUp(popUp);
  popUp.innerHTML = defaultTemplate;
  const body = document.getElementById("body");
  body.innerHTML = paymentFormCard;
  const radios = document.querySelectorAll('input[name="payment-method"]');

  radios.forEach((radio) => {
    radio.addEventListener("change", (e) => {
      if (e.target.value === "card") {
        body.innerHTML = paymentFormCard;
      }
      if (e.target.value === "bank") {
        body.innerHTML = paymentFormBank;
      }
    });
  });
}

function styleBalances() {
  const statusEl = document.getElementById("status-text");
  const reconnectBtn = document.getElementById("reconnect");
  const pastDueEl = document.getElementById("past-due");

  if (statusEl.textContent.trim() === "Active") {
    statusEl.classList.add("green");
    reconnectBtn.disabled = true;
  } else if (statusEl.textContent.trim() === "Suspended") {
    statusEl.classList.add("red-class");
    reconnectBtn.disabled = false;
  } else {
    reconnectBtn.disabled = true;
  }

  if (selectedUser.pastDue > 0) {
    pastDueEl.classList.add("red-class");
  }
}

function verifyAccount(element) {
  const radios = document.querySelectorAll('input[name="verification"]');
  const isSelected = Array.from(radios).some((radio) => radio.checked);

  const verifyBtn = document.getElementById("verify");
  const sendVerficationBtn = document.getElementById("send-verification");
  selectedUser.isVerified = true;

  if (isSelected || selectedUser.isOverride) {
    if (selectedUser.isVerified) {
      verifyBtn.disabled = true;
      sendVerficationBtn.disabled = true;

      radios.forEach((radio) => {
        radio.disabled = true;
      });
    }
    //show hidden information
    document.getElementById(
      "addressEl"
    ).innerHTML = `${selectedUser.address.address}, ${selectedUser.address.city}, ${selectedUser.address.stateCode} ${selectedUser.address.postalCode} `;
    document.getElementById(
      "email"
    ).innerHTML = `${selectedUser.email} <i class="fa-solid fa-pencil " id="email-edit"></i>`;
    document.getElementById("phone").innerHTML = `${selectedUser.phone.replace(
      /(\d{3})(\d{3})(\d{4})/,
      "($1) $2-$3"
    )} <p></p> <i class="fa-solid fa-pencil" id="phone-edit"></i>`;

    // launch and create note
    launchPopUp(popUp, "Account Verified!");
    createAndRenderNote(
      "Access",
      "CSMR → FootPrint",
      `User: 586954. Verified and accessed account.`
    );
  } else {
    launchPopUp(popUp, "Please select one of the options before submitting");
  }
}

//verificaiton
function sendVerificationCode() {
  popUp.innerHTML = `
  <label for="code-input">Enter the 6 digits code</label>
  <div style="display:flex; flex-direction:row; align-items:center; gap:8px;">
    <input type="text" id="code-input" maxlength="6">
    <i class="fa-solid fa-check" id="accept-verification-code"></i>
    <i class="fa-solid fa-xmark" id="reject-verification-code"></i>
  </div>
    
  `;

  createAndRenderNote(
    "OTP",
    "CSMR → Verification",
    `User: 586954. Sent verification code.`
  );
}

function reconnect() {
  let statusEl = document.getElementById("status-text");
  if (!selectedUser.isVerified) {
    launchPopUp(popUp, "Verify the account first");
    return;
  }
  if (statusEl.textContent.trim() === "Suspended") {
    statusEl.textContent = "Active";
    launchPopUp(
      popUp,
      "Your account has been reconnected! service will be restored within 48 hours."
    );
    styleBalances();
    createAndRenderNote(
      "Billing",
      "Billing → Payment",
      `User: 586954. Restored the account.`
    );
  }
}

// OBJECT CONSTRUCTIOR

function Note(type, category, memo) {
  this.type = type;
  this.timestamp = new Date().toLocaleString();
  this.channel = "Phone";
  this.category = category;
  this.memo = memo;
}

export function createAndRenderNote(type, category, memo) {
  //notes constructor
  function Note(type, category, memo) {
    this.type = type;
    this.timestamp = new Date().toLocaleString();
    this.channel = "Phone";
    this.category = category;
    this.memo = memo;
  }
  const newNote = new Note(type, category, memo);
  notes.unshift(newNote);
  // console.log(newNote);
  renderNotes(notes);
}
