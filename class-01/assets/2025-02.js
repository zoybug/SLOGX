(() => {
/* Fall 2025: anonymous aggregate and editorial teaching content. */
const stages = [{"name": "Observe", "short": "Know the operating state", "description": "Capture orders, location, traffic, cargo and battery state. Check freshness and coverage before asking a model to plan.", "connection": "Maps, ITS and telematics"}, {"name": "Model", "short": "Represent needs and limits", "description": "Forecast travel or demand; model payload-dependent energy and infrastructure. Predictions and simulations require validation.", "connection": "Load-dependent drone energy; EV range"}, {"name": "Choose", "short": "Define a feasible action", "description": "Choose route sequence, task assignment, charging duration or facility location under the service requirements. These are different decisions.", "connection": "VRP, charging and network design"}, {"name": "Coordinate", "short": "Synchronize the handoffs", "description": "A truck must meet its drone before the battery is exhausted; a crane must be ready for the arriving AGV. Include queues, transfers and waiting.", "connection": "Truck–drone rendezvous; crane–AGV work"}, {"name": "Execute", "short": "Dispatch with an owner", "description": "Apply the plan within its known operating scope. Communicate with drivers/customers and define override, fallback and exception handling.", "connection": "Fleet operations; oversight around autonomy"}, {"name": "Review", "short": "Measure the whole service", "description": "Compare service, energy, waiting, access and cost with a baseline. Include infrastructure and lifecycle impacts where relevant, then revise the plan.", "connection": "Outcome measures are teaching suggestions"}];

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

const themes = [["Passenger mobility", 7], ["Drone logistics", 6], ["Integrated surveys / concepts", 7], ["Platforms", 5], ["Energy and charging", 4], ["Port automation", 1]];

document.querySelector('#theme-bars').innerHTML = themes.map(([name,count]) => `<div class="bar-row"><span>${name}</span><span class="bar-track" role="img" aria-label="${name}: ${count} of 30"><i style="width:${count/30*100}%"></i></span><b>${count}/30</b></div>`).join('');
const insights = ["Payload-dependent energy can invalidate a plan that passes a fixed-range check.", "Handoff timing, transfer equipment and packing can dominate the benefit of a fast vehicle.", "Map databases, cloud systems, security and APIs sustain the interface people see.", "A long road investment must consider the risk that charging technology changes.", "Autonomy still involves supervision, exception ownership, liability and public trust.", "A collaborative van–bike–locker service needs shared commitments and clear data permissions.", "A reflection proposes drone delivery to difficult destinations, followed by a coordinated ground-service handoff.", "A companion reflection connects data, hardware and algorithms as parts of one service design."];

document.querySelector('#insight-grid').innerHTML = insights.map((idea,index) => `<div class="insight"><span class="mark">[I-${String(index+1).padStart(2,'0')}]</span><p>${idea}</p></div>`).join('');
const caseData = [
  {
    "name": "Drone logistics",
    "kicker": "Application comparison · teaching interpretation",
    "title": "Plan a meeting the drone can reach",
    "summary": "The class links remote access and urgent parcels with truck–drone cooperation; delivery and surveillance remain different missions.",
    "facts": {
      "Data": "Location, load, battery, weather and service deadlines",
      "Decision": "Assign tasks and synchronize routes/rendezvous",
      "Constraints": "Energy/payload, due times, weather, flight permissions",
      "Outcome to examine": "Mission completion, waiting, failed service and energy"
    },
    "url": "#reference-5",
    "label": "Source reference"
  },
  {
    "name": "Electric fleets",
    "kicker": "Application comparison · teaching interpretation",
    "title": "A short route can still run out of energy",
    "summary": "Charging decisions and route choices must be made together; investment location also shapes future operations.",
    "facts": {
      "Data": "Orders, state of charge, charger location/capacity and energy cost",
      "Decision": "Sequence stops, select charging sites and durations",
      "Constraints": "Energy reserve, charger queues, service windows and grid demand",
      "Outcome to examine": "Service reliability, energy, tardiness and total cost"
    },
    "url": "#reference-4",
    "label": "Source reference"
  },
  {
    "name": "Passenger mobility",
    "kicker": "Application comparison · teaching interpretation",
    "title": "Include the trip around the flight",
    "summary": "Six students focus on UAM; one focuses on smart buses. Aircraft, vertiports, bus stops and passenger access impose different requirements.",
    "facts": {
      "Data": "Demand, timetable, access, infrastructure and vehicle limits",
      "Decision": "Locate facilities, dispatch and coordinate transfers",
      "Constraints": "Certification, airspace, weather, safety, affordability and acceptance",
      "Outcome to examine": "Door-to-door time, access, waiting and service cost"
    },
    "url": "#reference-8",
    "label": "Source reference"
  },
  {
    "name": "Platforms",
    "kicker": "Application comparison · teaching interpretation",
    "title": "Assign a response to a shipment alert",
    "summary": "Traffic signals, navigation, telematics and shipment dashboards serve different users. A described forum concept is not independently verified deployment.",
    "facts": {
      "Data": "GPS, map/traffic feeds, diagnostics, cargo events and shared IDs",
      "Decision": "Choose route/stop order, trigger maintenance or assign an exception owner",
      "Constraints": "Data quality, connectivity, APIs, security and operational ownership",
      "Outcome to examine": "Reliable ETA, resolved exceptions, service and maintenance outcomes"
    },
    "url": "#reference-11",
    "label": "Source reference"
  },
  {
    "name": "Port automation",
    "kicker": "Application comparison · teaching interpretation",
    "title": "Coordinate vehicles with cranes",
    "summary": "The focused port report connects AGV horizontal movement with crane stacking and retrieval. Fleet size alone does not resolve blocking.",
    "facts": {
      "Data": "Vessel tasks, yard state, crane readiness and vehicle/battery state",
      "Decision": "Dispatch containers, synchronize cranes/AGVs and schedule charging",
      "Constraints": "Resource conflicts, waiting, space, energy and safe movement",
      "Outcome to examine": "Turnaround, waiting, throughput and energy against a baseline"
    },
    "url": "#reference-10",
    "label": "Source reference"
  },
  {
    "name": "Integrated concepts",
    "kicker": "Application comparison · teaching interpretation",
    "title": "Agree how the mixed fleet works together",
    "summary": "Surveys connect modes and facilities; the student CityFlow concept proposes van micro-hubs, bikes, couriers and lockers. It is a design proposal.",
    "facts": {
      "Data": "Orders, demand hotspots, access, partner capacity and consent",
      "Decision": "Allocate modes, position lockers/hubs and coordinate handoffs",
      "Constraints": "Service windows, transfer capacity, operator agreements and privacy",
      "Outcome to examine": "Successful handoffs, access, failed deliveries and total cost"
    },
    "url": "#reference-7",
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
