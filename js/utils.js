// Utility functions and visual effects
console.log('🔧 utils.js VERSION 10 LOADED - Pokeball Catch Animations');

class VisualEffects {
  constructor() {
    this.particles = [];
    this.screenShake = { active: false, intensity: 0, duration: 0, elapsed: 0 };
    this.projectiles = [];
    this.deathAnimations = [];
    this.evolutionEffects = [];
  }

  // Screen shake effect
  startScreenShake(intensity = 5, duration = 300) {
    this.screenShake = {
      active: true,
      intensity: intensity,
      duration: duration,
      elapsed: 0
    };
  }

  updateScreenShake(deltaTime) {
    if (this.screenShake.active) {
      this.screenShake.elapsed += deltaTime;
      if (this.screenShake.elapsed >= this.screenShake.duration) {
        this.screenShake.active = false;
        return { x: 0, y: 0 };
      }
      const progress = 1 - (this.screenShake.elapsed / this.screenShake.duration);
      const intensity = this.screenShake.intensity * progress;
      return {
        x: (Math.random() - 0.5) * intensity * 2,
        y: (Math.random() - 0.5) * intensity * 2
      };
    }
    return { x: 0, y: 0 };
  }

  // Particle system
  createParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4 - 2,
        life: 1.0,
        decay: 0.02 + Math.random() * 0.02,
        color: color,
        size: 3 + Math.random() * 3
      });
    }
  }

  updateParticles() {
    this.particles = this.particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.2; // Gravity
      p.life -= p.decay;
      return p.life > 0;
    });
  }

  drawParticles(ctx) {
    this.particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  // Fade transition effect
  drawFadeTransition(ctx, progress, width, height) {
    ctx.fillStyle = `rgba(0, 0, 0, ${progress})`;
    ctx.fillRect(0, 0, width, height);
  }

  // Damage number floating effect
  createDamageNumber(x, y, damage, isCritical = false, isHealing = false) {
    this.damageNumbers = this.damageNumbers || [];
    this.damageNumbers.push({
      x: x,
      y: y,
      damage: damage,
      life: 1.0,
      isCritical: isCritical,
      isHealing: isHealing,
      vy: -2,
      vx: (Math.random() - 0.5) * 2
    });
  }

  updateDamageNumbers() {
    if (!this.damageNumbers) this.damageNumbers = [];
    this.damageNumbers = this.damageNumbers.filter(dn => {
      dn.y += dn.vy;
      dn.x += dn.vx;
      dn.vy -= 0.1; // Gravity
      dn.life -= 0.02;
      return dn.life > 0;
    });
  }

  drawDamageNumbers(ctx) {
    if (!this.damageNumbers) return;
    this.damageNumbers.forEach(dn => {
      ctx.save();
      ctx.globalAlpha = dn.life;
      ctx.font = dn.isCritical ? 'bold 32px Arial' : 'bold 24px Arial';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;

      if (dn.isHealing) {
        ctx.fillStyle = '#4CAF50';
      } else if (dn.isCritical) {
        ctx.fillStyle = '#FFD700';
      } else {
        ctx.fillStyle = '#fff';
      }

      const text = dn.isHealing ? `+${dn.damage}` : `-${dn.damage}`;
      ctx.strokeText(text, dn.x, dn.y);
      ctx.fillText(text, dn.x, dn.y);

      if (dn.isCritical) {
        ctx.font = 'bold 16px Arial';
        ctx.fillStyle = '#FF4444';
        ctx.fillText('CRITICAL!', dn.x - 20, dn.y - 30);
      }

      ctx.restore();
    });
  }

  // Flash effect for screen
  createFlash(color = '#fff', intensity = 0.8) {
    console.log('⚡ Flash created:', color, intensity); // Debug
    this.flash = {
      active: true,
      color: color,
      intensity: intensity,
      life: 1.0
    };
  }

  updateFlash(deltaTime) {
    if (this.flash && this.flash.active) {
      this.flash.life -= 0.02; // Slower fade
      if (this.flash.life <= 0) {
        console.log('✅ Flash cleared'); // Debug
        this.flash.active = false;
        this.flash = null;
      }
    }
  }

  drawFlash(ctx, width, height) {
    if (this.flash && this.flash.active) {
      ctx.save();
      ctx.globalAlpha = this.flash.life * this.flash.intensity;
      ctx.fillStyle = this.flash.color;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  }

  // Death animation for monsters
  createDeathAnimation(x, y, sprite, isEnemy = true, name = 'Monster') {
    console.log('💀 Creating death animation at', x, y);
    this.deathAnimations.push({
      x: x,
      y: y,
      sprite: sprite,
      isEnemy: isEnemy,
      name: name,
      progress: 0,
      opacity: 1,
      scale: 1,
      rotation: 0,
      particleTimer: 0,
      textY: y - 40 // Text position above sprite
    });
  }

  updateDeathAnimations(deltaTime) {
    if (!this.deathAnimations) this.deathAnimations = [];

    this.deathAnimations = this.deathAnimations.filter(anim => {
      anim.progress += deltaTime / 2000; // 2 second animation
      anim.opacity = 1 - anim.progress;
      anim.scale = 1 + (anim.progress * 0.3); // Slight grow
      anim.rotation = anim.progress * Math.PI * 2; // Spin
      anim.y -= deltaTime / 50; // Float up

      // Create particles periodically
      anim.particleTimer += deltaTime;
      if (anim.particleTimer > 50 && anim.progress < 0.8) {
        this.createParticles(anim.x, anim.y, '#888888', 3);
        anim.particleTimer = 0;
      }

      return anim.progress < 1.0;
    });
  }

  drawDeathAnimations(ctx) {
    if (!this.deathAnimations) return;

    this.deathAnimations.forEach(anim => {
      // Draw sprite
      if (anim.sprite) {
        ctx.save();
        ctx.globalAlpha = anim.opacity;
        ctx.translate(anim.x, anim.y);
        ctx.rotate(anim.rotation);
        ctx.scale(anim.scale, anim.scale);
        ctx.drawImage(anim.sprite, -anim.sprite.width / 2, -anim.sprite.height / 2);
        ctx.restore();
      }

      // Draw "Lost!" text above
      ctx.save();
      ctx.globalAlpha = anim.opacity;
      ctx.font = 'bold 20px Arial';
      ctx.fillStyle = '#FF0000';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.textAlign = 'center';
      const textY = anim.textY - (anim.progress * 30); // Float up
      ctx.strokeText('Lost!', anim.x, textY);
      ctx.fillText('Lost!', anim.x, textY);
      ctx.restore();
    });
  }

  // Evolution/Revival effect
  createEvolutionEffect(x, y, duration = 3000) {
    console.log('✨ Creating evolution effect at', x, y);
    this.evolutionEffects.push({
      x: x,
      y: y,
      progress: 0,
      duration: duration,
      glowIntensity: 0,
      particleTimer: 0,
      ringSize: 0
    });
  }

  updateEvolutionEffects(deltaTime) {
    if (!this.evolutionEffects) this.evolutionEffects = [];

    this.evolutionEffects = this.evolutionEffects.filter(effect => {
      effect.progress += deltaTime;
      const normalizedProgress = effect.progress / effect.duration;

      // Pulsing glow
      effect.glowIntensity = Math.sin(effect.progress / 100) * 0.5 + 0.5;
      effect.ringSize = normalizedProgress * 100;

      // Create sparkle particles
      effect.particleTimer += deltaTime;
      if (effect.particleTimer > 30) {
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * 50;
        const px = effect.x + Math.cos(angle) * distance;
        const py = effect.y + Math.sin(angle) * distance;
        this.createParticles(px, py, '#FFD700', 2);
        effect.particleTimer = 0;
      }

      return effect.progress < effect.duration;
    });
  }

  drawEvolutionEffects(ctx) {
    if (!this.evolutionEffects) return;

    this.evolutionEffects.forEach(effect => {
      ctx.save();

      // Glowing ring
      ctx.globalAlpha = effect.glowIntensity;
      ctx.strokeStyle = '#FFD700';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, effect.ringSize, 0, Math.PI * 2);
      ctx.stroke();

      // Inner glow
      const gradient = ctx.createRadialGradient(effect.x, effect.y, 0, effect.x, effect.y, 50);
      gradient.addColorStop(0, `rgba(255, 215, 0, ${effect.glowIntensity})`);
      gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(effect.x - 50, effect.y - 50, 100, 100);

      ctx.restore();
    });
  }

  // Healing light effect - yellow light from above
  createHealingLight(x, y, duration = 1500) {
    if (!this.healingLights) this.healingLights = [];
    console.log('✨ Creating healing light at', x, y);
    this.healingLights.push({
      x: x,
      y: y - 100, // Start above
      targetY: y,
      progress: 0,
      duration: duration,
      opacity: 0,
      beamWidth: 60
    });
  }

  updateHealingLights(deltaTime) {
    if (!this.healingLights) this.healingLights = [];

    this.healingLights = this.healingLights.filter(light => {
      light.progress += deltaTime;
      const normalizedProgress = light.progress / light.duration;

      // Fade in then out
      if (normalizedProgress < 0.3) {
        light.opacity = normalizedProgress / 0.3;
      } else if (normalizedProgress > 0.7) {
        light.opacity = (1 - normalizedProgress) / 0.3;
      } else {
        light.opacity = 1;
      }

      // Move down slightly
      light.y = light.y + deltaTime / 100;

      return light.progress < light.duration;
    });
  }

  drawHealingLights(ctx) {
    if (!this.healingLights) return;

    this.healingLights.forEach(light => {
      ctx.save();
      ctx.globalAlpha = light.opacity * 0.6;

      // Create vertical gradient beam
      const gradient = ctx.createLinearGradient(
        light.x, light.y - 100,
        light.x, light.targetY
      );
      gradient.addColorStop(0, 'rgba(255, 255, 150, 0)');
      gradient.addColorStop(0.5, 'rgba(255, 255, 150, 0.8)');
      gradient.addColorStop(1, 'rgba(255, 215, 0, 0.4)');

      // Draw beam
      ctx.fillStyle = gradient;
      ctx.fillRect(light.x - light.beamWidth / 2, light.y - 100, light.beamWidth, 150);

      // Add sparkles
      for (let i = 0; i < 3; i++) {
        const sparkleX = light.x + (Math.random() - 0.5) * light.beamWidth;
        const sparkleY = light.y + Math.random() * 100;
        const size = 2 + Math.random() * 3;

        ctx.fillStyle = '#FFD700';
        ctx.fillRect(sparkleX - size / 2, sparkleY - size / 2, size, size);
      }

      ctx.restore();
    });
  }

  // Healing gleam effect - makes the character glow when healing
  createHealingGleam(x, y, duration = 1000) {
    if (!this.healingGleams) this.healingGleams = [];
    this.healingGleams.push({
      x: x,
      y: y,
      progress: 0,
      duration: duration,
      pulseIntensity: 0
    });
  }

  updateHealingGleams(deltaTime) {
    if (!this.healingGleams) this.healingGleams = [];

    this.healingGleams = this.healingGleams.filter(gleam => {
      gleam.progress += deltaTime;
      const normalizedProgress = gleam.progress / gleam.duration;

      // Pulse effect - multiple waves
      const pulseCount = 3;
      gleam.pulseIntensity = Math.sin(normalizedProgress * Math.PI * pulseCount) * (1 - normalizedProgress);

      return gleam.progress < gleam.duration;
    });
  }

  drawHealingGleams(ctx) {
    if (!this.healingGleams) return;

    this.healingGleams.forEach(gleam => {
      ctx.save();

      // Create radial glow around character
      const glowRadius = 60 + gleam.pulseIntensity * 30;
      const gradient = ctx.createRadialGradient(
        gleam.x, gleam.y,
        0,
        gleam.x, gleam.y,
        glowRadius
      );

      const alpha = gleam.pulseIntensity * 0.7;
      gradient.addColorStop(0, `rgba(255, 255, 200, ${alpha})`);
      gradient.addColorStop(0.4, `rgba(255, 215, 0, ${alpha * 0.6})`);
      gradient.addColorStop(0.7, `rgba(255, 255, 150, ${alpha * 0.3})`);
      gradient.addColorStop(1, 'rgba(255, 255, 150, 0)');

      ctx.fillStyle = gradient;
      ctx.fillRect(gleam.x - glowRadius, gleam.y - glowRadius, glowRadius * 2, glowRadius * 2);

      // Add rotating sparkles
      for (let i = 0; i < 5; i++) {
        const angle = (gleam.progress / 100) + (i * Math.PI * 2 / 5);
        const radius = 40 + gleam.pulseIntensity * 20;
        const sparkleX = gleam.x + Math.cos(angle) * radius;
        const sparkleY = gleam.y + Math.sin(angle) * radius;
        const size = 3 + gleam.pulseIntensity * 4;

        ctx.globalAlpha = gleam.pulseIntensity;
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(sparkleX, sparkleY, size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    });
  }

  // Pokeball catch animation - successful capture (simplified)
  createCatchAnimation(x, y, monsterSprite, onComplete) {
    if (!this.catchAnimations) this.catchAnimations = [];

    this.catchAnimations.push({
      x: x,
      y: y,
      monsterSprite: monsterSprite,
      progress: 0,
      duration: 2000, // Reduced from 4000
      monsterOpacity: 1,
      sparkles: [],
      onComplete: onComplete
    });
  }

  // Pokeball break animation - failed capture
  createCatchFailAnimation(x, y, onComplete) {
    if (!this.catchFailAnimations) this.catchFailAnimations = [];

    this.catchFailAnimations.push({
      x: x,
      y: y,
      progress: 0,
      duration: 1000, // Reduced from 2000 for simplicity
      pokeballY: y - 100,
      pokeballRotation: 0,
      bounceVelocity: 0,
      broken: false,
      onComplete: onComplete
    });
  }

  updateCatchAnimations(deltaTime) {
    if (!this.catchAnimations) this.catchAnimations = [];

    this.catchAnimations = this.catchAnimations.filter(anim => {
      anim.progress += deltaTime;
      const normalizedProgress = anim.progress / anim.duration;

      // Simple fade out with sparkles
      anim.monsterOpacity = 1 - normalizedProgress;

      // Add sparkles
      if (Math.random() < 0.1) {
        anim.sparkles.push({
          x: anim.x + (Math.random() - 0.5) * 60,
          y: anim.y + (Math.random() - 0.5) * 60,
          life: 1
        });
      }

      // Update sparkles
      anim.sparkles = anim.sparkles.filter(s => {
        s.life -= deltaTime / 500;
        return s.life > 0;
      });

      // Complete
      if (normalizedProgress >= 1) {
        if (anim.onComplete) anim.onComplete();
        return false;
      }
      return true;
    });
  }

  updateCatchFailAnimations(deltaTime) {
    if (!this.catchFailAnimations) this.catchFailAnimations = [];

    this.catchFailAnimations = this.catchFailAnimations.filter(anim => {
      anim.progress += deltaTime;
      const normalizedProgress = anim.progress / anim.duration;

      // Phase 1: Pokeball falls (0-30%)
      if (normalizedProgress < 0.3) {
        const phaseProgress = normalizedProgress / 0.3;
        anim.pokeballY = (anim.y - 100) + phaseProgress * 100;
      }
      // Phase 2: Pokeball bounces back (30-60%)
      else if (normalizedProgress < 0.6) {
        const phaseProgress = (normalizedProgress - 0.3) / 0.3;
        anim.pokeballY = anim.y - phaseProgress * 80;
        anim.pokeballRotation = phaseProgress * Math.PI * 2;
      }
      // Phase 3: Pokeball breaks (60-100%)
      else {
        anim.broken = true;
        anim.pokeballRotation += deltaTime / 100;
      }

      // Complete
      if (normalizedProgress >= 1) {
        if (anim.onComplete) anim.onComplete();
        return false;
      }
      return true;
    });
  }

  drawCatchAnimations(ctx) {
    if (!this.catchAnimations) return;

    this.catchAnimations.forEach(anim => {
      // Draw fading monster
      ctx.save();
      ctx.globalAlpha = anim.monsterOpacity;
      ctx.drawImage(anim.monsterSprite,
        anim.x - anim.monsterSprite.width / 4,
        anim.y - anim.monsterSprite.height / 4,
        anim.monsterSprite.width / 2,
        anim.monsterSprite.height / 2);
      ctx.restore();

      // Draw sparkles
      anim.sparkles.forEach(s => {
        ctx.save();
        ctx.globalAlpha = s.life;
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(s.x, s.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    });
  }

  drawCatchFailAnimations(ctx) {
    if (!this.catchFailAnimations) return;

    this.catchFailAnimations.forEach(anim => {
      ctx.save();

      if (!anim.broken) {
        // Draw intact pokeball
        ctx.translate(anim.x, anim.pokeballY);
        ctx.rotate(anim.pokeballRotation);

        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.fillStyle = '#FF0000';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();

        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-20, 0);
        ctx.lineTo(20, 0);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        // Draw broken pokeball pieces
        const breakProgress = (anim.progress / anim.duration - 0.6) / 0.4;

        // Top half
        ctx.save();
        ctx.translate(anim.x - breakProgress * 30, anim.pokeballY - breakProgress * 30);
        ctx.rotate(anim.pokeballRotation);
        ctx.globalAlpha = 1 - breakProgress;
        ctx.beginPath();
        ctx.arc(0, 0, 20, Math.PI, Math.PI * 2);
        ctx.fillStyle = '#FF0000';
        ctx.fill();
        ctx.restore();

        // Bottom half
        ctx.save();
        ctx.translate(anim.x + breakProgress * 30, anim.pokeballY + breakProgress * 30);
        ctx.rotate(-anim.pokeballRotation);
        ctx.globalAlpha = 1 - breakProgress;
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    });
  }

  // Impact frames - pause briefly for impact
  createImpactFrame(duration = 100) {
    this.impactFrame = {
      active: true,
      duration: duration,
      elapsed: 0
    };
  }

  updateImpactFrame(deltaTime) {
    if (this.impactFrame && this.impactFrame.active) {
      this.impactFrame.elapsed += deltaTime;
      if (this.impactFrame.elapsed >= this.impactFrame.duration) {
        this.impactFrame.active = false;
      }
      return true;
    }
    return false;
  }

  // Projectile system for attack animations
  createProjectile(startX, startY, endX, endY, color, image = null, onHit = null, skillType = 'normal', skillName = '') {
    if (!this.projectiles) this.projectiles = [];

    console.log(`🚀 Creating ${skillType} projectile: ${skillName}`);

    this.projectiles.push({
      x: startX,
      y: startY,
      startX: startX,
      startY: startY,
      endX: endX,
      endY: endY,
      progress: 0,
      speed: 0.08,
      color: color,
      image: image,
      size: 30,
      active: true,
      onHit: onHit,
      skillType: skillType,
      skillName: skillName,
      rotation: 0,
      trail: [] // For particle trail
    });
  }

  updateProjectiles() {
    if (!this.projectiles) this.projectiles = [];

    this.projectiles = this.projectiles.filter(proj => {
      if (!proj.active) return false;

      proj.progress += proj.speed;

      // Interpolate position
      const oldX = proj.x;
      const oldY = proj.y;
      proj.x = proj.startX + (proj.endX - proj.startX) * proj.progress;
      proj.y = proj.startY + (proj.endY - proj.startY) * proj.progress;

      // Update rotation for spinning effects
      proj.rotation += 0.2;

      // Add trail particles for certain types
      if (proj.skillType === 'fire' || proj.skillType === 'electric') {
        proj.trail.push({ x: oldX, y: oldY, life: 1.0 });
        // Fade trail
        proj.trail = proj.trail.filter(t => {
          t.life -= 0.05;
          return t.life > 0;
        });
      }

      // Check if reached target
      if (proj.progress >= 1.0) {
        if (proj.onHit) {
          proj.onHit();
        }
        return false;
      }

      return true;
    });
  }

  drawProjectiles(ctx) {
    if (!this.projectiles || this.projectiles.length === 0) return;

    this.projectiles.forEach(proj => {
      ctx.save();

      // Draw trail particles first
      if (proj.trail && proj.trail.length > 0) {
        proj.trail.forEach(t => {
          ctx.globalAlpha = t.life * 0.5;
          ctx.fillStyle = proj.color;
          ctx.beginPath();
          ctx.arc(t.x, t.y, 4, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      ctx.globalAlpha = 1;
      ctx.shadowColor = proj.color;
      ctx.shadowBlur = 15;

      // Draw type-specific projectiles
      switch(proj.skillType) {
        case 'fire':
          this.drawFireProjectile(ctx, proj);
          break;
        case 'water':
          this.drawWaterProjectile(ctx, proj);
          break;
        case 'grass':
          this.drawGrassProjectile(ctx, proj);
          break;
        case 'electric':
          this.drawElectricProjectile(ctx, proj);
          break;
        case 'ground':
          this.drawGroundProjectile(ctx, proj);
          break;
        default:
          this.drawDefaultProjectile(ctx, proj);
      }

      ctx.restore();
    });
  }

  // Type-specific projectile drawing methods
  drawFireProjectile(ctx, proj) {
    // 🔥 Flame ball with emoji
    ctx.font = `${proj.size}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🔥', proj.x, proj.y);

    // Add fiery glow
    ctx.fillStyle = proj.color;
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.arc(proj.x, proj.y, proj.size / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  drawWaterProjectile(ctx, proj) {
    // 💧 Water droplets
    ctx.font = `${proj.size}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('💧', proj.x, proj.y);

    // Add water wave effect
    ctx.strokeStyle = proj.color;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.size / 3 + i * 5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  drawGrassProjectile(ctx, proj) {
    // 🍃 Spinning leaves
    ctx.save();
    ctx.translate(proj.x, proj.y);
    ctx.rotate(proj.rotation);

    ctx.font = `${proj.size}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🍃', 0, 0);

    ctx.restore();

    // Add leaf particles
    ctx.fillStyle = proj.color;
    ctx.globalAlpha = 0.4;
    for (let i = 0; i < 3; i++) {
      const angle = proj.rotation + (i * Math.PI * 2 / 3);
      const x = proj.x + Math.cos(angle) * 15;
      const y = proj.y + Math.sin(angle) * 15;
      ctx.beginPath();
      ctx.ellipse(x, y, 5, 8, angle, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawElectricProjectile(ctx, proj) {
    // ⚡ Lightning bolt
    ctx.font = `${proj.size}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⚡', proj.x, proj.y);

    // Add electric sparks
    ctx.strokeStyle = '#FFFF00';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.7;
    for (let i = 0; i < 4; i++) {
      const angle = Math.random() * Math.PI * 2;
      const length = 10 + Math.random() * 10;
      ctx.beginPath();
      ctx.moveTo(proj.x, proj.y);
      ctx.lineTo(
        proj.x + Math.cos(angle) * length,
        proj.y + Math.sin(angle) * length
      );
      ctx.stroke();
    }
  }

  drawGroundProjectile(ctx, proj) {
    // 🪨 Rock/sand
    ctx.save();
    ctx.translate(proj.x, proj.y);
    ctx.rotate(proj.rotation);

    ctx.font = `${proj.size}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🪨', 0, 0);

    ctx.restore();

    // Add dust particles
    ctx.fillStyle = proj.color;
    ctx.globalAlpha = 0.3;
    for (let i = 0; i < 5; i++) {
      const offsetX = (Math.random() - 0.5) * 20;
      const offsetY = (Math.random() - 0.5) * 20;
      ctx.beginPath();
      ctx.arc(proj.x + offsetX, proj.y + offsetY, 2 + Math.random() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawDefaultProjectile(ctx, proj) {
    // Default colored sphere
    ctx.fillStyle = proj.color;
    ctx.beginPath();
    ctx.arc(proj.x, proj.y, proj.size / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.arc(proj.x - proj.size / 6, proj.y - proj.size / 6, proj.size / 4, 0, Math.PI * 2);
    ctx.fill();
  }

  hasActiveProjectiles() {
    return this.projectiles.length > 0;
  }
}

// UI Helper functions
class UIHelpers {
  // Draw rounded rectangle
  static roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  // Draw gradient health bar
  static drawHealthBar(ctx, x, y, width, height, currentHealth, maxHealth) {
    const healthPercent = currentHealth / maxHealth;

    // Background
    ctx.fillStyle = '#333';
    this.roundRect(ctx, x, y, width, height, 3);
    ctx.fill();

    // Health bar color based on percentage
    let barColor;
    if (healthPercent > 0.5) {
      barColor = GAME_CONFIG.COLORS.HEALTH_BAR_FULL;
    } else if (healthPercent > 0.25) {
      barColor = GAME_CONFIG.COLORS.HEALTH_BAR_MID;
    } else {
      barColor = GAME_CONFIG.COLORS.HEALTH_BAR_LOW;
    }

    // Create gradient
    const gradient = ctx.createLinearGradient(x, y, x, y + height);
    gradient.addColorStop(0, barColor);
    gradient.addColorStop(1, this.darkenColor(barColor, 0.3));

    ctx.fillStyle = gradient;
    this.roundRect(ctx, x, y, width * healthPercent, height, 3);
    ctx.fill();

    // Border
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    this.roundRect(ctx, x, y, width, height, 3);
    ctx.stroke();
  }

  // Darken color for gradient
  static darkenColor(color, amount) {
    const num = parseInt(color.replace("#", ""), 16);
    const r = Math.max(0, (num >> 16) - Math.round(255 * amount));
    const g = Math.max(0, ((num >> 8) & 0x00FF) - Math.round(255 * amount));
    const b = Math.max(0, (num & 0x0000FF) - Math.round(255 * amount));
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
  }

  // Draw type badge
  static drawTypeBadge(ctx, x, y, type) {
    const typeColors = {
      fire: '#FF6B6B',
      water: '#4ECDC4',
      grass: '#95E77D',
      electric: '#FFD93D',
      ground: '#C8A882',
      thunder: '#FFD93D'
    };

    ctx.fillStyle = typeColors[type] || '#A8A878';
    this.roundRect(ctx, x, y, 60, 20, 5);
    ctx.fill();

    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    this.roundRect(ctx, x, y, 60, 20, 5);
    ctx.stroke();

    ctx.fillStyle = '#fff';
    ctx.font = '10px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(type.toUpperCase(), x + 30, y + 14);
    ctx.textAlign = 'left';
  }

  // Draw improved message box
  static drawMessageBox(ctx, x, y, width, height, message, showCursor = false) {
    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.roundRect(ctx, x + 4, y + 4, width, height, 10);
    ctx.fill();

    // Background
    ctx.fillStyle = GAME_CONFIG.COLORS.UI_BACKGROUND;
    this.roundRect(ctx, x, y, width, height, 10);
    ctx.fill();

    // Border
    ctx.strokeStyle = GAME_CONFIG.COLORS.UI_BORDER;
    ctx.lineWidth = 3;
    this.roundRect(ctx, x, y, width, height, 10);
    ctx.stroke();

    // Message text
    ctx.fillStyle = GAME_CONFIG.COLORS.UI_TEXT;
    ctx.font = '16px Arial';
    ctx.fillText(message, x + 15, y + 30);

    // Blinking cursor
    if (showCursor && Math.floor(Date.now() / 500) % 2 === 0) {
      ctx.fillText('▼', x + width - 30, y + height - 15);
    }
  }
}

// Animation helpers
class AnimationHelper {
  static easeInOut(t) {
    return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  }

  static easeOut(t) {
    return t * (2 - t);
  }

  static easeIn(t) {
    return t * t;
  }

  static lerp(start, end, t) {
    return start + (end - start) * t;
  }
}

// Create global instances
const visualEffects = new VisualEffects();
const uiHelpers = UIHelpers;
const animHelper = AnimationHelper;
