(() => {
const stages = [
  { name: "SENSE", short: "Capture reality", description: "IoT, tracking and live observations show what is happening across vehicles, warehouses, ports and networks.", connection: "IoT / live visibility" },
  { name: "CONNECT", short: "Make data usable", description: "Information must cross teams, systems and firms. If partners cannot exchange usable data, even strong models struggle to coordinate the network.", connection: "Interoperability" },
  { name: "PREDICT", short: "Estimate what may happen", description: "AI and analytics estimate demand, delay, arrival time and risk. A forecast informs a decision; it is not the decision itself.", connection: "AI / analytics" },
  { name: "OPTIMIZE", short: "Choose feasible action", description: "Operations research weighs capacity, cost, service and uncertainty to choose routes, schedules, procurement and resource plans.", connection: "OR / routing" },
  { name: "ACT", short: "Execute the plan", description: "People, digital workflows and physical equipment carry out decisions. Automation matters when it reaches a real operation.", connection: "Robotics / workflows" },
  { name: "LEARN", short: "Improve the next cycle", description: "Actual outcomes feed back into planning. Digital twins, monitoring and re-optimization help test and revise the next decision.", connection: "Feedback / digital twins" }
];

let activeStage = 0;
const stageGrid = document.querySelector("#stage-grid");
function renderStage() {
  stageGrid.innerHTML = stages.map((stage, index) => `
    <button class="stage-button ${index === activeStage ? "active" : ""}" type="button" data-stage="${index}" aria-pressed="${index === activeStage}">
      <span class="num">[0${index + 1}]</span><span class="name">${stage.name}</span><span class="short">${stage.short}</span>
    </button>`).join("");
  const selected = stages[activeStage];
  document.querySelector("#stage-serial").textContent = `0${activeStage + 1}`;
  document.querySelector("#stage-title").textContent = `${selected.name} / ${selected.short}`;
  document.querySelector("#stage-description").textContent = selected.description;
  document.querySelector("#stage-connection").textContent = selected.connection;
}
stageGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-stage]");
  if (!button) return;
  activeStage = Number(button.dataset.stage);
  renderStage();
});
renderStage();

const themes = [["AI", 24], ["Optimization", 22], ["IoT", 20], ["Automation", 19], ["Digital Twin", 17], ["Big Data", 15], ["Real-time Data", 7], ["Connectivity", 7], ["LLM", 5], ["Prediction", 5]];
document.querySelector("#theme-bars").innerHTML = themes.map(([name, count]) => `
  <div class="bar-row"><span>${name}</span><span class="bar-track" role="img" aria-label="${name}: ${count} of 30"><i style="width:${count / 30 * 100}%"></i></span><b>${count}/30</b></div>`).join("");

const cases = [
  { geography: "Vietnam", name: "Viettel Post sorting", topic: "Warehouse automation", group: "Operations" },
  { geography: "China", name: "JD Logistics delivery", topic: "Autonomous delivery", group: "Operations" },
  { geography: "Indonesia", name: "Cikarang 5G warehouse", topic: "Connectivity and AGVs", group: "Infrastructure" },
  { geography: "Morocco", name: "Tanger Med assistants", topic: "Port and AI services", group: "Ports" },
  { geography: "Chile", name: "San Antonio port", topic: "Terminal and rail links", group: "Ports" },
  { geography: "Brazil", name: "APM Suape terminal", topic: "Port electrification", group: "Ports" },
  { geography: "Russia", name: "Yandex delivery robots", topic: "Last-mile robotics", group: "Operations" },
  { geography: "Austria", name: "Post Vienna-Inzersdorf", topic: "Sorting operations", group: "Operations" },
  { geography: "Bangladesh", name: "National Logistics Policy", topic: "Policy and infrastructure", group: "Infrastructure" }
];
const filterNames = ["All", "Operations", "Ports", "Infrastructure"];
let activeFilter = "All";
function renderCases() {
  document.querySelector("#case-filters").innerHTML = filterNames.map(name => `
    <button class="filter-button ${activeFilter === name ? "active" : ""}" type="button" data-filter="${name}" aria-pressed="${activeFilter === name}">${name}</button>`).join("");
  document.querySelector("#case-rows").innerHTML = cases.filter(item => activeFilter === "All" || item.group === activeFilter).map(item => `
    <tr><td>${item.geography}</td><td>${item.name}</td><td>${item.topic}</td></tr>`).join("");
}
document.querySelector("#case-filters").addEventListener("click", event => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  activeFilter = button.dataset.filter;
  renderCases();
});
renderCases();

const insights = [
  "Start with data, not tools.",
  "AI predicts; Operations Research decides.",
  "Automate the plan, but keep a human on the button.",
  "Prediction creates value only when joined to optimization and operational execution.",
  "The real transition is from rigid logistics to adaptive logistics.",
  "Even advanced AI cannot coordinate logistics if partners use incompatible data."
];
document.querySelector("#insight-grid").innerHTML = insights.map((idea, index) => `
  <div class="insight"><span class="mark">[I-${String(index + 1).padStart(2, "0")}]</span><p>${idea}</p></div>`).join("");
})();
