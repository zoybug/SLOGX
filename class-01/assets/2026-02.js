(() => {
const systems = [
    {
      label: "On-demand delivery",
      example: "Meal or parcel in a dense city",
      flow: ["Order arrives", "Merchant readiness + courier GPS", "Check vehicle and promised window", "Assign courier; sequence stops", "Confirm delivery; compare ETA"],
      constraint: "A nearby courier may be committed elsewhere; the feasible pickup ETA matters more than straight-line distance.",
      measure: "On-time delivery, empty travel, and courier workload."
    },
    {
      label: "Medical drone",
      example: "Urgent clinic request",
      flow: ["Clinic requests supply", "Stock + aircraft + weather", "Check payload, range, airspace", "Assign flight or ground fallback", "Confirm receipt; log time"],
      constraint: "Flight eligibility comes before ranking a route. An unsafe mission should not be made 'optimal' by a short distance.",
      measure: "Time to clinic and successfully completed urgent deliveries."
    },
    {
      label: "Parcel locker",
      example: "Consolidated neighborhood drop",
      flow: ["Parcels reach a depot", "Address + parcel size + free lockers", "Check locker capacity and access", "Assign compartments; plan van stops", "Notify recipient; confirm pickup"],
      constraint: "Van mileage falls only if customers can reasonably reach available compartments.",
      measure: "Successful first placement, van stop time, and customer walking distance."
    },
    {
      label: "Port community",
      example: "Vessel and container arrival",
      flow: ["Arrival notice submitted", "Vessel, berth, gate, and document data", "Check berth and clearance status", "Schedule arrival and hand-offs", "Reconcile actual events"],
      constraint: "One operator's plan depends on timely, accurate data from other firms and authorities.",
      measure: "Waiting time, clearance time, and on-time hand-offs."
    }
  ];

  const tabRoot = document.querySelector("#system-tabs");
  const detail = document.querySelector("#system-detail");
  let activeSystem = 0;
  function renderSystem() {
    tabRoot.innerHTML = systems.map((item, index) =>
      `<button type="button" data-system="${index}" aria-pressed="${index === activeSystem}" class="${index === activeSystem ? "active" : ""}">${item.label}</button>`
    ).join("");
    const selected = systems[activeSystem];
    detail.innerHTML = `<div class="system-heading"><span class="smallcaps">ILLUSTRATIVE FLOW / ${String(activeSystem + 1).padStart(2, "0")}</span><h3>${selected.example}</h3></div>
      <ol>${selected.flow.map(step => `<li>${step}</li>`).join("")}</ol>
      <div class="system-bottom"><p><b>Binding constraint</b>${selected.constraint}</p><p><b>Test the result</b>${selected.measure}</p></div>`;
  }
  tabRoot.addEventListener("click", event => {
    const button = event.target.closest("[data-system]");
    if (!button) return;
    activeSystem = Number(button.dataset.system);
    renderSystem();
    tabRoot.querySelector(".active").focus();
  });
  renderSystem();

  const scenarioButtons = [...document.querySelectorAll("[data-scenario]")];
  const scenarioFeedback = document.querySelector("#scenario-feedback");
  scenarioButtons.forEach(button => button.addEventListener("click", () => {
    const feasible = button.dataset.scenario === "feasible";
    scenarioButtons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    scenarioFeedback.textContent = feasible
      ? "Choose B for this order: B can meet the pickup and delivery window. Then check whether this assignment is fair across the whole courier pool."
      : "Distance alone is insufficient: A's earlier stop risks lateness. Compare both couriers' feasible pickup ETAs before assigning.";
    scenarioFeedback.className = feasible ? "scenario-good" : "scenario-review";
  }));
})();
