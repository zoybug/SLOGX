(() => {
  const one = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const year = document.body.dataset.year;
  const prefix = 'slogx/' + year + '/';
  const get = key => { try { return localStorage.getItem(prefix + key); } catch { return null; } };
  function save(key, value) {
    try {
      if (value === null) localStorage.removeItem(prefix + key);
      else localStorage.setItem(prefix + key, value);
    } catch { /* All activities work without browser storage. */ }
  }

  // Support opening the exported files directly as well as a Pages project subpath.
  if (location.protocol === 'file:') {
    all('a[href]').forEach(a => {
      const url = new URL(a.href);
      if (url.protocol === 'file:' && url.pathname.endsWith('/')) {
        url.pathname += 'index.html';
        a.href = url.href;
      }
    });
  }

  const features = all('.feature');
  if (features.length) {
    let current = 0;
    one('.browse').hidden = false;
    all('.browse button').forEach((b, i) => b.onclick = () => {
      current = (current + (i ? 1 : -1) + features.length) % features.length;
      features.forEach((f, index) => f.hidden = index !== current);
    });
    const compare = one('.compare');
    const map = one('.sky');
    const switcher = one('.map-switch');
    const stops = all('.stop');
    const route = document.createElementNS('http://www.w3.org/2000/svg','svg');
    route.setAttribute('aria-hidden','true');
    one('.stops').prepend(route);
    function connect() {
      if (map.hidden) return;
      const box = one('.stops').getBoundingClientRect();
      const points = all('.star', map).map(el => {
        const star = el.getBoundingClientRect();
        return [star.x-box.x+star.width/2,star.y-box.y+star.height/2];
      });
      route.setAttribute('viewBox','0 0 '+box.width+' '+box.height);
      const path = points.map(([x,y],i) => {
        if (!i) return 'M'+x+' '+y;
        const [px,py] = points[i-1];
        if (Math.abs(py-y)<1) return 'L'+x+' '+y;
        const edge = x>box.width/2 ? box.width+4 : -4;
        const side = x>box.width/2 ? 1 : -1;
        const corner = edge-side*12;
        return 'H'+corner+' Q'+edge+' '+py+' '+edge+' '+(py+12)+' V'+(y-12)+' Q'+edge+' '+y+' '+corner+' H'+x;
      }).join(' ');
      route.innerHTML = '<path d="'+path+'"/>';
    }
    new ResizeObserver(connect).observe(one('.stops'));
    function setMap(open) {
      switcher.setAttribute('aria-pressed',open);
      switcher.textContent = open ? 'Schedule' : 'Map view';
      one('.schedule').hidden = open;
      map.hidden = !open;
      if (open) setComparison(false);
      connect();
    }
    function setComparison(open) {
      compare.setAttribute('aria-pressed', open);
      compare.textContent = open ? 'Close comparison' : 'Compare years';
      all('.pair').forEach(p => p.hidden = !open);
    }
    switcher.hidden = false;
    switcher.onclick = () => setMap(map.hidden);
    one('[data-schedule]').onclick = () => setMap(false);
    setMap(true);
    compare.hidden = false;
    compare.onclick = () => {
      setMap(false);
      const open = compare.getAttribute('aria-pressed') !== 'true';
      setComparison(open);
    };
    const rows = all('.row');
    const forget = one('.forget');
    function progress() {
      let seen = false;
      let total = 0;
      rows.forEach((row,i) => {
        const answered = !!get('solved/' + row.dataset.session);
        stops[i].classList.toggle('solved',answered);
        stops[i].querySelector('.star').textContent = answered ? '★' : '✦';
        if (answered) total++;
        seen ||= answered;
        row.classList.toggle('answered', answered);
        if (answered) row.querySelector('.go').setAttribute('aria-label', 'Decision solved');
        else row.querySelector('.go').removeAttribute('aria-label');
      });
      one('.earned').textContent = '★ ' + total + ' / ' + stops.length + ' solved';
      forget.hidden = !seen && !get('last') && !get('dispatch/last') && !allEpisodes().some(ep=>get('dispatch/'+ep.key));
      const resume = rows.find(row => row.dataset.session === get('last'));
      const start = one('[data-start]');
      start.href = (resume || rows[0]).href;
      start.firstChild.textContent = resume ? 'Resume session ' : 'Start the course ';
    }
    function allEpisodes(){return JSON.parse(one('#episode-data').textContent).episodes}
    forget.onclick = () => {
      for (const ep of allEpisodes()) save('dispatch/'+ep.key,null);
      save('dispatch/last',null);
      rows.forEach(row => {
        save('decision/' + row.dataset.session, null);
        save('solved/' + row.dataset.session, null);
        save('quiz/' + row.dataset.session, null);
        for (const section of ['work','analysis']) save('insights/' + row.dataset.session + '/' + section, null);
      });
      save('last', null);
      progress();
      one('#about summary').focus();
    };
    function about() { if (location.hash === '#about') one('#about').open = true; }
    one('a[href="#about"]').onclick = () => { one('#about').open = true; };
    window.addEventListener('hashchange', about);
    window.addEventListener('pageshow', progress);
    progress();
    about();
    return;
  }

  const session = one('.lesson').dataset.session;
  const panels = all('.panel');
  const links = all('.steps nav a');
  const toggle = one('[data-all]');
  const lesson = one('.lesson');
  const presenting = () => document.fullscreenElement === lesson;
  const exitSlides = () => { if (presenting()) document.exitFullscreen(); };
  one('[data-exit]').onclick = exitSlides;
  document.addEventListener('fullscreenchange', () => {
    one('.present-head').hidden = !presenting();
    if (presenting()) {
      lesson.scrollTop = 0;
      one('[data-exit]').focus({preventScroll:true});
    } else if (decks.has(panels[active])) {
      one('[data-present]',panels[active]).focus({preventScroll:true});
    }
  });
  let linear = false;
  let active = 0;
  toggle.hidden = false;
  save('last', session);
  // One bit per perspective. A verdict earns its star when the supported claim is chosen.
  function setupDeck(deck) {
    const section = deck.dataset.section;
    const key = 'insights/' + session + '/' + section;
    const cards = all('.insight-card', deck);
    const jumps = all('[data-jump]', deck);
    const back = one('[data-back]', deck);
    const forward = one('[data-advance]', deck);
    const onward = one('.slide-controls a', deck);
    const score = one('.star-count', deck);
    const library = one('.library', deck.parentElement);
    const controls = one('.slide-controls', deck);
    const presentButton = one('[data-present]',deck);
    presentButton.onclick = async () => {
      try { await lesson.requestFullscreen(); }
      catch { presentButton.hidden = true; }
    };
    let at = 0;
    let state = cards.map(() => ({seen:0, pick:null}));
    try {
      const saved = JSON.parse(get(key));
      if (Array.isArray(saved) && saved.length === cards.length &&
          saved.every(s => [0,1,2,3].includes(s.seen) && [null,0,1].includes(s.pick))) state = saved;
    } catch {}
    score.hidden = false;
    one('.turn', deck.parentElement).hidden = true;
    const solved = i => cards[i].hasAttribute('data-solution')
      ? Boolean(state[i].seen & (1 << Number(cards[i].dataset.solution))) : state[i].seen === 3;

    function updateStars() {
      const total = cards.filter((_,i) => solved(i)).length;
      const text = total === cards.length ? '★ 3 / 3 complete' : '★ ' + total + ' / 3 earned';
      if (score.textContent !== text) score.textContent = text;
      score.classList.toggle('complete', total === cards.length);
      jumps.forEach((b,i) => {
        b.classList.toggle('unlocked',solved(i));
        b.setAttribute('aria-label','Insight ' + (i+1) + '. ' + one('h2',cards[i]).textContent +
          (solved(i) ? '. Star earned.' : ''));
      });
    }

    function reveal(card,i) {
      const {seen,pick} = state[i];
      const chosen = pick !== null;
      const earned = solved(i);
      card.classList.toggle('picked',chosen);
      card.classList.toggle('earned-star',earned);
      one('.explore',card).hidden = linear;
      all('[data-pick]',card).forEach(b => {
        const n = Number(b.dataset.pick);
        b.hidden = linear;
        b.setAttribute('aria-pressed',pick === n);
        b.classList.toggle('seen',Boolean(seen & (1 << n)) && (!card.hasAttribute('data-solution') || n === Number(card.dataset.solution)));
      });
      all('[data-branch]',card).forEach(branch => {
        const n = Number(branch.dataset.branch);
        branch.classList.toggle('lit',pick === n);
        branch.classList.toggle('covered',!linear && !(seen & (1 << n)));
      });
      const badge = one('.verdict-tag',card);
      if (badge) {
        badge.hidden = linear || !chosen;
        const right = pick === Number(card.dataset.solution);
        badge.textContent = right ? '★ Supported' : 'Try again';
        badge.classList.toggle('right',right);
      }
      one('.hint',card).hidden = linear || chosen;
      all('[data-feedback]',card).forEach(p => {
        p.hidden = !linear && Number(p.dataset.feedback) !== pick;
      });
    }

    function render() {
      controls.hidden = linear;
      score.hidden = linear;
      presentButton.hidden = linear || !document.fullscreenEnabled;
      cards.forEach((card,i) => {
        card.hidden = !linear && i !== at;
        if (linear || i === at) reveal(card,i);
        if (i===at) jumps[i].setAttribute('aria-current','step');
        else jumps[i].removeAttribute('aria-current');
      });
      back.disabled = at === 0;
      forward.hidden = at === cards.length-1;
      onward.hidden = !forward.hidden;
      updateStars();
    }
    function go(i) {
      if (linear || i < 0 || i >= cards.length) return false;
      at = i;
      render();
      // Keep a bookmarkable slide without adding a Back entry for every click.
      try { history.replaceState(null,'','#'+cards[i].id); } catch {}
      cards[i].focus({preventScroll:true});
      if (presenting()) { lesson.scrollTop = 0; return true; }
      const top = deck.getBoundingClientRect().top - one('.steps').offsetHeight - 14;
      if (Math.abs(top)>12) window.scrollBy(0,top);
      return true;
    }
    function select(n) {
      const card = cards[at];
      state[at] = {seen:state[at].seen | (1 << n),pick:n};
      save(key,JSON.stringify(state));
      reveal(card,at);
      updateStars();
      const bottom = one('.consequence',card).getBoundingClientRect().bottom;
      if (bottom > innerHeight-12) (presenting() ? lesson : window).scrollBy(0,bottom-innerHeight+18);
    }
    deck.addEventListener('click',event => {
      const choice = event.target.closest('[data-pick]');
      if (choice && !linear) select(Number(choice.dataset.pick));
    });
    let start;
    deck.addEventListener('touchstart',e => { start = e.touches.length===1 ? e.touches[0] : null; }, {passive:true});
    deck.addEventListener('touchend',e => {
      if (!start || linear) return;
      const dx = e.changedTouches[0].clientX-start.clientX;
      const dy = e.changedTouches[0].clientY-start.clientY;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)*1.7) go(at-Math.sign(dx));
      start = null;
    }, {passive:true});
    back.onclick = () => go(at-1);
    forward.onclick = () => go(at+1);
    jumps.forEach((button,i) => button.onclick = () => go(i));
    return {
      move:delta => go(at+delta),
      align(target) {
        const i = cards.indexOf(target?.closest('.insight-card'));
        if (i>=0) at = i;
        if (linear) library.open=true;
        render();
        return i>=0;
      }
    };
  }
  const decks = new Map(all('.insight-deck').map(deck => [deck.parentElement,setupDeck(deck)]));
  function show(scroll) {
    let hash = location.hash.slice(1);
    try { hash = decodeURIComponent(hash); } catch {}
    const legacy = /^(guest-title|visit-title)$/.test(hash) ? 'lecture-title'
      : /^(slide-track|deck-mobile-position)$/.test(hash) ? 'students'
      : hash.startsWith('quiz-') ? 'quiz' : '';
    const target = document.getElementById(hash) || document.getElementById('slide-' + hash) || (legacy ? document.getElementById(legacy) : null);
    const panel = target?.closest('.panel');
    if (presenting() && (!decks.has(panel) || target.closest('.library'))) exitSlides();
    let isSlide = false;
    for (const deck of decks.values()) {
      if (deck.align(target)) isSlide = true;
    }
    active = Math.max(0, panels.indexOf(panel));
    panels.forEach((p,i) => {
      p.hidden = !linear && active !== i;
      if (active === i) links[i].setAttribute('aria-current', 'step');
      else links[i].removeAttribute('aria-current');
    });
    if (target) {
      for (let node = target; node; node = node.parentElement) {
        if (node.matches('details')) node.open = true;
      }
      const disclosure = target.querySelector(':scope > details.analysis-disclosure, :scope > details:not(.note)');
      if (disclosure && !target.matches('.panel')) disclosure.open = true;
    }
    if (scroll && panel) {
      const dest = !linear && (target===panel || isSlide) ? one('.steps') : target;
      if (target === panel) panel.focus({preventScroll:true});
      else {
        if (!target.matches('a,button,input,summary,[tabindex]')) target.tabIndex = -1;
        target.focus({preventScroll:true});
      }
      if (dest === one('.steps')) {
        if (presenting()) lesson.scrollTop=0;
        else window.scrollBy(0, one('.intro-head').getBoundingClientRect().bottom);
      } else dest.scrollIntoView({block:'start'});
    }
  }
  window.addEventListener('hashchange', () => show(true));
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === location.hash) show(true);
  });
  document.addEventListener('keydown', event => {
    if (document.body.classList.contains('playing')) return;
    if (event.key === 'Escape' && presenting()) { exitSlides(); return; }
    if (linear || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        event.target.closest('input,select,textarea,summary,[contenteditable]') ||
        (event.target.closest('button') && !event.target.closest('.insight-deck,[data-exit]'))) return;
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    const delta = event.key === 'ArrowLeft' ? -1 : 1;
    const deck = decks.get(panels[active]);
    if (deck && !event.target.closest('.library') && deck.move(delta)) {
      event.preventDefault();
      return;
    }
    if (active === 0 && step+delta >= 0 && step+delta <= 3) {
      event.preventDefault();
      present(step+delta);
      return;
    }
    const target = links[active + delta];
    if (target) { event.preventDefault(); target.click(); }
  });
  toggle.onclick = () => {
    linear = !linear;
    toggle.textContent = linear ? 'Step view' : 'Read all';
    toggle.setAttribute('aria-pressed', linear);
    if (!linear) all('.library').forEach(library => library.open = false);
    show(false);
    if (!linear) window.scrollBy(0, one('.intro-head').getBoundingClientRect().bottom);
  };
  show(false);
  if (location.hash) window.addEventListener('load', () => {
    requestAnimationFrame(() => show(true));
  }, {once:true});

  const challenge = one('.challenge');
  const tour = one('.tour');
  const pins = all('.pin');
  const beats = [...all('.beat'), challenge];
  const nextBeat = one('[data-forward]');
  const prevBeat = one('[data-prev]');
  let step = 0;
  one('.story-nav').hidden = false;
  one('#intro .turn').hidden = true;
  function present(i, reveal = true) {
    step = i;
    tour.dataset.step = i;
    pins.forEach((pin,n) => {
      pin.hidden = false;
      pin.setAttribute('aria-pressed',i===n);
    });
    beats.forEach((beat,n) => beat.hidden = n!==i);
    prevBeat.disabled = i === 0;
    nextBeat.hidden = i === 3;
    nextBeat.firstChild.textContent = i === 2 ? 'Decide now ' : 'Next step ';
    one('.story-nav a').hidden = i !== 3;
    if (reveal && one('.story-nav').getBoundingClientRect().bottom > innerHeight - 12) {
      one('.story-nav').scrollIntoView({block:'end'});
    }
  }
  pins.forEach((pin,i) => pin.onclick = () => present(i));
  prevBeat.onclick = () => { if (step) present(step-1); if (!step) nextBeat.focus({preventScroll:true}); };
  nextBeat.onclick = () => {
    present(step+1);
    if (step === 3) one('[data-answer]').focus({preventScroll:true});
  };
  let touch;
  tour.addEventListener('touchstart', e => { touch = e.touches[0]; },{passive:true});
  tour.addEventListener('touchend', e => {
    if (!touch) return;
    const dx=e.changedTouches[0].clientX-touch.clientX;
    const dy=e.changedTouches[0].clientY-touch.clientY;
    if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.6) present(Math.max(0,Math.min(3,step-Math.sign(dx))));
  },{passive:true});
  present(0, false);
  const result = one('.result');
  const decisionKey = 'decision/' + session;
  const buttons = all('[data-answer]');
  one('.choices').hidden = false;
  function choose(answer) {
    buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.answer === answer));
    const right = answer === challenge.dataset.correct;
    result.hidden = false;
    result.classList.toggle('correct', right);
    one('b',result).textContent = right ? '★ Decision solved.' : 'Try the other option.';
    if (right) save('solved/' + session, '1');
    save(decisionKey, answer);
  }
  buttons.forEach(b => b.onclick = () => {
    choose(b.dataset.answer);
    if (result.getBoundingClientRect().bottom > innerHeight - 12) {
      one('.story-nav').scrollIntoView({block:'end'});
    }
  });
  if (['A','B'].includes(get(decisionKey))) choose(get(decisionKey));

  const questions = all('.question');
  if (!questions.length) return;
  const key = 'quiz/' + session;
  const status = one('#quiz-status');
  const check = one('[data-check]');
  const next = one('[data-next]');
  let answers = [];
  let index = 0;
  try {
    const saved = JSON.parse(get(key));
    if (Array.isArray(saved?.answers) && saved.answers.length <= questions.length &&
        saved.answers.every((v,i) => Number.isInteger(v) && v >= 0 && v < all('input', questions[i]).length) &&
        Number.isInteger(saved.index) && saved.index >= Math.max(0,saved.answers.length-1) && saved.index <= saved.answers.length) {
      answers = saved.answers;
      index = saved.index;
    }
  } catch {}
  one('.quiz-actions').hidden = false;
  function draw(focus) {
    const done = index === questions.length;
    const answered = index < answers.length;
    const score = answers.filter((v,i) => v === Number(questions[i].dataset.key)).length;
    questions.forEach((q,i) => q.hidden = i !== index);
    save(key, JSON.stringify({answers,index}));
    check.hidden = done || answered;
    check.disabled = true;
    next.hidden = !answered;
    if (done) {
      status.textContent = 'Quiz complete. You scored ' + score + ' out of ' + questions.length + '.';
      if (focus) one('[data-reset]').focus();
      return;
    }
    const q = questions[index];
    one('fieldset',q).disabled = answered;
    all('input',q).forEach(input => input.checked = answered && Number(input.value) === answers[index]);
    one('details',q).hidden = !answered;
    one('details',q).open = answered;
    const good = answers[index] === Number(q.dataset.key);
    status.textContent = 'Question ' + (index+1) + ' of ' + questions.length +
      (answered ? (good ? ' · Correct' : ' · Review the answer') + ' · Score ' + score + '/' + answers.length : '');
    next.textContent = index === questions.length - 1 ? 'See result' : 'Next question';
    if (focus) (answered ? next : one('input',q)).focus();
  }
  one('#quiz').onchange = () => { check.disabled = !one('input:checked',questions[index]); };
  check.onclick = () => {
    const picked = one('input:checked', questions[index]);
    if (picked && index === answers.length) { answers.push(Number(picked.value)); draw(true); }
  };
  next.onclick = () => { index++; draw(true); };
  one('[data-reset]').onclick = () => { answers = []; index = 0; draw(true); };
  draw(false);
})();
