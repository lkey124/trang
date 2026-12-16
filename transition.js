// Hiệu ứng chuyển trang mượt 60fps giữa 11 trang tĩnh của Hồi Đó.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'hoi-do:destination';
  const palette = [
    '#ec2078', '#ffdb12', '#ec2078', '#80b9e5', '#50b858',
    '#50b858', '#ffdb12', '#e48cb9', '#e48cb9', '#50b858'
  ];
  const curtain = document.createElement('div');
  curtain.id = 'hoi-curtain';
  curtain.hidden = true;
  curtain.setAttribute('aria-hidden', 'true');
  document.body.append(curtain);

  const styles = ['stripes', 'tiles', 'ripples', 'ribbons', 'pinwheel', 'steps'];
  const bagKey = 'hoi-do:motion-bag';

  function choose() {
    let state;
    try { state = JSON.parse(sessionStorage.getItem(bagKey)); } catch {}
    let bag = Array.isArray(state?.bag) ? state.bag.filter(s => styles.includes(s)) : [];
    if (!bag.length) bag = styles.slice();
    const allowed = bag.filter(s => s !== state?.last);
    const pool = allowed.length ? allowed : bag;
    const type = pool[Math.floor(Math.random() * pool.length)];
    try {
      sessionStorage.setItem(bagKey, JSON.stringify({ bag: bag.filter(s => s !== type), last: type }));
    } catch {}
    return type;
  }

  function paint(type, mode) {
    curtain.replaceChildren();
    curtain.className = type + (mode ? ' ' + mode : '');
    const pieces = [];
    let maxDelay = 0;

    const add = (delay, background, style = {}) => {
      const d = Math.round(delay);
      if (d > maxDelay) maxDelay = d;
      const piece = document.createElement('i');
      piece.style.setProperty('--delay', d + 'ms');
      Object.assign(piece.style, { background }, style);
      curtain.append(piece);
      pieces.push({ el: piece, d });
      return piece;
    };

    const colors = ['#ed2478', '#ffdb12', '#4eb85e', '#82bbe9', '#e68bb9', '#fffbe4'];
    const stripe = 'repeating-linear-gradient(90deg,#fffbe4 0 15px,#ec2078 15px 30px,#fffbe4 30px 45px,#80b9e5 45px 60px,#fffbe4 60px 75px,#50b858 75px 90px,#fffbe4 90px 105px,#ffdb12 105px 120px)';

    if (type === 'stripes') {
      const cols = Math.min(28, Math.max(12, Math.round(innerWidth / 54)));
      for (let n = 0; n < cols; n++) {
        const piece = add((130 * n) / (cols - 1), '');
        piece.style.setProperty('--top', palette[n % 10]);
        piece.style.setProperty('--bottom', palette[(n + 4) % 10]);
      }
    } else if (type === 'tiles') {
      const cols = innerWidth < 680 ? 4 : 8;
      const rows = Math.min(6, Math.max(4, Math.round((cols * innerHeight) / innerWidth)));
      curtain.style.setProperty('--cols', cols);
      curtain.style.setProperty('--rows', rows);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const dist = Math.hypot((2 * x + 1) / cols - 1, (2 * y + 1) / rows - 1);
          add(95 * dist, (x + y) % 2 ? colors[(x + 2 * y) % 5] : colors[5]);
        }
      }
    } else if (type === 'ripples') {
      for (let n = 0; n < 6; n++) {
        const size = (152 - n * 25) + 'vmax';
        add(n * 24, colors[n], { width: size, height: size });
      }
    } else if (type === 'ribbons') {
      for (let n = 0; n < 8; n++) {
        add(n * 16, n % 3 === 1 ? stripe : colors[n % 5]).style.setProperty('--side', n % 2 ? '101%' : '-101%');
      }
    } else if (type === 'pinwheel') {
      ['left top', 'right top', 'left bottom', 'right bottom'].forEach((origin, n) => {
        add([0, 42, 126, 84][n], colors[[0, 2, 3, 4][n]], { transformOrigin: origin });
      });
    } else {
      for (let n = 0; n < 11; n++) {
        add(n * 12, n % 4 === 1 ? stripe : colors[n % 5]);
      }
    }

    // Tính độ trễ chiều mở màn (--rdelay) chuẩn xác từ 0ms để không có khoảng đứng khựng
    for (const { el, d } of pieces) {
      const rd = type === 'stripes' ? d : Math.max(0, maxDelay - d);
      el.style.setProperty('--rdelay', rd + 'ms');
    }

    const label = document.createElement('b');
    if (['tiles', 'ribbons', 'ripples'].includes(type)) {
      const icon = document.createElement('img');
      icon.src = ({ tiles: 'i4.png', ribbons: 'i7.png', ripples: 'i1.png' })[type];
      icon.alt = '';
      icon.decoding = 'sync';
      label.append(icon);
    } else {
      label.textContent = 'HỒI ĐÓ';
    }
    curtain.append(label);
    curtain.hidden = false;
    return maxDelay;
  }

  let leaving = false;
  let timer;
  const page = url => url.pathname.replace(/(?:index\.html)?\/?$/, '').replace(/\.html$/, '');

  function reset() {
    clearTimeout(timer);
    leaving = false;
    curtain.hidden = true;
    curtain.className = '';
    curtain.replaceChildren();
  }

  function revealAfterReady(type) {
    // 1. Vẽ màn che tĩnh ngay lập tức để che quá trình dựng DOM của trang mới
    const maxDelay = paint(type, 'hold');

    const startUncover = () => {
      // Đợi 2 nhịp khung hình để trình duyệt hoàn tất layout & paint bên dưới tấm rèm
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (curtain.hidden) return;
          // Đồng bộ lại hiệu ứng nảy tiêu đề trang mới ngay lúc rèm bắt đầu mở
          const heroTarget = document.querySelector('.lead h1, .intro');
          if (heroTarget) {
            heroTarget.style.animation = 'none';
            void heroTarget.offsetWidth;
            heroTarget.style.animation = '';
          }

          curtain.classList.remove('hold');
          curtain.classList.add('arrive');

          const totalMs = maxDelay + 340;
          if (typeof curtain.getAnimations === 'function') {
            const anims = curtain.getAnimations({ subtree: true });
            if (anims.length) {
              Promise.allSettled(anims.map(a => a.finished)).then(() => {
                if (curtain.classList.contains('arrive')) reset();
              });
            }
          }
          timer = setTimeout(reset, totalMs + 80);
        });
      });
    };

    const waitFontsAndStart = () => {
      if (document.fonts && document.fonts.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise(r => setTimeout(r, 90))
        ]).then(startUncover);
      } else {
        startUncover();
      }
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', waitFontsAndStart, { once: true });
    } else {
      waitFontsAndStart();
    }
  }

  function enter() {
    reset();
    let next;
    try {
      next = JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
    } catch { return; }
    if (!styles.includes(next?.type) || Date.now() - next.time > 12000 || reduced.matches) return;
    revealAfterReady(next.type);
  }

  enter();
  window.addEventListener('pageshow', e => { if (e.persisted) enter(); });

  // Tải sẵn 3 icon nhỏ lúc trình duyệt rảnh để hiện tức thì ở frame đầu
  const preloadIcons = () => {
    ['i1.png', 'i4.png', 'i7.png'].forEach(src => {
      const img = new Image();
      img.src = src;
    });
  };
  if ('requestIdleCallback' in window) requestIdleCallback(preloadIcons);
  else setTimeout(preloadIcons, 400);

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey ||
        e.shiftKey || e.altKey || a.hasAttribute('download') ||
        (a.target && a.target !== '_self') || reduced.matches) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.protocol !== location.protocol ||
        !/\.html$/.test(url.pathname) || page(url) === page(location)) return;
    e.preventDefault();
    if (leaving) return;
    reset();
    leaving = true;
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    const type = choose();
    const maxDelay = paint(type, '');
    const leaveDuration = maxDelay + 305;
    timer = setTimeout(() => {
      try { sessionStorage.setItem(key, JSON.stringify({ type, time: Date.now() })); } catch {}
      location.assign(url.href);
      timer = setTimeout(reset, 4500);
    }, leaveDuration);
  });
})();
