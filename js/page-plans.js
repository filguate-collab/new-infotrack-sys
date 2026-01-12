import { launchPopUp } from "/js/api-test.js";
//import { createAndRenderNote } from "/js/script-infotrack.js";

const currentPlanEl = document.getElementById("current-plan");
let selectedUser = JSON.parse(localStorage.getItem("selectedUser"));
let currentPlan = selectedUser.plan;
currentPlanEl.textContent = `Current Plan: ${currentPlan}`;
const popup = document.getElementById("popup");

document.querySelectorAll(".add-insurance").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const insurance = e.target.dataset.insurance;
    selectedUser.insurance = insurance;
    localStorage.setItem("selectedUser", JSON.stringify(selectedUser));
    localStorage.setItem("lastChange", "insurance");
    console.log(insurance);
    launchPopUp(popup, `${insurance} has been added!`);
    closeWindow();
  });
});

document.querySelectorAll(".select-plan").forEach((option) => {
  option.addEventListener("click", (e) => {
    e.preventDefault();

    const plan = e.target.parentElement.dataset.plan;
    selectedUser.plan = plan;
    currentPlan = plan;
    currentPlanEl.textContent = `Current Plan: ${plan}`;
    localStorage.setItem("selectedUser", JSON.stringify(selectedUser));
    localStorage.setItem("lastChange", "plan");
    launchPopUp(popup, `${plan} plan selected!`);
    closeWindow();
  });
});

document.getElementById("close-page").addEventListener("click", (e) => {
  e.preventDefault();
  closeWindow();
});

function closeWindow() {
  setTimeout(() => {
    window.location.href = "about:blank";
    window.close();
  }, 500);
}
