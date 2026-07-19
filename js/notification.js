// ============ GAMESENSE NOTIFICATION MODULE ============
// Handles in-app notification state, unread badge indicators, and drawer UI injection.

const GSNotification = {
  getAll() {
    return GSStorage.get('notifications') || [];
  },

  getUnreadCount() {
    return this.getAll().filter(n => !n.read).length;
  },

  create(title, desc, type = 'info') {
    const notifications = this.getAll();
    const newNotify = {
      id: 'n_' + Date.now(),
      title,
      desc,
      time: "Just now",
      read: false
    };
    notifications.unshift(newNotify);
    GSStorage.set('notifications', notifications);
    
    // Trigger real-time toast
    if (typeof toast === 'function') {
      toast(title, type);
    }
    
    this.updateBadges();
    this.renderList();
    return newNotify;
  },

  markAllAsRead() {
    const notifications = this.getAll();
    const updated = notifications.map(n => ({ ...n, read: true }));
    GSStorage.set('notifications', updated);
    this.updateBadges();
    this.renderList();
  },

  clearAll() {
    GSStorage.set('notifications', []);
    this.updateBadges();
    this.renderList();
  },

  updateBadges() {
    const count = this.getUnreadCount();
    document.querySelectorAll('.notification-badge').forEach(badge => {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';
    });
  },

  injectBellAndDrawer() {
    // Check if the current page already has a topbar or header
    const topBar = document.getElementById('top-bar') || document.querySelector('.topbar') || document.querySelector('.pt');
    if (!topBar || window.location.pathname.endsWith('index.html')) return;

    // Create the bell button
    const bellBtn = document.createElement('button');
    bellBtn.className = 'bell-btn';
    bellBtn.setAttribute('aria-label', 'Open notifications');
    bellBtn.innerHTML = `
      ${icon('bell', 20)}
      <span class="notification-badge" style="display:none;">0</span>
    `;
    
    // Position styling relative to what container it's in
    bellBtn.style.position = 'relative';
    bellBtn.style.cursor = 'pointer';
    bellBtn.style.display = 'flex';
    bellBtn.style.alignItems = 'center';
    bellBtn.style.justifyContent = 'center';
    bellBtn.style.padding = '8px';
    bellBtn.style.borderRadius = '50%';
    bellBtn.style.background = 'var(--card2)';
    bellBtn.style.border = '1px solid var(--border)';
    
    // CSS for notification badge styling
    const style = document.createElement('style');
    style.innerHTML = `
      .notification-badge {
        position: absolute;
        top: 2px;
        right: 2px;
        background: var(--danger);
        color: white;
        font-size: 8.5px;
        font-weight: 700;
        min-width: 14px;
        height: 14px;
        border-radius: 100px;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid var(--bg);
      }
      .notification-drawer {
        position: fixed;
        top: 0;
        right: 0;
        bottom: 0;
        width: 100%;
        max-width: 448px;
        background: var(--bg);
        z-index: 1000;
        transform: translateX(100%);
        transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        border-left: 1px solid var(--border);
        display: flex;
        flex-direction: column;
      }
      .notification-drawer.show {
        transform: translateX(0);
      }
      .notification-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 20px;
        border-bottom: 1px solid var(--border);
      }
      .notification-list-container {
        flex: 1;
        overflow-y: auto;
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .notification-item {
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: var(--radius);
        padding: 12px 16px;
        position: relative;
        transition: opacity 0.2s;
      }
      .notification-item.unread {
        border-left: 3px solid var(--accent);
      }
      .notification-item-title {
        font-family: var(--font-ui);
        font-weight: 600;
        font-size: 13px;
        color: white;
      }
      .notification-item-desc {
        font-size: 11.5px;
        color: var(--muted);
        margin-top: 4px;
        line-height: 1.4;
      }
      .notification-item-time {
        font-size: 9px;
        color: var(--muted);
        margin-top: 6px;
        text-align: right;
      }
      .bell-btn:active {
        transform: scale(0.92);
      }
    `;
    document.head.appendChild(style);

    // Append to header layout
    if (topBar.classList.contains('topbar')) {
      // In detail top bar
      const spacer = topBar.querySelector('.topbar-spacer');
      if (spacer) {
        spacer.innerHTML = '';
        spacer.appendChild(bellBtn);
        spacer.style.display = 'flex';
        spacer.style.justifyContent = 'flex-end';
      }
    } else if (topBar.id === 'top-bar') {
      // Top bar placeholder
      setTimeout(() => {
        const spacer = topBar.querySelector('.topbar-spacer');
        if (spacer) {
          spacer.innerHTML = '';
          spacer.appendChild(bellBtn);
          spacer.style.display = 'flex';
          spacer.style.justifyContent = 'flex-end';
        }
      }, 50);
    } else {
      // General dashboard or top header, find or create right container
      let container = topBar.querySelector('div[style*="justify-content:space-between"]') || topBar;
      // If container has flex, insert bell button
      if (container) {
        // Create wrapper to align next to ring or text
        let flexWrapper = container.querySelector('.notification-bell-mount');
        if (!flexWrapper) {
          flexWrapper = document.createElement('div');
          flexWrapper.className = 'notification-bell-mount';
          flexWrapper.style.display = 'flex';
          flexWrapper.style.gap = '8px';
          flexWrapper.style.alignItems = 'center';
          const ring = document.getElementById('dashboardRing');
          if (ring) {
            ring.parentNode.insertBefore(flexWrapper, ring);
            flexWrapper.appendChild(bellBtn);
            flexWrapper.appendChild(ring);
          } else {
            container.appendChild(bellBtn);
          }
        }
      }
    }

    // Create Notification Drawer UI
    const drawer = document.createElement('div');
    drawer.className = 'notification-drawer';
    drawer.innerHTML = `
      <div class="notification-header">
        <div style="display:flex; align-items:center; gap:8px;">
          <button class="topbar-back" id="closeNotifications" aria-label="Close notifications">${icon('chevronLeft', 18)}</button>
          <h2 class="font-ui" style="font-size:16px; font-weight:600; margin:0;">Notifications</h2>
        </div>
        <div style="display:flex; gap:8px;">
          <button id="markReadBtn" style="font-size:11px; color:var(--accent); font-weight:600;">Mark all read</button>
          <button id="clearAllBtn" style="font-size:11px; color:var(--danger); font-weight:600;">Clear</button>
        </div>
      </div>
      <div class="notification-list-container" id="notificationListMount"></div>
    `;
    document.body.appendChild(drawer);

    bellBtn.onclick = () => {
      drawer.classList.add('show');
      this.renderList();
    };

    drawer.querySelector('#closeNotifications').onclick = () => {
      drawer.classList.remove('show');
      this.markAllAsRead();
    };

    drawer.querySelector('#markReadBtn').onclick = () => {
      this.markAllAsRead();
    };

    drawer.querySelector('#clearAllBtn').onclick = () => {
      this.clearAll();
    };

    this.updateBadges();
  },

  renderList() {
    const mount = document.getElementById('notificationListMount');
    if (!mount) return;
    const notifications = this.getAll();
    if (notifications.length === 0) {
      mount.innerHTML = `
        <div class="empty-state" style="margin-top:40px;">
          <div class="empty-state-icon" style="font-size:24px;">🔔</div>
          <div class="empty-state-title">No notifications</div>
          <div class="empty-state-desc">You are all caught up!</div>
        </div>
      `;
    } else {
      mount.innerHTML = notifications.map(n => `
        <div class="notification-item ${n.read ? '' : 'unread'}">
          <div class="notification-item-title">${n.title}</div>
          <div class="notification-item-desc">${n.desc}</div>
          <div class="notification-item-time">${n.time}</div>
        </div>
      `).join('');
    }
  }
};

// Inject bell when window loads
window.addEventListener('load', () => {
  GSNotification.injectBellAndDrawer();
});
window.addEventListener('gamesense_storage_update', () => {
  GSNotification.updateBadges();
});
