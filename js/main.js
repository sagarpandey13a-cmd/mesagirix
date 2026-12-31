(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const clamp = v => Math.max(0, Math.min(1, v));

  /* navigation */
  function nav() {
    const top = $('.top'), btn = $('.burger'), menu = $('.nav');
    const set = open => {
      menu.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open);
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) top.classList.remove('solid'); else top.classList.toggle('solid', scrollY > 30);
    };
    btn.addEventListener('click', () => set(!menu.classList.contains('open')));
    menu.addEventListener('click', e => e.target.closest('a') && set(false));
    addEventListener('keydown', e => e.key === 'Escape' && menu.classList.contains('open') && (set(false), btn.focus()));
    let last = 0;
    addEventListener('scroll', () => {
      const y = scrollY;
      top.classList.toggle('solid', y > 30);
      top.classList.toggle('hide', y > 500 && y > last && !menu.classList.contains('open'));
      last = y;
    }, { passive: true });
  }

  /* scroll reveals, manifesto, strands, parallax */
  function scroll() {
    const items = $$('.rv');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(list => list.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      }), { threshold: 0.12 });
      items.forEach(i => io.observe(i));
    } else items.forEach(i => i.classList.add('in'));

    const say = $('.say');
    let words = [];
    if (say) {
      say.innerHTML = say.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
      words = $$('span', say);
    }
    const strands = $('.strands'), figs = $$('.case figure');
    const update = () => {
      const h = innerHeight;
      if (say) {
        const r = say.getBoundingClientRect();
        const n = clamp((h * 0.85 - r.top) / (r.height + h * 0.25)) * words.length;
        words.forEach((w, i) => w.classList.toggle('on', i < n));
      }
      if (strands && !still) strands.style.setProperty('--draw', clamp((h * 0.95 - strands.getBoundingClientRect().top) / (h * 0.6)));
      if (!still) figs.forEach(f => {
        const r = f.getBoundingClientRect();
        f.style.setProperty('--shift', `${((r.top + r.height / 2 - h / 2) / h * -22).toFixed(1)}px`);
      });
    };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  }

  /* magnetic buttons */
  function magnet() {
    if (!fine || still) return;
    $$('.btn').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--x', `${(e.clientX - r.left - r.width / 2) * 0.16}px`);
        b.style.setProperty('--y', `${(e.clientY - r.top - r.height / 2) * 0.24}px`);
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--x', '0px'); b.style.setProperty('--y', '0px'); });
    });
  }

  /* hero: an extruded M drawn on canvas, no libraries */
  function monolith() {
    const c = $('#monolith');
    if (!c) return;
    const g = c.getContext('2d');
    const shape = [[-1,-.82],[-1,.82],[-.57,.82],[0,.14],[.57,.82],[1,.82],[1,-.82],[.6,-.82],[.6,.2],[0,-.5],[-.6,.2],[-.6,-.82]];
    const depth = 0.34;
    let W, H, S, cx, cy, mx = 0, my = 0, tx = 0, ty = 0, raf = 0, seen = true;
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2), r = c.getBoundingClientRect();
      W = r.width; H = r.height; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
      const small = W < 700;
      S = Math.min(W * (small ? 0.34 : 0.21), H * (small ? 0.18 : 0.22));
      cx = W * 0.5; cy = H * (small ? 0.3 : 0.37);
    };
    const project = (x, y, z, a, b) => {
      const X = x * Math.cos(a) + z * Math.sin(a), Z = -x * Math.sin(a) + z * Math.cos(a);
      const Y = y * Math.cos(b) - Z * Math.sin(b), Z2 = y * Math.sin(b) + Z * Math.cos(b);
      const k = 4.2 / (4.2 + Z2);
      return [cx + X * S * k, cy - Y * S * k, Z2];
    };
    const path = p => { g.beginPath(); p.forEach((v, i) => i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); g.closePath(); };
    const draw = t => {
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      const a = Math.sin(t * 0.00034) * 0.5 + mx * 0.55, b = Math.sin(t * 0.00025) * 0.08 - 0.06 + my * 0.3;
      g.clearRect(0, 0, W, H);
      const glow = g.createRadialGradient(cx, cy, 0, cx, cy, S * 2.4);
      glow.addColorStop(0, 'rgba(139,123,255,.24)'); glow.addColorStop(1, 'rgba(139,123,255,0)');
      g.fillStyle = glow; g.fillRect(0, 0, W, H);
      /* five paths meeting behind the mark: five disciplines, one direction */
      g.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const y = H * (0.08 + i * 0.13);
        g.strokeStyle = 'rgba(238,236,228,.13)';
        g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(cx * 0.55, y, cx * 0.6, cy, cx, cy); g.stroke();
        const u = (t * 0.00011 + i * 0.21) % 1, v = 1 - u;
        const px = 3 * v * u * u * cx * 0.6 + 3 * v * v * u * cx * 0.55 + u * u * u * cx;
        const py = v * v * v * y + 3 * v * v * u * y + 3 * v * u * u * cy + u * u * u * cy;
        g.fillStyle = '#cdf564'; g.fillRect(px - 2, py - 2, 4, 4);
      }
      for (let n = 4; n >= 1; n--) {
        path(shape.map(p => project(p[0], p[1], depth + n * 0.32, a, b)));
        g.strokeStyle = `rgba(139,123,255,${0.34 - n * 0.065})`; g.stroke();
      }
      const front = shape.map(p => project(p[0], p[1], -depth, a, b));
      const back = shape.map(p => project(p[0], p[1], depth, a, b));
      const sides = shape.map((p, i) => {
        const j = (i + 1) % shape.length;
        const q = [front[i], front[j], back[j], back[i]];
        const dx = shape[j][0] - p[0], dy = shape[j][1] - p[1], len = Math.hypot(dx, dy);
        const nx = -dy / len, ny = dx / len;
        return { q, z: q.reduce((s, v) => s + v[2], 0) / 4, lit: clamp(0.5 - nx * Math.cos(a) * 0.35 + ny * 0.55 - Math.sin(a) * nx * 0.3) };
      });
      sides.sort((p, q) => q.z - p.z).forEach(s => {
        const l = s.lit;
        path(s.q);
        g.fillStyle = `rgb(${22 + l * l * 190},${18 + l * l * 215},${46 + l * 110 - l * l * 55})`;
        g.fill(); g.strokeStyle = g.fillStyle; g.stroke();
      });
      const x0 = cx - S * 1.3 + a * S * 1.4;
      const face = g.createLinearGradient(x0, cy - S, x0 + S * 2.6, cy + S);
      [[0,'#2a2932'],[.22,'#c8cad2'],[.34,'#f7f6f0'],[.46,'#6d6b80'],[.64,'#1b1a22'],[.82,'#8b7bff'],[1,'#e9fbb0']].forEach(s => face.addColorStop(s[0], s[1]));
      path(front); g.fillStyle = face; g.fill();
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.2; g.stroke();
    };
    const loop = t => { draw(t); raf = seen && !document.hidden ? requestAnimationFrame(loop) : 0; };
    const start = () => { if (!still && !raf && seen) raf = requestAnimationFrame(loop); };
    size(); draw(1400);
    addEventListener('resize', () => { size(); draw(performance.now()); });
    if (still) return;
    if (fine) addEventListener('pointermove', e => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });
    new IntersectionObserver(e => { seen = e[0].isIntersecting; start(); }).observe(c);
    document.addEventListener('visibilitychange', start);
    start();
  }

  /* contact: the address lives in js/contact.js; the form writes a mail in the visitor's own app */
  function contact() {
    const to = (window.MESAGIRIX_MAIL || '').trim();
    const form = $('#brief');
    if (to) $$('[data-mail]').forEach(a => {
      a.href = `mailto:${to}`;
      a.textContent = to;
    });
    if (!form) return;
    const send = $('button[type=submit]', form);
    if (!to) {
      send.disabled = true;
      send.firstChild.textContent = 'Email is being set up';
    }
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!to) return;
      const d = new FormData(form);
      const body = `Hello MESAGIRIX,\n\nName: ${d.get('name') || ''}\nI need help with: ${d.getAll('need').join(', ') || 'Not sure yet'}\n\n${d.get('about') || ''}`;
      location.href = `mailto:${to}?subject=${encodeURIComponent('Project enquiry')}&body=${encodeURIComponent(body)}`;
    });
  }


  /* Service worlds: activate the focused chapter and add restrained pointer depth. */
  function serviceWorlds() {
    const cards = $('.service-card');
    if (!cards.length) return;
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => entries.forEach(entry => {
        entry.target.classList.toggle('is-active', entry.isIntersecting);
      }), { rootMargin: '-18% 0px -18% 0px', threshold: 0.08 });
      cards.forEach(card => io.observe(card));
    } else cards.forEach(card => card.classList.add('is-active'));
    if (fine && !still) cards.forEach(card => {
      const art = $('.service-art', card);
      if (!art) return;
      let frame = 0, px = 0, py = 0;
      art.addEventListener('pointermove', e => {
        const r = art.getBoundingClientRect();
        px = ((e.clientX - r.left) / r.width - .5) * 7;
        py = ((e.clientY - r.top) / r.height - .5) * -6;
        if (frame) return;
        frame = requestAnimationFrame(() => {
          art.style.transform = 'perspective(1000px) rotateX(' + py + 'deg) rotateY(' + px + 'deg)';
          frame = 0;
        });
      });
      art.addEventListener('pointerleave', () => { art.style.transform = ''; });
    });
  }

  nav(); scroll(); magnet(); monolith(); serviceWorlds(); contact();
  $$('[data-year]').forEach(e => e.textContent = new Date().getFullYear());
})();
