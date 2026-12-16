// Shared transition for the eleven static pages.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'hoi-do:destination';
  const palette = ['#ec2078','#ffdb12','#ec2078','#80b9e5','#50b858',
    '#50b858','#ffdb12','#e48cb9','#e48cb9','#50b858'];
  const curtain = document.createElement('div');
  curtain.id = 'hoi-curtain';
  curtain.hidden = true;
  curtain.setAttribute('aria-hidden','true');
  const cols = Math.min(38,Math.max(14,Math.round(innerWidth/44)));
  for (let n=0; n<cols; n++) {
    const strip = document.createElement('i');
    strip.style.setProperty('--top',palette[n%palette.length]);
    strip.style.setProperty('--bottom',palette[(n+4)%palette.length]);
    strip.style.setProperty('--delay',Math.round(146*n/(cols-1))+'ms');
    curtain.append(strip);
  }
  const name = document.createElement('b');
  name.textContent = 'HỒI ĐÓ';
  curtain.append(name);
  document.body.append(curtain);
  let leaving = false, timer;
  const page = url => url.pathname.replace(/(?:index\.html)?\/?$/, '').replace(/\.html$/, '');
  function reset() {
    clearTimeout(timer);
    leaving = false;
    curtain.hidden = true;
    curtain.classList.remove('arrive');
  }
  function enter() {
    reset();
    let time;
    try {
      time = Number(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
    } catch { return; }
    if (!time || Date.now()-time>12000 || reduced.matches) return;
    curtain.classList.add('arrive');
    curtain.hidden = false;
    timer = setTimeout(reset,590);
  }
  enter();
  window.addEventListener('pageshow',e=>{ if(e.persisted) enter(); });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button!==0 || e.ctrlKey || e.metaKey ||
        e.shiftKey || e.altKey || a.hasAttribute('download') ||
        (a.target && a.target!=='_self') || reduced.matches) return;
    const url = new URL(a.href, location.href);
    if (url.origin!==location.origin || url.protocol!==location.protocol ||
        !/\.html$/.test(url.pathname) || page(url)===page(location)) return;
    e.preventDefault();
    if (leaving) return;
    reset();
    leaving = true;
    document.querySelectorAll('dialog[open]').forEach(d=>d.close());
    curtain.hidden = false;
    timer = setTimeout(()=>{
      try {sessionStorage.setItem(key,String(Date.now()));} catch {}
      location.assign(url.href);
      timer = setTimeout(reset,4500);
    },480);
  });
})();
