// ============ GAMESENSE API MODULE ============
// Integrates with Gemini API and OpenAI API, falling back to a smart local coaching simulator.

const GSApi = {
  generateIntelligentReport(m) {
    const placement = m.placement || 10;
    const kills = m.kills || 0;
    const damage = m.damage || 0;
    const accuracy = m.accuracy || 0;
    const headshots = m.headshotPct || 0;
    
    const timeParts = (m.survivalTime || "0:00").split(":");
    const survivalMins = parseFloat(timeParts[0]) + (parseFloat(timeParts[1] || 0) / 60);

    const placementScore = Math.max(0, 100 - (placement - 1) * 7);
    const killsScore = Math.min(100, kills * 12);
    const damageScore = Math.min(100, damage / 8);
    const score = Math.round(placementScore * 0.4 + killsScore * 0.3 + damageScore * 0.3);

    let rating = 'Bronze';
    if (score >= 90) rating = 'S+';
    else if (score >= 80) rating = 'A';
    else if (score >= 70) rating = 'B+';
    else if (score >= 50) rating = 'B';
    else rating = 'C';

    const strengths = [];
    if (kills >= 5) strengths.push("Fragging Output");
    if (damage >= 600) strengths.push("High Damage Impact");
    if (accuracy >= 30) strengths.push("Precise Aim Control");
    if (headshots >= 20) strengths.push("Headshot Precision");
    if (survivalMins >= 15) strengths.push("End-game Survival");
    if (placement <= 5) strengths.push("Consistent Placement");
    if (strengths.length === 0) strengths.push("Tactical Safety");

    const weaknesses = [];
    if (kills <= 1) weaknesses.push("Low Fragging Efficiency");
    if (damage <= 200) weaknesses.push("Passive Damage Output");
    if (accuracy <= 20) weaknesses.push("Inconsistent Recoil Control");
    if (headshots <= 10) weaknesses.push("Low Headshot Ratio");
    if (survivalMins <= 10) weaknesses.push("Early-game Elimination");
    if (placement >= 15) weaknesses.push("Poor Zone Rotations");
    if (weaknesses.length === 0) weaknesses.push("None (Solid Execution)");

    const mistakes = [];
    if (placement >= 15) {
      mistakes.push("Landed in a crowded drop zone without checking weapon clusters.");
      mistakes.push("Rotated straight through low ground center fields under fire.");
    } else if (placement >= 8) {
      mistakes.push("Overcommitted to an aggressive push without checking for third-party covers.");
      mistakes.push("Failed to clear nearby tree covers before healing up.");
    } else {
      mistakes.push("Took passive positions in the final circle instead of contesting high ground.");
    }
    if (accuracy <= 22) {
      mistakes.push("Fired full-auto sprays at long-range without switching to tap fires.");
    }

    const suggestions = [];
    if (accuracy <= 25) {
      suggestions.push("Adjust horizontal/vertical recoil sensitivity sliders by -2%.");
      suggestions.push("Focus on crosshair pre-aiming before ads zooming.");
    }
    if (survivalMins <= 12) {
      suggestions.push("Secure a Dacia or Buggy vehicle early to guarantee safe mid-game rotations.");
      suggestions.push("Avoid central compounds during the 3rd and 4th zone shrink phases.");
    }
    if (kills >= 4) {
      suggestions.push("Keep taking active third-party support angles to maintain high KDA outputs.");
    } else {
      suggestions.push("Stick with teammates and play close companion covers to split enemy fire.");
    }

    let drill = "Zone-edge positioning replay review";
    if (accuracy <= 25) {
      drill = "Close-range spray control — 50 kills";
    } else if (survivalMins <= 12) {
      drill = "Treeline-to-treeline rotation drill";
    }

    return {
      score,
      rating,
      strengths,
      weaknesses,
      mistakes,
      suggestions,
      drill
    };
  },

  getSettings() {
    return GSStorage.get('settings') || { apiProvider: 'local', apiKeys: { gemini: '', openai: '' } };
  },

  async askCoach(userMessage, chatHistory = []) {
    const settings = this.getSettings();
    const provider = settings.apiProvider || 'local';
    const keys = settings.apiKeys || {};

    const player = GSStorage.get('player') || {};
    const matches = GSStorage.get('matchHistory') || [];
    const promptConfig = GSStorage.get('aiPrompts') || { system: "You are a professional BGMI coach." };

    // Format player statistics context for the AI prompt
    const playerContext = `
Player Profile:
- BGMI Username: ${player.name}
- Current Rank: ${player.tier} (RP: ${player.rp})
- Playstyle: ${player.playstyle}
- Favorite Weapon: ${player.favouriteWeapon}
- Favorite Landing Spot: ${player.favouriteLandingSpot}
- Season Stats: KDA: ${player.kda}, Win Rate: ${player.winRate}, Matches Played: ${player.matchesPlayed}

Recent Match Stats:
${matches.slice(0, 3).map((m, i) => `Match ${i+1}: Map: ${m.map}, Mode: ${m.mode}, Placement: #${m.placement}, Kills: ${m.kills}, Dmg: ${m.damage}, Accuracy: ${m.accuracy}%, Headshots: ${m.headshotPct}%, Grade Score: ${m.score}/100`).join('\n')}
`;

    const systemPrompt = `${promptConfig.system}\n\nHere is the current player's data for context:\n${playerContext}`;

    if (provider === 'gemini' && keys.gemini) {
      return this.callGemini(keys.gemini, systemPrompt, userMessage, chatHistory);
    } else if (provider === 'openai' && keys.openai) {
      return this.callOpenAI(keys.openai, systemPrompt, userMessage, chatHistory);
    } else {
      // Offline / Local Simulation Fallback
      return this.localSimulateResponse(userMessage, player, matches);
    }
  },

  async callGemini(apiKey, systemPrompt, userMessage, chatHistory) {
    try {
      // Format chat history for Gemini API API
      const contents = [];
      
      // Inject system context into the first message
      contents.push({
        role: 'user',
        parts: [{ text: `${systemPrompt}\n\nUser Question: ${userMessage}` }]
      });

      // Add recent chat history if available
      chatHistory.slice(-4).forEach(msg => {
        contents.push({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        });
      });

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents })
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || 'API request failed');
      }

      const resData = await response.json();
      return resData.candidates?.[0]?.content?.parts?.[0]?.text || "I couldn't generate a response. Please check your prompt configuration.";
    } catch (e) {
      console.error("Gemini API Error:", e);
      return `[Gemini API Error]: ${e.message}. Falling back to offline local diagnostics... \n\n${await this.localSimulateResponse(userMessage)}`;
    }
  },

  async callOpenAI(apiKey, systemPrompt, userMessage, chatHistory) {
    try {
      const messages = [{ role: 'system', content: systemPrompt }];
      
      // Append history
      chatHistory.slice(-4).forEach(msg => {
        messages.push({
          role: msg.sender === 'user' ? 'user' : 'assistant',
          content: msg.text
        });
      });

      messages.push({ role: 'user', content: userMessage });

      const url = `https://api.openai.com/v1/chat/completions`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages,
          max_tokens: 150
        })
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error?.message || 'API request failed');
      }

      const resData = await response.json();
      return resData.choices?.[0]?.message?.content || "I couldn't compile a response.";
    } catch (e) {
      console.error("OpenAI API Error:", e);
      return `[OpenAI Error]: ${e.message}. Falling back to offline local diagnostics... \n\n${await this.localSimulateResponse(userMessage)}`;
    }
  },

  localSimulateResponse(message, player, matches) {
    player = player || GSStorage.get('player') || {};
    matches = matches || GSStorage.get('matchHistory') || [];
    
    const query = message.toLowerCase();
    
    // Core keyword responses
    if (query.includes('close-range') || query.includes('aim') || query.includes('spray') || query.includes('fight')) {
      return `To improve close-range fights with your current favorite weapon, the ${player.favouriteWeapon}, focus on crosshair placement at head height before ads zooming. Try using a laser sight attachment to reduce hip-fire spread. I recommend completing the 'Close-range spray control' drill in your Practice Plan.`;
    }
    
    if (query.includes('rotate') || query.includes('rotation') || query.includes('circle') || query.includes('zone')) {
      return `For safer mid-game rotations, avoid moving directly through central open fields in ${matches[0]?.map || 'Erangel'}. Scout high ground compounds early using vehicles, and hold the edge of the blue zone to clear your back before moving. I've added a Rotation Drill to your Practice Plan.`;
    }
    
    if (query.includes('landing') || query.includes('spot') || query.includes('hot drop') || query.includes('pochinki')) {
      return `Landing at hot-spots like ${player.favouriteLandingSpot} requires high loot-speed. If you fail to find a gun immediately, fall back to secondary clusters. Practice clearing house corners immediately on entry and secure a vehicle to rotate out if contested by superior squad tiers.`;
    }
    
    if (query.includes('kd') || query.includes('kda') || query.includes('improve') || query.includes('damage')) {
      return `Your KDA is currently ${player.kda} and AI overall score is ${player.aiScore}/100. To push into the next tier (${player.tier === 'Diamond III' ? 'Diamond II' : 'Diamond III'}), you need to increase average damage from ${Math.round(player.rp * 0.15)} to over 600. Focus on finishing off knocked enemies and taking active third-party support fights.`;
    }
    
    if (query.includes('drill') || query.includes('practice') || query.includes('plan')) {
      return `Your practice metrics show your lowest skill radar sector is 'Rotation' (47). Try the 'Treeline-to-treeline rotation' drill today to boost your positioning score and claim the +150 XP challenge reward.`;
    }

    // Default response combining actual player context
    return `Hello! As your GameSense coach, I noticed you have been running ${player.favouriteWeapon} with an ${player.playstyle} playstyle. In your last match on ${matches[0]?.map || 'Erangel'} (Placement #${matches[0]?.placement || 7}), you got ${matches[0]?.kills || 4} kills. Try holding angles longer during defensive setups to boost your mid-game survival score.`;
  },

  // Backend connection simulation
  setProvider(provider, keys) {
    const settings = this.getSettings();
    settings.apiProvider = provider;
    if (keys) {
      if (keys.gemini !== undefined) settings.apiKeys.gemini = keys.gemini;
      if (keys.openai !== undefined) settings.apiKeys.openai = keys.openai;
    }
    GSStorage.set('settings', settings);
  }
};
