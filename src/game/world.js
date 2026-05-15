import { VW, WORLD_WIDTH, GROUND_Y, BLOCK_Y, BLOCK_SIZE } from './constants'

const GAP = 20
const TOTAL_W = BLOCK_SIZE * 3 + GAP * 2
const BLOCKS_START_X = Math.round((VW - TOTAL_W) / 2) // 296px

// visibleIn : modes où le bloc est actif — 'normal' | 'projects' | 'project_detail'

export function createWorld() {
  return {
    width: WORLD_WIDTH,

    platforms: [
      { x: 0, y: GROUND_Y, w: WORLD_WIDTH, h: 130, type: 'ground' },
      { x: 30,  y: GROUND_Y - 22, w: 115, h: 22, type: 'button', action: 'prev', label: '◀ AVANT' },
      { x: 655, y: GROUND_Y - 22, w: 115, h: 22, type: 'button', action: 'next', label: 'APRÈS ▶' },
    ],

    blocks: [
      // ── Mode NORMAL ────────────────────────────────────────────────────────
      {
        x: BLOCKS_START_X, y: BLOCK_Y,
        w: BLOCK_SIZE, h: BLOCK_SIZE,
        type: 'about', label: 'À PROPOS',
        visibleIn: ['normal'],
        bounce: 0,
      },
      {
        x: BLOCKS_START_X + BLOCK_SIZE + GAP, y: BLOCK_Y,
        w: BLOCK_SIZE, h: BLOCK_SIZE,
        type: 'projects', label: 'PROJETS',
        visibleIn: ['normal'],
        bounce: 0,
      },
      {
        x: BLOCKS_START_X + (BLOCK_SIZE + GAP) * 2, y: BLOCK_Y,
        w: BLOCK_SIZE, h: BLOCK_SIZE,
        type: 'contact', label: 'CONTACT',
        visibleIn: ['normal'],
        bounce: 0,
      },

      // ── Mode PROJECTS ──────────────────────────────────────────────────────
      // Gauche : RETOUR (rouge) — remplace À PROPOS
      {
        x: BLOCKS_START_X, y: BLOCK_Y,
        w: BLOCK_SIZE, h: BLOCK_SIZE,
        type: 'retour', label: 'RETOUR',
        visibleIn: ['projects', 'project_detail'],
        bounce: 0,
      },
      // Centre : PROJETS grisé (décoratif, non interactif)
      {
        x: BLOCKS_START_X + BLOCK_SIZE + GAP, y: BLOCK_Y,
        w: BLOCK_SIZE, h: BLOCK_SIZE,
        type: 'projects_active', label: 'PROJETS',
        visibleIn: ['projects', 'project_detail'],
        bounce: 0,
      },
      // Droite : VOIR (cyan) — remplace CONTACT
      {
        x: BLOCKS_START_X + (BLOCK_SIZE + GAP) * 2, y: BLOCK_Y,
        w: BLOCK_SIZE, h: BLOCK_SIZE,
        type: 'voir', label: 'VOIR',
        visibleIn: ['projects'],
        bounce: 0,
      },
    ],

    pipes: [],
    tileClusters: [],
    stars: generateStars(),
    clouds: generateClouds(),
  }
}

function generateStars() {
  const stars = []
  let seed = 42
  const rand = () => {
    seed = (seed * 16807 + 0) % 2147483647
    return (seed - 1) / 2147483646
  }
  for (let i = 0; i < 160; i++) {
    stars.push({
      x: rand() * WORLD_WIDTH,
      y: rand() * 280,
      r: rand() < 0.2 ? 2 : 1,
      twinkle: rand() * Math.PI * 2,
      speed: 0.2 + rand() * 0.4,
    })
  }
  return stars
}

function generateClouds() {
  const clouds = []
  let seed = 99
  const rand = () => {
    seed = (seed * 16807 + 0) % 2147483647
    return (seed - 1) / 2147483646
  }
  for (let i = 0; i < 6; i++) {
    clouds.push({
      x: rand() * WORLD_WIDTH,
      y: 40 + rand() * 120,
      w: 80 + rand() * 100,
      speed: 0.1 + rand() * 0.2,
    })
  }
  return clouds
}
