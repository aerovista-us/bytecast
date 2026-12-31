(() => {
  const script = document.currentScript;
  const query = new URL(location.href).searchParams;
  if (query.get('from') !== 'summit' || !script) return;
  const journey = query.get('summitJourney') || 'p1_golden_path';
  if (!/^[a-z0-9_-]{1,100}$/i.test(journey)) return;
  const url = new URL('../../summit-learning/index.html', script.src);
  url.searchParams.set('journey', journey);
  const a = document.createElement('a'); a.href = url.href; a.textContent = '△ Return to my climb';
  a.style.cssText = 'position:fixed;bottom:16px;left:16px;z-index:10000;padding:14px 20px;border:1px solid #f5c66d;border-radius:12px;background:#102c3d;color:#ffe2a3;font:600 15px system-ui;text-decoration:none;box-shadow:0 4px 20px #0008';
  document.body.append(a);
})();
