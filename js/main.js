console.log('🔧 main.js VERSION 17 LOADED - Pause Functionality');

let canvas = document.getElementById("gameCanvas");
let ctx = canvas.getContext("2d");

let lastRender = 0;

let gameStarted = false;

// Make canvas responsive
function resizeCanvas() {
  const container = document.getElementById('game-container');
  const containerWidth = container.clientWidth;
  const containerHeight = container.clientHeight;
  const gameAspectRatio = GAME_CONFIG.CANVAS_WIDTH / GAME_CONFIG.CANVAS_HEIGHT;
  const containerAspectRatio = containerWidth / containerHeight;

  if (containerAspectRatio > gameAspectRatio) {
    // Container is wider, fit by height
    canvas.style.height = '90vh';
    canvas.style.width = 'auto';
  } else {
    // Container is taller, fit by width
    canvas.style.width = '90vw';
    canvas.style.height = 'auto';
  }
}

// Call resize on load and window resize
window.addEventListener('load', resizeCanvas);
window.addEventListener('resize', resizeCanvas);

const backgroundAudio = new Audio('assets/audio/game_background.flac');
backgroundAudio.loop = true;
backgroundAudio.volume = GAME_CONFIG.AUDIO.BACKGROUND_VOLUME;
backgroundAudio.currentTime = 0;

const hitAudio = new Audio('assets/audio/hit.mp3');

const deathAudio = new Audio('assets/audio/death_sound.mp3');
deathAudio.volume = 0.6;

const battleAudio = new Audio('assets/audio/battle_background.mp3');
battleAudio.loop = true;
battleAudio.volume = GAME_CONFIG.AUDIO.BATTLE_VOLUME;

const startAudio = new Audio('assets/audio/starter_background.mp3');
startAudio.loop = true;
startAudio.volume = GAME_CONFIG.AUDIO.START_VOLUME;
startAudio.currentTime = 2;

// Ground Item Class - collectible items on map
class GroundItem {
  constructor(x, y, type, value) {
    this.x = x; // World position
    this.y = y; // World position
    this.type = type; // 'coins', 'heal', 'catch', 'revive'
    this.value = value; // Amount of coins or items
    this.collected = false;
    this.image = new Image();

    // Set image based on type
    if (type === 'coins') {
      this.image.src = 'assets/images/items/recoverMonster.png'; // Use recover as coin stand-in
    } else if (type === 'heal') {
      this.image.src = 'assets/images/items/recoverMonster.png';
    } else if (type === 'catch') {
      this.image.src = 'assets/images/items/catchMonster.png';
    } else if (type === 'revive') {
      this.image.src = 'assets/images/items/reviveMonster.png';
    }

    // Animation properties
    this.bounceOffset = Math.random() * Math.PI * 2; // Random starting offset
    this.animationTime = 0;
  }

  draw(ctx, mapStartX, mapStartY) {
    if (this.collected) return;

    // Calculate screen position using map offset (like NPCs)
    const screenX = this.x + mapStartX;
    const screenY = this.y + mapStartY;

    // Floating animation
    const bounce = Math.sin(this.animationTime + this.bounceOffset) * 3;

    // Draw glow effect
    ctx.save();
    ctx.shadowColor = '#FFD700';
    ctx.shadowBlur = 15;
    ctx.drawImage(this.image, screenX - 8, screenY - 8 + bounce, 24, 24);
    ctx.restore();
  }

  update(deltaTime) {
    this.animationTime += deltaTime / 500; // Slow animation
  }

  checkCollision(player) {
    if (this.collected) return false;

    const distance = Math.sqrt(
      Math.pow(this.x - player.x, 2) +
      Math.pow(this.y - player.y, 2)
    );

    return distance < 25; // Collection radius
  }

  collect(playerBag) {
    if (this.collected) return null;

    this.collected = true;
    let message = '';

    if (this.type === 'coins') {
      playerBag.addAncientCoins(this.value);
      message = `✨ Found ${this.value} coins! ✨`;
    } else if (this.type === 'heal') {
      playerBag.addItem(items.recoverHealth, this.value);
      message = `✨ Found ${this.value} Health Potion${this.value > 1 ? 's' : ''}! ✨`;
    } else if (this.type === 'catch') {
      playerBag.addItem(items.catchMonster, this.value);
      message = `✨ Found ${this.value} Temple Crystal${this.value > 1 ? 's' : ''}! ✨`;
    } else if (this.type === 'revive') {
      playerBag.addItem(items.reviveMonster, this.value);
      message = `✨ Found ${this.value} Revival Herb${this.value > 1 ? 's' : ''}! ✨`;
    }

    return message;
  }
}

// Collection message animation
let collectionMessage = '';
let collectionMessageTime = 0;
const collectionMessageDuration = 2500; // 2.5 seconds

function showCollectionMessage(message) {
  collectionMessage = message;
  collectionMessageTime = 0;
}

function drawCollectionMessage(ctx) {
  if (collectionMessage && collectionMessageTime < collectionMessageDuration) {
    ctx.save();

    // Fade out effect
    const progress = collectionMessageTime / collectionMessageDuration;
    const alpha = 1 - progress;
    const yOffset = progress * 30; // Float upward

    // Measure text with smaller font
    ctx.font = 'bold 14px Arial';
    const messageWidth = ctx.measureText(collectionMessage).width + 24;
    const messageHeight = 28;

    // Background
    ctx.fillStyle = `rgba(0, 0, 0, ${0.7 * alpha})`;
    ctx.fillRect(320 - messageWidth / 2, 100 - yOffset, messageWidth, messageHeight);

    // Border
    ctx.strokeStyle = `rgba(255, 215, 0, ${alpha})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(320 - messageWidth / 2, 100 - yOffset, messageWidth, messageHeight);

    // Text
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.textAlign = 'center';
    ctx.fillText(collectionMessage, 320, 118 - yOffset);

    ctx.restore();
  }
}

// Ground items array - placed in wild/non-obvious areas
let groundItems = [];

function initializeGroundItems() {
  groundItems = [
    // Hidden in top-left forest area
    new GroundItem(200, 350, 'coins', 50),
    new GroundItem(850, 400, 'catch', 1),

    // Bottom right wild area
    new GroundItem(1800, 1650, 'coins', 75),
    new GroundItem(1950, 1500, 'heal', 2),

    // Middle-left secluded area
    new GroundItem(350, 950, 'revive', 1),
    new GroundItem(500, 1100, 'coins', 100),

    // Top-right corner (hard to reach)
    new GroundItem(1950, 250, 'coins', 150),
    new GroundItem(1700, 350, 'catch', 2),

    // Bottom-left hidden spot
    new GroundItem(250, 1800, 'heal', 1),
    new GroundItem(600, 1750, 'coins', 80),

    // Center-right forest
    new GroundItem(1600, 1000, 'revive', 1),
    new GroundItem(1450, 850, 'coins', 60),
  ];
}


// Function to play the battle audio
function playBattleAudio() {
  battleAudio.play();
}

const backgroundImage = new Image();
backgroundImage.src = 'assets/images/map-background.png';

let slideshowActive = false;
let slideshowIndex = 0;
const slideshowImages = [
  {src: 'assets/images/slider1.png', text: 'Ancient monsters were once worshipped by the people of the land as deities'},
  {src: 'assets/images/slider2.png', text: 'But over time, they were forgotten and fell into a deep slumber'},
  {src: 'assets/images/slider3.png', text: 'A recent disturbance in the land has awakened these monsters, causing them to wreak havoc throughout the forest.'},
  {src: 'assets/images/slider4.png', text: 'Young adventurer arriving in a small town located in the heart of a vast and mysterious forest'},
  {src: 'assets/images/slider4.png', text: 'Guided by a mysterious sage, you seek the legendary Crystal of Unity'},
  {src: 'assets/images/slider3.png', text: 'Only with this relic can peace between humans and monsters be restored'},
];

let CurrentStage = 0;
let PreStage = 0;

function drawStartMenu(ctx) {
  // Draw a cycling background
  const backgroundSpeed = 0.05;
  const backgroundX = (Date.now() * backgroundSpeed) % (384 * 4);

  let posX = 0;
  let posY = 0;

  if (backgroundX < 384) {
    posX = backgroundX;
  } else if (backgroundX < 384 * 2) {
    posX = 384;
    posY = backgroundX - 384;
  } else if (backgroundX < 384 * 3) {
    posX = 384 * 3 - backgroundX;
    posY = 384;
  } else {
    posX = 0;
    posY = 384 * 4 - backgroundX;
  }

  ctx.drawImage(backgroundImage, posX, posY, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);

  // Vignette overlay
  const gradient = ctx.createRadialGradient(320, 240, 100, 320, 240, 500);
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0.7)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 640, 480);

  // Animated pulse effect for title
  const pulse = Math.sin(Date.now() / 500) * 0.1 + 0.9;
  const glowIntensity = Math.sin(Date.now() / 300) * 10 + 20;

  // Draw title with glow
  ctx.save();
  ctx.shadowColor = '#FFD700';
  ctx.shadowBlur = glowIntensity;
  ctx.fillStyle = '#FFD700';
  ctx.font = `bold ${48 * pulse}px Arial`;
  ctx.textAlign = 'center';
  ctx.fillText('Ancient Monster', canvas.width / 2, canvas.height / 2 - 60);
  ctx.restore();

  // Draw subtitle with animation
  if (Math.floor(Date.now() / 800) % 2 === 0) {
    ctx.fillStyle = '#fff';
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 5;
    ctx.fillText('Press ENTER to start', canvas.width / 2, canvas.height / 2 + 20);
  }

  ctx.textAlign = 'left';
  ctx.shadowBlur = 0;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

let zoomFactor = 1;
const zoomSpeed = 0.00005; // Adjust this value to control the speed of the zoom-in animation

async function drawSlideshow(ctx) {
  if (slideshowIndex >= slideshowImages.length) {
    slideshowActive = false;
    gameStarted = true;
    initializeGroundItems(); // Initialize ground items when game starts
    startAudio.pause();
    backgroundAudio.play();
    return;
  }

  const img = await loadImage(slideshowImages[slideshowIndex].src);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw zoomed image
  const scaleFactor = zoomFactor;
  const scaledWidth = canvas.width * scaleFactor;
  const scaledHeight = canvas.height * scaleFactor;
  ctx.drawImage(img, (canvas.width - scaledWidth) / 2, (canvas.height - scaledHeight) / 2, scaledWidth, scaledHeight);
  zoomFactor += zoomSpeed;

  // Add vignette effect
  const vignette = ctx.createRadialGradient(320, 240, 150, 320, 240, 400);
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.6)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw enhanced text background box
  const textBackgroundHeight = 140;
  const gradient = ctx.createLinearGradient(0, canvas.height - textBackgroundHeight, 0, canvas.height);
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0.5)');
  gradient.addColorStop(0.3, 'rgba(0, 0, 0, 0.9)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0.95)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, canvas.height - textBackgroundHeight, canvas.width, textBackgroundHeight);

  // Draw decorative border
  ctx.strokeStyle = '#4A90E2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, canvas.height - textBackgroundHeight);
  ctx.lineTo(canvas.width, canvas.height - textBackgroundHeight);
  ctx.stroke();

  // Draw text with shadow
  ctx.font = 'bold 18px Arial';
  ctx.fillStyle = 'white';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
  ctx.shadowBlur = 8;

  const text = slideshowImages[slideshowIndex].text;
  const maxLineLength = 55;
  const lines = [];

  for (let i = 0, j = text.length; i < j; i += maxLineLength) {
    const line = text.substr(i, maxLineLength);
    lines.push(line);
  }

  const lineHeight = 30;
  let yPosition = canvas.height - textBackgroundHeight + 40;

  lines.forEach((line, index) => {
    ctx.fillText(line, 20, yPosition + index * lineHeight);
  });

  ctx.shadowBlur = 0;

  // Progress indicator
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  const dotSize = 8;
  const dotSpacing = 15;
  const startX = (canvas.width - (slideshowImages.length * dotSpacing)) / 2;
  for (let i = 0; i < slideshowImages.length; i++) {
    if (i === slideshowIndex) {
      ctx.fillStyle = '#4A90E2';
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    }
    ctx.beginPath();
    ctx.arc(startX + i * dotSpacing, canvas.height - 20, dotSize / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // "Press SPACE" hint with blink
  if (Math.floor(Date.now() / 600) % 2 === 0) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.font = '14px Arial';
    ctx.fillText('Press SPACE to continue', canvas.width - 200, canvas.height - 15);
  }
}

function gameLoop(timestamp) {
    let deltaTime = timestamp - lastRender;
    lastRender = timestamp;

    update(deltaTime);
    draw(ctx);

    requestAnimationFrame(gameLoop);
    // Draw the collision map
    // drawCollisionMap(ctx, window.map);
    // window.player.updateAnimationFrame();
}

let keysPressed = {};
let wildBattle = null;
let disableMovement = false;
let computerMonsterStorage = [];
let mainMenuActive = false;
let gamePaused = false;

// main.js
function handleKeyDown(event) {
  keysPressed[event.key] = true;

  if (monsterSelectionMenu.active) {
      if (event.key === 'ArrowUp') {
        monsterSelectionMenu.moveSelection(-1);
      } else if (event.key === 'ArrowDown') {
        monsterSelectionMenu.moveSelection(1);
      } else if (event.key === ' ') {
        // onSelect callback should be defined where you called showMonsterSelectionMenu
        // monsterSelectionMenu.onSelect(monsterSelectionMenu.monsters[monsterSelectionMenu.selectedIndex]);
        // console.log(monsterSelectionMenu.monsters[monsterSelectionMenu.selectedIndex])
        // newMonster = createMonsterFromDictionary(monsterSelectionMenu.monsters[monsterSelectionMenu.selectedIndex]);
        playerMonsters.push(monsterSelectionMenu.monsters[monsterSelectionMenu.selectedIndex]);
        const interactingNPC = npcs.find(npc => playerIsTouchingNPC(window.player, npc, window.map.startX, window.map.startY));

        // Remove the NPC by its ID
        if (interactingNPC) {
          npcs = npcs.filter(npc => npc.id !== interactingNPC.id);
        }
        npcs.push(battlenpc1)
        npcs.push(firegym)
        monsterSelectionMenu.hide();
        messageBox.show(`You received a ${monsterSelectionMenu.monsters[monsterSelectionMenu.selectedIndex].name} from the old man!`);
      }
      return
    }

  if (itemSelectionMenu.active) {
      if (event.key === 'ArrowUp') {
        itemSelectionMenu.moveSelection(-1);
      } else if (event.key === 'ArrowDown') {
        itemSelectionMenu.moveSelection(1);
      } else if (event.key === ' ' && messageBox.text != "You don't have enough money") {
        console.log(playerBag.ancientCoins)
        // onSelect callback should be defined where you called showMonsterSelectionMenu
        const selectedItem = itemSelectionMenu.monsters[itemSelectionMenu.selectedIndex];
        if (playerBag.ancientCoins < selectedItem.cost){
            messageBox.show("You don't have enough money! 💰")
        } else {
            playerBag.removeAncientCoins(selectedItem.cost)
            playerBag.addItem(selectedItem,1);
            messageBox.show(`Purchase complete! ${selectedItem.name} bought for 💰 ${selectedItem.cost} coins`);
        }

      } else if (event.key === 'Escape'){
        itemSelectionMenu.hide();
      } else if (event.key === ' ' && messageBox.text === "You don't have enough money"){
        itemSelectionMenu.updateMessageBox();
      }
      return
    }

  if (!gameStarted && event.key === 'Enter') {
    console.log('🎮 Game starting - showing slideshow...'); // Debug
    slideshowActive = true;
    startAudio.play();
    return;
  }
  if (slideshowActive && !gameStarted && event.key === ' ') {
    console.log(`📖 Slideshow page ${slideshowIndex + 1}/${slideshowImages.length}`); // Debug
    zoomFactor = 1;
    slideshowIndex++;
    if (slideshowIndex >= slideshowImages.length) {
      console.log('🎉 Game fully started! You can now move and interact.'); // Debug
    }
    return
  }

  if (wildBattle && wildBattle.active) {
    wildBattle.handleInput(event.key);
  } else {
  let activeBattle = null;

  npcs.forEach((npc) => {
    if (npc.battle.active) {
      activeBattle = npc.battle;
    }
  });

    // Enter key toggles pause
    if (event.key === 'Enter' && gameStarted && !slideshowActive) {
      gamePaused = !gamePaused;
      if (gamePaused) {
        // Pause all audio
        backgroundAudio.pause();
        battleAudio.pause();
      } else {
        // Resume appropriate audio
        if (wildBattle && wildBattle.active) {
          battleAudio.play();
        } else {
          let hasActiveBattle = npcs.some(npc => npc.battle && npc.battle.active);
          if (hasActiveBattle) {
            battleAudio.play();
          } else {
            backgroundAudio.play();
          }
        }
      }
      return;
    }

    if (event.key === 'm' && gameStarted && !slideshowActive) {
        mainMenuActive = !mainMenuActive;
        menu.itemSelected = false;
        menu.CMonsterSelected = false;
        menu.MonsterSelected = false;
    } else {    

  if (mainMenuActive){
    if (event.key === 'ArrowRight') {
        menu.navigate('right');
      } else if (event.key === 'ArrowLeft') {
        menu.navigate('left');
      } else if (menu.pages[menu.currentPageIndex] === 'playerMonsters') {
        if (event.key === 'ArrowUp') {
          menu.selectedMonsterIndex = (menu.selectedMonsterIndex - 1 + playerMonsters.length) % playerMonsters.length;
        } else if (event.key === 'ArrowDown') {
          menu.selectedMonsterIndex = (menu.selectedMonsterIndex + 1) % playerMonsters.length;
        } else if (event.key === ' ' && menu.itemSelected) {
            const selectedItem = Object.values(playerBag.items)[menu.selectedItemIndex].item;
            const targetMonster = playerMonsters[menu.selectedMonsterIndex];
            playerBag.useItem(selectedItem.name, targetMonster);
            menu.currentPageIndex = 1; // Switch back to items page after using the item
            menu.itemSelected = false;
        } else if (event.key === ' ' && menu.CMonsterSelected) {
            const selectedPlayerMonster = playerMonsters[menu.selectedMonsterIndex];
            const selectedComputerMonster = computerMonsterStorage[menu.selectedCMonsterIndex];

              // Swap the selected player monster and computer monster
            playerMonsters[menu.selectedMonsterIndex] = selectedComputerMonster;
            computerMonsterStorage[menu.selectedCMonsterIndex] = selectedPlayerMonster;
            menu.currentPageIndex = 2; // Switch back to items page after using the item
            menu.CMonsterSelected = false;
        } else if (event.key === ' ' && !menu.MonsterSelected && playerMonsters.length != 0){
            menu.MonsterSelected = true;
            menu.tempselectedMonsterIndex = menu.selectedMonsterIndex;
        } else if (event.key === ' ' && menu.MonsterSelected && playerMonsters.length != 0){
            const temp = playerMonsters[menu.selectedMonsterIndex];
            const temp2 = playerMonsters[menu.tempselectedMonsterIndex];
            playerMonsters[menu.selectedMonsterIndex] = temp2;
            playerMonsters[menu.tempselectedMonsterIndex] = temp;
            menu.MonsterSelected = false;
          } else if (event.key === 'Escape' && menu.CMonsterSelected) {
            menu.CMonsterSelected = false;
            menu.currentPageIndex = 2;
          } else if (event.key === 'Escape' && menu.itemSelected) {
            menu.itemSelected = false;
            menu.currentPageIndex = 1;
          }
      } else if (menu.pages[menu.currentPageIndex] === 'items') {
        if (event.key === 'ArrowUp') {
          menu.selectedItemIndex = Math.max(0, menu.selectedItemIndex - 1);
        } else if (event.key === 'ArrowDown') {
          menu.selectedItemIndex = Math.min(Object.keys(playerBag.items).length - 1, menu.selectedItemIndex + 1);
        } else if (event.key === ' ' && playerMonsters.length != 0) {
            const selectedItem = Object.values(playerBag.items)[menu.selectedItemIndex].item;
            if (selectedItem.type === ItemType.RECOVER_HEALTH || selectedItem.type === ItemType.REVIVE_MONSTER) {
              menu.currentPageIndex = 0;
              menu.itemSelected = true;
            }
          }
      } else if (menu.pages[menu.currentPageIndex] === 'computerMonsters') {
        if (event.key === 'ArrowUp') {
          menu.selectedCMonsterIndex = (menu.selectedCMonsterIndex - 1 + computerMonsterStorage.length) % computerMonsterStorage.length;
        } else if (event.key === 'ArrowDown') {
          menu.selectedCMonsterIndex = (menu.selectedCMonsterIndex + 1) % computerMonsterStorage.length;
        } else if (event.key === ' ' && computerMonsterStorage.length != 0) {
          // const selectedPlayerMonster = playerMonsters[menu.selectedMonsterIndex];
          // const selectedComputerMonster = computerMonsters[menu.selectedComputerMonsterIndex];
          menu.currentPageIndex = 0;
          menu.CMonsterSelected = true;

        }
      }
  } else {

  if (activeBattle) {
    activeBattle.handleInput(event.key);
  } else if (!disableMovement && !activeBattle && gameStarted &&!monsterSelectionMenu.active &&!itemSelectionMenu.active) {
    if (event.key === ' ' && window.map) {
      console.log('✅ Space pressed! Checking NPCs...'); // Debug
      console.log('📊 Total NPCs:', npcs.length); // Debug
      console.log('👤 Player pos:', window.player.x, window.player.y); // Debug
      let interacting = false;
      npcs.forEach(npc => {
        const isTouching = playerIsTouchingNPC(window.player, npc, window.map.startX, window.map.startY);
        console.log(`🎯 NPC ${npc.id} at (${npc.x}, ${npc.y}):`, isTouching ? '✅ TOUCHING!' : '❌ not touching'); // Debug
        if (isTouching) {
          interacting = true;
          disableMovement = true;
          const interactingNPC = npcs.find(npc => playerIsTouchingNPC(window.player, npc, window.map.startX, window.map.startY));

          switch (npc.interactionType) {
            case 'battle':
                // Handle battle interaction
                messageBox.show(`${npc.dialog}`);
                backgroundAudio.pause()
                playBattleAudio();
                setTimeout(() => {
                    messageBox.hide();
                    // disableMovement = false;
                    if (areAllPlayerMonstersDead(playerMonsters)) {
                        messageBox.show('All your monsters are dead! You cannot start a battle.');
                        battleAudio.pause();
                        battleAudio.currentTime = 0;
                        backgroundAudio.play();
                        setTimeout(() =>{
                            messageBox.hide();
                            disableMovement = false;
                        }, 1000)
                      } else if (areAllPlayerMonstersDead(npc.battle.enemyMonsters)) {
                        // playBattleAudio();
                        messageBox.show('I lose, keep going! bro');
                        battleAudio.pause();
                        battleAudio.currentTime = 0;
                        backgroundAudio.play();
                        setTimeout(() =>{
                            messageBox.hide();
                            disableMovement = false;
                        }, 1000)
                        
                      } else {
                        npc.battle.start();
                      }
                // npc.battle.start();
                    }, 1000);
              // ...
              break;

            case 'battle_nolimit':
                // Handle battle interaction
                messageBox.show(`${npc.dialog}`);
                backgroundAudio.pause()
                playBattleAudio();
                const enemyMonsters = generateRandomEnemyMonsters();

                setTimeout(() => {
                    messageBox.hide();
                    // disableMovement = false;
                    if (areAllPlayerMonstersDead(playerMonsters)) {
                        messageBox.show('All your monsters are dead! You cannot start a battle.');
                        battleAudio.pause();
                        battleAudio.currentTime = 0;
                        backgroundAudio.play();
                        setTimeout(() =>{
                            messageBox.hide();
                            disableMovement = false;
                        }, 1000)
                      } else {
                        wildBattle = new Battle(playerMonsters, enemyMonsters, false, 'assets/images/npc/battle1.png', 1000 );
                        wildBattle.start();
                      }
                // npc.battle.start();
                    }, 1000);
              // ...
              break;

            case 'dialog':
                messageBox.show(`${npc.dialog}`);
                setTimeout(() => {
                    messageBox.hide();
                    disableMovement = false;
                // npc.battle.start();
                }, 1000);

              break;

            case 'give_monster':
              // Handle giving monster interaction
              monsterSelectionMenu.show(npc.availableMonsters, npc.dialog);
              disableMovement = false;

              // showMonsterSelectionMenu(npc.availableMonsters, (selectedIndex) => {
              //   npc.giveMonster(selectedIndex, playerMonsters);
              // });
              // ...
              break;

             case 'lucky_summon':
                messageBox.show(`${npc.dialog}`);
                setTimeout(() => {
                  messageBox.hide();
                  if (playerBag.ancientCoins >= GAME_CONFIG.ECONOMY.LUCKY_SUMMON_COST){
                    const summonedMonster = summonMonsterByProbability();
                    messageBox.show(`You summoned a ${summonedMonster.name}!`);
                    playerBag.removeAncientCoins(GAME_CONFIG.ECONOMY.LUCKY_SUMMON_COST);
                    if (playerMonsters.length < GAME_CONFIG.MONSTER.MAX_PARTY_SIZE) {
                        playerMonsters.push(summonedMonster);
                      } else {
                        computerMonsterStorage.push(summonedMonster);
                      }
                  } else {
                    messageBox.show(`You don't have enough coins!`);
                  }
                  

                  setTimeout(() => {
                    messageBox.hide();
                    disableMovement = false;
                  }, 1000);
                }, 1000);
                break;

            case 'buy_items':
              // Handle buying items interaction
                itemSelectionMenu.show(npc.availableMonsters, npc.dialog);
                disableMovement = false;
              // ...
              break;

            case 'heal_monsters':
              messageBox.show(`${npc.dialog}`);
              setTimeout(() => {
                healAllPlayerMonsters(playerMonsters);
                messageBox.hide();
                messageBox.show('All your monsters have been healed!');
                setTimeout(() => {
                  messageBox.hide();
                  disableMovement = false;
                }, 1000);
              }, 1000);
              break;

            default:
              console.log('Unknown interaction type:', npc.interactionType);
          }

          // disableMovement = false;
        }
      });

      if (!interacting) {
        messageBox.hide();
      }

    } else if (playerIsInWildArea(window.player, window.map)) {
      const encounterProbability = GAME_CONFIG.WILD_ENCOUNTER_RATE;
      if (Math.random() < encounterProbability) {
        const wildArea = playerIsInWildArea(window.player, window.map);
        const randomEnemy = getRandomMonsterByProbability(wildArea.enemyMonsters);
        const randomLevel = Math.floor(Math.random() * (wildArea.maxLevel - wildArea.minLevel + 1)) + wildArea.minLevel;

        disableMovement = true;
        messageBox.show('A wild monster appeared!');
        backgroundAudio.pause()
        playBattleAudio();
        setTimeout(() => {
          messageBox.hide();
          // disableMovement = false;
          if (areAllPlayerMonstersDead(playerMonsters)) {
            messageBox.show('All your monsters are dead! You cannot start a battle.');
            battleAudio.pause();
            battleAudio.currentTime = 0;
            backgroundAudio.play();
            setTimeout(() =>{
                messageBox.hide();
            }, 1000)
            disableMovement = false;
          } else {
              // Start a wild monster battle here
              const enemyMonsters = [createMonsterFromDictionary(randomEnemy, randomLevel, true)]; // You can replace this with actual enemy monster instances
              wildBattle = new Battle(playerMonsters, enemyMonsters, true);
              wildBattle.start();
              // battle.start();
      }
        }, 1000);
      }
    }
  }
}
}
}

}

function generateRandomEnemyMonsters() {
  const levelRange = getPlayerMonsterLevelRange();
  const numEnemyMonsters = Math.floor(Math.random() * 6) + 1; // Generate a random number of monsters between 1 and 6

  let enemyMonsters = [];

  for (let i = 0; i < numEnemyMonsters; i++) {
    const randomMonsterID = getRandomMonsterByProbability(enemyMonsters_list);
    const randomLevel = Math.floor(Math.random() * (levelRange.maxLevel - levelRange.minLevel + 1)) + levelRange.minLevel - 1;
    const randomEnemyMonster = createMonsterFromDictionary(randomMonsterID, randomLevel, false);
    enemyMonsters.push(randomEnemyMonster);
  }

  return enemyMonsters;
}

function getRandomMonsterByProbability(monsters) {
  const totalProbability = monsters.reduce((sum, monster) => sum + monster.probability, 0);
  const randomNumber = Math.random() * totalProbability;

  let accumulatedProbability = 0;
  for (const monsterData of monsters) {
    accumulatedProbability += monsterData.probability;
    if (randomNumber <= accumulatedProbability) {
      return monsterData.monster;
    }
  }

  return null;
}

function getPlayerMonsterLevelRange() {
  if (playerMonsters.length === 0) {
    return {
      maxLevel: null,
      minLevel: null,
    };
  }

  let maxLevel = playerMonsters[0].level;
  let minLevel = playerMonsters[0].level;

  for (const monster of playerMonsters) {
    if (monster.level > maxLevel) {
      maxLevel = monster.level;
    }

    if (monster.level < minLevel) {
      minLevel = monster.level;
    }
  }

  return {
    maxLevel: maxLevel,
    minLevel: minLevel,
  };
}

function healAllPlayerMonsters(monsters) {
  monsters.forEach(monster => {
    monster.currentHealth = monster.baseHealth;
  });
}

function handleKeyUp(event) {
    delete keysPressed[event.key];
}

document.addEventListener('keydown', handleKeyDown);
document.addEventListener('keyup', handleKeyUp);

// main.js
function update(deltaTime) {
  if (!window.map || !window.player || mainMenuActive || gamePaused) {
    return;
  }

  if (PreStage === 0 && CurrentStage ===1){
    npcs.push(grassgym);
    PreStage = 1;
  } else if (PreStage === 1 && CurrentStage ===2){
    npcs.push(watergym);
    PreStage = 2;
  } else if (PreStage === 2 && CurrentStage ===3){
    npcs.push(thundergym);
    PreStage = 3;
  } else if (PreStage === 3 && CurrentStage ===4){
    npcs.push(groundgym);
    PreStage = 4;
  } else if (PreStage === 4 && CurrentStage ===5){
    npcs.push(lord);
    PreStage = 5;
  }

  let activeBattle = null;
  if (wildBattle && wildBattle.active) {
    activeBattle = wildBattle;
  }
  npcs.forEach((npc) => {
    if (npc.battle.active) {
      activeBattle = npc.battle;
    }
  });

  // Always update active battles, even when movement is disabled
  if (activeBattle) {
    activeBattle.update(deltaTime);
    return; // Skip movement logic during battles
  }

  // Only allow movement when not disabled and no message box is visible
  if (!disableMovement && !messageBox.visible) {
    const moveSpeed = GAME_CONFIG.MOVE_SPEED;
    const moveAmount = moveSpeed * (deltaTime / 1000);

    if (keysPressed['ArrowUp']) {
      window.player.move("up", moveAmount, window.map);
    }
    if (keysPressed['ArrowDown']) {
      window.player.move("down", moveAmount, window.map);
    }
    if (keysPressed['ArrowLeft']) {
      window.player.move("left", moveAmount, window.map);
    }
    if (keysPressed['ArrowRight']) {
      window.player.move("right", moveAmount, window.map);
    }
  }

  // Update ground items
  groundItems.forEach(item => {
    item.update(deltaTime);

    // Check for collision with player
    if (item.checkCollision(window.player)) {
      const message = item.collect(playerBag);
      if (message) {
        showCollectionMessage(message);
      }
    }
  });

  // Update collection message timer
  if (collectionMessageTime < collectionMessageDuration) {
    collectionMessageTime += deltaTime;
  }

}

function summonMonsterByProbability() {
  const sumProbabilities = Object.values(monsterDictionary).reduce((sum, monster) => sum + monster.prob, 0);
  const randomValue = Math.random() * sumProbabilities;
  let currentSum = 0;

  for (const monsterId in monsterDictionary) {
    currentSum += monsterDictionary[monsterId].prob;
    if (randomValue <= currentSum) {
      return createMonsterFromDictionary(monsterId, 1); // Set the level to 1 or any other value as needed
    }
  }
}

function hasActiveBattle() {
  if (wildBattle && wildBattle.active) {
    return true;
  }

  for (const npc of npcs) {
    if (npc.battle.active) {
      return true;
    }
  }

  return false;
}

function areAllPlayerMonstersDead(playerMonsters) {
  for (let monster of playerMonsters) {
    if (monster.isAlive()) {
      return false;
    }
  }
  return true;
}

const FireGymMonsters = [
  new createMonsterFromDictionary(4, 2, false),
  new createMonsterFromDictionary(36, 4, false),
  new createMonsterFromDictionary(5, 4, false),
  new createMonsterFromDictionary(13, 5, false),
  // ...
];

const GrassGymMonsters = [
  new createMonsterFromDictionary(1, 5, false),
  new createMonsterFromDictionary(10, 6, false),
  new createMonsterFromDictionary(34, 6, false),
  new createMonsterFromDictionary(33, 7, false),
  new createMonsterFromDictionary(11, 7, false),
  // ...
];

const WaterGymMonsters = [
  new createMonsterFromDictionary(8, 7, false),
  new createMonsterFromDictionary(27, 7, false),
  new createMonsterFromDictionary(44, 8, false),
  new createMonsterFromDictionary(35, 9, false),
  new createMonsterFromDictionary(26, 9, false),
];


const ThunderGymMonsters = [
  new createMonsterFromDictionary(22, 9, false),
  new createMonsterFromDictionary(25, 9, false),
  new createMonsterFromDictionary(20, 11, false),
  new createMonsterFromDictionary(24, 11, false),
  // ...
];

const GroundGymMonsters = [
  new createMonsterFromDictionary(15, 11, false),
  new createMonsterFromDictionary(31, 11, false),
  new createMonsterFromDictionary(37, 13, false),
  new createMonsterFromDictionary(39, 13, false),
  new createMonsterFromDictionary(43, 14, false),
  new createMonsterFromDictionary(16, 14, false),
];

const enemyMonsters_list =[
  { monster: 10, probability: 0.5 },  { monster: 12, probability: 0.5 },
  { monster: 14, probability: 0.5 },  { monster: 17, probability: 0.5 },  { monster: 19, probability: 0.5 },
  { monster: 23, probability: 0.5 },  { monster: 30, probability: 0.5 },  { monster: 31, probability: 0.5 },
  { monster: 32, probability: 0.5 },  { monster: 38, probability: 0.5 },  { monster: 40, probability: 0.5 },
  { monster: 42, probability: 0.5 },  { monster: 44, probability: 0.5 }]

const enemy2Monsters =[
  { monster: 14, probability: 0.5 },
  { monster: 18, probability: 0.05 },
]

const npc1Monsters = [
  new createMonsterFromDictionary(4, 2),
  new createMonsterFromDictionary(1, 1),
  // ...
];

const npc2Monsters = [
  new createMonsterFromDictionary(4, 2),
  new createMonsterFromDictionary(1, 1),
  // ...
];

const LordMonsters = [
  new createMonsterFromDictionary(29, 20),
  // ...
];

const playerMonsters = [
];


const firegymBattle = new Battle(playerMonsters, FireGymMonsters, false, 'assets/images/npc/fire_gym.png', 1000);
const grassgymBattle = new Battle(playerMonsters, GrassGymMonsters, false, 'assets/images/npc/grass_gym.png', 2000);
const watergymBattle = new Battle(playerMonsters, WaterGymMonsters, false, 'assets/images/npc/water_gym.png', 3000);
const thundergymBattle = new Battle(playerMonsters, ThunderGymMonsters, false, 'assets/images/npc/thunder_gym.png', 4000);
const groundgymBattle = new Battle(playerMonsters, GroundGymMonsters, false, 'assets/images/npc/ground_gym.png', 5000);
const LordBattle = new Battle(playerMonsters, LordMonsters, true, 'assets/images/monster/29.png', 0);
const npc1Battle = new Battle(playerMonsters, npc1Monsters, false, 'assets/images/npc/battle1.png', 1000);
const npc2Battle = new Battle(playerMonsters, npc2Monsters, false, 'assets/images/npc/battle2.png', 1000);


// Gym Leaders - Glowing by element type
const firegym = new NPC(1,'assets/images/npc-sprite.png', 1257, 1261, 30, 50, firegymBattle, 'I am fire gym boss, can you beat me?', 'battle', null, null, '#FF6B00'); // Orange glow
const grassgym = new NPC(2,'assets/images/npc-sprite.png', 628, 1019, 30, 50, grassgymBattle, 'I am grass gym boss, can you beat me?', 'battle', null, null, '#00FF00'); // Green glow
const watergym = new NPC(3,'assets/images/npc-sprite.png', 1261, 989, 30, 50, watergymBattle, 'I am water gym boss, can you beat me?', 'battle', null, null, '#00BFFF'); // Cyan glow
const thundergym = new NPC(4,'assets/images/npc-sprite.png', 1552, 1311, 30, 50, thundergymBattle, 'I am thunder gym boss, can you beat me?', 'battle', null, null, '#FFD700'); // Gold glow
const groundgym = new NPC(5,'assets/images/npc-sprite.png',  991, 745, 30, 50, groundgymBattle, 'I am ground gym boss, can you beat me?', 'battle', null, null, '#CD853F'); // Tan glow

// Special Boss - Legendary appearance
const lord = new NPC(11,'assets/images/monster/29.png', 308, 559, 120, 80, LordBattle, 'Catch me if you can', 'battle', null, null, '#FF00FF'); // Purple glow

// Battle NPCs - Neutral white glow
const battlenpc1 = new NPC(6,'assets/images/npc-sprite.png', 990, 1340, 30, 50, npc1Battle, 'You can battle with me anytime', 'battle_nolimit', null, null, '#FFFFFF'); // White glow
const battlenpc2 = new NPC(7,'assets/images/npc-sprite.png', 985, 908, 30, 50, npc2Battle, 'You can battle with me anytime', 'battle_nolimit', null, null, '#CCCCCC'); // Light gray glow

// Starter NPC - Gold glow
const npc2 = new NPC(8,'assets/images/npc-sprite.png', 987, 1486, 30, 50, npc2Battle, 'Welcome to ancient forests, choose your Monster', 'give_monster',[
    new createMonsterFromDictionary(1,4, true),
    new createMonsterFromDictionary(4,4, true),
    new createMonsterFromDictionary(7,4, true),
  ], null, '#FFD700'); // Gold glow

// Shop NPC - Purple glow
const npc3 = new NPC(9,'assets/images/npc-sprite.png', 645, 1430, 30, 50, npc2Battle, 'Do you want buy some items?', 'buy_items',[
    items.catchMonster,
    items.recoverHealth,
    items.reviveMonster,
  ], null, '#DDA0DD'); // Plum glow

// Healer NPC - Pink glow
const npc4 = new NPC(10,'assets/images/npc-sprite.png', 384, 1400, 30, 50, npc1Battle, 'Let me heal all your monster !!!', 'heal_monsters', null, null, '#FFB6C1'); // Pink glow

// Lucky Summon NPC - Orange glow
const luckySummonNPC = new NPC(12, 'assets/images/npc-sprite.png', 497, 1447, 30, 50, npc1Battle , "Welcome to Lucky Summon! Spent 500 coins to get luck !!", 'lucky_summon', null, null, '#FFA500'); // Orange glow

// Sage NPC - Sea green glow
const sageNPC = new NPC(13, 'assets/images/npc-sprite.png', 720, 1120, 30, 50, npc1Battle, 'Traveler, rumors speak of a hidden temple where the Crystal of Unity rests.', 'dialog', null, null, '#20B2AA'); // Sea green glow
const messageBox = new MessageBox(20, 360, 600, 100);
// const monsterSelectionMessageBox = new MessageBox(20, 360, 600, 100);
const monsterSelectionMenu = new SelectMenu(messageBox);
const itemSelectionMenu = new SelectMenu(messageBox);
let npcs = [npc2, npc3, npc4, luckySummonNPC, sageNPC];


const playerBag = new Bag();

// Add some items to the player's bag
playerBag.addItem(items.catchMonster, GAME_CONFIG.ECONOMY.INITIAL_CATCH_ITEMS);
playerBag.addItem(items.recoverHealth, GAME_CONFIG.ECONOMY.INITIAL_HEALTH_ITEMS);
playerBag.addItem(items.reviveMonster, GAME_CONFIG.ECONOMY.INITIAL_REVIVE_ITEMS);
playerBag.addAncientCoins(GAME_CONFIG.ECONOMY.INITIAL_COINS);

const menu = new Menu();

// main.js
function draw(ctx) {
  let activeBattle = null;

  if (!gameStarted) {
    if (slideshowActive) {
      drawSlideshow(ctx);
    } else {
      drawStartMenu(ctx);
    }
  } else {
        // Your existing draw code goes here
      // Find active battles among NPCs
      npcs.forEach((npc) => {
        if (npc.battle.active) {
          activeBattle = npc.battle;
        }
      });

      // Check if there's an active wild battle
      if (wildBattle && wildBattle.active) {
        activeBattle = wildBattle;
      }

      if (activeBattle) {
        activeBattle.draw(ctx);

      } else {
        // Draw the map, player, NPCs, and message box
        if (window.map) {
          window.map.draw(ctx);
        }

        // Draw ground items (after map, before NPCs and player)
        groundItems.forEach(item => {
          item.draw(ctx, window.map.startX, window.map.startY);
        });

        if (window.map) {
          npcs.forEach((npc) => npc.draw(ctx, window.map.startX, window.map.startY));
        }
        if (window.player) {
          window.player.draw(ctx);
        }
        messageBox.draw(ctx);

        // Draw collection message on top
        drawCollectionMessage(ctx);
      }

      if (mainMenuActive) {
        menu.draw(ctx, playerMonsters, computerMonsterStorage, playerBag);
      }

      if (monsterSelectionMenu.active) {
        monsterSelectionMenu.draw(ctx);
      }

      // Always draw HUD (money display) on top
      drawHUD(ctx);

      // Draw pause overlay
      if (gamePaused) {
        ctx.save();
        // Dark overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        // Pause text
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 4;
        ctx.strokeText('PAUSED', ctx.canvas.width / 2, ctx.canvas.height / 2 - 30);
        ctx.fillText('PAUSED', ctx.canvas.width / 2, ctx.canvas.height / 2 - 30);

        // Instructions
        ctx.font = '20px Arial';
        ctx.strokeText('Press Enter to Resume', ctx.canvas.width / 2, ctx.canvas.height / 2 + 30);
        ctx.fillText('Press Enter to Resume', ctx.canvas.width / 2, ctx.canvas.height / 2 + 30);
        ctx.restore();
      }
    }
}

// HUD Display - shows money and other info
function drawHUD(ctx) {
  if (!gameStarted || slideshowActive) return;

  ctx.save();

  // Money display - top right corner (smaller)
  const hudX = 540;
  const hudY = 10;

  // Background
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.fillRect(hudX, hudY, 90, 24);

  ctx.strokeStyle = '#FFD700';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(hudX, hudY, 90, 24);

  // Money text
  ctx.fillStyle = '#FFD700';
  ctx.font = 'bold 12px Arial';
  ctx.fillText('💰', hudX + 6, hudY + 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(`${playerBag.ancientCoins}`, hudX + 24, hudY + 16);

  ctx.restore();
}



function createMonsterFromDictionary(id, level, isPlayerMonster = true) {
  const monsterData = monsterDictionary[id];
  const monster = new Monster(monsterData.name, monsterData.baseHealth, [], monsterData.imagePath, monsterData.evolveTo, monsterData.evolveLevel, monsterData.learnableSkills, monsterData.type, level, monsterData.prob);

  if (isPlayerMonster) {
    // Add skills only for the player's monsters
    for (const skill of monsterData.skills) {
      monster.learnSkill(skill);
    }
  } else {
    // Add skills based on the enemy monster's level
    for (const skill of monsterData.skills) {
      monster.learnSkill(skill);
    }

    for (const learnableSkill of monsterData.learnableSkills) {
      if (level >= learnableSkill.level) {
        monster.learnSkill(learnableSkill.skill);
      }
    }
  }

  return monster;
}

function playerIsTouchingNPC(player, npc, startX, startY) {
    const adjustedPlayerX = player.x + startX;
    const adjustedPlayerY = player.y + startY;

    return adjustedPlayerX < npc.x + npc.width &&
        adjustedPlayerX + player.width > npc.x &&
        adjustedPlayerY < npc.y + npc.height &&
        adjustedPlayerY + player.height > npc.y;
}


function playerIsInWildArea(player, map) {
  const playerX = player.x + map.startX;
  const playerY = player.y + map.startY;

  return wildAreasBounds.find(area => {
    return (
      playerX >= area.x &&
      playerX < area.x + area.width &&
      playerY >= area.y &&
      playerY < area.y + area.height
    );
  });
}

function drawCollisionMap(ctx, map) {
  const cellWidth = map.image.width / collisionMap.length;
  const cellHeight = map.image.height / collisionMap[0].length;

  ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';

  for (let row = 0; row < collisionMap.length; row++) {
    for (let col = 0; col < collisionMap[row].length; col++) {
      if (collisionMap[row][col] === 1) {
        const x = col * cellWidth - map.startX;
        const y = row * cellHeight - map.startY;
        ctx.fillRect(x, y, cellWidth, cellHeight);
      }
    }
  }
}

// Game initialization complete
console.log('🎮 Pokemon Game Loaded!');
console.log('📋 Press ENTER to start');
console.log('⚙️ Game Config:', typeof GAME_CONFIG !== 'undefined' ? 'Loaded ✅' : 'Missing ❌');
console.log('🎨 Visual Effects:', typeof visualEffects !== 'undefined' ? 'Loaded ✅' : 'Missing ❌');
console.log('🖼️ UI Helpers:', typeof uiHelpers !== 'undefined' ? 'Loaded ✅' : 'Missing ❌');
console.log('👥 NPCs initialized:', npcs.length);

requestAnimationFrame(gameLoop);