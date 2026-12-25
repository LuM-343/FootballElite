/* ===== AMBIENTE NAVIDEÑO TEMPORAL (24 DIC - 2 ENE) ===== */
(() => {
  'use strict';

  const today = new Date();
  const month = today.getMonth();
  const day = today.getDate();
  const isHoliday = (month === 11 && day >= 24) || (month === 0 && day <= 2);
  if (!isHoliday) return;

  document.body.classList.add('fe-holiday');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const layer = document.createElement('div');
  layer.className = 'fe-holiday-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);

  /* Nieve */
  const snow = document.createElement('div');
  snow.className = 'fe-snow';
  if (!reduceMotion) {
    const count = window.innerWidth < 720 ? 32 : 56;
    for (let i = 0; i < count; i++) {
      const flake = document.createElement('i');
      const size = (Math.random() * 4.2 + 1.4).toFixed(2);
      const duration = (Math.random() * 11 + 9).toFixed(2);
      const delay = (Math.random() * duration).toFixed(2);
      const drift = Math.round((Math.random() - 0.5) * 120);
      flake.style.cssText =
        `left:${(Math.random() * 100).toFixed(2)}%;` +
        `width:${size}px;height:${size}px;` +
        `opacity:${(Math.random() * 0.45 + 0.4).toFixed(2)};` +
        `animation-duration:${duration}s;animation-delay:-${delay}s;` +
        `--fe-snow-drift:${drift}px;`;
      snow.appendChild(flake);
    }
  }
  layer.appendChild(snow);

  /* Guirnalda de luces */
  const garland = document.createElement('div');
  garland.className = 'fe-garland';
  layer.appendChild(garland);

  const COLORS = ['#ff4d5a', '#ffd166', '#4ade80', '#60a5fa', '#ff8fab', '#f97316'];

  function layoutGarland() {
    const w = Math.max(320, window.innerWidth);
    const count = Math.max(4, Math.round(w / 150));
    const step = w / count;
    const top = 4;
    const low = 38;
    let path = `M0 ${top}`;
    let bulbs = '';

    for (let i = 0; i < count; i++) {
      const x0 = i * step;
      const x1 = (i + 1) * step;
      const mid = x0 + step / 2;
      path += ` Q ${mid.toFixed(1)} ${low} ${x1.toFixed(1)} ${top}`;

      const color = COLORS[i % COLORS.length];
      const wireY = top * 0.25 + low * 0.5 + top * 0.25;
      const capY = wireY - 1;
      const bulbY = capY + 10;
      const delay = ((i * 0.43) % 2.8).toFixed(2);
      bulbs +=
        `<g class="fe-bulb" style="animation-delay:-${delay}s">` +
          `<circle cx="${mid.toFixed(1)}" cy="${bulbY.toFixed(1)}" r="12" fill="${color}" opacity="0.18"></circle>` +
          `<rect x="${(mid - 3.5).toFixed(1)}" y="${capY.toFixed(1)}" width="7" height="5" rx="1.5" fill="#95a2b0"></rect>` +
          `<circle cx="${mid.toFixed(1)}" cy="${bulbY.toFixed(1)}" r="5.6" fill="${color}"></circle>` +
          `<circle cx="${(mid - 1.8).toFixed(1)}" cy="${(bulbY - 1.8).toFixed(1)}" r="1.8" fill="#ffffff" opacity="0.65"></circle>` +
        `</g>`;
    }

    garland.innerHTML =
      `<svg viewBox="0 0 ${w} 46" width="100%" height="46" preserveAspectRatio="none" focusable="false">` +
        `<path d="${path}" fill="none" stroke="#7c8794" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"></path>` +
        `<path d="${path}" fill="none" stroke="#d7e0ea" stroke-opacity="0.35" stroke-width="1" stroke-linecap="round" vector-effect="non-scaling-stroke"></path>` +
        bulbs +
      `</svg>`;
  }

  layoutGarland();
  let resizeFrame = 0;
  window.addEventListener('resize', () => {
    if (resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      layoutGarland();
    });
  });
})();
