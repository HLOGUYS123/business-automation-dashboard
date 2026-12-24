const runs = [
  { name: "Daily data sync", repo: "data-pipeline · main", status: "success", trigger: "Scheduled", duration: "2m 14s", lastRun: "2 min ago", icon: "↻", description: "Syncs new customer and order records into the analytics warehouse." },
  { name: "Welcome email sequence", repo: "marketing-ops · main", status: "success", trigger: "On push", duration: "38s", lastRun: "18 min ago", icon: "✉", description: "Starts the welcome email sequence when a new customer is added." },
  { name: "Invoice processing", repo: "finance-automation · main", status: "failed", trigger: "Webhook", duration: "—", lastRun: "34 min ago", icon: "▧", description: "Extracts invoice details and routes them for approval." },
  { name: "Weekly report generator", repo: "business-insights · main", status: "running", trigger: "Scheduled", duration: "1m 06s", lastRun: "Running now", icon: "▤", description: "Builds and sends the weekly business performance report." },
  { name: "Lead enrichment", repo: "sales-toolkit · main", status: "success", trigger: "On push", duration: "54s", lastRun: "1 hr ago", icon: "◎", description: "Adds company and contact context to incoming sales leads." },
  { name: "Inventory alerts", repo: "store-ops · main", status: "success", trigger: "Scheduled", duration: "21s", lastRun: "2 hrs ago", icon: "◇", description: "Checks stock levels and alerts the team when items run low." },
  { name: "Support ticket triage", repo: "support-desk · main", status: "failed", trigger: "Webhook", duration: "—", lastRun: "3 hrs ago", icon: "☷", description: "Labels incoming support tickets and routes them to the right team." },
  { name: "Customer feedback digest", repo: "customer-experience · main", status: "success", trigger: "Scheduled", duration: "1m 32s", lastRun: "5 hrs ago", icon: "♡", description: "Collects new customer feedback into a daily digest." },
];

const tbody = document.querySelector("#runs-body");
const searchInput = document.querySelector("#run-search");
const emptyState = document.querySelector("#empty-state");
const resultsLabel = document.querySelector("#results-label");
const dialog = document.querySelector("#run-dialog");
const toast = document.querySelector("#toast");
let currentFilter = "all";
let toastTimer;

document.querySelector("#today-date").textContent = new Intl.DateTimeFormat(undefined, {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
}).format(new Date()).toUpperCase();

function statusLabel(status) {
  return { success: "Successful", failed: "Failed", running: "Running" }[status];
}

function renderRuns() {
  const query = searchInput.value.trim().toLowerCase();
  const visibleRuns = runs.filter((run) => {
    const matchesFilter = currentFilter === "all" || run.status === currentFilter;
    const matchesQuery = `${run.name} ${run.repo} ${run.trigger} ${run.status}`.toLowerCase().includes(query);
    return matchesFilter && matchesQuery;
  });

  tbody.innerHTML = visibleRuns.map((run) => {
    const index = runs.indexOf(run);
    const triggerIcon = run.trigger === "Scheduled" ? "◷" : run.trigger === "Webhook" ? "⌁" : "↗";
    return `<tr>
      <td><div class="workflow-cell"><span class="workflow-icon">${run.icon}</span><span class="workflow-copy">${run.name}<small>${run.repo}</small></span></div></td>
      <td><span class="status-pill status-${run.status}"><i></i>${statusLabel(run.status)}</span></td>
      <td><span class="trigger-label"><span class="trigger-symbol">${triggerIcon}</span>${run.trigger}</span></td>
      <td>${run.duration}</td>
      <td>${run.lastRun}</td>
      <td><button class="row-action" data-run="${index}" aria-label="View ${run.name} details">···</button></td>
    </tr>`;
  }).join("");

  emptyState.hidden = visibleRuns.length !== 0;
  resultsLabel.textContent = `Showing ${visibleRuns.length} of ${runs.length} runs`;
  tbody.querySelectorAll("[data-run]").forEach((button) => {
    button.addEventListener("click", () => showRunDetails(runs[Number(button.dataset.run)]));
  });
}

function showRunDetails(run) {
  document.querySelector("#dialog-title").textContent = run.name;
  document.querySelector("#dialog-description").textContent = run.description;
  document.querySelector("#dialog-meta").innerHTML = `
    <div>STATUS<strong>${statusLabel(run.status)}</strong></div>
    <div>TRIGGER<strong>${run.trigger}</strong></div>
    <div>REPOSITORY<strong>${run.repo}</strong></div>
    <div>LAST RUN<strong>${run.lastRun}</strong></div>`;
  dialog.showModal();
}

function notify(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2600);
}

document.querySelectorAll(".filter-tab").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector(".filter-tab.selected").classList.remove("selected");
    button.classList.add("selected");
    currentFilter = button.dataset.filter;
    renderRuns();
  });
});

searchInput.addEventListener("input", renderRuns);
document.querySelector("#view-all-button").addEventListener("click", () => {
  document.querySelector("#runs").scrollIntoView({ behavior: "smooth", block: "start" });
  searchInput.focus({ preventScroll: true });
});
document.querySelector("#refresh-button").addEventListener("click", (event) => {
  const button = event.currentTarget;
  button.classList.add("is-refreshing");
  window.setTimeout(() => button.classList.remove("is-refreshing"), 450);
  renderRuns();
  notify("Sample runs refreshed just now");
});
document.querySelector("#connect-button").addEventListener("click", () => {
  notify("GitHub integration is planned for the next step");
});
document.querySelector("#period-button").addEventListener("click", () => {
  notify("The chart currently shows sample data for the last 7 days");
});
document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", (event) => {
    const target = document.querySelector(item.getAttribute("href"));
    if (target) {
      event.preventDefault();
      document.querySelector(".nav-item.active")?.classList.remove("active");
      item.classList.add("active");
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      event.preventDefault();
      notify(`${item.textContent.trim()} will be available as the dashboard grows`);
    }
  });
});

renderRuns();
