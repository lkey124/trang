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
  document.body.append(curtain);
  const styles = ['stripes','tiles','ripples','ribbons','pinwheel','steps'];
  const bagKey = 'hoi-do:motion-bag';
  function choose() {
    let state;
    try { state = JSON.parse(sessionStorage.getItem(bagKey)); } catch {}
    let bag = Array.isArray(state?.bag) ? state.bag.filter(s=>styles.includes(s)) : [];
    if (!bag.length) bag = styles.slice();
    const allowed = bag.filter(s=>s!==state?.last);
    const pool = allowed.length ? allowed : bag;
    const type = pool[Math.floor(Math.random()*pool.length)];
    try {
      sessionStorage.setItem(bagKey,JSON.stringify({bag:bag.filter(s=>s!==type),last:type}));
    } catch {}
    return type;
  }
  function paint(type,arrive) {
    curtain.replaceChildren();
    curtain.className = type + (arrive ? ' arrive' : '');
    const add = (delay, background, style={}) => {
      const piece = document.createElement('i');
      piece.style.setProperty('--delay',Math.round(delay)+'ms');
      Object.assign(piece.style,{background},style);
      curtain.append(piece);
      return piece;
    };
    const colors = ['#ed2478','#ffdb12','#4eb85e','#82bbe9','#e68bb9','#fffbe4'];
    const stripe = 'repeating-linear-gradient(90deg,#fffbe4 0 15px,#ec2078 15px 30px,#fffbe4 30px 45px,#80b9e5 45px 60px,#fffbe4 60px 75px,#50b858 75px 90px,#fffbe4 90px 105px,#ffdb12 105px 120px)';
    if(type==='stripes'){
      const cols = Math.min(38,Math.max(14,Math.round(innerWidth/44)));
      for(let n=0;n<cols;n++){
        const piece=add(145*n/(cols-1),'');
        piece.style.setProperty('--top',palette[n%10]);
        piece.style.setProperty('--bottom',palette[(n+4)%10]);
      }
    } else if(type==='tiles'){
      const cols=innerWidth<680?5:10;
      const rows=Math.min(12,Math.max(4,Math.round(cols*innerHeight/innerWidth)));
      curtain.style.setProperty('--cols',cols);
      curtain.style.setProperty('--rows',rows);
      for(let y=0;y<rows;y++) for(let x=0;x<cols;x++){
        const dist=Math.hypot((2*x+1)/cols-1,(2*y+1)/rows-1);
        add(106*dist,(x+y)%2?colors[(x+2*y)%5]:colors[5]);
      }
    } else if(type==='ripples'){
      for(let n=0;n<6;n++){
        const size=(152-n*25)+'vmax';
        add(n*28,colors[n],{width:size,height:size});
      }
    } else if(type==='ribbons'){
      for(let n=0;n<9;n++){
        add(n*18,n%3===1?stripe:colors[n%5]).style.setProperty('--side',n%2?'101%':'-101%');
      }
    } else if(type==='pinwheel'){
      ['left top','right top','left bottom','right bottom'].forEach((origin,n)=>{
        add([0,45,135,90][n],colors[[0,2,3,4][n]],{transformOrigin:origin});
      });
    } else {
      for(let n=0;n<13;n++){
        add(n*12,n%4===1?stripe:colors[n%5]);
      }
    }
    const label=document.createElement('b');
    if (['tiles','ribbons','ripples'].includes(type)) {
      const icon=document.createElement('img');
      icon.src=({tiles:'i4.png',ribbons:'i7.png',ripples:'i1.png'})[type];
      icon.alt='';
      label.append(icon);
    } else label.textContent='HỒI ĐÓ';
    curtain.append(label);
    curtain.hidden=false;
  }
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
    let next;
    try {
      next = JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
    } catch { return; }
    if (!styles.includes(next?.type) || Date.now()-next.time>12000 || reduced.matches) return;
    paint(next.type,true);
    timer = setTimeout(reset,500);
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
    const type = choose();
    requestAnimationFrame(() => {
      paint(type,false);
      timer = setTimeout(()=>{
        try {sessionStorage.setItem(key,JSON.stringify({type,time:Date.now()}));} catch {}
        location.assign(url.href);
        timer = setTimeout(reset,4500);
      },460);
    });
  });
})();
