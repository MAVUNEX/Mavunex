
// Mobile menu
const menuButton = document.getElementById("menuToggle");
const navLinks = document.getElementById("navlinks");

function setMenu(open) {
  navLinks.classList.toggle("open", open);
  menuButton.textContent = open ? "✕" : "☰";
  menuButton.setAttribute("aria-expanded", String(open));
}

menuButton.addEventListener("click", () => {
  setMenu(!navLinks.classList.contains("open"));
});

// close the menu after tapping a link
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Fade sections in as they scroll into view
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((el) =>
  revealObserver.observe(el)
);

// Waiting-list modal
const waitingModal = document.getElementById("waitingModal");
const openWaitingList = document.getElementById("openWaitingList");
const waitingForm = document.getElementById("waitingForm");
const waitingSuccess = document.getElementById("waitingSuccess");
const waitingName = document.getElementById("waitingName");

// Google Apps Script URL
const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbwl6Tnh25gZXPFfYo7M3jiKuEMvgQxOW7TQPHb9k0M7B0Yfq3_OnQQDrikXdFGz3Q/exec";

function openWaitingModal() {
  waitingModal.hidden = false;
  document.body.style.overflow = "hidden";
  waitingName.focus();
}

function closeWaitingModal() {
  waitingModal.hidden = true;
  document.body.style.overflow = "";
  openWaitingList.focus();
}

openWaitingList.addEventListener("click", openWaitingModal);

document.querySelectorAll("[data-waiting-trigger]").forEach((trigger) => {
  if (trigger !== openWaitingList) {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      openWaitingModal();
    });
  }
});

document.querySelectorAll("[data-close-modal]").forEach((control) => {
  control.addEventListener("click", closeWaitingModal);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !waitingModal.hidden) {
    closeWaitingModal();
  }
});

// Find form fields using their IDs or names
function getFieldValue(selectors) {
  for (const selector of selectors) {
    const field = waitingForm.querySelector(selector);

    if (field) {
      return field.value.trim();
    }
  }

  return "";
}

// Submit registration to Google Sheets
waitingForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const submitButton = waitingForm.querySelector(
    'button[type="submit"], input[type="submit"]'
  );

  const name = getFieldValue([
    "#waitingName",
    '[name="name"]',
    '[name="fullName"]',
    '[name="full_name"]'
  ]);

  const phone = getFieldValue([
    "#waitingPhone",
    "#phone",
    '[name="phone"]',
    '[name="phoneNumber"]'
  ]);

  const email = getFieldValue([
    "#waitingEmail",
    "#email",
    '[name="email"]'
  ]);

  const role = getFieldValue([
    "#waitingRole",
    "#role",
    '[name="role"]',
    '[name="userRole"]',
    '[name="userType"]'
  ]);

  if (!name || !phone || !role) {
    alert("Please enter your name, phone number and user role.");
    return;
  }

  const originalButtonText = submitButton
    ? submitButton.textContent
    : "";

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";
  }

  const registration = new URLSearchParams();
  registration.append("name", name);
  registration.append("phone", phone);
  registration.append("email", email);
  registration.append("role", role);

  try {
    await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      body: registration
    });

    // no-cors does not expose the server response.
    // This means the request was sent, but saving
    // must still be verified in Google Sheets.
    waitingSuccess.hidden = false;
    waitingForm.reset();

  } catch (error) {
    console.error("Waiting-list submission error:", error);
    alert(
      "We could not send your registration. Please check your internet connection and try again."
    );

  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
    }
  }
});
