"use strict";

// Hämtar bokningsformuläret
const bookingForm = document.getElementById("booking-form");

const bookingSummary = document.getElementById("booking-summary");

const bookingConfirmation = document.getElementById("booking-confirmation");


// Hämtar alla bokningssteg inuti formuläret
const bookingSections = document.querySelectorAll("#booking-form .booking-section");


const stepIndicators = document.querySelectorAll(".booking-steps li");

// Hämtar formulärets Tillbaka-knappar
const previousButtons = document.querySelectorAll(
    "#booking-form .secondary-button"
);

// Hämtar formulärets Nästa-knappar
const nextButtons = document.querySelectorAll(
    '#booking-form .primary-button[type="button"]'
);

// Hämtar inställningar för återkommande resor
const recurringCheckbox = document.getElementById("recurring");
const recurringSettings = document.getElementById("recurring-settings");
const endDate = document.getElementById("end-date");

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
}

// Går vidare till nästa bokningssteg
nextButtons.forEach((button) => {
    button.addEventListener("click", () => {
        if (validateStep()){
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
    const fields = bookingSections[currentStep]
        .querySelectorAll("input, select");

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
