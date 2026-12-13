(() => {
/* Anonymous class content; constructed teaching models. */
const stages = [{"name": "Sense", "short": "Acquire signals", "description": "Collect synchronized observations from the selected vehicle sensors and, where available, connected sources.", "connection": "Check freshness, calibration, time alignment and sensor health."}, {"name": "Perceive", "short": "Scene + location", "description": "Estimate vehicle location and detect, classify and track road users, signals and road geometry.", "connection": "Check uncertainty, missed objects and conflicting observations."}, {"name": "Abstract", "short": "Predict behavior", "description": "Represent the scene and possible movements of other road users. Predictions are alternatives with uncertainty, not known intentions.", "connection": "Retain plausible pedestrian, cyclist and vehicle actions."}, {"name": "Plan", "short": "Select a maneuver", "description": "Choose a feasible path and speed profile using the scene, predicted interactions, rules, domain and vehicle constraints.", "connection": "Check conflicts, comfort, contingency and changing conditions."}, {"name": "Control", "short": "Execute + monitor", "description": "Translate the selected motion into steering, braking and propulsion commands; monitor tracking, faults and new observations.", "connection": "Feed the observed outcome back into the next sensing and planning cycle."}];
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



const roleLevel=document.querySelector('#role-level'),roleBoundary=document.querySelector('#role-boundary');
function renderRole(){
 const level=roleLevel.value,exit=roleBoundary.value==='exit';
 const text={
  '2':exit?['Driver retains control responsibility','The driver continues supervising and performs the driving task as assistance becomes unavailable. An L2 support feature does not provide L4-style fallback.']:['Driver supervises the feature','The feature assists steering and speed. The driver monitors the road and intervenes as needed.'],
  '3':exit?['Fallback-ready user must respond','The ADS requests intervention as the boundary approaches. The fallback-ready user is expected to resume the required driving or fallback role.']:['ADS drives; user remains receptive','Within the stated domain, the ADS performs the driving task. The fallback-ready user remains able to respond when intervention is required.'],
  '4':exit?['ADS performs fallback','The ADS handles the driving-task fallback, which may bring the vehicle to a minimal risk condition. It does not depend on a passenger taking over.']:['ADS drives within its domain','Within the stated domain, the ADS performs the driving task and handles fallback when necessary; a driver takeover is not required.']
 }[level];
 document.querySelector('#role-label').textContent=`L${level} / ${exit?'APPROACHING DOMAIN EXIT':'WITHIN STATED DOMAIN'}`;
 document.querySelector('#role-title').textContent=text[0];document.querySelector('#role-text').textContent=text[1];
}
roleLevel.addEventListener('change',renderRole);roleBoundary.addEventListener('change',renderRole);renderRole();
const trafficShare=document.querySelector('#traffic-share'),trafficHeadway=document.querySelector('#traffic-headway');
function trafficModel(p,hAV){const mean=(1-p)*2+p*hAV;return {mean,flow:3600/mean,change:(2/mean-1)*100};}
function renderTraffic(){
 const p=Number(trafficShare.value)/100,hAV=Number(trafficHeadway.value),m=trafficModel(p,hAV);
 document.querySelector('#traffic-share-value').textContent=`${trafficShare.value}%`;
 document.querySelector('#traffic-headway-value').textContent=`${hAV.toFixed(1)} s`;
 document.querySelector('#traffic-mean').textContent=`${m.mean.toFixed(2)} s`;
 document.querySelector('#traffic-flow').textContent=`${Math.round(m.flow).toLocaleString('en-US')} veh/h`;
 document.querySelector('#traffic-change').textContent=`${m.change>0?'+':''}${m.change.toFixed(1)}%`;
 document.querySelector('#traffic-explanation').textContent=p===0?'With no automated vehicles, the assumed 2.0-second crossing headway gives 1,800 vehicles/hour.':hAV<2?'The calculation increases flow because the automated crossing headway is assumed shorter. The benefit comes from that assumption, not the automation label.':hAV===2?'Both groups have the same assumed headway, so changing the share does not change the calculated flow.':'The automated crossing headway is assumed longer, so increasing its share reduces the calculated flow.';
}
[trafficShare,trafficHeadway].forEach(x=>x.addEventListener('input',renderTraffic));
document.querySelector('#traffic-reset').addEventListener('click',()=>{trafficShare.value=50;trafficHeadway.value=1.2;renderTraffic();});renderTraffic();
const shuttleCycle=document.querySelector('#shuttle-cycle'),shuttleFleet=document.querySelector('#shuttle-fleet'),shuttleTarget=document.querySelector('#shuttle-target');
function shuttleModel(cycle,fleet,target){return {interval:cycle/fleet,required:Math.ceil(cycle/target),meets:cycle/fleet<=target};}
function renderShuttle(){
 const cycle=Number(shuttleCycle.value),fleet=Number(shuttleFleet.value),target=Number(shuttleTarget.value),m=shuttleModel(cycle,fleet,target);
 document.querySelector('#shuttle-cycle-value').textContent=`${cycle} min`;
 document.querySelector('#shuttle-fleet-value').textContent=`${fleet} vehicles`;
 document.querySelector('#shuttle-target-value').textContent=`${target.toFixed(1)} min`;
 document.querySelector('#shuttle-interval').textContent=`${m.interval.toFixed(2)} min`;
 document.querySelector('#shuttle-required').textContent=`${m.required} vehicles`;
 document.querySelector('#shuttle-status').textContent=m.meets?'Yes, ideally':'No';
 document.querySelector('#shuttle-explanation').textContent=m.meets?`The available fleet meets the ${target.toFixed(1)}-minute interval arithmetic. Check reserves, disruptions and passenger capacity separately.`:`At this cycle time, the ideal model needs ${m.required-fleet} more available vehicle${m.required-fleet===1?'':'s'} to meet the target. A shorter cycle or a wider target interval changes the requirement.`;
}
[shuttleCycle,shuttleFleet,shuttleTarget].forEach(x=>x.addEventListener('input',renderShuttle));
document.querySelector('#shuttle-reset').addEventListener('click',()=>{shuttleCycle.value=30;shuttleFleet.value=8;shuttleTarget.value=3;renderShuttle();});renderShuttle();
})();
