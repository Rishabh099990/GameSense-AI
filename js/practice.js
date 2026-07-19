// ============ GAMESENSE PRACTICE MODULE ============
// Manages practice countdown timers, timer overlay UI, and completed session history.

const GSPractice = {
  getDrills() {
    return GSStorage.get('drills') || [];
  },

  setDrills(drills) {
    GSStorage.set('drills', drills);
  },

  toggleDrillStatus(id) {
    const drills = this.getDrills();
    let status = false;
    const updated = drills.map(d => {
      if (d.id === id) {
        d.completed = !d.completed;
        status = d.completed;
        
        // Award XP on completion, remove on undo
        const xpChange = d.completed ? 60 : -60;
        GSUser.addXp(xpChange);
        
        // If completed, update weekly challenge progress
        if (d.completed) {
          GSChallenge.incrementChallengeProgress("w3"); // w3: Complete 4 practice drills
        }
      }
      return d;
    });

    this.setDrills(updated);
    return status;
  },

  // Active timer state
  timer: {
    intervalId: null,
    drillId: null,
    totalSeconds: 0,
    secondsLeft: 0,
    paused: true
  },

  startTimer(drillId, durationMin, onTick, onComplete) {
    this.stopTimer();
    
    this.timer.drillId = drillId;
    this.timer.totalSeconds = durationMin * 60;
    this.timer.secondsLeft = this.timer.totalSeconds;
    this.timer.paused = false;

    this.timer.intervalId = setInterval(() => {
      if (!this.timer.paused) {
        this.timer.secondsLeft--;
        if (onTick) onTick(this.timer.secondsLeft, this.timer.totalSeconds);

        if (this.timer.secondsLeft <= 0) {
          this.stopTimer();
          
          // Mark drill as completed
          const drills = this.getDrills();
          const drill = drills.find(d => d.id === drillId);
          if (drill && !drill.completed) {
            this.toggleDrillStatus(drillId);
            
            // Add practice day to calendar
            const db = GSStorage.getAll();
            const todayStr = new Date().toISOString().split('T')[0];
            if (!db.practiceCalendar) db.practiceCalendar = {};
            if (!db.practiceCalendar[todayStr]) db.practiceCalendar[todayStr] = [];
            if (!db.practiceCalendar[todayStr].includes('practice')) {
              db.practiceCalendar[todayStr].push('practice');
            }
            
            // Check weekly challenge for practice drills
            GSStorage.saveAll(db);
            GSChallenge.incrementChallengeProgress("w3"); // Complete 4 practice drills
            GSUser.addXp(60); // Award XP
          }

          if (onComplete) onComplete();
        }
      }
    }, 1000);
  },

  pauseTimer() {
    this.timer.paused = true;
  },

  resumeTimer() {
    this.timer.paused = false;
  },

  stopTimer() {
    if (this.timer.intervalId) {
      clearInterval(this.timer.intervalId);
      this.timer.intervalId = null;
    }
    this.timer.paused = true;
  },

  // Injects and shows the modal timer UI
  showTimerModal(drillId, onComplete) {
    const drill = this.getDrills().find(d => d.id === drillId);
    if (!drill) return;

    const overlayHtml = `
      <div style="text-align:center; padding:12px 0;">
        <span class="badge badge-primary">${drill.skillTag}</span>
        <h2 class="font-ui" style="font-size:18px; font-weight:600; margin-top:12px;">${drill.title}</h2>
        <p class="muted" style="font-size:12px; margin-top:4px;">Difficulty: ${drill.difficulty}</p>
        
        <div style="margin:24px auto; width:140px; height:140px; border-radius:50%; border:4px solid var(--card2); display:flex; align-items:center; justify-content:center; position:relative; background:var(--bg);">
          <div id="timerCountdownText" class="font-display" style="font-size:26px; color:var(--accent);">00:00</div>
          <svg style="position:absolute; top:-4px; left:-4px; transform:rotate(-90deg);" width="148" height="148">
            <circle id="timerProgressCircle" cx="74" cy="74" r="72" stroke="var(--accent)" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="452.3" stroke-dashoffset="0" style="transition:stroke-dashoffset 1s linear;"/>
          </svg>
        </div>

        <div style="display:flex; justify-content:center; gap:12px; margin-top:20px;">
          <button class="btn btn-secondary btn-md" id="timerFastBtn">Fast-Fwd (3s)</button>
          <button class="btn btn-primary btn-md" id="timerPausePlayBtn">Pause</button>
        </div>
        <button class="btn btn-secondary btn-lg" id="timerCancelBtn" style="margin-top:24px; border-color:var(--danger); color:var(--danger);">Cancel Session</button>
      </div>
    `;

    const overlay = showModal(overlayHtml, { dismissible: false });
    const timerText = overlay.querySelector('#timerCountdownText');
    const circle = overlay.querySelector('#timerProgressCircle');
    const pausePlayBtn = overlay.querySelector('#timerPausePlayBtn');
    const cancelBtn = overlay.querySelector('#timerCancelBtn');
    const fastBtn = overlay.querySelector('#timerFastBtn');

    const updateUI = (left, total) => {
      const mins = Math.floor(left / 60);
      const secs = left % 60;
      timerText.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      
      const circumference = 2 * Math.PI * 72; // ~452.38
      const offset = circumference - (left / total) * circumference;
      circle.style.strokeDashoffset = offset;
    };

    // Start with the configured drill duration
    this.startTimer(drillId, drill.durationMin, 
      (left, total) => {
        updateUI(left, total);
      },
      () => {
        closeModal();
        if (typeof renderDrills === 'function') renderDrills();
        if (onComplete) onComplete();
        // Play small celebration
        setTimeout(() => {
          const mount = document.getElementById('drillList');
          if (mount) burstConfetti(mount);
        }, 100);
      }
    );

    updateUI(drill.durationMin * 60, drill.durationMin * 60);

    pausePlayBtn.onclick = () => {
      if (this.timer.paused) {
        this.resumeTimer();
        pausePlayBtn.textContent = "Pause";
        pausePlayBtn.classList.remove('btn-secondary');
        pausePlayBtn.classList.add('btn-primary');
      } else {
        this.pauseTimer();
        pausePlayBtn.textContent = "Resume";
        pausePlayBtn.classList.remove('btn-primary');
        pausePlayBtn.classList.add('btn-secondary');
      }
    };

    cancelBtn.onclick = () => {
      this.stopTimer();
      closeModal();
      toast('Drill session cancelled', 'error');
    };

    fastBtn.onclick = () => {
      // Set timer to 3 seconds remaining
      this.timer.secondsLeft = 3;
      updateUI(3, this.timer.totalSeconds);
      toast('Fast-forwarded session to 3s!', 'info');
    };
  }
};
