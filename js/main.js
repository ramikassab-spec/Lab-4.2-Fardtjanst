"use strict";

// Hämtar bokningsformuläret
const bookingForm = document.getElementById("booking-form");

const bookingSummary = document.getElementById("booking-summary");

const bookingConfirmation = document.getElementById("booking-confirmation");

// Hämtar alla bokningssteg inuti formuläret
const bookingSections = document.querySelectorAll(
  "#booking-form .booking-section",
);

const stepIndicators = document.querySelectorAll(".booking-steps li");

// Hämtar formulärets Tillbaka-knappar
const previousButtons = document.querySelectorAll(
  "#booking-form .secondary-button",
);

// Hämtar formulärets Nästa-knappar
const nextButtons = document.querySelectorAll(
  '#booking-form .primary-button[type="button"]',
);

// Hämtar inställningar för återkommande resor
const recurringCheckbox = document.getElementById("recurring");
const recurringSettings = document.getElementById("recurring-settings");
const endDate = document.getElementById("end-date");
const travelDate = document.getElementById("date");
const travelTime = document.getElementById("time");

// Förhindrar val av tidigare resedatum
if (travelDate) {
  const today = new Date();
  travelDate.min = today.toLocaleDateString("sv-SE");

  // Slutdatum får inte vara före resedatumet
  travelDate.addEventListener("change", () => {
    endDate.min = travelDate.value;
    updateTimeLimit();
  });
}

// Håller reda på aktuellt bokningssteg
let currentStep = 0;

// Visar aktuellt bokningssteg och döljer övriga
function showStep() {
  bookingSections.forEach((section, index) => {
    section.hidden = index !== currentStep;
  });

  // Uppdaterar stegindikatorn
  stepIndicators.forEach((step, index) => {
    if (index === currentStep) {
      step.setAttribute("aria-current", "step");
    } else {
      step.removeAttribute("aria-current");
    }
  });

  // Visar sammanställningen i sista bokningssteget
  if (currentStep === bookingSections.length - 1) {
    showSummary();
  }
}

// Går vidare till nästa bokningssteg
nextButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (validateStep()) {
      currentStep++;
      showStep();
    }
  });
});

//Går tillbaka ett steg
previousButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentStep--;
    showStep();
  });
});

// Kontrollerar formulärfälten i aktuellt bokningssteg
function validateStep() {
  updateTimeLimit();
  const fields = bookingSections[currentStep].querySelectorAll("input, select");

  for (const field of fields) {
    if (!field.reportValidity()) {
      return false;
    }
  }

  return true;
}

// Visar eller döljer inställningar för återkommande resor
if (recurringCheckbox) {
  recurringCheckbox.addEventListener("change", () => {
    recurringSettings.hidden = !recurringCheckbox.checked;
    endDate.required = recurringCheckbox.checked;
  });
}

// Hämtar användarens bokningsuppgifter
function showSummary() {
  const from = document.getElementById("from").value;
  const to = document.getElementById("to").value;
  const date = document.getElementById("date").value;
  const time = document.getElementById("time").value;
  const recurring = recurringCheckbox.checked;
  const wheelchair = document.getElementById("wheelchair").checked;
  const walker = document.getElementById("walker").checked;
  const frequency = document.getElementById("frequency").value;
  const lastDate = endDate.value;
  const frequencyText = frequency === "weekly" ? "Varje vecka" : "Varannan vecka";

  // Visar bokningsuppgifterna som text
  bookingSummary.textContent = `
    Från: ${from}
    Till: ${to}
    Datum: ${date}
    Tid: ${time}
    Återkommande resa: ${recurring ? "Ja" : "Nej"}
    Rullstol: ${wheelchair ? "Ja" : "Nej"}
    Rollator: ${walker ? "Ja" : "Nej"}
`;

if (recurring){
  bookingSummary.textContent +=`
  Intervall: ${frequencyText}
  Slutdatum: ${lastDate}
  `;
}
}

// Förhindrar bokning av passerade klockslag
function updateTimeLimit() {
  const now = new Date();
  const today = now.toLocaleDateString("sv-SE");

  if (travelDate.value === today) {
    travelTime.min = now.toTimeString().slice(0, 5);
  } else {
    travelTime.removeAttribute("min");
  }
}
