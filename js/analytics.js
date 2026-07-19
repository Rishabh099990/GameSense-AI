// ============ GAMESENSE ANALYTICS MODULE ============
// Generates custom SVG charts and Git-style activity heatmaps for the Progress screen.

const GSAnalytics = {
  renderKDChart(container) {
    if (!container) return;
    const matches = GSStorage.get('matchHistory') || [];
    // Take the last 6 matches in chronological order
    const lastMatches = matches.slice(0, 6).reverse();
    
    const data = lastMatches.map((m, i) => ({
      label: m.map.substring(0, 3) + ` #${m.placement}`,
      value: m.kills || 0
    }));

    this.renderLineChart(container, data, {
      strokeColor: '#FF6B81',
      fillColor: 'rgba(255, 107, 129, 0.25)',
      height: 120,
      minVal: 0,
      title: "Kills per Match"
    });
  },

  renderWinRateChart(container) {
    if (!container) return;
    // Mock win rate trend over the last 5 weeks
    const data = [
      { label: "Wk 1", value: 12 },
      { label: "Wk 2", value: 15 },
      { label: "Wk 3", value: 14 },
      { label: "Wk 4", value: 18 },
      { label: "Wk 5", value: 18.4 }
    ];

    this.renderLineChart(container, data, {
      strokeColor: '#00E5A8',
      fillColor: 'rgba(0, 229, 168, 0.25)',
      height: 120,
      minVal: 0,
      maxVal: 25,
      title: "Win Rate %"
    });
  },

  renderAccuracyChart(container) {
    if (!container) return;
    const matches = GSStorage.get('matchHistory') || [];
    const lastMatches = matches.slice(0, 6).reverse();
    
    const data = lastMatches.map((m, i) => ({
      label: m.map.substring(0, 3),
      value: m.accuracy || 20
    }));

    this.renderLineChart(container, data, {
      strokeColor: '#7C3AED',
      fillColor: 'rgba(124, 58, 237, 0.25)',
      height: 120,
      minVal: 0,
      maxVal: 50,
      title: "Accuracy %"
    });
  },

  renderLineChart(container, data, opts) {
    const width = 320;
    const height = opts.height || 120;
    const padTop = 15;
    const padBottom = 20;
    const padX = 15;
    
    const values = data.map(d => d.value);
    const min = opts.minVal !== undefined ? opts.minVal : Math.min(...values) - 1;
    const max = opts.maxVal !== undefined ? opts.maxVal : Math.max(...values) + 1;
    const range = (max - min) === 0 ? 1 : (max - min);

    const innerH = height - padTop - padBottom;
    const stepX = (width - padX * 2) / (data.length - 1);

    const xAt = (i) => padX + i * stepX;
    const yAt = (v) => padTop + innerH - ((v - min) / range) * innerH;

    const linePoints = data.map((d, i) => `${xAt(i)},${yAt(d.value)}`);
    const linePath = 'M' + linePoints.map((p, i) => (i === 0 ? p : `L${p}`)).join(' ');
    const areaPath = `${linePath} L${xAt(data.length - 1)},${height - padBottom} L${xAt(0)},${height - padBottom} Z`;

    const dots = data.map((d, i) => `<circle cx="${xAt(i)}" cy="${yAt(d.value)}" r="3.5" fill="${opts.strokeColor}"/>`).join('');
    const labels = data.map((d, i) => `<text x="${xAt(i)}" y="${height - 4}" fill="#9497AC" font-size="9.5" text-anchor="middle" font-family="Poppins, sans-serif">${d.label}</text>`).join('');
    
    // Add value hover guides
    const valuesOverlay = data.map((d, i) => `<text x="${xAt(i)}" y="${yAt(d.value) - 7}" fill="#fff" font-weight="600" font-size="8.5" text-anchor="middle" font-family="Inter, sans-serif">${d.value}</text>`).join('');

    container.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}">
        <defs>
          <linearGradient id="chartGradient_${opts.title.replace(/\s/g,'')}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${opts.strokeColor}" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="${opts.strokeColor}" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <path d="${areaPath}" fill="url(#chartGradient_${opts.title.replace(/\s/g,'')})"/>
        <path d="${linePath}" fill="none" stroke="${opts.strokeColor}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        <g>${dots}</g>
        <g>${valuesOverlay}</g>
        ${labels}
      </svg>
    `;
  },

  renderHeatmap(container) {
    if (!container) return;
    
    // Create Git contribution grid representing 35 days (5 weeks, 7 rows per week)
    const rows = 7;
    const cols = 5;
    const boxSize = 13;
    const gap = 4;
    const height = (boxSize + gap) * rows;
    const width = (boxSize + gap) * cols;
    
    // Fixed activity counts to look realistic
    const activity = [
      2, 0, 4, 1, 3, 0, 1,
      0, 2, 3, 0, 0, 1, 2,
      1, 4, 0, 2, 2, 3, 0,
      3, 1, 2, 4, 0, 1, 3,
      2, 3, 1, 0, 4, 2, 1
    ];

    const colors = [
      '#1A1D29', // 0: Locked/Card color
      'rgba(124, 58, 237, 0.25)', // 1: Low activity (primary transparent)
      'rgba(124, 58, 237, 0.65)', // 2: Med activity
      '#7C3AED', // 3: High activity
      '#00E5A8'  // 4: Extreme activity (accent)
    ];

    let cellsSVG = '';
    const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    let labelsSVG = '';

    // Render grid
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const index = c * rows + r;
        const val = activity[index] || 0;
        const color = colors[val];
        const x = c * (boxSize + gap) + 16;
        const y = r * (boxSize + gap);
        
        cellsSVG += `<rect x="${x}" y="${y}" width="${boxSize}" height="${boxSize}" rx="3" fill="${color}" stroke="rgba(255,255,255,0.02)"/>`;
      }
    }

    // Render day labels
    days.forEach((day, i) => {
      const y = i * (boxSize + gap) + (boxSize / 2) + 3;
      labelsSVG += `<text x="0" y="${y}" fill="#9497AC" font-size="8.5" font-weight="600" font-family="Poppins">${day}</text>`;
    });

    container.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:center;">
        <svg width="${width + 24}" height="${height}" style="overflow:visible;">
          ${labelsSVG}
          ${cellsSVG}
        </svg>
      </div>
      <div style="display:flex; justify-content:center; gap:8px; margin-top:12px; font-size:9px; color:var(--muted);">
        <span>Less</span>
        <span style="width:10px; height:10px; background:#1A1D29; border-radius:2px;"></span>
        <span style="width:10px; height:10px; background:rgba(124,58,237,0.25); border-radius:2px;"></span>
        <span style="width:10px; height:10px; background:rgba(124,58,237,0.65); border-radius:2px;"></span>
        <span style="width:10px; height:10px; background:#7C3AED; border-radius:2px;"></span>
        <span style="width:10px; height:10px; background:#00E5A8; border-radius:2px;"></span>
        <span>More</span>
      </div>
    `;
  }
};
