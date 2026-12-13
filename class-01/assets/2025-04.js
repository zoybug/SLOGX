(() => {
/* Fall 2025: anonymous reflections and constructed teaching examples. */
const stages = [{"name": "Order", "short": "Eligibility", "description": "The app connects the customer to participating merchants and receiving points. Service availability and order suitability come before aircraft dispatch.", "connection": "Check destination, service availability and promised pickup time."}, {"name": "Prepare", "short": "Ground pickup", "description": "A merchant prepares the item and a ground rider carries it to the dispatch station in the lecture’s hybrid example.", "connection": "Link the correct order to the package; record preparation and rider handoff."}, {"name": "Load", "short": "Station release", "description": "Station staff and systems package, load and check the order. The station supports charging and vehicle readiness as well as goods handling.", "connection": "Confirm package, aircraft readiness and feasible release before dispatch."}, {"name": "Fly", "short": "Fleet oversight", "description": "Onboard positioning and perception support the flight. The management platform coordinates routes, time slots and fleet state, with remote oversight and exception support.", "connection": "Monitor deviations, environmental conditions and escalation responsibility."}, {"name": "Receive", "short": "Customer pickup", "description": "The aircraft reaches the designated receiving point; the customer is notified and collects the order. Landing and pickup access are part of service design.", "connection": "Confirm delivery and collection; include the customer’s walk and waiting time."}, {"name": "Recover", "short": "Next trip + fallback", "description": "The aircraft returns for charging or battery support, checks and maintenance. A failed or suspended delivery requires a service recovery plan.", "connection": "Close the order, log exceptions and coordinate a feasible ground fallback."}];
const cases = [{"name": "Positioning", "kicker": "01 / SENSING", "title": "Check positioning around buildings", "summary": "The reflections connect GNSS/RTK, inertial sensing, cameras, radar and visual positioning. Their usefulness depends on conditions, integration and response delay.", "facts": {"Constraint": "Buildings, power lines, changing obstacles and signal degradation.", "Design question": "How is uncertainty recognized when one input degrades?", "Evidence to seek": "Localization errors and end-to-end perception delay across representative conditions."}, "url": "https://wing.com/news/do-delivery-drones-have-cameras", "label": "Operator example of perception", "referenceUrl": "#reference-04-5"}, {"name": "Shared airspace", "kicker": "02 / COORDINATION", "title": "Coordinate routes in shared airspace", "summary": "The lecture describes four-dimensional plans, conflict management and cloud–edge coordination. Students ask for interoperable multi-operator systems.", "facts": {"Constraint": "Intersecting traffic, unexpected deviations and priority missions.", "Design question": "Who coordinates plans and resolves conflicts across organizations?", "Evidence to seek": "Data freshness, interoperability tests and contingency outcomes."}, "url": "https://www.nasa.gov/directorates/armd/past-armd-projects/utm-project/", "label": "NASA UTM research context", "referenceUrl": "#reference-04-6"}, {"name": "Weather + energy", "kicker": "03 / AVAILABILITY", "title": "Plan for demand during poor weather", "summary": "Battery endurance, payload and adverse weather limit availability. Students propose improved batteries and charging; solar and future battery designs remain proposals here.", "facts": {"Constraint": "Wind, rain, battery state and service interruptions.", "Design question": "What happens to accepted orders when availability changes?", "Evidence to seek": "Weather suspension, fallback completion, energy use and full cost per order."}, "url": "https://www.nature.com/articles/s41467-017-02411-5", "label": "Life-cycle energy research", "referenceUrl": "#reference-04-7"}, {"name": "Receiving points", "kicker": "04 / GROUND SYSTEM", "title": "Include the customer’s pickup", "summary": "Pickup stations need space, access and ground support. Tether services use a different receiving arrangement; neither architecture is universal.", "facts": {"Constraint": "Apartments, accessible pickup, loading space, noise and privacy.", "Design question": "Does a shorter flight offset added walking, queues or restricted choices?", "Evidence to seek": "Order-to-pickup time, complaint patterns and receiving-site access."}, "url": "https://www.meituan.com/news/NN231219070003592", "label": "Historical campus pickup case", "referenceUrl": "#reference-04-3"}];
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

let activeCase = 0;
function renderCase() {
  document.querySelector('#case-selector').innerHTML = cases.map((item,index) => `<button type="button" class="filter-button ${index===activeCase?'active':''}" data-case="${index}" aria-pressed="${index===activeCase}">${item.name}</button>`).join('');
  const item = cases[activeCase];
  document.querySelector('#case-kicker').textContent = item.kicker;
  document.querySelector('#case-title').textContent = item.title;
  document.querySelector('#case-summary').textContent = item.summary;
  document.querySelector('#case-facts').innerHTML = Object.entries(item.facts).map(([label,text]) => `<div><dt>${label}</dt><dd>${text}</dd></div>`).join('');
  const link = document.querySelector('#case-reading');
  link.href = item.referenceUrl; link.removeAttribute("target"); link.removeAttribute("rel"); link.textContent = `Source: ${item.label}`;
}
document.querySelector('#case-selector').addEventListener('click',event => { const button=event.target.closest('[data-case]'); if(button){ activeCase=Number(button.dataset.case); renderCase(); } });
renderCase();


let labPreset = 'full';
let linkDelay = 100, actuationDelay = 100;
const speedInput = document.querySelector('#lab-speed');
const frequencyInput = document.querySelector('#lab-frequency');
const processingInput = document.querySelector('#lab-processing');
function renderLatency() {
  const speed = Number(speedInput.value), frequency = Number(frequencyInput.value), processing = Number(processingInput.value);
  const sampling = 1000 / frequency, total = sampling + processing + linkDelay + actuationDelay;
  document.querySelector('#speed-value').textContent = `${speed} m/s`;
  document.querySelector('#frequency-value').textContent = `${frequency} Hz`;
  document.querySelector('#processing-value').textContent = `${processing} ms`;
  document.querySelector('#latency-chain').textContent = `${sampling.toFixed(0)} ms worst-case sampling wait + ${processing} ms processing + ${linkDelay} ms communication + ${actuationDelay} ms actuation`;
  document.querySelector('#lab-delay').textContent = `${(total/1000).toFixed(2)} s`;
  document.querySelector('#lab-distance').textContent = `${(speed*total/1000).toFixed(2)} m`;
  document.querySelector('#lab-observation').textContent = `The worst-case sampling wait accounts for ${(speed/frequency).toFixed(2)} m. The rest of the chain adds ${(speed*(processing+linkDelay+actuationDelay)/1000).toFixed(2)} m in this example. Braking distance is not included.`;
  document.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.preset===labPreset)));
}
document.querySelector('.lab-presets').addEventListener('click',event=>{
  const button = event.target.closest('[data-preset]'); if(!button) return;
  labPreset = button.dataset.preset;
  speedInput.value = 10; frequencyInput.value = labPreset==='fast'?20:10;
  processingInput.value = labPreset==='sample'?0:200;
  linkDelay = actuationDelay = labPreset==='sample'?0:100;
  renderLatency();
});
[speedInput,frequencyInput,processingInput].forEach(input=>input.addEventListener('input',()=>{labPreset='custom';renderLatency();}));
renderLatency();
})();
