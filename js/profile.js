// ============ GAMESENSE PROFILE MODULE ============
// Handles editing profile fields, uploading custom avatars, and calculating stats.

const GSProfile = {
  getProfile() {
    return GSStorage.get('player');
  },

  saveProfile(formData) {
    const player = this.getProfile();
    const updated = {
      ...player,
      name: formData.name || player.name,
      username: formData.username ? (formData.username.startsWith('@') ? formData.username : '@' + formData.username) : player.username,
      bgmiId: formData.bgmiId || player.bgmiId,
      favouriteWeapon: formData.favouriteWeapon || player.favouriteWeapon,
      favouriteLandingSpot: formData.favouriteLandingSpot || player.favouriteLandingSpot,
      playstyle: formData.playstyle || player.playstyle,
      avatar: formData.avatar || player.avatar
    };

    GSStorage.set('player', updated);
    
    // Recalculate stats with the updated values
    GSUser.recalculateStats();

    if (typeof GSNotification !== 'undefined') {
      GSNotification.create(
        "Profile Updated!",
        "Your BGMI profile changes have been saved successfully.",
        "success"
      );
    }
    
    return updated;
  },

  handleImageUpload(file, callback) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target.result;
      this.saveProfile({ avatar: base64 });
      if (callback) callback(base64);
    };
    reader.readAsDataURL(file);
  }
};
