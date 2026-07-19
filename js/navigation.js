// ============ BOTTOM NAV ============
const NAV_TABS = [
  { key: 'dashboard', href: 'dashboard.html', icon: 'home', label: 'Dashboard' },
  { key: 'analysis', href: 'analysis.html', icon: 'chart', label: 'Analysis' },
  { key: 'coach', href: 'coach.html', icon: 'message', label: 'Coach' },
  { key: 'progress', href: 'progress.html', icon: 'trending', label: 'Progress' },
  { key: 'profile', href: 'profile.html', icon: 'user', label: 'Profile' },
];

function renderBottomNav(activeKey) {
  const mount = document.getElementById('bottom-nav');
  if (!mount) return;
  const items = NAV_TABS.map(
    (t) => `
    <a href="${t.href}" class="nav-item ${t.key === activeKey ? 'active' : ''}" aria-label="${t.label}">
      ${icon(t.icon, 20)}
    </a>`
  ).join('');
  mount.innerHTML = `<nav class="bottom-nav"><div class="bottom-nav-inner">${items}</div></nav>`;
}

// ============ TOP BAR (detail screens) ============
function renderTopBar(title, rightHtml) {
  const mount = document.getElementById('top-bar');
  if (!mount) return;
  mount.innerHTML = `
    <div class="topbar">
      <button class="topbar-back" onclick="goBack()" aria-label="Go back">${icon('chevronLeft', 18)}</button>
      <h1 class="topbar-title">${title}</h1>
      <div class="topbar-spacer">${rightHtml || ''}</div>
    </div>`;
}

// ============ REUSABLE MATCH CARD ============
function matchCardHTML(m) {
  const isFav = window.FAVORITES && window.FAVORITES.includes(m.id);
  const favStar = isFav ? `<span style="color:var(--accent-gold); font-size:12px; margin-right:2px;">★</span>` : '';
  
  let badgeColor = 'var(--muted)';
  let bgOverlay = 'rgba(255, 255, 255, 0.02)';
  let borderColor = 'var(--border)';
  if (m.placement === 1) {
    badgeColor = 'var(--accent-gold)';
    bgOverlay = 'rgba(245, 158, 11, 0.05)';
    borderColor = 'rgba(245, 158, 11, 0.2)';
  } else if (m.placement <= 5) {
    badgeColor = 'var(--accent-success)';
    bgOverlay = 'rgba(16, 185, 129, 0.04)';
    borderColor = 'rgba(16, 185, 129, 0.18)';
  } else if (m.placement >= 15) {
    badgeColor = 'var(--accent-danger)';
    bgOverlay = 'rgba(239, 68, 68, 0.03)';
    borderColor = 'rgba(239, 68, 68, 0.14)';
  }

  const weaponEmojis = {
    "M416": "🔫 M416",
    "AKM": "🔫 AKM",
    "UMP45": "🔫 UMP",
    "AWM": "🎯 AWM",
    "M16A4": "🔫 M16",
    "M762": "🔫 Beryl",
    "DP-28": "🔫 DP28"
  };
  const weaponStr = weaponEmojis[m.weapon] || "🔫 " + (m.weapon || "M416");

  const mapEmojis = {
    "Erangel": "🏔️ Erangel",
    "Livik": "🌸 Livik",
    "Sanhok": "🌴 Sanhok",
    "Miramar": "🌵 Miramar",
    "Vikendi": "❄️ Vikendi"
  };
  const mapStr = mapEmojis[m.map] || "🗺️ " + m.map;

  return `
    <a href="match-detail.html?id=${m.id}" class="match-card tilt-card" style="display:flex; justify-content:space-between; align-items:center; padding:12px 14px; border-radius:14px; border:1px solid ${borderColor}; background:linear-gradient(135deg, ${bgOverlay}, rgba(20,24,36,0.6)); margin-bottom:2px; box-shadow:0 4px 15px rgba(0,0,0,0.25); text-decoration:none; width:100%;">
      <div style="display:flex; flex-direction:column; gap:4px;">
        <div style="display:flex; align-items:center; gap:6px; font-size:12.5px; font-weight:700;">
          <span style="color:#fff;">${mapStr}</span>
          <span class="muted" style="font-size:10px; font-weight:500;">· ${m.mode}</span>
          ${favStar}
        </div>
        <div style="display:flex; align-items:center; gap:6px; font-size:10.5px; color:var(--muted);">
          <span>${weaponStr}</span>
          <span>•</span>
          <span>${m.kills} kills</span>
          <span>•</span>
          <span>${m.damage} dmg</span>
        </div>
      </div>
      <div style="display:flex; align-items:center; gap:10px;">
        <div style="text-align:right;">
          <span class="badge" style="background:rgba(255,255,255,0.04); color:${badgeColor}; font-size:11px; font-weight:bold; border:1px solid rgba(255,255,255,0.06); padding:3px 8px;">#${m.placement}</span>
        </div>
        <div style="width:32px; height:32px; border-radius:50%; background:rgba(124,58,237,0.12); border:1px solid rgba(124,58,237,0.2); display:flex; align-items:center; justify-content:center; font-family:var(--font-display); font-weight:800; font-size:12px; color:var(--primary-light);">${m.score}</div>
      </div>
    </a>`;
}

// ============ REUSABLE CHALLENGE CARD ============
function challengeCardHTML(c, large) {
  const isDone = c.completed || c.progress >= c.total;
  const isClaimed = c.claimed;

  let rightAction = '';
  if (isClaimed) {
    rightAction = `<span style="color:var(--accent);">${icon('checkCircle', 22)}</span>`;
  } else if (isDone) {
    rightAction = `<button class="btn btn-primary claim-btn" onclick="event.stopPropagation(); triggerClaimChallenge(this, '${c.id}')" style="min-height:28px; padding:0 10px; font-size:10px; border-radius:8px; width:auto; border:none; background:var(--accent); color:black;">Claim</button>`;
  } else {
    rightAction = `<span class="challenge-fraction" style="font-size:12px; font-weight:600; color:var(--muted);">${c.progress}/${c.total}</span>`;
  }

  return `
    <div class="challenge-card ${large ? 'large' : ''} ${isDone ? 'done' : ''} ${isClaimed ? 'claimed' : ''}" data-challenge-id="${c.id}" onclick="handleChallengeClick(this, '${c.id}')" style="cursor:pointer; display:flex; flex-direction:column; gap:8px;">
      <div class="challenge-top" style="display:flex; justify-content:space-between; align-items:center; width:100%;">
        <div style="flex:1;">
          <div class="challenge-title" style="font-family:var(--font-ui); font-size:13px; font-weight:600; color:${isClaimed ? 'var(--muted)' : 'white'};">${c.title}</div>
          <div class="challenge-xp" style="font-size:10px; color:var(--accent); display:flex; align-items:center; gap:2px; margin-top:2px;">${icon('zap', 11)} +${c.xp} XP</div>
        </div>
        <div class="challenge-action-slot">${rightAction}</div>
      </div>
      ${(!isDone && !isClaimed) ? `<div class="progress-track" style="margin-top:4px;"><div class="progress-fill" data-value="${c.progress}" data-max="${c.total}"></div></div>` : ''}
    </div>`;
}

function handleChallengeClick(cardEl, id) {
  if (cardEl.classList.contains('done') || cardEl.classList.contains('claimed')) return;
  
  // Increment progress on click (Test utility helper)
  const updated = GSChallenge.incrementChallengeProgress(id, 1);
  if (updated) {
    toast("Incremented challenge progress (+1)", "info");
    setTimeout(() => window.location.reload(), 600);
  }
}

function triggerClaimChallenge(btnEl, id) {
  const res = GSChallenge.claimReward(id);
  if (res.success) {
    const card = btnEl.closest('.challenge-card');
    card.classList.add('claimed');
    const slot = card.querySelector('.challenge-action-slot');
    if (slot) slot.innerHTML = `<span style="color:var(--accent);">${icon('checkCircle', 22)}</span>`;
    
    burstConfetti(card);
    toast(`Claimed +${res.xp} XP!`, 'success');
    
    setTimeout(() => {
      // Reload current page to sync level bars immediately
      window.location.reload();
    }, 800);
  } else {
    toast(res.message || "Failed to claim reward", 'error');
  }
}

// Init progress bars with data-value/data-max on any page
function initProgressBars() {
  document.querySelectorAll('.progress-fill[data-value]').forEach((el) => {
    setProgress(el, Number(el.dataset.value), Number(el.dataset.max));
  });
}
