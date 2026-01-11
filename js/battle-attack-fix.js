// Simplified attack handler - to replace the broken one in battle.js

// This should go in the handleInput function where player presses SPACE to attack

// Player Attack Handler
function handlePlayerAttack(battle, selectedSkill) {
  console.log('💥 Player attacking with:', selected Skill.name);

  const damage = selectedSkill.calculateDamage(
    battle.activePlayerMonster.level,
    battle.activePlayerMonster.baseHealth,
    battle.activeEnemyMonster.type
  );

  const isCritical = Math.random() < 0.1;
  const finalDamage = isCritical ? Math.floor(damage * 1.5) : damage;

  battle.skillEffectProgress = 0;
  battle.currentMessage = `${battle.activePlayerMonster.name} used ${selectedSkill.name}!`;

  setTimeout(() => { battle.currentMessage = ''; }, 2000);
  setTimeout(() => { battle.skillEffectProgress = null; }, 1000);

  if (selectedSkill.effectType === 'enemy') {
    const particleColor = GAME_CONFIG.COLORS[selectedSkill.type] || '#FF6B6B';

    // Create projectile with hit callback
    visualEffects.createProjectile(
      160, 240, 450, 240,
      particleColor,
      selectedSkill.image || null,
      () => {
        // ON HIT CALLBACK
        console.log('💥 Player projectile HIT!');

        // Play sound
        hitAudio.currentTime = 0;
        hitAudio.volume = 0.5;
        hitAudio.play();

        // Apply damage
        battle.activeEnemyMonster.currentHealth -= finalDamage;
        if (battle.activeEnemyMonster.currentHealth < 0) {
          battle.activeEnemyMonster.currentHealth = 0;
        }

        // Visual effects
        visualEffects.createParticles(450, 240, particleColor, isCritical ? 25 : 15);
        visualEffects.startScreenShake(isCritical ? 8 : 3, isCritical ? 300 : 200);
        visualEffects.createDamageNumber(450, 220, finalDamage, isCritical, false);

        if (isCritical) {
          visualEffects.createFlash('#FFD700', 0.5);
        }

        battle.enemyMonsterOpacity = 0.5;
        setTimeout(() => { battle.enemyMonsterOpacity = 1; }, 100);

        // Check if battle is over
        checkBattleEndAndTriggerEnemyTurn(battle);
      }
    );
  } else {
    // Healing skill
    battle.activePlayerMonster.currentHealth += finalDamage;
    if (battle.activePlayerMonster.currentHealth > battle.activePlayerMonster.maxHealth) {
      battle.activePlayerMonster.currentHealth = battle.activePlayerMonster.maxHealth;
    }
    visualEffects.createDamageNumber(160, 220, finalDamage, false, true);

    // No projectile for healing, check battle end immediately
    setTimeout(() => checkBattleEndAndTriggerEnemyTurn(battle), 500);
  }

  battle.moveSelected = null;
}

// Check if battle ended, if not trigger enemy turn
function checkBattleEndAndTriggerEnemyTurn(battle) {
  if (battle.activeEnemyMonster.currentHealth <= 0) {
    handleEnemyDeath(battle);
    return; // Don't trigger enemy turn
  }

  // Enemy didn't die, trigger enemy attack after delay
  setTimeout(() => handleEnemyAttack(battle), 1000);
}

// Handle enemy death
function handleEnemyDeath(battle) {
  const expGain = battle.calculateExperienceGain(
    battle.activeEnemyMonster.level,
    battle.activeEnemyMonster.baseHealth
  );

  if (battle.isWildBattle) {
    battle.activePlayerMonster.gainExperience(expGain);
    battle.currentMessage = `${battle.activeEnemyMonster.name} is out of health, You earn ${expGain} exp!!`;
    setTimeout(() => {
      battle.currentMessage = '';
      battle.end();
    }, 1500);
  } else {
    battle.activePlayerMonster.gainExperience(Math.floor(expGain * 1.5));
    battle.currentMessage = `${battle.activeEnemyMonster.name} is out of health!`;

    // Check if there's another enemy monster
    battle.setNextAliveEnemyMonster();
    if (battle.activeEnemyMonster) {
      setTimeout(() => {
        battle.currentMessage = '';
      }, 1500);
      battle.activeEnemyMonster = battle.enemyMonsters[battle.enemyMonsterIndex];
    } else {
      // Player won
      setTimeout(() => {
        battle.currentMessage = `You beat ${battle.enemyName}!`;
      }, 1000);
      setTimeout(() => {
        battle.currentMessage = '';
        battle.end();
      }, 2500);
    }
  }
}

// Enemy Attack Handler
function handleEnemyAttack(battle) {
  console.log('👹 Enemy attacking!');

  const enemySkill = battle.activeEnemyMonster.skills[
    Math.floor(Math.random() * battle.activeEnemyMonster.skills.length)
  ];

  const enemyDamage = enemySkill.calculateDamage(
    battle.activeEnemyMonster.level,
    battle.activeEnemyMonster.baseHealth,
    battle.activePlayerMonster.type
  );

  const isEnemyCritical = Math.random() < 0.1;
  const finalEnemyDamage = isEnemyCritical ? Math.floor(enemyDamage * 1.5) : enemyDamage;

  battle.enemySkillEffectProgress = 0;
  battle.currentMessage = `${battle.activeEnemyMonster.name} used ${enemySkill.name}!`;

  setTimeout(() => { battle.currentMessage = ''; }, 1000);
  setTimeout(() => { battle.enemySkillEffectProgress = null; }, 1000);

  if (enemySkill.effectType === 'enemy') {
    const particleColor = GAME_CONFIG.COLORS[enemySkill.type] || '#FF6B6B';

    visualEffects.createProjectile(
      450, 240, 160, 240,
      particleColor,
      enemySkill.image || null,
      () => {
        // ON HIT CALLBACK
        console.log('💥 Enemy projectile HIT!');

        // Play sound
        hitAudio.currentTime = 0;
        hitAudio.volume = 0.5;
        hitAudio.play();

        // Apply damage
        battle.activePlayerMonster.currentHealth -= finalEnemyDamage;
        if (battle.activePlayerMonster.currentHealth < 0) {
          battle.activePlayerMonster.currentHealth = 0;
        }

        // Visual effects
        visualEffects.createParticles(150, 240, particleColor, isEnemyCritical ? 25 : 15);
        visualEffects.startScreenShake(isEnemyCritical ? 8 : 3, isEnemyCritical ? 300 : 200);
        visualEffects.createDamageNumber(150, 220, finalEnemyDamage, isEnemyCritical, false);

        if (isEnemyCritical) {
          visualEffects.createFlash('#FFD700', 0.5);
        }

        battle.playerMonsterOpacity = 0.5;
        setTimeout(() => { battle.playerMonsterOpacity = 1; }, 100);

        // Check if player monster died
        if (battle.activePlayerMonster.currentHealth <= 0) {
          handlePlayerMonsterDeath(battle);
        }
      }
    );
  } else {
    // Enemy healing
    battle.activeEnemyMonster.currentHealth += finalEnemyDamage;
    if (battle.activeEnemyMonster.currentHealth > battle.activeEnemyMonster.maxHealth) {
      battle.activeEnemyMonster.currentHealth = battle.activeEnemyMonster.maxHealth;
    }
    visualEffects.createDamageNumber(450, 220, finalEnemyDamage, false, true);
  }
}

// Handle player monster death
function handlePlayerMonsterDeath(battle) {
  battle.setNextAlivePlayerMonster();

  if (battle.activePlayerMonster) {
    battle.currentMessage = `${battle.playerMonsters[battle.playerMonsterIndex - 1].name} is out of health!`;
    setTimeout(() => {
      battle.currentMessage = '';
    }, 1500);
    battle.activePlayerMonster = battle.playerMonsters[battle.playerMonsterIndex];
  } else {
    battle.currentMessage = 'All your monsters are out of health!';
    setTimeout(() => {
      battle.currentMessage = '';
      battle.end();
    }, 2000);
  }
}
