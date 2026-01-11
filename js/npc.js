// npc.js
console.log('🔧 npc.js VERSION 7 LOADED - Subtle Glowing NPCs');

class NPC {
    constructor(id, src, x, y, width, height, battle, dialog, interactionType, availableMonsters, color = null, glowColor = null) {
        this.id = id;
        this.image = new Image();
        this.image.src = src;

        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.battle = battle;
        this.dialog = dialog;
        this.availableMonsters = availableMonsters;
        this.interactionType = interactionType;
        this.color = color; // Optional color tint for NPC
        this.glowColor = glowColor; // Optional glow effect
        this.animationOffset = Math.random() * Math.PI * 2; // Random offset for animation
    }

    draw(ctx, startX, startY) {
        ctx.save();

        // Subtle glow effect if specified
        if (this.glowColor) {
            const glowIntensity = 10 + Math.sin(Date.now() / 400 + this.animationOffset) * 8;
            ctx.shadowColor = this.glowColor;
            ctx.shadowBlur = glowIntensity;
        }

        // Draw NPC sprite (no color tint, only glow)
        ctx.drawImage(this.image, this.x - startX, this.y - startY, this.width, this.height);

        ctx.restore();
    }

    giveMonster(selectedIndex, playerMonsters) {
        const selectedMonsterData = this.availableMonsters[selectedIndex];
        const newMonster = new Monster(
          selectedMonsterData.name,
          selectedMonsterData.baseHealth,
          selectedMonsterData.skills,
          selectedMonsterData.imagePath,
          selectedMonsterData.evolveTo,
          selectedMonsterData.evolveLevel
        );
        playerMonsters.push(newMonster);
        // messageBox.show(`You received a ${newMonster.name} from the old man!`);
      }
}