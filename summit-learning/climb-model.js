(function(root){
  const model = {
    snapshot(loop, journey, workflow) {
      const steps = loop.sortSteps(journey.steps).map(step => ({...step, complete: loop.isStepComplete(journey, step, workflow), unlocked: loop.isStepUnlocked(journey, step, workflow)}));
      const completed = steps.filter(step => step.complete).length;
      return {steps, completed, total: steps.length, percent: steps.length ? Math.round(completed / steps.length * 100) : 0, next: steps.find(step => !step.complete && step.unlocked) || null, finished: steps.length > 0 && completed === steps.length};
    },
    launch(href, base, journey) {
      const root = new URL(base), url = new URL(href, root);
      if (!['http:', 'https:'].includes(url.protocol) || url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) throw Error('Lesson link is outside ByteCast.');
      url.searchParams.set('from', 'summit'); url.searchParams.set('summitJourney', journey);
      return url.href;
    },
    validateStorage(storage, id) {
      for (const key of ['bytecast.workflow.v1', 'bytecast.workflow.v2', 'bytecast.workflow.v2.' + id, 'bytecast.badges.v1']) {
        const raw = storage.getItem(key); if (raw === null) continue;
        let value; try { value = JSON.parse(raw); } catch { throw Error('Saved ByteCast progress needs recovery. It has not been overwritten.'); }
        if (!value || typeof value !== 'object' || (key.includes('badges') ? !Array.isArray(value) : Array.isArray(value)) || (key.includes('workflow.v2') && (!value.steps || typeof value.steps !== 'object' || Array.isArray(value.steps)))) throw Error('Saved ByteCast progress has an unsupported format. It has not been overwritten.');
      }
    }
  };
  if (typeof module !== 'undefined') module.exports = model;
  else root.SummitClimb = model;
})(typeof window !== 'undefined' ? window : globalThis);
