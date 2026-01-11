// battle.js
console.log('🔧 battle.js VERSION 16 LOADED - Dialogue Higher Without Names');

class Battle {
  constructor(playerMonsters, enemyMonsters, isWildBattle, npcSrc, price) {
    this.active = false;
    this.transitionProgress = 0;
    this.transitionDuration = GAME_CONFIG.TRANSITION_DURATION;
    this.activePlayerMonster = playerMonsters[0];
    this.activeEnemyMonster = enemyMonsters[0];
    this.enemyMonsterIndex = 0;
    this.playerMonsterIndex = 0;
    this.playerSprite = new Image();
    this.playerSprite.src = 'assets/images/npc/player.png'; // Replace with the path to your player sprite
    this.enemySprite = new Image();
    this.enemySprite.src = npcSrc; // Replace with the path to your enemy sprite
    this.playerHealth = 100;
    this.enemyHealth = 100;
    this.moveSelected = null;
    this.battleBackground = new Image();
    this.battleBackground.src = 'assets/images/battle-background2.png'; // Replace with the path to your battle background image
    this.actionSelected = 0;
    this.playerMonsters = playerMonsters;
    this.enemyMonsters = enemyMonsters;
    this.meetingTrainer = true;

    this.isWildBattle = isWildBattle;
    this.itemSelected = 0;
    this.skillEffectProgress = null;
    this.enemySkillSelected = null;
    this.enemySkillEffectProgress = null;
    this.playerMonsterOpacity = 1;
    this.enemyMonsterOpacity = 1;
    this.currentMessage = '';
    this.setNextAlivePlayerMonster();
    this.setNextAliveEnemyMonster();
    this.price = price;

    // Animation timing
    this.animationTime = 0;
    this.monsterBounce = 0;

    // Countdown timer for player inactivity
    this.idleTimer = 0;
    this.idleTimeLimit = 5000; // 5 seconds in milliseconds
    this.canStartTimer = false;

    // Battle commentary system
    this.commentary = '';
    this.commentaryTime = 0;
    this.commentaryDuration = 2000; // 2 seconds
    this.commentarySource = ''; // 'player' or 'enemy'
  }

  update(deltaTime) {
    if (!this.active || (typeof gamePaused !== 'undefined' && gamePaused)) return;

    if (this.transitionProgress < this.transitionDuration) {
      this.transitionProgress += deltaTime;
      if (this.transitionProgress > this.transitionDuration) {
        this.transitionProgress = this.transitionDuration;
      }
    }

    if (this.skillEffectProgress !== null) {
      this.skillEffectProgress += deltaTime / GAME_CONFIG.SKILL_EFFECT_DURATION;
      if (this.skillEffectProgress >= 1) {
        this.skillEffectProgress = null;
      }
    }

    if (this.enemySkillEffectProgress !== null) {
      this.enemySkillEffectProgress += deltaTime / GAME_CONFIG.SKILL_EFFECT_DURATION;
      if (this.enemySkillEffectProgress >= 1) {
        this.enemySkillEffectProgress = null;
      }
    }

    // Update visual effects
    visualEffects.updateParticles();
    visualEffects.updateDamageNumbers();
    visualEffects.updateFlash(deltaTime);
    visualEffects.updateDeathAnimations(deltaTime);
    visualEffects.updateEvolutionEffects(deltaTime);
    visualEffects.updateHealingLights(deltaTime);
    visualEffects.updateHealingGleams(deltaTime);
    visualEffects.updateCatchAnimations(deltaTime);
    visualEffects.updateCatchFailAnimations(deltaTime);

    // Debug: Check if projectiles exist before updating
    if (visualEffects.projectiles && visualEffects.projectiles.length > 0) {
      console.log(`🎮 Battle updating ${visualEffects.projectiles.length} projectiles`);
    }
    visualEffects.updateProjectiles();

    // Update monster floating animation
    this.animationTime += deltaTime / 1000;
    this.monsterBounce = Math.sin(this.animationTime * 2) * 5;

    // Update battle commentary timer
    if (this.commentary && this.commentaryTime < this.commentaryDuration) {
      this.commentaryTime += deltaTime;
    }

    // Update idle timer - only when player can act (allow during animations)
    if (this.canStartTimer && !this.meetingTrainer && this.moveSelected === null && !this.currentMessage) {
      this.idleTimer += deltaTime;

      // Show countdown warning at 3 seconds
      if (this.idleTimer >= 2000 && this.idleTimer < 2100) {
        this.showCommentary(this.getRandomCommentary('countdownWarning'), 'neutral');
      }

      if (this.idleTimer >= this.idleTimeLimit) {
        // Time's up! Enemy attacks automatically
        this.idleTimer = 0;
        this.canStartTimer = false;
        this.triggerEnemyAttack();
      }
    }
  }

  setNextAlivePlayerMonster() {
    while (this.playerMonsterIndex < this.playerMonsters.length) {
      if (this.playerMonsters[this.playerMonsterIndex].isAlive()) {
        this.activePlayerMonster = this.playerMonsters[this.playerMonsterIndex];
        return;
      }
      this.playerMonsterIndex++;
    }
  }

  setNextAliveEnemyMonster() {
    while (this.enemyMonsterIndex < this.enemyMonsters.length) {
      if (this.enemyMonsters[this.enemyMonsterIndex].isAlive()) {
        this.activeEnemyMonster = this.enemyMonsters[this.enemyMonsterIndex];
        return;
      }
      this.enemyMonsterIndex++;
    }
  }

  showCommentary(text, source) {
    this.commentary = text;
    this.commentaryTime = 0;
    this.commentarySource = source || 'player'; // 'player' or 'enemy'
  }

  getRandomCommentary(type) {
    const commentaries = {
      playerAttack: [
        "Eat this, b*tch!",
        "Get f*cked!",
        "Take it, loser!",
        "How you like that?!",
        "Demolish time!",
        "Annihilate!",
        "Rekt!",
        "Obliterated!",
        "Boom! Headshot!",
        "Cya later, sucker!"
      ],
      superEffective: [
        "Oh sh*t, that HURT!",
        "F*ck yeah! Critical!",
        "DESTROYED!",
        "Absolutely massacred!",
        "GET WRECKED!",
        "Annihilated!"
      ],
      lowDamage: [
        "That tickled, weakling!",
        "Is that all you got?",
        "Pathetic attempt!",
        "Barely a scratch, noob!",
        "Weak sauce!"
      ],
      enemyAttack: [
        "My turn, punk!",
        "Time to die!",
        "Say goodbye!",
        "Taste pain!",
        "You're finished!",
        "Prepare to suffer!"
      ],
      playerHurt: [
        "Argh! Damn it!",
        "Sh*t, that hurt!",
        "F*ck! Ow!",
        "Ouch! Bastard!",
        "Not cool, dude!",
        "Ugh! You'll pay!"
      ],
      recovery: [
        "Healing up, baby!",
        "Good as new!",
        "Back in action!",
        "Refreshed and ready!",
        "HP restored!"
      ],
      catchAttempt: [
        "Oh hell no!",
        "Not today, human!",
        "F*ck your crystal!",
        "I ain't going nowhere!",
        "Nice try, sucker!",
        "You wish!"
      ],
      catchSuccess: [
        "Sh*t... trapped...",
        "Damn you...",
        "This can't be...",
        "F*ck my life...",
        "I'm... caught..."
      ],
      countdownWarning: [
        "Hurry up, slowpoke!",
        "Attack already!",
        "Make a move!",
        "What are you waiting for?!",
        "Do something!",
        "Time's ticking!"
      ]
    };

    const list = commentaries[type] || commentaries.playerAttack;
    return list[Math.floor(Math.random() * list.length)];
  }

  start() {
    this.setNextAlivePlayerMonster();
    this.setNextAliveEnemyMonster();
    this.active = true;
    this.meetingTrainer = true;
    this.transitionProgress = 0;
    this.currentMessage = '';
    setTimeout(() => {
      this.transitionProgress = this.transitionDuration;
    }, this.transitionDuration);

  }

  end() {
    this.active = false;
    this.meetingTrainer = true;
    this.moveSelected = null;
    this.skillSelected = 1;
    this.enemyMonsterIndex = 0;
    this.playerMonsterIndex = 0;
    this.currentMessage = '';
    battleAudio.pause();
    battleAudio.currentTime = 0;
    backgroundAudio.play();
    disableMovement = false;
    this.activePlayerMonster.animationafterProgress = false;
    this.activePlayerMonster.animationInProgress = false;

    // Restore PP for all player monsters' skills
    this.playerMonsters.forEach(monster => {
      monster.skills.forEach(skill => skill.restore());
    });

    // Restore PP for all enemy monsters' skills
    this.enemyMonsters.forEach(monster => {
      monster.skills.forEach(skill => skill.restore());
    });
  }

  drawMoveSelection(ctx) {
    if (this.meetingTrainer) {
     this.drawBattleMessage(ctx);
    } else if (this.currentMessage) { // Add this condition to display the current message
      this.drawTextMessage(ctx, this.currentMessage);
    } else {
      // Always draw the right block
      ctx.fillStyle = 'rgba(255, 255, 255, 1)';
      ctx.fillRect(320, 369, 320, 111);

      ctx.fillStyle = 'black';
      ctx.font = '18px Arial';
      ctx.fillText('Attack', 360, 399);
      ctx.fillText('Monster', 360, 429);
      ctx.fillText('Item', 510, 399);
      ctx.fillText('Escape', 510, 429);

      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2;
      ctx.strokeRect(320, 369, 320, 111);

      if (this.moveSelected === null) {
        // Highlight the selected action
        ctx.fillStyle = 'blue';
        ctx.font = '18px Arial';
        ctx.fillText('>', 360 + (this.actionSelected % 2) * 150 - 20, 399 + Math.floor(this.actionSelected / 2) * 30);
        
        ctx.fillStyle = 'rgba(255, 255, 255)';
        ctx.fillRect(0, 369, 320, 111);

        ctx.fillStyle = 'black';
        ctx.font = '18px Arial';
        ctx.fillText('What do you want to do first?', 20, 399);
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2;
        ctx.strokeRect(0, 369, 320, 111);

      } else if (this.moveSelected === 'attack') {
        ctx.fillStyle = 'rgba(255, 255, 255)';
        ctx.fillRect(0, 369, 320, 111);

        ctx.fillStyle = 'black';
        ctx.font = '18px Arial';

        // Display the active player monster's skills with PP
        for (let i = 0; i < this.activePlayerMonster.skills.length; i++) {
          const skill = this.activePlayerMonster.skills[i];
          // Gray out if no PP remaining
          ctx.fillStyle = skill.currentPP > 0 ? 'black' : '#888888';
          ctx.fillText(`${skill.name}`, 30, 399 + i * 20);
          // Show PP count
          ctx.fillStyle = skill.currentPP > 0 ? '#0066CC' : '#CC0000';
          ctx.font = '14px Arial';
          ctx.fillText(`PP:${skill.currentPP}/${skill.maxPP}`, 180, 399 + i * 20);
          ctx.font = '18px Arial';
        }

        // Highlight the selected skill
        ctx.fillStyle = 'blue';
        ctx.font = '18px Arial';
        ctx.fillText('>', 5, 399 + (this.skillSelected - 1) * 20);

        ctx.fillStyle = 'rgba(255, 255, 255)';
        ctx.fillRect(320, 369, 320, 111);

        const selectedSkill = this.activePlayerMonster.skills[this.skillSelected-1];
        ctx.fillStyle = 'black';
        ctx.font = '16px Arial';
        ctx.fillText(`Name: ${selectedSkill.name}`, 420, 395);
        ctx.fillText(`Damage: ${selectedSkill.damage}`, 420, 415);
        ctx.fillText(`Type: ${selectedSkill.type}`, 420, 435);
        ctx.fillText(`PP: ${selectedSkill.currentPP}/${selectedSkill.maxPP}`, 420, 455);
        
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2;
        ctx.strokeRect(0, 369, 320, 111);

        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2;
        ctx.strokeRect(320, 369, 320, 111);

      } else if (this.moveSelected === 'monster') {
        // Show the list of monsters
        ctx.fillStyle = 'rgba(255, 255, 255)';
        ctx.fillRect(0, 369, 320, 111);

        ctx.fillStyle = 'black';
        ctx.font = '18px Arial';

        // List the player's monsters
        for (let i = 0; i < this.playerMonsters.length; i++) {
          ctx.fillText(`${this.playerMonsters[i].name}`, 20, 399 + i * 30);
        }

        // Highlight the selected monster
        ctx.fillStyle = 'blue';
        ctx.font = '18px Arial';
        ctx.fillText('>', 5, 399 + this.playerMonsterIndex * 30 );

        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2;
        ctx.strokeRect(0, 369, 320, 111);

        ctx.fillStyle = 'rgba(255, 255, 255)';
        ctx.fillRect(320, 369, 320, 111);

        ctx.fillStyle = 'black';
        ctx.font = '16px Arial';
        ctx.drawImage(this.playerMonsters[this.playerMonsterIndex].image, 360, 390, 50, 50);
        ctx.fillText(`Name: ${this.playerMonsters[this.playerMonsterIndex].name}`, 420, 410);
        ctx.fillText(`Health: ${this.playerMonsters[this.playerMonsterIndex].currentHealth}/${this.playerMonsters[this.playerMonsterIndex].baseHealth}`, 420, 430);
        ctx.fillText(`Level: ${this.playerMonsters[this.playerMonsterIndex].level}`, 420, 450);
        // ctx.fillText('${this.playerMonsters[i].name}', 360, 399);
        // ctx.fillText('${this.playerMonsters[i].name}', 360, 429);
        // ctx.fillText('Item', 510, 399);
        // ctx.fillText('Escape', 510, 429);

        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2;
        ctx.strokeRect(320, 369, 320, 111);

      } else if (this.moveSelected === 'item') {
        ctx.fillStyle = 'rgba(255, 255, 255)';
        ctx.fillRect(0, 369, 320, 111);

        ctx.fillStyle = 'black';
        ctx.font = '18px Arial';

        // List the player's bag items
        let i = 0;
        for (const itemName in playerBag.items) {
          ctx.fillText(`${itemName} (${playerBag.items[itemName].quantity})`, 20, 399 + i * 30);
          i++;
        }

        // Highlight the selected item
        ctx.fillStyle = 'blue';
        ctx.font = '18px Arial';
        ctx.fillText('>', 5, 399 + this.itemSelected * 30);

        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2;
        ctx.strokeRect(0, 369, 320, 111);
      }
    }
  }

  draw(ctx) {
    if (!this.active) {
      return;
    }

    // Apply screen shake
    const shake = visualEffects.updateScreenShake(16);
    ctx.save();
    ctx.translate(shake.x, shake.y);

    // Draw transition effect
    if (this.transitionProgress < this.transitionDuration) {
      ctx.fillStyle = 'black';
      ctx.fillRect(
        0,
        0,
        640 * (this.transitionProgress / this.transitionDuration),
        480
      );
      this.transitionProgress += 16;
      return;
    }

    this.drawBattleMessage(ctx);

    // Draw battle background with subtle vignette
    ctx.drawImage(this.battleBackground, 0, 0, 640, 480);

    // Draw vignette effect
    const gradient = ctx.createRadialGradient(320, 240, 100, 320, 240, 400);
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 640, 480);

    // Draw countdown timer if active (hide if only basic skill available)
    if (this.canStartTimer && !this.meetingTrainer && this.activePlayerMonster) {
      // Only show if player has at least one non-basic skill (PP < 999) available
      const hasNonBasicSkill = this.activePlayerMonster.skills.some(skill => skill.maxPP < 999 && skill.canUse());

      if (hasNonBasicSkill) {
        const remainingSeconds = Math.ceil((this.idleTimeLimit - this.idleTimer) / 1000);
        if (remainingSeconds > 0 && remainingSeconds <= 5) {
          // Background circle
          ctx.save();
          ctx.fillStyle = remainingSeconds <= 2 ? 'rgba(255, 0, 0, 0.8)' : 'rgba(255, 165, 0, 0.8)';
          ctx.beginPath();
          ctx.arc(320, 50, 35, 0, Math.PI * 2);
          ctx.fill();

          // White border
          ctx.strokeStyle = 'white';
          ctx.lineWidth = 3;
          ctx.stroke();

          // Countdown number
          ctx.fillStyle = 'white';
          ctx.font = 'bold 40px Arial';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(remainingSeconds, 320, 50);
          ctx.restore();
        }
      }
    }

    // Draw particle effects
    visualEffects.drawParticles(ctx);

    // Draw projectiles (attacks in motion)
    visualEffects.drawProjectiles(ctx);

    if (this.activePlayerMonster.animationInProgress && !this.activePlayerMonster.animationafterProgress){
      this.drawTextMessage(ctx, `Something happening in ${this.activePlayerMonster.name} ...`);
    } else if (this.activePlayerMonster.animationInProgress && this.activePlayerMonster.animationafterProgress){
      this.drawTextMessage(ctx, `Evolve to ${this.activePlayerMonster.name}!`);
    } else {
      this.drawMoveSelection(ctx);
    }
    

    if (this.skillEffectProgress !== null) {
      // console.log("Drawing skill effect, progress:", this.skillEffectProgress);
      const selectedSkill = this.activePlayerMonster.skills[this.skillSelected - 1];
      // console.log(selectedSkill)
      selectedSkill.drawEffect(
        ctx,
        110,
        240,
        450,
        240,
        this.skillEffectProgress
      );
    }

    if (this.enemySkillEffectProgress !== null) {
      // console.log("Drawing enemy skill effect, progress:", this.enemySkillEffectProgress);
      const selectedEnemySkill = this.activeEnemyMonster.skills[this.enemySkillSelected];
      selectedEnemySkill.drawEffect(
        ctx,
        450,
        240,
        150,
        240,
        this.enemySkillEffectProgress,
        true
      );
    }

    if (this.meetingTrainer && this.isWildBattle) {
      ctx.drawImage(this.playerSprite, 110, 130, this.playerSprite.width/2, this.playerSprite.height/2);
      ctx.drawImage(this.activeEnemyMonster.image, 400, 175, this.activeEnemyMonster.image.width/2, this.activeEnemyMonster.image.height/2);
    } else if (this.meetingTrainer && !this.isWildBattle) {
      ctx.drawImage(this.playerSprite, 110, 130, this.playerSprite.width/2, this.playerSprite.height/2);
      ctx.drawImage(this.enemySprite, 400, 130, this.enemySprite.width/2, this.enemySprite.height/2);
    } else {
      // Draw active player and enemy monster sprites with floating animation
      if (this.activeEnemyMonster) {
        const playerYOffset = 175 + this.monsterBounce;
        const enemyYOffset = 175 - this.monsterBounce; // Opposite bounce

        // Draw shadow under player monster
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(160, 175 + this.activeEnemyMonster.image.height/2 + 10, 40, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Draw player monster
        ctx.save();
        ctx.globalAlpha = this.playerMonsterOpacity;
        ctx.translate(110 * 2 + 64, 0);
        ctx.scale(-1, 1);
        this.activePlayerMonster.draw(ctx, 60, playerYOffset, this.activeEnemyMonster.image.width/2, this.activeEnemyMonster.image.height/2);
        ctx.restore();

        // Draw shadow under enemy monster
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(450, 175 + this.activeEnemyMonster.image.height/2 + 10, 40, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Draw enemy monster
        ctx.globalAlpha = this.enemyMonsterOpacity;
        ctx.drawImage(this.activeEnemyMonster.image, 400, enemyYOffset, this.activeEnemyMonster.image.width/2, this.activeEnemyMonster.image.height/2);
        ctx.globalAlpha = 1;
      }

      // Draw player monster info box with improved UI
      const playerInfoY = 175 - this.activeEnemyMonster.image.height / 2 + 80;

      // Background with shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      uiHelpers.roundRect(ctx, 62, playerInfoY + 2, 170, 60, 8);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      uiHelpers.roundRect(ctx, 60, playerInfoY, 170, 60, 8);
      ctx.fill();

      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2;
      uiHelpers.roundRect(ctx, 60, playerInfoY, 170, 60, 8);
      ctx.stroke();

      ctx.fillStyle = 'black';
      ctx.font = 'bold 14px Arial';
      ctx.fillText(`${this.activePlayerMonster.name} Lv.${this.activePlayerMonster.level}`, 70, playerInfoY + 18);

      // Use improved health bar
      uiHelpers.drawHealthBar(ctx, 70, playerInfoY + 25, 150, 12,
        this.activePlayerMonster.currentHealth, this.activePlayerMonster.baseHealth);

      ctx.fillStyle = 'black';
      ctx.font = '11px Arial';
      ctx.fillText(`EXP: ${this.activePlayerMonster.experience}/${this.activePlayerMonster.maxExperience}`, 70, playerInfoY + 50);

      // Draw enemy monster info box with improved UI
      const enemyInfoY = 175 - this.activeEnemyMonster.image.height / 2 + 80;

      // Background with shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      uiHelpers.roundRect(ctx, 412, enemyInfoY + 2, 170, 60, 8);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      uiHelpers.roundRect(ctx, 410, enemyInfoY, 170, 60, 8);
      ctx.fill();

      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2;
      uiHelpers.roundRect(ctx, 410, enemyInfoY, 170, 60, 8);
      ctx.stroke();

      ctx.fillStyle = 'black';
      ctx.font = 'bold 14px Arial';
      ctx.fillText(`${this.activeEnemyMonster.name} Lv.${this.activeEnemyMonster.level}`, 420, enemyInfoY + 18);

      // Use improved health bar
      uiHelpers.drawHealthBar(ctx, 420, enemyInfoY + 25, 150, 12,
        this.activeEnemyMonster.currentHealth, this.activeEnemyMonster.baseHealth);
    }

    // // Draw health bars
    // ctx.fillStyle = 'red';
    // ctx.fillRect(70, 220, 128 * (this.playerHealth / 100), 10);
    // ctx.fillRect(420, 220, 128 * (this.enemyHealth / 100), 10);


    // TODO: Draw the move selection UI

    // Draw damage numbers on top of everything
    visualEffects.drawDamageNumbers(ctx);

    // Draw healing lights
    visualEffects.drawHealingLights(ctx);

    // Draw healing gleams
    visualEffects.drawHealingGleams(ctx);

    // Draw death animations
    visualEffects.drawDeathAnimations(ctx);

    // Draw evolution effects
    visualEffects.drawEvolutionEffects(ctx);

    // Draw catch animations
    visualEffects.drawCatchAnimations(ctx);
    visualEffects.drawCatchFailAnimations(ctx);

    // Draw flash effects
    visualEffects.drawFlash(ctx, 640, 480);

    // Draw battle commentary above monsters
    if (this.commentary && this.commentaryTime < this.commentaryDuration) {
      const progress = this.commentaryTime / this.commentaryDuration;
      const alpha = 1 - progress;
      const yOffset = progress * 15; // Float upward slightly

      ctx.save();
      ctx.globalAlpha = alpha;

      // Position based on who's speaking - much higher, above health indicators
      let speakerX, speakerY;

      if (this.commentarySource === 'neutral') {
        // Centered for neutral commentary (countdown warnings)
        speakerX = 320;
        speakerY = 80 - yOffset;
      } else {
        speakerX = this.commentarySource === 'enemy' ? 480 : 140;
        speakerY = 90 - yOffset; // Much higher, above health bars
      }

      // Draw speech bubble background (no name label)
      ctx.font = 'bold 14px Arial';
      const textWidth = ctx.measureText(this.commentary).width;
      const bubbleY = speakerY;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.fillRect(speakerX - textWidth/2 - 10, bubbleY - 10, textWidth + 20, 24);
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.strokeRect(speakerX - textWidth/2 - 10, bubbleY - 10, textWidth + 20, 24);

      // Draw dialogue text
      ctx.fillStyle = '#000000';
      ctx.textAlign = 'center';
      ctx.fillText(this.commentary, speakerX, bubbleY + 6);

      ctx.restore();
    }

    // Restore context after screen shake
    ctx.restore();
  }

  drawBattleMessage(ctx) {
    ctx.fillStyle = 'rgba(255, 255, 255)';
    ctx.fillRect(0, 369, 640, 111);

    ctx.fillStyle = 'black';
    ctx.font = '18px Arial';
    if (this.meetingTrainer && this.isWildBattle) {
      ctx.fillText(`A wild ${this.activeEnemyMonster.name} appeared!`, 20, 399);
    } else {
      ctx.fillText('Meet trainer', 20, 399);
      }

    ctx.strokeStyle = 'black';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 369, 640, 111);
  }

  calculateExperienceGain(level, maxHealth) {
    // Example: Calculate experience based on the monster's level and max health
    // You can adjust the formula to control the experience gain
    const levelFactor = 1 + level / 10;
    const healthFactor = maxHealth / 80;
    return Math.floor(50 * levelFactor * healthFactor);
  }

  countDeadMonsters(monsters) {
    return monsters.filter(monster => !monster.isAlive()).length;
  }

  calculateCatchProbability(monster, itemCatchRate) {
    const healthPercentage = monster.currentHealth / monster.baseHealth;
    const levelFactor = Math.min(1, (100 - monster.level) / 50);
    const catchRate = monster.prob;
    const catchProbability = itemCatchRate * catchRate * levelFactor * (2 - healthPercentage);
    return catchProbability;
  }

  drawTextMessage(ctx, message) {
    ctx.fillStyle = 'rgba(255, 255, 255)';
    ctx.fillRect(0, 369, 640, 111);

    ctx.fillStyle = 'black';
    ctx.font = '18px Arial';
    ctx.fillText(message, 20, 399);
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 369, 640, 111);
  }
  

  handleInput(input) {
    if (this.meetingTrainer) {
      if (input === ' ') {
        // console.log("tsetsetse")
        this.meetingTrainer = false;
      }
      return;
    }

    if (this.moveSelected === null && !this.currentMessage && !this.activePlayerMonster.animationInProgress) {
        if (input === 'ArrowRight') {
        this.actionSelected = (this.actionSelected + 1) % 4;
      } else if (input === 'ArrowLeft') {
        this.actionSelected = (this.actionSelected + 3) % 4;
      } else if (input === 'ArrowUp') {
        this.actionSelected = (this.actionSelected + 2) % 4;
      } else if (input === 'ArrowDown') {
        this.actionSelected = (this.actionSelected + 2) % 4;
      } else if (input === ' ') {
        // Select the highlighted action
        if (this.actionSelected === 0) {
          this.moveSelected = 'attack';
          this.skillSelected = 1;
        } else if (this.actionSelected === 2) {
          this.moveSelected = 'monster';
          // Handle 'Monster' action selection
        } else if (this.actionSelected === 1) {
          this.moveSelected = 'item';
          // Handle 'Item' action selection
        } else if (this.actionSelected === 3) {
          if (this.isWildBattle){
            this.end();
          } else {
            this.currentMessage = "You can't escape from trainer battle!!"
            setTimeout(() => {
              this.currentMessage = ''; // Clear the message after a delay
            }, 1500);
          }
          // Handle 'Escape' action selection
        }
      }
    } else if (this.moveSelected === 'attack' && !this.currentMessage && !this.activePlayerMonster.animationInProgress) {
      if (input === 'ArrowUp' || input === 'ArrowDown') {
        // Toggle between attack skills
        if (input === 'ArrowUp') {
          if (this.skillSelected !== undefined && this.skillSelected > 1) {
            this.skillSelected = this.skillSelected - 1;
          }
        } else if (input === 'ArrowDown') {
          if (this.skillSelected !== undefined && this.skillSelected < this.activePlayerMonster.skills.length) {
            this.skillSelected = this.skillSelected + 1;
          }
        }
      } else if (input === ' ') {
        console.log('⚔️ Player attacking!'); // Debug

        // Perform the selected attack
        const selectedSkill = this.activePlayerMonster.skills[this.skillSelected - 1];

        // Check if skill has PP remaining
        if (!selectedSkill.canUse()) {
          this.currentMessage = `No PP left for ${selectedSkill.name}!`;
          setTimeout(() => { this.currentMessage = ''; }, 1500);
          return;
        }

        // Use PP
        selectedSkill.use();

        // Reset idle timer when player acts
        this.idleTimer = 0;
        this.canStartTimer = false;

        this.skillEffectProgress = 0;
        this.currentMessage = `${this.activePlayerMonster.name} used ${selectedSkill.name}!`;

        setTimeout(() => { this.currentMessage = ''; }, 2000);
        setTimeout(() => { this.skillEffectProgress = null; }, 1000);

        const damage = selectedSkill.calculateDamage(
          this.activePlayerMonster.level,
          this.activePlayerMonster.baseHealth,
          this.activeEnemyMonster.type
        );

        const isCritical = Math.random() < 0.1;
        const finalDamage = isCritical ? Math.floor(damage * 1.5) : damage;

        if (selectedSkill.effectType === 'enemy') {
          // Create type-specific projectile
          const particleColor = selectedSkill.type === 'fire' ? '#FF4500' :
                                selectedSkill.type === 'water' ? '#00BFFF' :
                                selectedSkill.type === 'grass' ? '#00FF00' :
                                selectedSkill.type === 'electric' ? '#FFD700' :
                                selectedSkill.type === 'ground' ? '#8B4513' : '#888888';

          visualEffects.createProjectile(
            160, 240,  // Start position (player monster)
            450, 240,  // End position (enemy monster)
            particleColor,
            selectedSkill.image || null,
            () => {
              // Hit callback - triggered when projectile reaches target
              hitAudio.currentTime = 0;
              hitAudio.volume = 0.5;
              hitAudio.play();

              // Apply damage
              this.activeEnemyMonster.currentHealth -= finalDamage;
              if (this.activeEnemyMonster.currentHealth < 0) {
                this.activeEnemyMonster.currentHealth = 0;
              }

              // Show commentary based on damage effectiveness (monster speaking)
              const typeMultiplier = selectedSkill.getTypeMultiplier(selectedSkill.type, this.activeEnemyMonster.type);
              if (isCritical || typeMultiplier >= 2) {
                this.showCommentary(this.getRandomCommentary('superEffective'), 'player');
              } else {
                this.showCommentary(this.getRandomCommentary('playerAttack'), 'player');
              }

              // Reset countdown when enemy takes damage
              this.idleTimer = 0;
              this.canStartTimer = false;

              // Show damage number
              visualEffects.createDamageNumber(450, 220, finalDamage, isCritical, false);

              // Flash effect for critical
              if (isCritical) {
                visualEffects.createFlash('#FFD700', 1.0);
              }

              // Flash enemy red
              this.enemyMonsterOpacity = 0.5;
              setTimeout(() => { this.enemyMonsterOpacity = 1; }, 100);

              // Trigger death animation immediately if health is 0
              if (this.activeEnemyMonster.currentHealth <= 0) {
                visualEffects.createDeathAnimation(450, 240, this.activeEnemyMonster.frontSprite, true, this.activeEnemyMonster.name);

                // Play death sound (non-blocking)
                deathAudio.currentTime = 0;
                deathAudio.play().catch(e => console.log('Death sound play failed:', e));
              }

              // Enemy turn or battle end
              setTimeout(() => {
                if (this.activeEnemyMonster.currentHealth <= 0) {
                  this.checkBattleEndAndTriggerEnemyTurn();
                } else {
                  this.triggerEnemyAttack();
                }
              }, 800);
            },
            selectedSkill.type,  // Pass skill type (fire, water, grass, etc.)
            selectedSkill.name   // Pass skill name
          );

        } else if (selectedSkill.effectType === 'self') {
          // Healing
          this.activePlayerMonster.currentHealth += finalDamage;
          if (this.activePlayerMonster.currentHealth > this.activePlayerMonster.maxHealth) {
            this.activePlayerMonster.currentHealth = this.activePlayerMonster.maxHealth;
          }

          // Show heal number
          visualEffects.createDamageNumber(160, 220, finalDamage, false, true);

          // Healing light effect from above
          visualEffects.createHealingLight(160, 240, 1500);

          setTimeout(() => {
            this.triggerEnemyAttack();
          }, 800);
        }

        this.moveSelected = null;
      } else if (input === 'Escape') {
        this.moveSelected = null;
      }
    } else if (input === 'Escape') {
      this.moveSelected = null;
    } else if (this.moveSelected === 'monster') {
      if (input === 'ArrowUp') {
        if (this.playerMonsterIndex > 0) {
          this.playerMonsterIndex--;
        } else {
          this.playerMonsterIndex = this.playerMonsters.length - 1;
        }
      } else if (input === 'ArrowDown') {
        if (this.playerMonsterIndex < this.playerMonsters.length - 1) {
          this.playerMonsterIndex++;
        } else {
          this.playerMonsterIndex = 0;
        }
      } else if (input === ' ') {
        this.activePlayerMonster = this.playerMonsters[this.playerMonsterIndex];
        this.moveSelected = null;
      }
    } else if (this.moveSelected === 'item') {
      if (input === 'ArrowUp') {
        if (this.itemSelected > 0) {
          this.itemSelected--;
        }
      } else if (input === 'ArrowDown') {
        if (this.itemSelected < Object.keys(playerBag.items).length - 1) {
          this.itemSelected++;
        }
      } else if (input === ' ') {
        // Get the selected item name
        const selectedItemName = Object.keys(playerBag.items)[this.itemSelected];
        if (selectedItemName === 'Temple Crystal' && this.isWildBattle) {
          // Calculate the catch probability
          const itemCatchRate = 1; // Adjust this value for different catching items
          const catchProbability = this.calculateCatchProbability(this.activeEnemyMonster, itemCatchRate);
          console.log(catchProbability)
          // const catchProbability = this.activeEnemyMonster.prob; // Adjust this value according to your game balance
          if (Math.random() < catchProbability) {
            // Successfully caught the monster - trigger catch animation
            const target = this.activePlayerMonster;
            playerBag.useItem(selectedItemName, target);

            // Hide enemy monster during animation
            this.enemyMonsterOpacity = 0;

            // Monster dialogue - caught
            this.showCommentary(this.getRandomCommentary('catchSuccess'), 'enemy');

            // Start catch animation
            visualEffects.createCatchAnimation(450, 240, this.activeEnemyMonster.image, () => {
              // Animation complete callback
              if (playerMonsters.length < 6) {
                playerMonsters.push(this.activeEnemyMonster);
              } else {
                computerMonsterStorage.push(this.activeEnemyMonster);
              }

              this.currentMessage = `You caught ${this.activeEnemyMonster.name}!`;
              setTimeout(() => {
                this.currentMessage = '';
                this.end();
              }, 1500);
            });

            this.moveSelected = null; // Reset menu

          } else {
            // Failed to catch - trigger fail animation
            playerBag.useItem(selectedItemName, null);

            // Keep enemy visible for fail animation
            this.enemyMonsterOpacity = 1;

            // Monster dialogue - escaped
            this.showCommentary(this.getRandomCommentary('catchAttempt'), 'enemy');

            visualEffects.createCatchFailAnimation(450, 240, () => {
              // Animation complete - trigger enemy attack
              this.currentMessage = `${this.activeEnemyMonster.name} broke free!`;
              setTimeout(() => {
                this.currentMessage = '';
              }, 1000);
              setTimeout(() => {
              hitAudio.currentTime = 0; // Reset the audio to the beginning
              hitAudio.play();
              // Randomly choose a skill from the enemy monster's skills
              this.enemySkillSelected = Math.floor(Math.random() * this.activeEnemyMonster.skills.length);
              const enemySkill = this.activeEnemyMonster.skills[this.enemySkillSelected];

              const enemyDamage = enemySkill.calculateDamage(
                this.activeEnemyMonster.level,
                this.activeEnemyMonster.baseHealth,
                this.activePlayerMonster.type
              );

              this.enemySkillEffectProgress = 0;
              this.currentMessage = `${this.activeEnemyMonster.name} used ${enemySkill.name}!`; // Add this line to set the enemy attack message
              setTimeout(() => {
                this.currentMessage = ''; // Clear the message after a delay
              }, 1000);
              setTimeout(() => {
                this.enemySkillEffectProgress = null;
              }, 1000);

              // Apply the selected skill's effect
              if (enemySkill.effectType === 'enemy') {
                this.activePlayerMonster.currentHealth -= enemyDamage;
                if (this.activePlayerMonster.currentHealth < 0) {
                  this.activePlayerMonster.currentHealth = 0;
                }
              } else if (enemySkill.effectType === 'self') {
                this.activeEnemyMonster.currentHealth += enemyDamage;
                if (this.activeEnemyMonster.currentHealth > this.activeEnemyMonster.maxHealth) {
                  this.activeEnemyMonster.currentHealth = this.activeEnemyMonster.maxHealth;
                }
              } // Add more effect types here if needed
              this.playerMonsterOpacity = 0.5;
              setTimeout(() => {
                this.playerMonsterOpacity = 1;
              }, 100);

              if (this.activePlayerMonster.currentHealth <= 0) {
                // this.currentMessage = `${this.activePlayerMonster.name} is out of health !!`
                // setTimeout(() => {
                //   this.currentMessage = ''; // Clear the message after a delay
                // }, 2000);
                // Change to the next player monster
                this.playerMonsterIndex++;

                if (this.countDeadMonsters(this.playerMonsters) >= this.playerMonsters.length) {
                  // No more player monsters, end the battle
                  this.currentMessage = `You Lost the Battle!`
                  setTimeout(() => {
                    this.currentMessage = '';
                    this.end(); // Clear the message after a delay
                  }, 1500);
                  // this.end();
                } else {
                  const nextAlivePlayerMonster = this.playerMonsters.find(monster => monster.isAlive());
                  this.currentMessage = `Go ! ${nextAlivePlayerMonster.name} to fight !!`
                  setTimeout(() => {
                    this.currentMessage = ''; // Clear the message after a delay
                  }, 1500);
                  this.activePlayerMonster = nextAlivePlayerMonster;
                }
              }
            }, 1000);
            }); // End of catch fail animation callback

            this.moveSelected = null; // Reset menu

          }
        } else if (selectedItemName === 'Temple Crystal' && !this.isWildBattle){
            this.currentMessage = `You Can't Catch the trainer's Monster !!`
              setTimeout(() => {
                this.currentMessage = '';
                return; // Clear the message after a delay
              }, 1000);
            // Failed to catch the monster
        } else {
        // Handle other items here
        // Example: The player wants to use the item on the active monster
        const target = this.activePlayerMonster;

        // Use the selected item on the target
        playerBag.useItem(selectedItemName, target);

        // Add healing gleam effect for recovery items
        if (selectedItemName !== 'Temple Crystal') {
          visualEffects.createHealingGleam(160, 240, 1200);

          // Monster dialogue - healing
          this.showCommentary(this.getRandomCommentary('recovery'), 'player');
        }
      }

        

        // Reset moveSelected
        this.moveSelected = null;
      } else if (input === 'Escape') {
        this.moveSelected = null;
      }
    }
  }

  // Check if battle ended, if not trigger enemy turn
  checkBattleEndAndTriggerEnemyTurn() {
    setTimeout(() => {
      if (this.isWildBattle && this.activeEnemyMonster.currentHealth <= 0) {
        const expGain = this.calculateExperienceGain(
          this.activeEnemyMonster.level,
          this.activeEnemyMonster.baseHealth
        );
        this.activePlayerMonster.gainExperience(expGain);
        this.currentMessage = `${this.activeEnemyMonster.name} is out of health, You earn ${expGain} exp!!`;

        // Check if player monster evolved
        if (this.activePlayerMonster.evolutionInProgress) {
          visualEffects.createEvolutionEffect(160, 240, 3000);
        }

        setTimeout(() => {
          this.currentMessage = '';
          this.end();
        }, 2500); // Longer delay to see death animation
        return;

      } else if (!this.isWildBattle && this.activeEnemyMonster.currentHealth <= 0) {

        const expGain = this.calculateExperienceGain(
          this.activeEnemyMonster.level,
          this.activeEnemyMonster.baseHealth
        );
        this.activePlayerMonster.gainExperience(Math.floor(expGain * 1.5));

        // Check if player monster evolved
        if (this.activePlayerMonster.evolutionInProgress) {
          visualEffects.createEvolutionEffect(160, 240, 3000);
        }

        // Change to the next enemy monster
        this.enemyMonsterIndex++;

        if (this.enemyMonsterIndex >= this.enemyMonsters.length) {
          // No more enemy monsters, end the battle
          this.currentMessage = `You Win! 💰 +${this.price} coins earned!`;
          const interactingNPC = npcs.find(npc => playerIsTouchingNPC(window.player, npc, window.map.startX, window.map.startY));

          // Remove the NPC by its ID
          if (interactingNPC.id === 1) {
            CurrentStage = 1;
          } else if (interactingNPC.id === 2) {
            CurrentStage = 2;
          } else if (interactingNPC.id === 3) {
            CurrentStage = 3;
          } else if (interactingNPC.id === 4) {
            CurrentStage = 4;
          } else if (interactingNPC.id === 5) {
            CurrentStage = 5;
          }

          playerBag.addAncientCoins(this.price);
          setTimeout(() => {
            this.currentMessage = '';
            this.end();
          }, 2500); // Longer delay to see death animation
          return;
        } else {
          this.currentMessage = `${this.activeEnemyMonster.name} is out of health, You earn ${Math.floor(expGain * 1.5)} exp, Trainer call ${this.enemyMonsters[this.enemyMonsterIndex].name}!!`;
          setTimeout(() => {
            this.currentMessage = '';
          }, 2000); // Longer delay

          this.activeEnemyMonster = this.enemyMonsters[this.enemyMonsterIndex];
          this.moveSelected = null;
          return;
        }
      } else {
        // Enemy didn't die, trigger enemy attack
        this.triggerEnemyAttack();
      }
    }, 800);
  }

  // Trigger enemy attack
  triggerEnemyAttack() {
    setTimeout(() => {
      console.log('👹 Enemy attacking!');

      // Randomly choose a skill from the enemy monster's skills
      this.enemySkillSelected = Math.floor(Math.random() * this.activeEnemyMonster.skills.length);
      const enemySkill = this.activeEnemyMonster.skills[this.enemySkillSelected];

      const enemyDamage = enemySkill.calculateDamage(
        this.activeEnemyMonster.level,
        this.activeEnemyMonster.baseHealth,
        this.activePlayerMonster.type
      );

      // Check for enemy critical hit (10% chance)
      const isEnemyCritical = Math.random() < 0.1;
      const finalEnemyDamage = isEnemyCritical ? Math.floor(enemyDamage * 1.5) : enemyDamage;

      this.enemySkillEffectProgress = 0;
      this.currentMessage = `${this.activeEnemyMonster.name} used ${enemySkill.name}!`;
      setTimeout(() => {
        this.currentMessage = '';
      }, 1000);
      setTimeout(() => {
        this.enemySkillEffectProgress = null;
      }, 1000);

      // Apply the selected skill's effect
      if (enemySkill.effectType === 'enemy') {
        // Create type-specific projectile for enemy attack
        const particleColor = enemySkill.type === 'fire' ? '#FF4500' :
                              enemySkill.type === 'water' ? '#00BFFF' :
                              enemySkill.type === 'grass' ? '#00FF00' :
                              enemySkill.type === 'electric' ? '#FFD700' :
                              enemySkill.type === 'ground' ? '#8B4513' : '#888888';

        visualEffects.createProjectile(
          450, 240,  // Start position (enemy monster)
          160, 240,  // End position (player monster)
          particleColor,
          enemySkill.image || null,
          () => {
            // Hit callback - triggered when projectile reaches target
            hitAudio.currentTime = 0;
            hitAudio.volume = 0.5;
            hitAudio.play();

            // Apply damage
            this.activePlayerMonster.currentHealth -= finalEnemyDamage;
            if (this.activePlayerMonster.currentHealth < 0) {
              this.activePlayerMonster.currentHealth = 0;
            }

            // Show commentary - alternate between enemy taunting and player reacting
            if (Math.random() < 0.5) {
              this.showCommentary(this.getRandomCommentary('enemyAttack'), 'enemy');
            } else {
              this.showCommentary(this.getRandomCommentary('playerHurt'), 'player');
            }

            // Reset countdown timer after enemy finishes attack
            this.idleTimer = 0;

            // Show damage number
            visualEffects.createDamageNumber(150, 220, finalEnemyDamage, isEnemyCritical, false);

            // Flash for critical
            if (isEnemyCritical) {
              visualEffects.createFlash('#FFD700', 1.0);
            }

            // Flash player red
            this.playerMonsterOpacity = 0.5;
            setTimeout(() => {
              this.playerMonsterOpacity = 1;
            }, 100);

            // Trigger death animation immediately if health is 0
            if (this.activePlayerMonster.currentHealth <= 0) {
              visualEffects.createDeathAnimation(160, 240, this.activePlayerMonster.frontSprite, false, this.activePlayerMonster.name);

              // Play death sound (non-blocking)
              deathAudio.currentTime = 0;
              deathAudio.play().catch(e => console.log('Death sound play failed:', e));
            }

            // Check player death
            setTimeout(() => {
              if (this.activePlayerMonster.currentHealth <= 0) {

                this.playerMonsterIndex++;

                if (this.countDeadMonsters(this.playerMonsters) >= this.playerMonsters.length) {
                  // Player lost
                  if (!this.isWildBattle) {
                    const lostCoins = Math.floor(this.price / 2);
                    this.currentMessage = `You Lost! 💰 -${lostCoins} coins lost!`;
                    playerBag.removeAncientCoins(lostCoins);
                  } else {
                    this.currentMessage = `You Lost the Battle!`;
                  }

                  setTimeout(() => {
                    this.currentMessage = '';
                    this.end();
                  }, 2500); // Longer delay to see death animation
                } else {
                  const nextAlivePlayerMonster = this.playerMonsters.find(monster => monster.isAlive());
                  this.currentMessage = `Go ! ${nextAlivePlayerMonster.name} to fight !!`;
                  setTimeout(() => {
                    this.currentMessage = '';
                    // Start idle timer after message clears
                    this.idleTimer = 0;
                    this.canStartTimer = true;
                  }, 2000); // Longer delay
                  this.activePlayerMonster = nextAlivePlayerMonster;
                }
              } else {
                // Player didn't die, start idle timer for next turn
                setTimeout(() => {
                  this.idleTimer = 0;
                  this.canStartTimer = true;
                }, 1000);
              }
            }, 800);
          },
          enemySkill.type,  // Pass skill type
          enemySkill.name   // Pass skill name
        );

      } else if (enemySkill.effectType === 'self') {
        // Enemy healing
        this.activeEnemyMonster.currentHealth += finalEnemyDamage;
        if (this.activeEnemyMonster.currentHealth > this.activeEnemyMonster.maxHealth) {
          this.activeEnemyMonster.currentHealth = this.activeEnemyMonster.maxHealth;
        }
        visualEffects.createDamageNumber(450, 220, finalEnemyDamage, false, true);
      }
    }, 1000);
  }

  // end() {
  //   this.active = false;
  //   this.moveSelected = null;
  //   this.skillSelected = 1;
  //   this.playerHealth = 100;
  //   this.enemyHealth = 100;
  // }
}