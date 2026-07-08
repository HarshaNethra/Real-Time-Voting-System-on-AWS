Auth.requireLogin();

const optionsEl = document.getElementById("options");
const statusEl = document.getElementById("status");
const errorEl = document.getElementById("error");

document.getElementById("logoutLink").addEventListener("click", (e) => {
  e.preventDefault();
  Auth.logout();
});

// Render one button per option
CONFIG.OPTIONS.forEach((option) => {
  const btn = document.createElement("button");
  btn.className = "option";
  btn.textContent = option;
  btn.addEventListener("click", () => castVote(option, btn));
  optionsEl.appendChild(btn);
});

async function castVote(option, clickedBtn) {
  errorEl.textContent = "";
  statusEl.textContent = "Submitting your vote...";
  document.querySelectorAll(".option").forEach((b) => (b.disabled = true));

  try {
    const res = await fetch(`${CONFIG.API_BASE_URL}/vote`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${Auth.getIdToken()}`
      },
      body: JSON.stringify({
        pollId: CONFIG.POLL_ID,
        option: option
      })
    });

    if (!res.ok) {
      if (res.status === 409) {
        // Already voted - show the Lambda's specific message instead of a generic one
        const data = await res.json().catch(() => ({}));
        statusEl.textContent = "";
        errorEl.textContent = data.message || "You have already voted on this poll.";
        return; // leave the option buttons disabled - voting again isn't allowed
      }
      throw new Error(`Server returned ${res.status}`);
    }

    const data = await res.json();
    statusEl.textContent = data.status === "Success"
      ? `Vote recorded for "${option}". Thank you!`
      : "Vote submitted.";
  } catch (err) {
    statusEl.textContent = "";
    errorEl.textContent = "Could not submit your vote. Please try again.";
    document.querySelectorAll(".option").forEach((b) => (b.disabled = false));
  }
}