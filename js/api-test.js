let notes = [];
console.log(`Primer console: ${notes}`);

export async function getUsersRawApi() {
  try {
    const response = await fetch(" https://api.npoint.io/b8ce79f64c524e96878f");
    if (!response.ok) {
      throw new Error(response.status);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.log(error);
  }
}

export async function loadNotes() {
  try {
    const response = await fetch("https://api.npoint.io/9c8f8d38511f0301d031");
    if (!response.ok) {
      throw new Error(response.status);
    }
    notes = await response.json();
    console.log(`Dentro de fecth: ${notes}`);
    return notes;
  } catch (error) {
    console.log(error);
  }
}

export function getNotes() {
  return notes;
}

export function render(user) {
  console.log(user);
  const mainBody = document.querySelector(".main-body");
  const {
    firstName,
    lastName,
    accountNumber,
    status,
    tenure,
    plan,
    balance,
    pastDue,
    nextPayDate,
    password,
    ssn,
  } = user;

  mainBody.innerHTML = `<div class="one">
        <h2>Customer Information</h2>
        <div class="pairs">
          <h3>Customer Name</h3>
          <p id="customer-name">${firstName} ${lastName}</p>
        </div>
        <div class="pairs">
          <h3>Account Number</h3>
          <p id="account-number">${accountNumber}</p>
        </div>
        <div class="pairs">
          <h3>Phone</h3>
          <div class="pw"  id="phone">
            <p></p> 
          </div>
        </div>
        <div class="pairs">
          <h3>Email</h3>
          <div class="pw" id="email">
          <p ></p>
          

        </div>
        </div>
        <div class="pairs">
          <h3>Status</h3>
          <p id="status"><span id="status-text">${status}</span></p>
        </div>
        <div class="pairs">
          <h3>Tenure</h3>
          <p id="tenure">${tenure}</p>
        </div>
      </div>
      <div class="one">
        <h2>Account Information</h2>
        <div class="pairs">
          <h3>Address</h3>
          <div class="pw">
          
          <p id="addressEl"></p>
  <i class="fa-solid fa-pencil " id="address-edit"></i>
          </div>
        </div>
        <div class="pairs">
          <h3>Plan</h3>
          <p id="plan">CNP Secure ${plan}</p>
        </div>
        <div class="pairs">
          <h3>Balance</h3>
          <p id="balance">$${balance}</p>
        </div>
        <div class="pairs">
          <h3>Past Due Amount</h3>
          <p ><span id="past-due">$${pastDue}</span></p>
        </div>
        <div class="pairs">
          <h3>Next Payment Due</h3>
          <p id="next-payment">${nextPayDate.toLocaleDateString("en-US")}</p>
        </div>
        <a  id="pay">Pay</a>
      </div>
      <div class="one">
        <h2>Verification</h2>
       <form>
        <div class="pairs">
          <h3>Password</h3>
          <div class="pw">
          <p id="last-ticket">${password}</p>
          <input type="radio"  name="verification" />
          </div>
        </div>
        <div class="pairs">
          <h3>SSN</h3>
          <div class="pw">
                    <p id="category">${ssn}</p>
          <input type="radio"  name="verification" />
          </div>
        </div>
        <div class="pairs">
          <h3></h3>
          <p id="sla"></p>
        </div>
        <div class="pairs">
          <h3></h3>
          <p id="ticket-status"></p>
        </div>
        
        <button id="verify">Verify Customer</button>
       </form>

       
        <button id="send-verification">Send Verification Code</button>
          

     
        <button id="reconnect">Reconnect</button>


      </div>
    `;
}

export function renderNotes(array) {
  const typeUl = document.getElementById("notes-type");
  const dateUl = document.getElementById("notes-date");
  const channelUl = document.getElementById("notes-channel");
  const categoryUl = document.getElementById("notes-category");
  const memoUl = document.getElementById("notes-memo");

  typeUl.innerHTML = "";
  dateUl.innerHTML = "";
  channelUl.innerHTML = "";
  categoryUl.innerHTML = "";
  memoUl.innerHTML = "";

  array.forEach((note) => {
    const { type, timestamp, channel, category, memo } = note;
    typeUl.innerHTML += `<li>${type}</li>`;
    dateUl.innerHTML += `<li>${timestamp}</li>`;
    channelUl.innerHTML += `<li>${channel}</li>`;
    categoryUl.innerHTML += `<li>${category}</li>`;
    memoUl.innerHTML += `<li>${memo}</li>`;
  });
}

// POP UP FUNCION FOR ALL WINDOWS
export function showPopUp(element) {
  element.classList.add("show-initial");
}

export function launchPopUp(element, message) {
  showPopUp(element);
  popUpText(element, message);
  closePopUp(element);
}

export function popUpText(element, message) {
  element.textContent = message;
}

export function closePopUp(element) {
  setTimeout(() => {
    element.classList.remove("show-initial");
    element.innerHTML = "";
  }, 1500);
}

// THIS WAS CHATGPT
export function getNextPaymentDate(paymentDay) {
  const today = new Date();

  // Fecha con el paymentDay de ESTE mes
  let nextPayment = new Date(today.getFullYear(), today.getMonth(), paymentDay);

  // Si ya pasó, movemos al siguiente mes
  if (nextPayment < today) {
    nextPayment.setMonth(nextPayment.getMonth() + 1);
  }

  return nextPayment;
}
