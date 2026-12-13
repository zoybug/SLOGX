(() => {
/* Fall 2025: anonymous aggregate and editorial teaching content. */
const stages = [{"name": "Sense", "short": "Capture physical conditions", "description": "Orders, scans and sensors reveal demand, stock and movement. First check whether observations are timely, complete and reliable.", "connection": "Fresh-food order records; S.F. Holding network events"}, {"name": "Connect", "short": "Connect partners and records", "description": "Agree on shared identifiers and who handles each transfer. Connect records for goods, information and payments so partners can act on the same situation.", "connection": "Flexport shipment parties; three-flow reflections"}, {"name": "Predict", "short": "Forecast demand or disruption", "description": "Use data to estimate demand or disruption, including the uncertainty. The forecast informs a decision; procurement and routing still need their own plans.", "connection": "Fresh-food demand and SKU correlations"}, {"name": "Optimize", "short": "Compare feasible plans", "description": "Compare feasible procurement, sorting or resource plans. Make service, cost and sustainability objectives explicit; test the effect of different weights.", "connection": "Fresh-food procurement model; S.F. Holding resource allocation"}, {"name": "Act", "short": "Carry out the plan", "description": "Define who carries out each action and when it needs review. Plan the response if capacity, safety or other assumptions stop holding.", "connection": "S.F. Holding routes and exceptions; student views on oversight"}, {"name": "Learn", "short": "Review and test alternatives", "description": "Compare actual service, waste and costs with a baseline. A digital twin can test candidate strategies before deployment, and observed results inform the next plan.", "connection": "S.F. Holding digital-twin tests; student requests for performance measures"}];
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

const themes = [["Automation/autonomy", 26], ["AI/ML", 21], ["IoT", 17], ["Visibility/live data", 14], ["Connectivity/coordination", 13], ["Optimization", 13], ["Sustainability", 13], ["Big data", 12], ["Prediction/forecasting", 12], ["Digital twin", 11], ["Blockchain", 10], ["Resilience", 6]];
document.querySelector('#theme-bars').innerHTML = themes.map(([name,count]) => `<div class="bar-row"><span>${name}</span><span class="bar-track" role="img" aria-label="${name}: ${count} of 30"><i style="width:${count/30*100}%"></i></span><b>${count}/30</b></div>`).join('');
const insights = ["A simpler IT workflow may solve the bottleneck before an AI model is needed.", "Efficiency asks how many resources were used; effectiveness asks whether the service goal was met.", "Agree on decision criteria and their relative importance before automating the choice.", "Modular tools still need shared data and reliable handoffs between partners.", "Include computing resources as well as vehicle resources when evaluating sustainability.", "Build the skills and workflows needed to take on automated decisions gradually."];
document.querySelector('#insight-grid').innerHTML = insights.map((idea,index) => `<div class="insight"><span class="mark">[I-${String(index+1).padStart(2,'0')}]</span><p>${idea}</p></div>`).join('');
const caseData = [
  {
    "name": "Fresh food",
    "kicker": "CASE 01 / FORECAST → PROCUREMENT",
    "title": "Use the forecast to decide what to buy",
    "summary": "The fresh-food case links demand forecasting with a two-stage stochastic procurement model and sorting work. Purchasing choices must account for uncertain demand and spoilage.",
    "facts": {
      "Data": "Past orders, demand for stock-keeping units (SKUs), relationships between products, costs and sorting capacity.",
      "Decision": "What to procure and how to revise choices as more demand information becomes available.",
      "Constraints": "Perishability, uncertainty and resource capacity.",
      "Outcome to examine": "Cost, spoilage and service against a documented baseline."
    },
    "url": "#reference-1",
    "label": "Source reference"
  },
  {
    "name": "Flexport",
    "kicker": "CASE 02 / FRAGMENTATION → COORDINATION",
    "title": "Use shared information to coordinate shipments",
    "summary": "The Flexport case starts with trade information scattered across emails and spreadsheets. A shared platform connects shipment partners; emissions estimates add another factor to planning.",
    "facts": {
      "Data": "Orders, bookings, shipment milestones, documents and emissions estimates.",
      "Decision": "Coordinate handoffs and compare utilization, route and service choices.",
      "Constraints": "Partner data quality, timing, service commitments and trade-offs across objectives.",
      "Outcome to examine": "On-time handoffs, utilization, cost and clearly bounded emissions measures."
    },
    "url": "#reference-2",
    "label": "Source reference"
  },
  {
    "name": "S.F. Holding",
    "kicker": "CASE 03 / NETWORK STATE → RESOURCE PLAN",
    "title": "Test a network plan before using it",
    "summary": "S.F. Holding’s case connects capacity planning, resource allocation, routing and responses to exceptions. A digital twin uses a model of the network to test candidate plans before implementation.",
    "facts": {
      "Data": "Network events, parcel flows, resources and static/live process information.",
      "Decision": "Reserve and allocate capacity, plan routes and adjust exceptions.",
      "Constraints": "Model fidelity, capacity, operational uncertainty and ownership of interventions.",
      "Outcome to examine": "Service stability, resource use and agreement between modeled and actual outcomes."
    },
    "url": "#reference-3",
    "label": "Source reference"
  }
];
let activeCase = 0;
function renderCase() {
  document.querySelector('#case-selector').innerHTML = caseData.map((item,index) => `<button type="button" class="filter-button ${index===activeCase?'active':''}" data-case="${index}" aria-pressed="${index===activeCase}">${item.name}</button>`).join('');
  const item = caseData[activeCase];
  document.querySelector('#case-kicker').textContent = item.kicker;
  document.querySelector('#case-title').textContent = item.title;
  document.querySelector('#case-summary').textContent = item.summary;
  document.querySelector('#case-facts').innerHTML = Object.entries(item.facts).map(([label,text]) => `<div><dt>${label}</dt><dd>${text}</dd></div>`).join('');
  const link = document.querySelector('#case-reading');
  link.href = item.url; link.textContent = item.label;
}
document.querySelector('#case-selector').addEventListener('click',event => { const button=event.target.closest('[data-case]'); if(button){ activeCase=Number(button.dataset.case); renderCase(); } });
renderCase();
})();
