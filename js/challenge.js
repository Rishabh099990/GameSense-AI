// ============ GAMESENSE CHALLENGE MODULE ============
// Handles Daily, Weekly and Monthly challenge tracking, rewards claiming and countdown timers.

const GSChallenge = {
  getDaily() {
    return GSStorage.get('dailyChallenge') || { id: "dc1", title: "Win 2 close-range fights", xp: 150, progress: 1, total: 2, completed: false, claimed: false };
  },

  getWeekly() {
    return GSStorage.get('weeklyChallenges') || [];
  },

  incrementChallengeProgress(id, amount = 1) {
    let updateOccurred = false;

    // Check Daily Challenge
    const daily = this.getDaily();
    if (daily.id === id && !daily.completed) {
      daily.progress = Math.min(daily.total, daily.progress + amount);
      if (daily.progress >= daily.total) {
        daily.completed = true;
        if (typeof GSNotification !== 'undefined') {
          GSNotification.create("Challenge Completed!", `Daily Challenge: "${daily.title}" is ready to claim!`, "zap");
        }
      }
      GSStorage.set('dailyChallenge', daily);
      updateOccurred = true;
    }

    // Check Weekly Challenges
    const weeklyList = this.getWeekly();
    const updatedWeekly = weeklyList.map(c => {
      if (c.id === id && !c.completed) {
        c.progress = Math.min(c.total, c.progress + amount);
        if (c.progress >= c.total) {
          c.completed = true;
          if (typeof GSNotification !== 'undefined') {
            GSNotification.create("Challenge Completed!", `Weekly Challenge: "${c.title}" is ready to claim!`, "zap");
          }
        }
        updateOccurred = true;
      }
      return c;
    });
    if (updateOccurred) {
      GSStorage.set('weeklyChallenges', updatedWeekly);
    }

    return updateOccurred;
  },

  claimReward(id) {
    // Check Daily
    const daily = this.getDaily();
    if (daily.id === id) {
      if (daily.completed && !daily.claimed) {
        daily.claimed = true;
        GSStorage.set('dailyChallenge', daily);
        
        // Award XP
        GSUser.addXp(daily.xp);
        return { success: true, xp: daily.xp };
      }
    }

    // Check Weekly
    const weeklyList = this.getWeekly();
    let xpAwarded = 0;
    const updatedWeekly = weeklyList.map(c => {
      if (c.id === id && c.completed && !c.claimed) {
        c.claimed = true;
        xpAwarded = c.xp;
      }
      return c;
    });

    if (xpAwarded > 0) {
      GSStorage.set('weeklyChallenges', updatedWeekly);
      GSUser.addXp(xpAwarded);
      return { success: true, xp: xpAwarded };
    }

    return { success: false, message: "Reward already claimed or challenge not completed." };
  },

  getCountdownTime(type) {
    const now = new Date();
    if (type === 'daily') {
      const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      const diffMs = tomorrow - now;
      return this.formatTimeDiff(diffMs);
    } else {
      // Weekly reset: next Sunday midnight
      const nextSunday = new Date();
      nextSunday.setDate(now.getDate() + (7 - now.getDay()) % 7);
      nextSunday.setHours(24, 0, 0, 0);
      const diffMs = nextSunday - now;
      return this.formatTimeDiff(diffMs);
    }
  },

  formatTimeDiff(ms) {
    const totalSecs = Math.floor(ms / 1000);
    const hours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${hours.toString().padStart(2, '0')}h ${mins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
  },

  evaluateGoals(match) {
    const db = GSStorage.getAll();
    const goals = db.dailyGoals || [];
    let updated = false;
    
    const timeParts = (match.survivalTime || "0:00").split(":");
    const survivalMins = parseFloat(timeParts[0]) + (parseFloat(timeParts[1] || 0) / 60);

    goals.forEach(g => {
      if (g.completed) return;
      
      if (g.key === "damage") {
        g.progress = Math.min(g.total, match.damage);
        if (g.progress >= g.total) {
          g.completed = true;
          updated = true;
          if (typeof GSNotification !== 'undefined') {
            GSNotification.create("Goal Completed! 🎯", g.title, "success");
          }
          GSUser.addXp(100);
        }
      }
      if (g.key === "accuracy") {
        g.progress = Math.min(g.total, match.accuracy);
        if (g.progress >= g.total) {
          g.completed = true;
          updated = true;
          if (typeof GSNotification !== 'undefined') {
            GSNotification.create("Goal Completed! 🎯", g.title, "success");
          }
          GSUser.addXp(100);
        }
      }
      if (g.key === "survival") {
        g.progress = Math.min(g.total, Math.round(survivalMins));
        if (g.progress >= g.total) {
          g.completed = true;
          updated = true;
          if (typeof GSNotification !== 'undefined') {
            GSNotification.create("Goal Completed! 🎯", g.title, "success");
          }
          GSUser.addXp(100);
        }
      }
    });
    
    if (updated) {
      db.dailyGoals = goals;
      GSStorage.saveAll(db);
    }
  },

  regenerateDailyGoals() {
    const db = GSStorage.getAll();
    const matches = db.matchHistory || [];
    if (matches.length === 0) return;
    
    const totalDamage = matches.reduce((sum, m) => sum + (m.damage || 0), 0);
    const totalAccuracy = matches.reduce((sum, m) => sum + (m.accuracy || 0), 0);
    
    const avgDamage = Math.round(totalDamage / matches.length);
    const avgAccuracy = Math.round(totalAccuracy / matches.length);
    
    const targetDamage = avgDamage + 100;
    const targetAccuracy = Math.min(100, avgAccuracy + 5);
    const targetSurvival = 18; 
    
    db.dailyGoals = [
      { id: "dg1", title: `Reach ${targetDamage} Damage in a match`, total: targetDamage, progress: 0, completed: false, key: "damage" },
      { id: "dg2", title: `Achieve ${targetAccuracy}% aim accuracy`, total: targetAccuracy, progress: 0, completed: false, key: "accuracy" },
      { id: "dg3", title: `Survive longer than ${targetSurvival} minutes`, total: targetSurvival, progress: 0, completed: false, key: "survival" }
    ];
    
    GSStorage.saveAll(db);
  }
};
