const status = document.getElementById("status");

// Load saved data when popup opens
document.addEventListener("DOMContentLoaded", () => {
  chrome.storage.local.get(["email", "password"], (data) => {
    if (data.email) document.getElementById("email").value = data.email;
    if (data.password) document.getElementById("password").value = data.password;
  });
});

// Save credentials
document.getElementById("save").addEventListener("click", () => {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  chrome.storage.local.set({ email, password }, () => {
    status.textContent = "Saved successfully!";
    setTimeout(() => (status.textContent = ""), 2000);
  });
});

// Trigger autofill
document.getElementById("fill").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    function: autofillFunction
  });
});

// This runs inside the webpage
function autofillFunction() {
  chrome.storage.local.get(["email", "password"], (data) => {
    const inputs = document.querySelectorAll("input");

    inputs.forEach((input) => {
      const type = (input.type || "").toLowerCase();
      const name = (input.name || "").toLowerCase();
      const placeholder = (input.placeholder || "").toLowerCase();

      // Email detection
      if (
        type === "email" ||
        name.includes("email") ||
        placeholder.includes("email")
      ) {
        input.focus();
        input.value = data.email;
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }

      // Password detection
      if (
        type === "password" ||
        name.includes("password") ||
        placeholder.includes("password")
      ) {
        input.focus();
        input.value = data.password;
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }
    });
  });
}
