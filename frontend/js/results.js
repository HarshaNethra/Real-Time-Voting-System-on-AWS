Auth.requireLogin();

const resultsEl = document.getElementById("results");
const statusEl = document.getElementById("status");
const errorEl = document.getElementById("error");

const POLL_INTERVAL_MS = 4000;

document.getElementById("logoutLink").addEventListener("click", (e) => {
  e.preventDefault();
  Auth.logout();
});

async function fetchResults() {
  try {
    const res = await fetch(`${CONFIG.API_BASE_URL}/results?pollId=${CONFIG.POLL_ID}`, {
      headers: { "Authorization": `Bearer ${Auth.getIdToken()}` }
    });

    if (!res.ok) throw new Error(`Server returned ${res.status}`);

    const counts = await res.json(); // e.g. { "Spring Boot": 45, "Node": 20, "Django": 10 }
    renderResults(counts);
    errorEl.textContent = "";
    statusEl.textContent = "Updated " + new Date().toLocaleTimeString();
  } catch (err) {
    errorEl.textContent = "Could not load results. Retrying...";
  }
}

function renderResults(counts) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  resultsEl.innerHTML = "";

  Object.entries(counts).forEach(([option, count]) => {
    const pct = Math.round((count / total) * 100);

    const row = document.createElement("div");
    row.className = "result-row";
    row.innerHTML = `
      <div class="result-label"><span>${option}</span><span>${count} votes</span></div>
      <div class="bar-bg"><div class="bar-fill" style="width:${pct}%"></div></div>
    `;
    resultsEl.appendChild(row);
  });
}

fetchResults();
setInterval(fetchResults, POLL_INTERVAL_MS);
