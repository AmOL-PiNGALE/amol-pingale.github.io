// Phase 0: Minimal starter script (Interactions will be added in later phases)

"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const statusEl = document.getElementById("js-status");
  if (statusEl) {
    statusEl.textContent = "CSS and JavaScript loaded successfully.";
  }
});
