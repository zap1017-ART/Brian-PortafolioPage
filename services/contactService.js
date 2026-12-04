/**
 * Web3Forms contact form adapter. Keeps UI concerns out of the API payload.
 * The Access Key is public by design for a static site; replace the placeholder.
 */
const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
const WEB3FORMS_ACCESS_KEY = "REPLACE_WITH_YOUR_WEB3FORMS_ACCESS_KEY";
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;
const MAX_SUBJECT_LENGTH = 150;
const MAX_MESSAGE_LENGTH = 5000;

function normalizeText(value, maxLength) {
  return String(value ?? "").trim().slice(0, maxLength);
}

function isValidEmail(email) {
  return email.length <= MAX_EMAIL_LENGTH && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getCaptchaToken(form) {
  return form.querySelector('[name="h-captcha-response"]')?.value?.trim() || "";
}

function setStatus(statusEl, message, state = "") {
  if (!statusEl) return;
  statusEl.textContent = message;
  statusEl.dataset.state = state;
}

export function adaptContactForm(formData) {
  const name = normalizeText(formData.get("name"), MAX_NAME_LENGTH);
  const email = normalizeText(formData.get("email"), MAX_EMAIL_LENGTH);
  const subject = normalizeText(formData.get("subject"), MAX_SUBJECT_LENGTH);
  const message = normalizeText(formData.get("message"), MAX_MESSAGE_LENGTH);

  return {
    access_key: WEB3FORMS_ACCESS_KEY,
    name,
    email,
    subject: subject || `Portfolio contact from ${name}`,
    message,
    from_name: "Brian Chang Portfolio",
    replyto: email,
    // Web3Forms checks this honeypot field server-side.
    botcheck: formData.get("botcheck") || "",
    "h-captcha-response": formData.get("h-captcha-response") || ""
  };
}

export async function sendContactMessage(payload) {
  const response = await fetch(WEB3FORMS_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload)
  });

  let result;
  try { result = await response.json(); }
  catch { throw new Error("The contact service returned an unreadable response."); }

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Your message could not be sent. Please try again.");
  }
  return result;
}

export function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const statusEl = document.getElementById("contact-form-status");
  const submitButton = form.querySelector('button[type="submit"]');
  const submitLabel = submitButton?.querySelector("span");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    if (WEB3FORMS_ACCESS_KEY.startsWith("REPLACE_")) {
      setStatus(statusEl, "Contact form setup is incomplete. Please use the email link below.", "error");
      return;
    }

    const data = new FormData(form);
    const name = normalizeText(data.get("name"), MAX_NAME_LENGTH);
    const email = normalizeText(data.get("email"), MAX_EMAIL_LENGTH);
    const message = normalizeText(data.get("message"), MAX_MESSAGE_LENGTH);

    if (!name || !isValidEmail(email) || !message) {
      setStatus(statusEl, "Please check your name, email and message.", "error");
      return;
    }
    if (message.length < 10) {
      setStatus(statusEl, "Please provide a little more detail (at least 10 characters).", "error");
      return;
    }
    if (!getCaptchaToken(form)) {
      setStatus(statusEl, "Please complete the hCaptcha verification before sending.", "error");
      form.querySelector(".h-captcha")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const payload = adaptContactForm(data);
    if (submitButton) submitButton.disabled = true;
    if (submitLabel) submitLabel.textContent = "Sending…";
    setStatus(statusEl, "Sending your message…", "pending");

    try {
      await sendContactMessage(payload);
      form.reset();
      setStatus(statusEl, "Thanks! Your message was sent successfully. I'll get back to you soon.", "success");
    } catch (error) {
      console.error("Web3Forms contact submission failed:", error);
      setStatus(statusEl, error.message || "Something went wrong. Please try again or email me directly.", "error");
    } finally {
      if (submitButton) submitButton.disabled = false;
      if (submitLabel) submitLabel.textContent = "Send message ↗";
    }
  });
}
