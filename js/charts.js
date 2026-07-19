// ============ RADAR CHART (replaces Recharts RadarChart) ============
function renderRadarChart(container, data) {
  const size = 260;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 84;
  const n = data.length;
  const rings = [0.25, 0.5, 0.75, 1];

  function pointAt(index, fraction) {
    const angle = -Math.PI / 2 + index * (2 * Math.PI / n);
    return {
      x: cx + Math.cos(angle) * radius * fraction,
      y: cy + Math.sin(angle) * radius * fraction,
    };
  }

  // Grid rings
  let gridSVG = '';
  rings.forEach((r) => {
    const pts = data.map((_, i) => pointAt(i, r)).map((p) => `${p.x},${p.y}`).join(' ');
    gridSVG += `<polygon points="${pts}" fill="none" stroke="#2a2d3a" stroke-width="1"/>`;
  });
  // Axis lines
  data.forEach((_, i) => {
    const p = pointAt(i, 1);
    gridSVG += `<line x1="${cx}" y1="${cy}" x2="${p.x}" y2="${p.y}" stroke="#2a2d3a" stroke-width="1"/>`;
  });

  // Data polygon
  const dataPts = data.map((d, i) => pointAt(i, d.score / 100)).map((p) => `${p.x},${p.y}`).join(' ');

  // Labels
  let labelsSVG = '';
  data.forEach((d, i) => {
    const p = pointAt(i, 1.22);
    labelsSVG += `<text x="${p.x}" y="${p.y}" fill="#9497AC" font-size="9.5" font-family="Poppins, sans-serif" text-anchor="middle" dominant-baseline="middle">${d.skill}</text>`;
  });

  container.innerHTML = `
    <svg viewBox="0 0 ${size} ${size}" width="100%" height="240">
      <defs>
        <filter id="radarGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      ${gridSVG}
      <polygon id="radarDataPoly" points="${dataPts}" fill="#7C3AED" fill-opacity="0.45" stroke="#00E5A8" stroke-width="2.5"
        filter="url(#radarGlow)" style="transform-origin: ${cx}px ${cy}px; transform: scale(0); transition: transform 0.9s cubic-bezier(0.16,1,0.3,1);"/>
      ${labelsSVG}
    </svg>`;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const poly = container.querySelector('#radarDataPoly');
      if (poly) poly.style.transform = 'scale(1)';
    });
  });
}

// ============ GRADIENT AREA CHART (replaces Recharts AreaChart) ============
function renderAreaChart(container, data) {
  const width = 320;
  const height = 130;
  const padTop = 12;
  const padBottom = 24;
  const padX = 10;
  const values = data.map((d) => d.score);
  const min = Math.min(...values) - 5;
  const max = Math.max(...values) + 5;
  const innerH = height - padTop - padBottom;
  const stepX = (width - padX * 2) / (data.length - 1);

  function xAt(i) { return padX + i * stepX; }
  function yAt(v) { return padTop + innerH - ((v - min) / (max - min)) * innerH; }

  const linePoints = data.map((d, i) => `${xAt(i)},${yAt(d.score)}`);
  const linePath = 'M' + linePoints.map((p, i) => (i === 0 ? p : `L${p}`)).join(' ');
  const areaPath = `${linePath} L${xAt(data.length - 1)},${height - padBottom} L${xAt(0)},${height - padBottom} Z`;

  const dots = data.map((d, i) => `<circle cx="${xAt(i)}" cy="${yAt(d.score)}" r="3" fill="#00E5A8"/>`).join('');
  const labels = data.map((d, i) => `<text x="${xAt(i)}" y="${height - 6}" fill="#9497AC" font-size="10" text-anchor="middle" font-family="Inter, sans-serif">${d.day}</text>`).join('');

  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="150">
      <defs>
        <linearGradient id="weeklyFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#00E5A8" stop-opacity="0.4"/>
          <stop offset="100%" stop-color="#00E5A8" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path id="areaFill" d="${areaPath}" fill="url(#weeklyFill)" opacity="0" style="transition: opacity 0.6s ease-out 0.4s;"/>
      <path id="areaLine" d="${linePath}" fill="none" stroke="#00E5A8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <g id="areaDots" opacity="0" style="transition: opacity 0.4s ease-out 0.9s;">${dots}</g>
      ${labels}
    </svg>`;

  const lineEl = container.querySelector('#areaLine');
  const len = lineEl.getTotalLength();
  lineEl.style.strokeDasharray = len;
  lineEl.style.strokeDashoffset = len;
  lineEl.style.transition = 'stroke-dashoffset 1s ease-out';

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      lineEl.style.strokeDashoffset = '0';
      container.querySelector('#areaFill').style.opacity = '1';
      container.querySelector('#areaDots').style.opacity = '1';
    });
  });
}
