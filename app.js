(() => {
  const $ = id => document.getElementById(id);
  const cover = $('cover'), btn = $('open'), invite = $('invite'), video = $('sting'), still = $('still');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Guest name travels after the # so it is never sent to the server.
  const readName = () => {
    let n = '';
    try { n = decodeURIComponent(location.hash.slice(1)).replace(/[_+]/g, ' ').trim().slice(0, 70); } catch {}
    $('guest').textContent = n;
  };
  readName();
  addEventListener('hashchange', readName);

  // Word-by-word reveal. Words stay whole so the letters keep joining.
  let i = 0;
  document.querySelectorAll('.words, .rise').forEach(el => {
    if (el.classList.contains('rise')) { el.style.setProperty('--d', `${.75 + i * .035}s`); i += 4; return; }
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, k) => {
      const s = document.createElement('span');
      s.textContent = w;
      s.style.setProperty('--d', `${(.75 + i++ * .035).toFixed(3)}s`);
      el.append(k ? ' ' : '', s);
    });
  });

  // Logo film, or the finished logo when a phone blocks autoplay.
  const showStill = () => { if (!video.classList.contains('on')) still.classList.add('on'); };
  if (calm) { video.removeAttribute('autoplay'); video.pause(); showStill(); }
  else {
    const started = () => { if (!still.classList.contains('on')) video.classList.add('on'); };
    video.addEventListener('timeupdate', started, { once: true });
    video.addEventListener('error', showStill);
    video.play()?.catch(showStill);
    setTimeout(showStill, 1800);
  }

  // Cut the cover along a stepped seam that passes behind the button.
  function cut() {
    const W = cover.clientWidth, H = cover.clientHeight, b = btn.getBoundingClientRect();
    const c = W / 2, y = b.top + b.height / 2, h = 27, r = 27, a = y - h, z = y + h;
    const right = `Q${c},${z} ${c},${z - r}`, left = `Q${c},${a} ${c - r},${a}`;
    const top = `path("M0,0H${W}V${z}H${c + r}${right}V${a + r}${left}H0Z")`;
    const bottom = `path("M0,${H}H${W}V${z}H${c + r}${right}V${a + r}${left}H0Z")`;
    const set = (sel, v) => { const s = cover.querySelector(sel).style; s.webkitClipPath = v; s.clipPath = v; };
    set('.top .sheet', top); set('.bottom .sheet', bottom);
    cover.querySelector('.top .sheet').style.background = 'var(--paper)';
    cover.querySelectorAll('.edge').forEach(e => {
      const [p, q] = e.children;
      p.setAttribute('d', `M${c},${y}V${z - r}Q${c},${z} ${c + r},${z}H${W}`);
      q.setAttribute('d', `M${c},${y}V${a + r}Q${c},${a} ${c - r},${a}H0`);
    });
  }

  let opened = false;
  function open() {
    if (opened) return;
    opened = true;
    cut();
    cover.getBoundingClientRect();
    cover.classList.add('opening');
    document.body.classList.add('opened');
    invite.inert = false;
    dust();
    setTimeout(() => {
      cover.classList.add('gone');
      video.pause();
      document.body.classList.remove('closed');
      watch();
    }, calm ? 60 : 1500);
  }
  cover.addEventListener('click', open);

  function watch() {
    const els = document.querySelectorAll('.see');
    if (!('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('in'));
    const io = new IntersectionObserver(list => {
      let n = 0;
      list.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.style.setProperty('--d', `${n++ * .1}s`);
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -5% 0px' });
    els.forEach(e => io.observe(e));
  }

  // Gold and silver filings drifting through the light.
  function dust() {
    if (calm) return;
    const cv = $('dust'), g = cv.getContext('2d'), d = Math.min(devicePixelRatio || 1, 2);
    let W, H, on = true;
    const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
    size(); addEventListener('resize', size);
    const bits = Array.from({ length: 46 }, (_, k) => ({
      x: Math.random() * W, y: Math.random() * H, s: .7 + Math.random() * 2, v: 5 + Math.random() * 13,
      p: Math.random() * 7, w: 1 + Math.random() * 2.4, c: k % 4 ? '255,214,140' : '236,238,242'
    }));
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(tick); } }).observe(cv);
    let last = performance.now(); const t0 = last;
    function tick(t) {
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      const fade = Math.min(1, (t - t0) / 1800);
      g.clearRect(0, 0, W, H);
      for (const b of bits) {
        b.y -= b.v * dt; b.x += Math.sin(t / 1400 + b.p) * 7 * dt;
        if (b.y < -5) { b.y = H + 5; b.x = Math.random() * W; }
        const flip = Math.sin(t / 1000 * b.w + b.p);
        g.fillStyle = `rgba(${b.c},${(.25 + .7 * Math.abs(flip)) * fade})`;
        g.beginPath(); g.ellipse(b.x, b.y, b.s, Math.max(.25, b.s * Math.abs(flip)), b.p, 0, 7); g.fill();
      }
      if (on) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
})();
