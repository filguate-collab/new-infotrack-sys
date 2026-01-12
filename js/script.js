import { getUsersRawApi } from "/js/api-test.js";

const form = document.getElementById("myForm");
const popup = document.getElementById("popup");
const searchResult = document.getElementById("table");
const phoneNumberInput = document.getElementById("phone");
let phoneNumberEntered = 0;
const searchBtn = document.getElementById("search-btn");
let array = [];

searchBtn.addEventListener("click", (e) => {
  e.preventDefault();
  phoneNumberEntered = document.getElementById("phone").value;
  console.log(phoneNumberEntered);
  renderSearch();
});

document.addEventListener("click", (e) => {
  const clickedElement = e.target;
  console.log(clickedElement.id);
  if (!clickedElement.dataset.user) return;
  console.log(clickedElement.dataset.user);
  localStorage.setItem("userAccountNumber", clickedElement.dataset.user);
  localStorage.setItem("phoneNumber", phoneNumberEntered);
});

async function renderSearch() {
  const randomNumber = Math.floor(Math.random() * 60);
  array = await getUsersRawApi();
  const tbody = document.querySelector("#table tbody");
  tbody.innerHTML = "";

  array
    .sort(() => Math.random() - 0.5)
    .slice(0, 5)
    .forEach((usuario) => {
      tbody.innerHTML += `
      <tr data-index="">
        <td id="account-${usuario.id}">${usuario.accountNumber}</td>
        <td id="status-${usuario.id}">${usuario.status}</td>
        <td id="fist-last-name-${usuario.id}">${usuario.lastName}, ${
        usuario.firstName
      }</td>
        <td id="phone-number-${usuario.id}">${phoneNumberEntered.replace(
        /(\d{3})(\d{3})(\d{4})/,
        "($1) $2-$3"
      )}</td>
        <td id="email-${usuario.id}">${usuario.address.address} ${
        usuario.address.city
      } ${usuario.address.stateCode} ${usuario.address.postalCode}</td>
        <td><a href="infotrack.html" class="btn select-btn" data-user="${
          usuario.accountNumber
        }">Select</a></td>
      </tr>
    `;
    });
  //console.log(array);
  //console.log(Array.isArray(array));
  localStorage.setItem("array", JSON.stringify(array));
  console.log(array);
}
