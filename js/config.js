// Game Configuration Constants

const GAME_CONFIG = {
  // Canvas dimensions
  CANVAS_WIDTH: 640,
  CANVAS_HEIGHT: 480,

  // Player movement
  MOVE_SPEED: 100, // Pixels per second

  // Battle system
  WILD_ENCOUNTER_RATE: 0.05, // 5% chance per movement
  TRANSITION_DURATION: 2000, // Battle transition in ms
  SKILL_EFFECT_DURATION: 300, // Skill animation duration
  MESSAGE_DISPLAY_DURATION: 1500, // Default message duration
  ATTACK_MESSAGE_DURATION: 2000, // Attack message duration

  // Audio settings
  AUDIO: {
    BACKGROUND_VOLUME: 1.0,
    BATTLE_VOLUME: 0.5,
    START_VOLUME: 0.5,
    HIT_VOLUME: 0.5,
  },

  // Slideshow
  SLIDESHOW: {
    ZOOM_SPEED: 0.00005,
    TEXT_BACKGROUND_HEIGHT: 120,
    MAX_LINE_LENGTH: 55,
    LINE_HEIGHT: 35,
  },

  // Battle UI
  BATTLE_UI: {
    MESSAGE_BOX_Y: 369,
    MESSAGE_BOX_HEIGHT: 111,
    LEFT_PANEL_WIDTH: 320,
    RIGHT_PANEL_WIDTH: 320,
    MONSTER_INFO_WIDTH: 170,
    MONSTER_INFO_HEIGHT: 60,
    HEALTH_BAR_WIDTH: 128,
    HEALTH_BAR_HEIGHT: 10,
  },

  // Player
  PLAYER: {
    INITIAL_X: 320,
    INITIAL_Y: 240,
    WIDTH: 30,
    HEIGHT: 50,
    FRAME_DURATION: 200, // Animation frame duration in ms
    SPRITE_FRAMES: 4,
  },

  // Monster system
  MONSTER: {
    MAX_PARTY_SIZE: 6,
    MAX_SKILLS: 4,
    EVOLUTION_FLASH_FREQUENCY: 10,
    EVOLUTION_ANIMATION_DURATION: 700,
    OPACITY_FLASH_DURATION: 100,
  },

  // Items & Economy
  ECONOMY: {
    LUCKY_SUMMON_COST: 500,
    INITIAL_COINS: 500,
    INITIAL_CATCH_ITEMS: 30,
    INITIAL_HEALTH_ITEMS: 10,
    INITIAL_REVIVE_ITEMS: 3,
  },

  // NPC Positions (can be expanded)
  NPC_POSITIONS: {
    FIRE_GYM: { x: 1257, y: 1261 },
    GRASS_GYM: { x: 628, y: 1019 },
    WATER_GYM: { x: 1261, y: 989 },
    THUNDER_GYM: { x: 1552, y: 1311 },
    GROUND_GYM: { x: 991, y: 745 },
    LORD: { x: 308, y: 559 },
  },

  // Colors
  COLORS: {
    FIRE: '#FF6B6B',
    WATER: '#4ECDC4',
    GRASS: '#95E77D',
    ELECTRIC: '#FFD93D',
    GROUND: '#C8A882',
    NORMAL: '#A8A878',

    HEALTH_BAR_FULL: '#4CAF50',
    HEALTH_BAR_MID: '#FFC107',
    HEALTH_BAR_LOW: '#F44336',

    UI_BACKGROUND: 'rgba(255, 255, 255, 0.95)',
    UI_BORDER: '#000000',
    UI_TEXT: '#000000',
    UI_SELECTION: '#3498db',
  },

  // Type effectiveness multipliers
  TYPE_EFFECTIVENESS: {
    fire: { grass: 2.0, water: 0.5, fire: 0.5 },
    water: { fire: 2.0, grass: 0.5, water: 0.5 },
    grass: { water: 2.0, fire: 0.5, grass: 0.5 },
    electric: { water: 2.0, ground: 0.5, electric: 0.5 },
    ground: { fire: 2.0, electric: 2.0, grass: 0.5, water: 0.5 },
  },

  // Asset paths
  PATHS: {
    AUDIO: 'assets/audio/',
    IMAGES: 'assets/images/',
    MONSTERS: 'assets/images/monster/',
    SKILLS: 'assets/images/skills/',
    NPC: 'assets/images/npc/',
  },
};

// Keybindings
const KEYBINDINGS = {
  UP: 'ArrowUp',
  DOWN: 'ArrowDown',
  LEFT: 'ArrowLeft',
  RIGHT: 'ArrowRight',
  CONFIRM: ' ', // Space
  CANCEL: 'Escape',
  MENU: 'm',
  START: 'Enter',
};

// Game stages/progression
const GAME_STAGES = {
  FIRE_GYM: 1,
  GRASS_GYM: 2,
  WATER_GYM: 3,
  THUNDER_GYM: 4,
  GROUND_GYM: 5,
  FINAL_BOSS: 6,
};
