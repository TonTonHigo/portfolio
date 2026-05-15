// Virtual resolution — the game is always rendered at this size, then scaled to fit the screen
export const VW = 800
export const VH = 450

// Physics
export const GRAVITY = 0.45
export const JUMP_FORCE = -11
export const PLAYER_SPEED = 3.5
export const MAX_FALL = 18

// World
export const WORLD_WIDTH = 800
export const GROUND_Y = 370     // y of the top of the ground
export const BLOCK_Y = 250      // y of the top of question blocks
export const BLOCK_SIZE = 56    // question block size

// Player sprite — drawn in "game pixels" × PIXEL_SIZE canvas pixels
export const PIXEL_SIZE = 3
export const PLAYER_SPRITE_W = 8   // sprite width in game pixels
export const PLAYER_SPRITE_H = 12  // sprite height in game pixels
export const PLAYER_W = PLAYER_SPRITE_W * PIXEL_SIZE   // 24
export const PLAYER_H = PLAYER_SPRITE_H * PIXEL_SIZE   // 36

// Color palette
export const C = {
  // Sky
  sky0: '#08021a',
  sky1: '#0d0620',
  sky2: '#1a0a35',
  sky3: '#2d1b4e',

  // Ground
  ground: '#1a0d08',
  groundTop: '#3d2918',
  groundLine: '#2a1a0f',
  groundGrass: '#2d5a1b',
  groundGrassTop: '#3a7a22',

  // Platform
  platform: '#3d2918',
  platformTop: '#5c3d24',
  platformHighlight: '#7a5a38',

  // Question blocks
  block: '#7c3aed',
  blockBorder: '#4c1d95',
  blockHighlight: '#a78bfa',
  blockShadow: '#2e1065',
  blockGlyph: '#fde68a',

  // Button platforms
  btnPrev: '#0ea5e9',
  btnPrevDark: '#0369a1',
  btnOk: '#10b981',
  btnOkDark: '#065f46',
  btnNext: '#f59e0b',
  btnNextDark: '#92400e',

  // Player
  skin: '#f4c7a0',
  hair: '#1a0a00',
  shirt: '#7c3aed',
  shirtDark: '#4c1d95',
  pants: '#1e3a5f',
  pantsDark: '#0f2040',
  shoes: '#0a0a0a',
  eye: '#0d0620',

  // UI / Text
  text: '#fde68a',
  textShadow: '#0d0620',
  white: '#ffffff',
  star: '#e8e0ff',

  // Decorative
  pipe: '#16a34a',
  pipeDark: '#0d6b30',
  pipeTop: '#22c55e',
  moon: '#fef3c7',
  cloud: '#c4b5fd',
}
