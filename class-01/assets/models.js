(() => {
const lab = document.querySelector('.model .lab-controls');
  if (lab) {
    const model = lab.closest('.model');
    const value = name => Number(lab.querySelector('[name="' + name + '"]').value);
    function updateModel() {
      lab.querySelectorAll('input[type="range"]').forEach(input => {
        lab.querySelector('[data-value="' + input.name + '"]').textContent = input.value + ' ' + input.dataset.unit;
      });
      let result;
      switch (model.dataset.model) {
        case '3': {
          const batch = value('wait') + 5 + 3;
          const deadline = value('due');
          const outcome = end => end > deadline ? (end - deadline) + ' min late' : end === deadline ? 'right on the deadline' : (deadline - end) + ' min early';
          result = 'Alone, A finishes at minute 7 (' + outcome(7) + '). In the batch, A finishes at minute ' + batch + ' (' + outcome(batch) + ').';
          break;
        }
        case '5':
          result = 'The vehicle travels ' + (value('speed') * value('age')) + ' m after the fix (' + value('speed') + ' m/s × ' + value('age') + ' s).';
          break;
        case '6': {
          const total = 5 + 6 + value('queue') + value('pickup');
          const comparison = total === 22 ? 'Both services take the same time.' : (total < 22 ? 'The station service' : 'The rider') + ' is ' + Math.abs(total - 22) + ' min faster.';
          result = 'Station delivery takes ' + total + ' min. ' + comparison;
          break;
        }
        case '7': {
          const dest = lab.querySelector('[name="stack"]:checked').value;
          const stacks = {A:[1], B:dest === 'B' ? [2,3] : [2], C:dest === 'C' ? [3] : []};
          lab.querySelectorAll('[data-stack]').forEach(stack => {
            const name = stack.dataset.stack;
            const label = document.createElement('small');
            label.textContent = 'Stack ' + name;
            stack.replaceChildren(label);
            stacks[name].forEach(box => {
              const block = document.createElement('b');
              block.textContent = box;
              if (box === 3) block.className = 'blocker';
              stack.append(block);
            });
          });
          result = dest === 'B' ? 'Two relocations. Box 3 frees box 1 but blocks box 2, so the crane must move it again.' : 'One relocation. Moving box 3 into the empty stack leaves both upcoming pickups accessible.';
          break;
        }
      }
      model.querySelector('.lab-result').textContent = result;
    }
    lab.hidden = false;
    lab.addEventListener('input', updateModel);
    updateModel();
  }
})();
