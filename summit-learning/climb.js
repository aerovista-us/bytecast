(async () => {
  'use strict';
  const loop = window.ByteCastLoop, model = window.SummitClimb, $ = id => document.getElementById(id);
  const el = (tag, text, cls) => { const node = document.createElement(tag); node.textContent = text; if (cls) node.className = cls; return node; };
  let config, journey;
  const base = new URL('../', location.href).href;
  function link(step, text) { const a = el('a', text || step.cta || 'Open checkpoint', 'button'); a.href = model.launch(step.href, base, journey.id); return a; }
  function refresh() {
    try {
      model.validateStorage(localStorage, journey.id);
      const probe = 'summit.storage.probe'; localStorage.setItem(probe, '1'); localStorage.removeItem(probe);
      const wf = loop.ensureWorkflowV2(journey.id);
      const result = loop.ensureJourneyBadges(journey, wf);
      if (result.minted || result.marked) loop.saveWorkflowV2(wf, journey.id);
      const view = model.snapshot(loop, journey, wf);
      $('notice').textContent = 'Progress saved in this browser · lessons record completion · practice stays separate';
      $('journeyTitle').textContent = journey.label; $('journeyDescription').textContent = journey.description;
      $('percent').textContent = view.percent + '%'; $('progress').value = view.percent;
      $('count').textContent = `${view.completed} of ${view.total} checkpoints reached`;
      $('remaining').textContent = `${view.total - view.completed} still ahead`;
      $('mountainStops').replaceChildren(...['Basecamp','Trailhead','Camp 1','Camp 2','Summit'].map((name, index) => el('span', `${view.percent >= index * 25 ? '●' : '○'} ${name}`, `stop ${view.percent >= index * 25 ? 'reached' : ''}`)));
      const next = $('next'); next.replaceChildren(el('small', 'YOUR NEXT STEP'));
      if (view.finished) next.append(el('h2', 'Summit reached'), el('p', 'Your checkpoints are complete. Review your milestones or choose another climb.'));
      else if (view.next) next.append(el('h2', view.next.label), el('p', 'Resume your lesson. Return here to see the next checkpoint.'), link(view.next, 'Continue climbing →'));
      else next.append(el('h2', 'Checkpoint proof needed'), el('p', 'Revisit the completed lessons below to finish their required proof, then refresh your climb.'));
      $('steps').replaceChildren(...view.steps.map((step, index) => {
        const card = el('article', '', `step ${step.complete ? 'complete' : step.id === view.next?.id ? 'current' : ''}`);
        card.append(el('small', `CHECKPOINT ${index + 1} · ${step.complete ? 'COMPLETE' : step.unlocked ? 'READY' : 'LOCKED'}`), el('h3', step.label));
        if (step.complete || step.unlocked) card.append(link(step, step.complete ? 'Review checkpoint' : 'Open checkpoint'));
        else card.append(el('p', 'Complete the earlier checkpoints and their required quiz or submission evidence to unlock.'));
        return card;
      }));
      const badges = journey.badges || [];
      $('badges').replaceChildren(...(badges.length ? badges.map(b => el('article', `${loop.badgeHas(b.id) ? '◆ Earned' : '◇ In progress'} · ${b.label || b.id}`, 'badge')) : [el('p', 'This climb records checkpoints without a separate badge.')]));
    } catch(error) { $('percent').textContent = '—'; $('count').textContent = 'Progress unavailable'; $('progress').removeAttribute('value'); $('badges').replaceChildren(); $('mountainStops').replaceChildren(); $('remaining').textContent = ''; $('notice').textContent = error.message + ' Your existing data is preserved. Practice & journal remains available.'; $('next').replaceChildren(el('h2','Progress unavailable'), el('p','Retry with Refresh progress. No completion is assumed.')); $('steps').replaceChildren(); }
  }
  try {
    if (!loop || !model) throw Error('The ByteCast progress engine could not load.');
    const response = await fetch(new URL('data/journey_steps.json', base)); if (!response.ok) throw Error('Journey list could not load.');
    config = await response.json();
    const selected = new URL(location.href).searchParams.get('journey') || loop.getActiveJourneyId();
    journey = config.journeys.find(j => j.id === selected) || config.journeys.find(j => j.isDefault) || config.journeys[0];
    $('journey').replaceChildren(...config.journeys.map(j => { const o = el('option',j.label); o.value = j.id; return o; }));
    $('journey').value = journey.id; $('journey').disabled = false;
    $('journey').addEventListener('change', () => { journey = config.journeys.find(j => j.id === $('journey').value); const url = new URL(location.href); url.searchParams.set('journey',journey.id); history.replaceState(null,'',url); refresh(); });
    $('refresh').addEventListener('click',refresh); window.addEventListener('focus',refresh); window.addEventListener('pageshow',refresh); window.addEventListener('storage',refresh); refresh();
  } catch(error) { $('percent').textContent = '—'; $('count').textContent = 'Progress unavailable'; $('progress').removeAttribute('value'); $('badges').replaceChildren(); $('mountainStops').replaceChildren(); $('remaining').textContent = ''; $('notice').textContent = error.message + ' Please refresh to retry.'; }
})();
