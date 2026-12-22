// The page works without this file. It only adds the fun: a camera flash,
// polaroids you can drag around, and emoji thrown from the words.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 75rem)');
  const $ = (q) => document.querySelector(q);
  const portrait = $('.portrait');
  const rand = (a, b) => a + Math.random() * (b - a);

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    n.className = cls;
    if (text) n.textContent = text;
    n.setAttribute('aria-hidden', 'true');
    return n;
  };

  function burst(x, y, set) {
    const count = calm.matches ? 3 : 14;
    for (let i = 0; i < count; i++) {
      const s = el('span', 'spark', set[i % set.length]);
      document.body.append(s);
      const angle = rand(-Math.PI, 0);
      const reach = rand(60, 170);
      const dx = Math.cos(angle) * reach;
      const dy = Math.sin(angle) * reach;
      const at = (px, py, r, k) => `translate(${x + px - 14}px, ${y + py - 14}px) rotate(${r}deg) scale(${k})`;
      const frames = calm.matches
        ? [{ transform: at((i - 1) * 34, -44, 0, 1), opacity: 1 }, { transform: at((i - 1) * 34, -44, 0, 1), opacity: 0 }]
        : [
            { transform: at(0, 0, 0, 0.3), opacity: 1 },
            { transform: at(dx, dy, rand(-60, 60), 1.1), opacity: 1, offset: 0.4, easing: 'cubic-bezier(0.4, 0, 1, 1)' },
            { opacity: 1, offset: 0.8 },
            { transform: at(dx * 1.25, dy + 190, rand(-160, 160), 0.8), opacity: 0 },
          ];
      s.animate(frames, { duration: rand(1300, 1900), easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }).finished.finally(() => s.remove());
    }
  }

  // The photos, in the order they come out of the phone. Add one: a square picture in
  // images/prints/ and a line here. Keep captions to about 14 characters.
  const photos = [
    ['lakeside', 'Hey there 👋'],
    ['sunset', 'Dream High 🌙'],
    ['stage', 'On stage 🎤'],
    ['view', 'What a view 😍'],
    ['selfie', 'Work Hard 💪'],
    ['shore', 'Explore more 🧭'],
    ['fresh-air', 'Fresh air 🍃'],
  ];
  const fetchPhoto = (i) => {
    const img = new Image();
    img.src = `images/prints/${photos[i % photos.length][0]}.webp`;
    img.alt = '';
    return img;
  };

  // Where prints land on a wide screen: side, then how far across and down the free
  // sky on that side they sit (0 to 1), then the tilt. They never cover words or links.
  const slots = [['left', 0.5, 0.06, -6], ['right', 0.6, 0.92, 6], ['left', 0.25, 0.94, 5], ['right', 0.35, 0.1, -4], ['left', 0.95, 0.5, 3], ['right', 0, 0.55, -3]];
  const box = (q) => $(q).getBoundingClientRect();
  const words = (q) => { const r = document.createRange(); r.selectNodeContents($(q)); return r.getBoundingClientRect(); };
  function land([side, across, down, r], w, h) {
    const gap = 12;
    const turn = Math.abs(r) * Math.PI / 180;
    const bw = w * Math.cos(turn) + h * Math.sin(turn); // the room a tilted print needs
    const bh = h * Math.cos(turn) + w * Math.sin(turn);
    const name = box('.name');
    let [x0, x1, y0, y1] = [gap, innerWidth - gap, gap, box('.tiles').top - gap];
    if (side === 'left') {
      x1 = Math.min(words('.name span').left, box('.hint').left, box('.note-dream').left) - gap;
    } else {
      const past = Math.max(words('.name span:last-child').right, box('.note-research').right) + gap;
      if (x1 - past >= bw) x0 = past; // a whole column is free beside the name
      else if (down < 0.5) { x0 = box('.note-work').right + gap; y1 = name.top - gap; }
      else { x0 = box('.note-research').right + gap; y0 = name.bottom + gap; }
    }
    const spot = (from, to, size, t) => from + size / 2 + t * Math.max(0, to - from - size);
    return { x: spot(x0, x1, bw, across) - w / 2, y: spot(y0, y1, bh, down) - h / 2, r };
  }
  const prints = [];
  let taken = 0;
  let busy = false;

  const pose = (p) => `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg)`;

  function leave(p) {
    if (p.gone) return;
    p.gone = true;
    const end = calm.matches ? pose(p) : `translate(${p.x + rand(-60, 60)}px, ${innerHeight + 80}px) rotate(${p.r + 40}deg)`;
    p.node.animate([{ transform: pose(p), opacity: 1 }, { transform: end, opacity: 0 }], { duration: 520, easing: 'cubic-bezier(0.7, 0, 0.84, 0)', fill: 'forwards' }).finished.finally(() => p.node.remove());
  }

  function drag(p) {
    let from = null;
    p.node.addEventListener('pointerdown', (e) => {
      from = { x: e.clientX - p.x, y: e.clientY - p.y, sx: e.clientX, sy: e.clientY };
      p.node.setPointerCapture(e.pointerId);
      p.node.getAnimations().forEach((a) => a.cancel());
      document.body.append(p.node); // bring to front
    });
    p.node.addEventListener('pointermove', (e) => {
      if (!from) return;
      p.slot = null; // moved by hand: leave it where they put it
      p.x = Math.min(innerWidth - 60, Math.max(60 - p.node.offsetWidth, e.clientX - from.x));
      p.y = Math.min(innerHeight - 60, Math.max(0, e.clientY - from.y));
      p.node.style.transform = pose(p);
    });
    const drop = (e) => {
      const tap = from && Math.hypot(e.clientX - from.sx, e.clientY - from.sy) < 6;
      from = null;
      if (tap && !wide.matches) leave(p);
    };
    p.node.addEventListener('pointerup', drop);
    p.node.addEventListener('pointercancel', () => { from = null; });
  }

  function snap(quiet) {
    if (busy && quiet !== true) return;
    busy = true;
    setTimeout(() => { busy = false; }, 700); // never more than one flash at a time

    if (!calm.matches && quiet !== true) {
      const f = el('div', 'flash');
      document.body.append(f);
      f.animate([{ opacity: 0 }, { opacity: 0.8, offset: 0.18 }, { opacity: 0 }], { duration: 380, easing: 'ease-out' }).finished.finally(() => f.remove());
    }

    const node = el('div', 'print');
    const photo = el('div', 'print-photo');
    photo.append(fetchPhoto(taken));
    node.append(photo, el('p', '', photos[taken % photos.length][1]));
    document.body.append(node);

    const him = portrait.getBoundingClientRect();
    const w = node.offsetWidth;
    const h = node.offsetHeight;
    const start = { x: him.left + him.width * 0.6 - w / 2, y: him.top + him.height * 0.22 - h / 2, r: 0 };
    const p = { node, gone: false };
    if (wide.matches) {
      p.slot = slots[taken % slots.length];
      Object.assign(p, land(p.slot, w, h));
      prints.push(p);
      if (prints.length > slots.length) leave(prints.shift());
    } else {
      Object.assign(p, { x: (innerWidth - w) / 2, y: Math.max(12, Math.min(box('.tiles').top - h - 18, him.top + him.height * 0.45 - h / 2)), r: taken % 2 ? 5 : -5 });
      prints.splice(0).forEach(leave);
      prints.push(p);
      setTimeout(() => leave(p), 3400); // long enough to look at
    }
    node.style.transform = pose(p);
    if (calm.matches) node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
    else node.animate([{ transform: `${pose(start)} scale(0.2)`, opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: `${pose(p)} scale(1)`, opacity: 1 }], { duration: 720, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
    drag(p);
    taken++;
    fetchPhoto(taken); // so the next one is ready before the next tap
  }

  // A wide screen starts with four prints already down, so the sky is never empty.
  // Wait for the fonts and pictures: the landing spots are measured from the words.
  addEventListener('load', () => document.fonts.ready.then(() => {
    if (!wide.matches) { fetchPhoto(0); return; }
    for (let i = 0; i < 4; i++) setTimeout(() => snap(true), i * 180);
  }));

  addEventListener('resize', () => {
    if (!wide.matches) { prints.splice(0).forEach(leave); return; }
    prints.forEach((p) => {
      if (!p.slot) return;
      Object.assign(p, land(p.slot, p.node.offsetWidth, p.node.offsetHeight));
      p.node.style.transform = pose(p);
    });
  });

  $('.shutter').addEventListener('click', snap);
  $('[data-snap]').addEventListener('click', snap);
  document.querySelectorAll('[data-burst]').forEach((b) =>
    b.addEventListener('click', () => {
      const r = b.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, b.dataset.burst.split(' '));
    }));
})();
