// ============ GAMESENSE USER MODULE ============
// Handles player profile data, leveling logic, and stats recalculation.

const GSUser = {
  getProfile() {
    return GSStorage.get('player');
  },

  updateProfile(updates) {
    const player = this.getProfile();
    const updated = { ...player, ...updates };
    GSStorage.set('player', updated);
    return updated;
  },

  getLevelTitle(lvl) {
    if (lvl >= 20) return "Ace";
    if (lvl >= 10) return "Elite";
    if (lvl >= 5) return "Veteran";
    return "Recruit";
  },

  addXp(amount) {
    const player = this.getProfile();
    let xp = player.xp || 0;
    let oldLevel = player.level || 1;
    
    xp += amount;
    
    // Calculate new level: 1000 XP per level
    const newLevel = Math.floor(xp / 1000) + 1;
    const title = this.getLevelTitle(newLevel);
    
    const updates = { xp, level: newLevel, levelName: title };
    
    // Check if leveled up
    if (newLevel > oldLevel) {
      updates.rp = (player.rp || 0) + 150; // Bonus 150 RP on level up
      if (typeof GSNotification !== 'undefined') {
        GSNotification.create(
          `Level Up! → ${title}`,
          `Congratulations! You reached Level ${newLevel} and earned +150 RP!`,
          "success"
        );
      }
      // Trigger global confetti if helper is loaded
      if (typeof burstConfetti === 'function') {
        setTimeout(() => burstConfetti(document.body), 100);
      }
    }
    
    return this.updateProfile(updates);
  },

  addRp(amount) {
    const player = this.getProfile();
    let rp = (player.rp || 0) + amount;
    let tier = player.tier || "Diamond III";
    
    // Simple tier progression mock logic
    if (rp >= 4200) {
      tier = "Crown V";
    } else if (rp >= 3800) {
      tier = "Diamond I";
    } else if (rp >= 3400) {
      tier = "Diamond II";
    } else {
      tier = "Diamond III";
    }
    
    return this.updateProfile({ rp, tier });
  },

  recalculateStats() {
    const matches = GSStorage.get('matchHistory') || [];
    const player = this.getProfile();
    if (matches.length === 0) return player;

    const totalMatches = matches.length;
    const totalKills = matches.reduce((sum, m) => sum + (m.kills || 0), 0);
    const totalDamage = matches.reduce((sum, m) => sum + (m.damage || 0), 0);
    const wins = matches.filter(m => m.placement === 1).length;
    
    const winRate = ((wins / totalMatches) * 100).toFixed(1) + "%";
    const kda = (totalKills / totalMatches).toFixed(1);
    const avgDamage = Math.round(totalDamage / totalMatches);
    
    // Lifetime peak/aggregate parameters
    let highestDamage = 0;
    let highestKills = 0;
    let longestSurvivalSec = 0;
    let totalSurvivalSec = 0;
    let bestAccuracy = 0;
    let totalPlacement = 0;

    matches.forEach(m => {
      if ((m.damage || 0) > highestDamage) highestDamage = m.damage;
      if ((m.kills || 0) > highestKills) highestKills = m.kills;
      if ((m.accuracy || 0) > bestAccuracy) bestAccuracy = m.accuracy;
      totalPlacement += (m.placement || 10);
      
      // Parse MM:SS survival time
      const timeParts = (m.survivalTime || "0:00").split(":");
      const secs = (parseInt(timeParts[0], 10) * 60) + parseInt(timeParts[1] || "0", 10);
      totalSurvivalSec += secs;
      if (secs > longestSurvivalSec) longestSurvivalSec = secs;
    });

    const formatTime = (totalSecs) => {
      const mins = Math.floor(totalSecs / 60);
      const secs = totalSecs % 60;
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const avgPlacement = (totalPlacement / totalMatches).toFixed(1);
    
    // Favorite weapon and map calculations
    const weaponCounts = {};
    const mapCounts = {};
    matches.forEach(m => {
      if (m.weapon) weaponCounts[m.weapon] = (weaponCounts[m.weapon] || 0) + 1;
      if (m.map) mapCounts[m.map] = (mapCounts[m.map] || 0) + 1;
    });
    
    let favWeapon = player.favouriteWeapon || "M416";
    let maxW = 0;
    for (let w in weaponCounts) {
      if (weaponCounts[w] > maxW) { maxW = weaponCounts[w]; favWeapon = w; }
    }
    
    let favMap = "Erangel";
    let maxM = 0;
    for (let m in mapCounts) {
      if (mapCounts[m] > maxM) { maxM = mapCounts[m]; favMap = m; }
    }

    // Update player profile fields
    const updated = this.updateProfile({
      matchesPlayed: totalMatches,
      winRate,
      kda,
      favouriteWeapon: favWeapon,
      favouriteMap: favMap,
      highestDamage,
      highestKills,
      bestAccuracy,
      avgPlacement,
      longestSurvival: formatTime(longestSurvivalSec),
      levelName: this.getLevelTitle(player.level || 2)
    });

    // Update season statistics values
    const seasonStats = GSStorage.get('seasonStats') || [];
    const updatedSeasonStats = seasonStats.map(s => {
      if (s.label === "Matches") return { ...s, value: totalMatches };
      if (s.label === "Wins") return { ...s, value: wins };
      if (s.label === "Kills") return { ...s, value: totalKills };
      if (s.label === "KDA") return { ...s, value: kda };
      if (s.label === "Avg. Damage") return { ...s, value: avgDamage };
      return s;
    });
    GSStorage.set('seasonStats', updatedSeasonStats);

    // Run achievements checklist triggers
    this.checkAchievementsProgress(matches, highestDamage, totalKills, bestAccuracy);

    return updated;
  },

  checkAchievementsProgress(matches, maxDmg, totalKills, maxAcc) {
    if (matches.length >= 1) this.unlockAchievement("a1"); // First Chicken dinner - rename title rule or map first match
    if (totalKills >= 100) this.unlockAchievement("a4"); // 100 Kills / 500 Kills badge mapping
    if (maxDmg >= 500) this.unlockAchievement("a2"); // 500 Damage unlocked
    
    // Top 10 match
    const hasTop10 = matches.some(m => m.placement <= 10);
    if (hasTop10) this.unlockAchievement("a6"); // Streak or top 10

    // Chicken dinner
    const hasWin = matches.some(m => m.placement === 1);
    if (hasWin) this.unlockAchievement("a3"); // Diamond Tier or Chicken Dinner

    // Accuracy Master
    if (maxAcc >= 40) this.unlockAchievement("a5");
  },

  unlockAchievement(id) {
    const achievements = GSStorage.get('achievements') || [];
    let newlyUnlocked = false;
    const updated = achievements.map(a => {
      if (a.id === id && !a.unlocked) {
        newlyUnlocked = true;
        const now = new Date();
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const dateStr = months[now.getMonth()] + " " + now.getDate();
        return { ...a, unlocked: true, date: dateStr };
      }
      return a;
    });

    if (newlyUnlocked) {
      GSStorage.set('achievements', updated);
      const achievement = updated.find(a => a.id === id);
      if (typeof GSNotification !== 'undefined') {
        GSNotification.create(
          "🏆 Achievement Unlocked!",
          `Unlocked '${achievement.title}' — Great performance!`,
          "zap"
        );
      }
      // Confetti burst
      if (typeof burstConfetti === 'function') {
        setTimeout(() => burstConfetti(document.body), 100);
      }
    }
  }
};
