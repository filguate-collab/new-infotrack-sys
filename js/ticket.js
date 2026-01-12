import { launchPopUp } from "/js/api-test.js";
document.addEventListener("DOMContentLoaded", () => {
  const ticketForm = document.getElementById("ticket-form");
  const popup = document.getElementById("popup");
  const cancelBtn = document.getElementById("cancel-btn");

  // Función para generar un ticket aleatorio
  function generateTicketNumber() {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const digits = "0123456789";
    let ticket = "";
    for (let i = 0; i < 3; i++) {
      ticket += letters.charAt(Math.floor(Math.random() * letters.length));
    }
    ticket += "-";
    for (let i = 0; i < 5; i++) {
      ticket += digits.charAt(Math.floor(Math.random() * digits.length));
    }
    return ticket;
  }

  // Evento Submit
  ticketForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const ticketNumber = generateTicketNumber();

    // Guardar los 4 datos en localStorage
    localStorage.setItem("lastTicketNumber", ticketNumber);

    launchPopUp(
      popup,
      `Your ticket ${ticketNumber} has been submitted successfully! You will be contacted within 72 hours.`
    );
    // Resetear formulario
    ticketForm.reset();

    // Cerrar la página después de 3 segundos
    setTimeout(() => {
      window.close();
    }, 4000);
  });

  // Cancelar botón
  cancelBtn.addEventListener("click", () => {
    ticketForm.reset();
    popup.style.display = "none";
    window.close();
  });
});
