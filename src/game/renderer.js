import { C, VH, PIXEL_SIZE, PLAYER_W } from './constants'
import { drawSprite, SPRITES } from './sprites'

// ─── Sky & Background ──────────────────────────────────────────────────────────

export function drawBackground(ctx, cw, ch, cameraX, time) {
  // Gradient sky
  const grad = ctx.createLinearGradient(0, 0, 0, ch)
  grad.addColorStop(0,   C.sky0)
  grad.addColorStop(0.5, C.sky2)
  grad.addColorStop(1,   C.sky3)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, cw, ch)
}

export function drawStars(ctx, stars, cameraX, ch, time, scale) {
  for (const s of stars) {
    const screenX = (s.x - cameraX * s.speed) % (5200 * scale)
    const screenY = s.y * scale
    if (screenX < -4 || screenX > ctx.canvas.width + 4) continue
    const brightness = 0.5 + 0.5 * Math.sin(s.twinkle + time * 0.001)
    ctx.fillStyle = `rgba(232,224,255,${brightness})`
    const r = s.r * scale
    ctx.fillRect(screenX - r / 2, screenY - r / 2, r, r)
  }
}

export function drawMoon(ctx, cameraX, scale) {
  const moonX = (800 - cameraX * 0.05) * scale
  const moonY = 60 * scale
  const moonR = 22 * scale
  ctx.fillStyle = C.moon
  ctx.beginPath()
  ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2)
  ctx.fill()
  // Crater
  ctx.fillStyle = 'rgba(0,0,0,0.12)'
  ctx.beginPath()
  ctx.arc(moonX + moonR * 0.3, moonY - moonR * 0.2, moonR * 0.25, 0, Math.PI * 2)
  ctx.fill()
}

export function drawClouds(ctx, clouds, cameraX, scale) {
  for (const c of clouds) {
    const sx = (c.x - cameraX * c.speed) * scale
    const sy = c.y * scale
    const sw = c.w * scale
    const sh = sw * 0.4
    // Pixel-art style cloud (blocky)
    ctx.fillStyle = C.cloud
    ctx.globalAlpha = 0.18
    ctx.fillRect(sx, sy, sw, sh)
    ctx.fillRect(sx + sw * 0.1, sy - sh * 0.5, sw * 0.5, sh * 0.7)
    ctx.fillRect(sx + sw * 0.35, sy - sh * 0.85, sw * 0.35, sh * 0.7)
    ctx.globalAlpha = 1
  }
}

// ─── Ground ────────────────────────────────────────────────────────────────────

export function drawGround(ctx, platform, cameraX, scale, cw, ch) {
  const sx = (platform.x - cameraX) * scale
  const sy = platform.y * scale
  const sw = platform.w * scale
  const sh = platform.h * scale

  // Dirt body
  ctx.fillStyle = C.ground
  ctx.fillRect(sx, sy, sw, sh)

  // Grass top strip
  ctx.fillStyle = C.groundGrass
  ctx.fillRect(sx, sy, sw, 8 * scale)
  ctx.fillStyle = C.groundGrassTop
  ctx.fillRect(sx, sy, sw, 3 * scale)

  // Tile grid lines
  const tileW = 32 * scale
  ctx.strokeStyle = C.groundLine
  ctx.lineWidth = Math.max(1, scale)
  const startTile = Math.floor(cameraX / 32)
  for (let t = startTile; t < startTile + cw / tileW + 2; t++) {
    const tx = (t * 32 - cameraX) * scale
    ctx.beginPath()
    ctx.moveTo(tx, sy + 8 * scale)
    ctx.lineTo(tx, sy + sh)
    ctx.stroke()
  }
}

// ─── Platform ──────────────────────────────────────────────────────────────────

export function drawPlatform(ctx, platform, cameraX, scale) {
  const sx = (platform.x - cameraX) * scale
  const sy = platform.y * scale
  const sw = platform.w * scale
  const sh = platform.h * scale

  ctx.fillStyle = C.platform
  ctx.fillRect(sx, sy, sw, sh)
  ctx.fillStyle = C.platformHighlight
  ctx.fillRect(sx, sy, sw, 3 * scale)
  ctx.fillStyle = C.platformTop
  ctx.fillRect(sx, sy + 3 * scale, sw, 4 * scale)
}

// ─── Button Platform ────────────────────────────────────────────────────────────

const BTN_COLORS = {
  prev: { main: C.btnPrev, dark: C.btnPrevDark },
  ok:   { main: C.btnOk,   dark: C.btnOkDark   },
  next: { main: C.btnNext, dark: C.btnNextDark  },
}

export function drawButtonPlatform(ctx, platform, cameraX, scale, pressed = false) {
  const colors = BTN_COLORS[platform.action] || BTN_COLORS.ok
  const sx = (platform.x - cameraX) * scale
  const sy = (platform.y + (pressed ? 4 : 0)) * scale
  const sw = platform.w * scale
  const sh = platform.h * scale

  // Shadow (only when not pressed)
  if (!pressed) {
    ctx.fillStyle = colors.dark
    ctx.fillRect(sx, sy + sh, sw, 4 * scale)
  }

  // Main body
  ctx.fillStyle = colors.main
  ctx.fillRect(sx, sy, sw, sh)

  // Highlight top
  ctx.fillStyle = 'rgba(255,255,255,0.25)'
  ctx.fillRect(sx, sy, sw, 3 * scale)

  // Label
  const fontSize = Math.max(6, 5 * scale)
  ctx.font = `${fontSize}px 'Press Start 2P', monospace`
  ctx.fillStyle = C.white
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(platform.label, sx + sw / 2, sy + sh / 2)
}

// ─── Question Block ─────────────────────────────────────────────────────────────

export function drawBlock(ctx, block, cameraX, scale, time) {
  const bounceOffset = block.bounce * scale
  const sx = (block.x - cameraX) * scale
  const sy = block.y * scale - bounceOffset
  const sw = block.w * scale
  const sh = block.h * scale

  // ── Bloc RETOUR (rouge/rose) ──────────────────────────────────────────
  if (block.type === 'retour') {
    const pulse = 0.7 + 0.3 * Math.sin(time * 0.003)
    ctx.shadowColor = '#dc2626'
    ctx.shadowBlur = 10 * pulse * scale
    ctx.fillStyle = '#dc2626'
    ctx.fillRect(sx, sy, sw, sh)
    ctx.shadowBlur = 0
    ctx.fillStyle = '#7f1d1d'
    ctx.fillRect(sx, sy, sw, 4 * scale)
    ctx.fillRect(sx, sy + sh - 4 * scale, sw, 4 * scale)
    ctx.fillRect(sx, sy, 4 * scale, sh)
    ctx.fillRect(sx + sw - 4 * scale, sy, 4 * scale, sh)
    ctx.fillStyle = '#fca5a5'
    ctx.fillRect(sx + 4 * scale, sy + 4 * scale, sw - 8 * scale, 4 * scale)
    ctx.fillRect(sx + 4 * scale, sy + 4 * scale, 4 * scale, sh - 8 * scale)
    const gs = Math.max(10, 18 * scale)
    ctx.font = `bold ${gs}px 'Press Start 2P', monospace`
    ctx.fillStyle = '#fde68a'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('←', sx + sw / 2, sy + sh / 2 + scale)
    const ls = Math.max(5, 6 * scale)
    ctx.font = `${ls}px 'Press Start 2P', monospace`
    ctx.fillStyle = '#fca5a5'
    ctx.fillText(block.label, sx + sw / 2, sy + sh + 14 * scale)
    return
  }

  // ── Bloc VOIR (cyan) ─────────────────────────────────────────────────
  if (block.type === 'voir') {
    const pulse = 0.7 + 0.3 * Math.sin(time * 0.003)
    ctx.shadowColor = '#0ea5e9'
    ctx.shadowBlur = 10 * pulse * scale
    ctx.fillStyle = '#0ea5e9'
    ctx.fillRect(sx, sy, sw, sh)
    ctx.shadowBlur = 0
    ctx.fillStyle = '#0369a1'
    ctx.fillRect(sx, sy, sw, 4 * scale)
    ctx.fillRect(sx, sy + sh - 4 * scale, sw, 4 * scale)
    ctx.fillRect(sx, sy, 4 * scale, sh)
    ctx.fillRect(sx + sw - 4 * scale, sy, 4 * scale, sh)
    ctx.fillStyle = '#7dd3fc'
    ctx.fillRect(sx + 4 * scale, sy + 4 * scale, sw - 8 * scale, 4 * scale)
    ctx.fillRect(sx + 4 * scale, sy + 4 * scale, 4 * scale, sh - 8 * scale)
    const gs = Math.max(10, 18 * scale)
    ctx.font = `bold ${gs}px 'Press Start 2P', monospace`
    ctx.fillStyle = '#fde68a'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('▶', sx + sw / 2, sy + sh / 2 + scale)
    const ls = Math.max(5, 6 * scale)
    ctx.font = `${ls}px 'Press Start 2P', monospace`
    ctx.fillStyle = '#7dd3fc'
    ctx.fillText(block.label, sx + sw / 2, sy + sh + 14 * scale)
    return
  }

  // ── Bloc PROJETS actif (mauve atténué, pas de ?) ──────────────────────
  if (block.type === 'projects_active') {
    ctx.fillStyle = '#4c1d95'
    ctx.fillRect(sx, sy, sw, sh)
    ctx.fillStyle = '#2e1065'
    ctx.fillRect(sx, sy, sw, 4 * scale)
    ctx.fillRect(sx, sy + sh - 4 * scale, sw, 4 * scale)
    ctx.fillRect(sx, sy, 4 * scale, sh)
    ctx.fillRect(sx + sw - 4 * scale, sy, 4 * scale, sh)
    const ls = Math.max(5, 6 * scale)
    ctx.font = `${ls}px 'Press Start 2P', monospace`
    ctx.fillStyle = '#a78bfa'
    ctx.textAlign = 'center'
    ctx.fillText(block.label, sx + sw / 2, sy + sh + 14 * scale)
    return
  }

  // ── Bloc standard (mauve avec ?) ──────────────────────────────────────

  // Glow pulse
  const pulse = 0.7 + 0.3 * Math.sin(time * 0.003)
  ctx.shadowColor = C.block
  ctx.shadowBlur = 10 * pulse * scale
  ctx.fillStyle = C.block
  ctx.fillRect(sx, sy, sw, sh)
  ctx.shadowBlur = 0

  // Border
  ctx.fillStyle = C.blockBorder
  ctx.fillRect(sx, sy, sw, 4 * scale)             // top
  ctx.fillRect(sx, sy + sh - 4 * scale, sw, 4 * scale) // bottom
  ctx.fillRect(sx, sy, 4 * scale, sh)             // left
  ctx.fillRect(sx + sw - 4 * scale, sy, 4 * scale, sh) // right

  // Highlight (inner top-left)
  ctx.fillStyle = C.blockHighlight
  ctx.fillRect(sx + 4 * scale, sy + 4 * scale, sw - 8 * scale, 4 * scale)
  ctx.fillRect(sx + 4 * scale, sy + 4 * scale, 4 * scale, sh - 8 * scale)

  // "?" glyph
  const fontSize = Math.max(10, 18 * scale)
  ctx.font = `bold ${fontSize}px 'Press Start 2P', monospace`
  ctx.fillStyle = C.blockGlyph
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('?', sx + sw / 2, sy + sh / 2 + 1 * scale)

  // Section label below block
  const labelSize = Math.max(5, 6 * scale)
  ctx.font = `${labelSize}px 'Press Start 2P', monospace`
  ctx.fillStyle = C.text
  ctx.textAlign = 'center'
  ctx.fillText(block.label, sx + sw / 2, sy + sh + 14 * scale)
}

// ─── Pipe ──────────────────────────────────────────────────────────────────────

export function drawPipe(ctx, pipe, cameraX, scale) {
  const sx = (pipe.x - cameraX) * scale
  const sy = (pipe.y - pipe.h) * scale
  const sw = 48 * scale
  const sh = pipe.h * scale

  // Body
  ctx.fillStyle = C.pipe
  ctx.fillRect(sx, sy + 16 * scale, sw, sh - 16 * scale)

  // Left highlight strip
  ctx.fillStyle = C.pipeTop
  ctx.fillRect(sx + 4 * scale, sy + 16 * scale, 8 * scale, sh - 16 * scale)

  // Dark right strip
  ctx.fillStyle = C.pipeDark
  ctx.fillRect(sx + sw - 8 * scale, sy + 16 * scale, 8 * scale, sh - 16 * scale)

  // Cap (wider)
  const capX = sx - 4 * scale
  const capW = sw + 8 * scale
  ctx.fillStyle = C.pipe
  ctx.fillRect(capX, sy, capW, 16 * scale)
  ctx.fillStyle = C.pipeTop
  ctx.fillRect(capX + 4 * scale, sy, 10 * scale, 16 * scale)
  ctx.fillStyle = C.pipeDark
  ctx.fillRect(capX + capW - 10 * scale, sy, 10 * scale, 16 * scale)
}

// ─── Tile Cluster ──────────────────────────────────────────────────────────────

export function drawTileCluster(ctx, cluster, cameraX, scale) {
  const sx = (cluster.x - cameraX) * scale
  const sy = cluster.y * scale
  const sw = cluster.w * scale
  const sh = cluster.h * scale

  ctx.fillStyle = C.platform
  ctx.fillRect(sx, sy, sw, sh)
  ctx.fillStyle = C.platformHighlight
  ctx.fillRect(sx, sy, sw, 3 * scale)

  // Tile separators
  const tileW = 16 * scale
  ctx.fillStyle = C.platformTop
  for (let i = tileW; i < sw; i += tileW) {
    ctx.fillRect(sx + i, sy, 2, sh)
  }
}

// ─── Player ────────────────────────────────────────────────────────────────────

export function drawPlayer(ctx, player, scale, time) {
  // Pick animation frame
  let spriteKey = 'stand'
  if (!player.onGround) {
    spriteKey = 'jump'
  } else if (Math.abs(player.vx) > 0.5) {
    spriteKey = player.animFrame === 0 ? 'walk1' : 'walk2'
  }

  const sprite = SPRITES[spriteKey]
  const px = (player.x - PLAYER_W / 2 - 0) * scale  // center sprite
  const py = player.y * scale

  // Drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)'
  ctx.fillRect(
    (player.x) * scale - PIXEL_SIZE * 3 * scale,
    (player.y + player.h + 1) * scale,
    PIXEL_SIZE * 6 * scale, 2 * scale
  )

  drawSprite(ctx, sprite, px, py, PIXEL_SIZE * scale, player.facingLeft)
}

// ─── HUD ──────────────────────────────────────────────────────────────────────

export function drawHUD(ctx, cw, ch, scale) {
  // Controls hint (bottom-left)
  const hintSize = Math.max(6, 7 * scale)
  ctx.font = `${hintSize}px 'Press Start 2P', monospace`
  ctx.fillStyle = 'rgba(253,230,138,0.5)'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'bottom'
  ctx.fillText('ZQSD / WASD + ESPACE', 12 * scale, ch - 12 * scale)
}
