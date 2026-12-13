(() => {
/* Fall 2025: anonymous content and explicitly constructed teaching examples. */
const stages = [{"name": "Receive", "short": "Register the arrival", "description": "Check goods, quantities and condition against the inbound record. Capture item identity and receipt status before storage.", "connection": "Receiving accuracy and unresolved exceptions"}, {"name": "Put away", "short": "Confirm the storage location", "description": "Assign a compatible location, move the goods and confirm where they actually arrived. Capacity, product conditions and future access all matter.", "connection": "Location accuracy, retrieval travel and replenishment"}, {"name": "Pick", "short": "Release feasible work", "description": "Combine orders where useful, sequence tasks and assign pickers or robots. Include due times, capacity, resource availability and sorting needs.", "connection": "Order turnaround, travel and station queues"}, {"name": "Check + pack", "short": "Check items and package the order", "description": "Verify picked items and quantities, package appropriately and link the packed unit to the order. A fast tour is not enough if it produces the wrong parcel.", "connection": "Pick accuracy, damage and rework"}, {"name": "Ship", "short": "Coordinate dispatch", "description": "Consolidate packed units for departure and record the transport handoff. Match the right parcel, destination and dispatch time.", "connection": "Dispatch reliability and transport readiness"}, {"name": "Review", "short": "Inspect the whole flow", "description": "Review queues, errors, replenishment, energy and downtime across the process. This additional teaching stage compares changes under the same operating conditions.", "connection": "Whole-process service and resource use"}];
const cases = [{"name": "Grid bins", "kicker": "01 / AUTOSTORE", "title": "Include the work of reaching buried bins", "summary": "Top-running robots retrieve stacked bins and deliver them to ports. A request for a buried bin can require moving bins above it.", "facts": {"Operating decision": "Slotting and reshuffling policies influence future access, not just today’s trip.", "Check the constraint": "Bin and product compatibility; port capacity; digging and maintenance.", "Human handoff": "A person or separate picking device takes items from the presented bin.", "Useful comparison": "Measure full order turnaround and queues at the same demand profile."}, "url": "https://www.autostoresystem.com/faq/robots", "label": "AutoStore robot explanation", "referenceUrl": "#reference-03-4"}, {"name": "Rack climbing", "kicker": "02 / EXOTEC SKYPOD", "title": "Coordinate rack access and floor travel", "summary": "Skypod robots move through the warehouse and climb compatible racks to retrieve containers. The layout, access routes and workstation handoffs need to work together.", "facts": {"Operating decision": "Coordinate retrieval and delivery with station availability.", "Check the constraint": "Compatible racks, container/product fit, floor traffic and maintenance access.", "Human handoff": "Container presentation does not itself complete individual item picking.", "Useful comparison": "Include replenishment, peak queues and recovery, not only robot travel."}, "url": "https://www.exotec.com/system/robots/", "label": "Exotec robot explanation", "referenceUrl": "#reference-03-5"}, {"name": "Tote handling", "kicker": "03 / TOTE SYSTEMS", "title": "Coordinate transfers between machines", "summary": "The lecture’s tote-handling examples raise choices about vertical access, transport and delivery to workstations. Designs differ; verify the mechanism for the specific product configuration.", "facts": {"Operating decision": "Synchronize retrieval, transport, temporary buffers and station work.", "Check the constraint": "Transfer capacity and blocking can limit a fast robot fleet.", "Human handoff": "Keep tote identity, inventory location and task completion consistent.", "Useful comparison": "Test combined capacity and queues across the complete handoff."}, "url": "https://www.hairobotics.com/", "label": "Hai Robotics system examples", "referenceUrl": "#reference-03-6"}, {"name": "Manual / hybrid", "kicker": "04 / OPERATING BASELINE", "title": "Improve the current process before choosing equipment", "summary": "The reflections do not imply every warehouse needs the same machinery. Slotting, batch rules, pick-line organization and reliable scans also matter in manual or hybrid settings.", "facts": {"Operating decision": "Match single, batch, zone or bucket-brigade picking to the work profile.", "Check the constraint": "Product handling, aisle access, staffing and due times.", "Human handoff": "Training, workload, ergonomics and exception handling belong in the design.", "Useful comparison": "Pilot against the current process; include full transition and operating cost."}, "url": "https://www.warehouse-science.com/book/index.html", "label": "Warehouse Science learning materials", "referenceUrl": "#reference-03-1"}];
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

let policy = 'immediate';
function renderBatch() {
  const urgent = document.querySelector('#urgent-order').checked;
  const due = [urgent ? 2 : 3, 4, 4], arrival = [0,1,3];
  const tours = policy === 'immediate' ? [{orders:[0],start:0,distance:80},{orders:[1],start:1,distance:160},{orders:[2],start:3,distance:80}]
    : policy === 'bounded' ? [{orders:[0,1],start:1,distance:160},{orders:[2],start:3,distance:80}]
    : [{orders:[0,1,2],start:3,distance:160}];
  const completion = [0, 0, 0];
  tours.forEach(t => t.orders.forEach(i => completion[i] = t.start + t.distance / 80));
  const distance = tours.reduce((s,t)=>s+t.distance,0);
  const mean = completion.reduce((s,t,i)=>s+t-arrival[i],0)/3;
  const late = completion.filter((t,i)=>t>due[i]).length;
  document.querySelector('#order-one-due').textContent = `${due[0]} min`;
  document.querySelector('#batch-distance').textContent = `${distance} m`;
  document.querySelector('#batch-turnaround').textContent = `${mean.toFixed(2)} min`;
  document.querySelector('#batch-late').textContent = `${late} / 3`;
  document.querySelector('#batch-routes').textContent = tours.map(t=>`Orders ${t.orders.map(i=>i+1).join(' + ')}: depart ${t.start}, return ${t.start+t.distance/80} min`).join(' · ');
  document.querySelector('#batch-comment').textContent = policy === 'immediate' ? 'Three separate tours meet all deadlines in this example.'
    : policy === 'bounded' ? `One short reservation saves 80 m, but raises mean turnaround.${urgent ? ' Order 1 now misses its urgent deadline.' : ' All three deadlines are still met.'}`
    : 'The shortest travel option makes all three orders late. Waiting dominates the service outcome.';
  document.querySelectorAll('[data-policy]').forEach(b=>{const active=b.dataset.policy===policy;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
}
document.querySelector('#batch-policies').addEventListener('click',event=>{const b=event.target.closest('[data-policy]');if(b){policy=b.dataset.policy;renderBatch();}});
document.querySelector('#urgent-order').addEventListener('change',renderBatch);
renderBatch();
})();
