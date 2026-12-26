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

//Öppnar datum- och tidsväljare när användaren klickar på respektive fält
[travelDate, travelTime, endDate].forEach((input) => {
  if (input) {
    input.addEventListener("click", () => {
      input.showPicker?.();
    });
  }
});

//Hämtar behållaren där användarens bokningar ska visas
const bookingsList = document.getElementById("bookings-list");

//Hämtar element för avbokningsdialogen
const cancelDialog = document.getElementById("cancel-dialog");
const cancelMessage = document.getElementById("cancel-message");
const keepBooking = document.getElementById("keep-booking");
const confirmCancel = document.getElementById("confirm-cancel");

if (cancelDialog) {
  // Stänger dialogrutan utan att avboka
  keepBooking.addEventListener("click", () => {
    cancelDialog.close();
  });
  //Bekräftar avbokningen
  confirmCancel.addEventListener("click", () => {
    const bookings = JSON.parse(localStorage.getItem("bookings")) || [];

    //Tar bor den valda bokningen
    const updatedBookings = bookings.filter(
      (item) => item.id !== cancelDialog.dataset.bookingId,
    );

    //Sparar den uppdaterade listan
    localStorage.setItem("bookings", JSON.stringify(updatedBookings));

    //laddar om sidan för att visa uppdaterad lista
    window.location.reload();
  });
}

// Hämtar bokningens ID från webbadressen
const urlParams = new URLSearchParams(window.location.search);
const bookingId = urlParams.get("id");
const bookingType = urlParams.get("typ");

// Förväljer återkommande resa från startsidan
if (recurringCheckbox && bookingType === "aterkommande") {
  recurringCheckbox.checked = true;
  recurringSettings.hidden = false;
  endDate.required = true;
}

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
    endDate.disabled = !recurringCheckbox.checked;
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
  const frequencyText =
    frequency === "weekly" ? "Varje vecka" : "Varannan vecka";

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

  if (recurring) {
    bookingSummary.textContent += `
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

// Hanterar bekräftelse av bokningen
if (bookingForm) {
  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();

    // Samlar bokningsuppgifterna i ett objekt
    const booking = {
      id: bookingId || crypto.randomUUID(),
      from: document.getElementById("from").value,
      to: document.getElementById("to").value,
      date: travelDate.value,
      time: travelTime.value,
      recurring: recurringCheckbox.checked,
      wheelchair: document.getElementById("wheelchair").checked,
      walker: document.getElementById("walker").checked,
      frequency: recurringCheckbox.checked
        ? document.getElementById("frequency").value
        : null,
      lastDate: recurringCheckbox.checked ? endDate.value : null,
    };
    // Hämtar tidigare bokningar från localStorage
    const bookings = JSON.parse(localStorage.getItem("bookings")) || [];

    // Uppdaterar befintlig bokning eller skapar en ny
    if (bookingId) {
      const index = bookings.findIndex((item) => item.id === bookingId);

      if (index === -1) {
        alert("Bokningen kunde inte hittas.");
        return;
      }

      bookings[index] = booking;
    } else {
      bookings.push(booking);
    }

    // Sparar samtliga bokningar i localStorage
    localStorage.setItem("bookings", JSON.stringify(bookings));

    // Döljer formuläret och visar bokningsbekräftelsen
    bookingForm.hidden = true;
    bookingConfirmation.hidden = false;

    //Dölja stegindikatorn
    document.querySelector(".booking-steps").hidden = true;
  });
}
// Hämtar och visar användarens bokningar
if (bookingsList) {
  const bookings = JSON.parse(localStorage.getItem("bookings")) || [];

  // Ger tidigare bokningar ett ID om det saknas
  bookings.forEach((booking) => {
    if (!booking.id) {
      booking.id = crypto.randomUUID();
    }
  });

  // Sparar bokningarna med sina ID:n
  localStorage.setItem("bookings", JSON.stringify(bookings));

  if (bookings.length === 0) {
    bookingsList.textContent = "Du har inga bokningar.";
  } else {
    // Sorterar resorna efter datum och avresetid
    bookings.sort((a, b) => {
      return new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`);
    });
    bookings.forEach((booking) => {
      const bookingCard = document.createElement("article");
      bookingCard.className = "booking-card";

      const bookingTitle = document.createElement("h3");
      bookingTitle.className = "booking-title";

      bookingTitle.textContent = `${booking.from} till ${booking.to}`;

      bookingCard.appendChild(bookingTitle);

      const bookingDate = document.createElement("p");
      bookingDate.textContent = `Datum: ${booking.date}`;
      bookingCard.appendChild(bookingDate);

      const bookingTime = document.createElement("p");
      bookingTime.textContent = `Avresetid: ${booking.time}`;
      bookingCard.appendChild(bookingTime);

      const bookingRecurring = document.createElement("p");
      bookingRecurring.textContent = `Återkommande resa: ${booking.recurring ? "Ja" : "Nej"}`;
      bookingCard.appendChild(bookingRecurring);
      if (booking.recurring) {
        const bookingFrequency = document.createElement("p");
        bookingFrequency.textContent = `Intervall: ${booking.frequency === "weekly" ? "Varje vecka" : "Varannan vecka"}`;
        bookingCard.appendChild(bookingFrequency);

        const bookingEndDate = document.createElement("p");
        bookingEndDate.textContent = `Slutdatum: ${booking.lastDate}`;
        bookingCard.appendChild(bookingEndDate);
      }

      // Visar användarens resebehov
      const bookingWheelchair = document.createElement("p");
      bookingWheelchair.textContent = `Rullstol: ${booking.wheelchair ? "Ja" : "Nej"}`;
      bookingCard.appendChild(bookingWheelchair);

      const bookingWalker = document.createElement("p");
      bookingWalker.textContent = `Rollator: ${booking.walker ? "Ja" : "Nej"}`;
      bookingCard.appendChild(bookingWalker);

      // Skapar en behållare för bokningskortets knappar
      const bookingButtons = document.createElement("div");
      bookingButtons.className = "form-buttons";

      // Skapar länk för att ändra resan
      const editButton = document.createElement("a");
      editButton.textContent = "Ändra resa";
      editButton.className = "primary-button";
      editButton.href = `andra-resor.html?id=${booking.id}`;
      editButton.setAttribute(
        "aria-label",
        `Ändra resa den ${booking.date} klockan ${booking.time}`,
      );

      // Skapar knapp för att avboka resan
      const cancelButton = document.createElement("button");
      cancelButton.textContent = "Avboka resa";
      cancelButton.className = "secondary-button";
      cancelButton.type = "button";

      cancelButton.setAttribute(
        "aria-label",
        `Avboka resa den ${booking.date} klockan ${booking.time}`,
      );

      // Öppnar dialogrutan för avbokning
      cancelButton.addEventListener("click", () => {
        cancelMessage.textContent = `Från ${booking.from} till ${booking.to} den ${booking.date} klockan ${booking.time}.`;
        cancelDialog.dataset.bookingId = booking.id;
        cancelDialog.showModal();
      });

      // Placerar knapparna i bokningskortet
      bookingButtons.appendChild(editButton);
      bookingButtons.appendChild(cancelButton);
      bookingCard.appendChild(bookingButtons);

      bookingsList.appendChild(bookingCard);
    });
  }
}

// Hämtar befintlig bokning vid ändring av resa
if (bookingForm && bookingId) {
  const bookings = JSON.parse(localStorage.getItem("bookings")) || [];

  const existingBooking = bookings.find((booking) => booking.id === bookingId);

  if (existingBooking) {
    // Fyller i resväg, datum och tid
    document.getElementById("from").value = existingBooking.from;
    document.getElementById("to").value = existingBooking.to;
    travelDate.value = existingBooking.date;
    travelTime.value = existingBooking.time;

    // Fyller i resebehov
    document.getElementById("wheelchair").checked = existingBooking.wheelchair;
    document.getElementById("walker").checked = existingBooking.walker;

    // Fyller i återkommande resa
    recurringCheckbox.checked = existingBooking.recurring;
    recurringSettings.hidden = !existingBooking.recurring;
    endDate.required = existingBooking.recurring;
    endDate.min = existingBooking.date;

    if (existingBooking.recurring) {
      document.getElementById("frequency").value = existingBooking.frequency;
      endDate.value = existingBooking.lastDate;
    }

    updateTimeLimit();
  }
}
