import {
  VW, VH, GRAVITY, JUMP_FORCE, PLAYER_SPEED, MAX_FALL,
  PIXEL_SIZE, PLAYER_SPRITE_W, PLAYER_SPRITE_H,
  PLAYER_W, PLAYER_H, GROUND_Y,
} from './constants'
import { createWorld } from './world'
import {
  drawBackground, drawStars, drawMoon, drawClouds,
  drawGround, drawPlatform, drawButtonPlatform,
  drawBlock, drawPipe, drawTileCluster,
  drawPlayer, drawHUD,
} from './renderer'

export class GameEngine {
  constructor(canvas, { onBlockHit, onButtonAction }) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.onBlockHit = onBlockHit
    this.onButtonAction = onButtonAction ?? (() => {})

    this.running = false
    this.rafId = null
    this.lastTime = 0
    this.time = 0

    // Scale & offset for virtual resolution
    this.scale = 1
    this.ox = 0
    this.oy = 0

    // Input
    this.keys = new Set()
    this.mobileInput = { left: false, right: false, jump: false }

    // Mode courant du monde : 'normal' | 'projects'
    this.gameMode = 'normal'

    // Suivi des plateformes boutons sous le joueur (pour déclencher 1 fois par atterrissage)
    this._standingOnBtn = new Set()
    this._prevStandingOnBtn = new Set()
    this._pressedBtn = null

    // Pointer (souris + touch) — Pointer Events API
    this._ptr = {
      down: false,      // bouton/doigt actuellement appuyé
      gameX: 0,         // position X en coords jeu au dernier event
      downAt: 0,        // timestamp du pointerdown
    }
    this._ptrJumpQueued = false   // tap rapide → saut à la prochaine frame

    // Player
    this.player = {
      x: 80,
      y: GROUND_Y - PLAYER_H,
      vx: 0,
      vy: 0,
      w: PLAYER_W,
      h: PLAYER_H,
      onGround: false,
      facingLeft: false,
      animFrame: 0,
      animTimer: 0,
      jumpHeld: false,
    }

    // Camera
    this.camera = { x: 0 }
    this.targetCamX = 0

    // World (deep copy to allow mutation like block.hit)
    this.world = createWorld()

    // Bind handlers
    this._onKeyDown      = this._onKeyDown.bind(this)
    this._onKeyUp        = this._onKeyUp.bind(this)
    this._onResize       = this._onResize.bind(this)
    this._onPointerDown  = this._onPointerDown.bind(this)
    this._onPointerMove  = this._onPointerMove.bind(this)
    this._onPointerUp    = this._onPointerUp.bind(this)
  }

  // ── Lifecycle ────────────────────────────────────────────────────────────

  start() {
    this.running = true
    this._resize()
    window.addEventListener('keydown', this._onKeyDown)
    window.addEventListener('keyup', this._onKeyUp)
    window.addEventListener('resize', this._onResize)
    this.canvas.addEventListener('pointerdown', this._onPointerDown)
    this.canvas.addEventListener('pointermove', this._onPointerMove)
    this.canvas.addEventListener('pointerup',   this._onPointerUp)
    this.canvas.addEventListener('pointerleave', this._onPointerUp)
    this.canvas.style.touchAction = 'none' // évite le scroll natif sur touch
    this.rafId = requestAnimationFrame(this._loop.bind(this))
  }

  stop() {
    this.running = false
    cancelAnimationFrame(this.rafId)
    window.removeEventListener('keydown', this._onKeyDown)
    window.removeEventListener('keyup', this._onKeyUp)
    window.removeEventListener('resize', this._onResize)
    this.canvas.removeEventListener('pointerdown', this._onPointerDown)
    this.canvas.removeEventListener('pointermove', this._onPointerMove)
    this.canvas.removeEventListener('pointerup',   this._onPointerUp)
    this.canvas.removeEventListener('pointerleave', this._onPointerUp)
  }

  setMobileInput(input) {
    this.mobileInput = input
  }

  setGameMode(mode) {
    this.gameMode = mode
  }

  // ── Input ─────────────────────────────────────────────────────────────────

  _onKeyDown(e) {
    this.keys.add(e.key.toLowerCase())
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) {
      e.preventDefault()
    }
  }

  _onKeyUp(e) {
    this.keys.delete(e.key.toLowerCase())
  }

  // Convertit des coordonnées CSS client → coordonnées du monde de jeu
  _clientToGame(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect()
    const scaleX = this.canvas.width  / rect.width
    const scaleY = this.canvas.height / rect.height
    const canvasX = (clientX - rect.left) * scaleX
    const canvasY = (clientY - rect.top)  * scaleY
    return {
      gameX: (canvasX - this.ox) / this.scale + this.camera.x,
      gameY: (canvasY - this.oy) / this.scale,
    }
  }

  _onPointerDown(e) {
    e.preventDefault()
    const { gameX, gameY } = this._clientToGame(e.clientX, e.clientY)

    // Clic direct sur un bloc → ouvre l'overlay immédiatement
    for (const block of this.world.blocks) {
      if (gameX >= block.x && gameX <= block.x + block.w &&
          gameY >= block.y && gameY <= block.y + block.h) {
        block.bounce = 8
        this.onBlockHit(block.type)
        return   // ne pas démarrer le mouvement
      }
    }

    this._ptr.down   = true
    this._ptr.gameX  = gameX
    this._ptr.downAt = Date.now()
  }

  _onPointerMove(e) {
    if (!this._ptr.down) return
    const { gameX } = this._clientToGame(e.clientX, e.clientY)
    this._ptr.gameX = gameX
  }

  _onPointerUp(e) {
    if (!this._ptr.down) return
    const held = Date.now() - this._ptr.downAt
    // Tap rapide (< 220 ms) sans mouvement significatif → saut
    if (held < 220) this._ptrJumpQueued = true
    this._ptr.down = false
  }

  _isLeft()  {
    const ptrLeft = this._ptr.down &&
      this._ptr.gameX < this.player.x + this.player.w / 2
    return this.keys.has('arrowleft') || this.keys.has('a') || this.keys.has('q') ||
           this.mobileInput.left || ptrLeft
  }
  _isRight() {
    const ptrRight = this._ptr.down &&
      this._ptr.gameX > this.player.x + this.player.w / 2
    return this.keys.has('arrowright') || this.keys.has('d') ||
           this.mobileInput.right || ptrRight
  }
  _isJump()  {
    // En project_detail, W/Z/↑ servent au scroll — seuls Espace et mobile font sauter
    if (this.gameMode === 'project_detail')
      return this.keys.has(' ') || this.mobileInput.jump
    return this.keys.has('arrowup') || this.keys.has('w') || this.keys.has('z') ||
           this.keys.has(' ') || this.mobileInput.jump
  }

  // ── Resize / Scale ────────────────────────────────────────────────────────

  _resize() {
    const dpr = window.devicePixelRatio || 1
    const cw = this.canvas.clientWidth
    const ch = this.canvas.clientHeight
    this.canvas.width = cw * dpr
    this.canvas.height = ch * dpr

    const s = Math.min(this.canvas.width / VW, this.canvas.height / VH)
    this.scale = s
    this.ox = (this.canvas.width  - VW * s) / 2
    this.oy = (this.canvas.height - VH * s) / 2
  }

  _onResize() { this._resize() }

  // ── Game Loop ─────────────────────────────────────────────────────────────

  _loop(timestamp) {
    if (!this.running) return

    const raw = timestamp - this.lastTime
    this.lastTime = timestamp
    const dt = Math.min(raw / 16.667, 3) // normalize to 60fps, cap at 3x
    this.time = timestamp

    this._update(dt)
    this._render()

    this.rafId = requestAnimationFrame(this._loop.bind(this))
  }

  // ── Physics & Update ──────────────────────────────────────────────────────

  _update(dt) {
    const p = this.player
    const jumpNow = this._isJump()

    // Horizontal
    if (this._isLeft()) {
      p.vx = -PLAYER_SPEED
      p.facingLeft = true
    } else if (this._isRight()) {
      p.vx = PLAYER_SPEED
      p.facingLeft = false
    } else {
      p.vx *= 0.75
    }

    // Jump — touche clavier/virtuelle (pas tenu)
    if (jumpNow && p.onGround && !p.jumpHeld) {
      p.vy = JUMP_FORCE
      p.onGround = false
    }
    p.jumpHeld = jumpNow

    // Jump — tap rapide souris/touch
    if (this._ptrJumpQueued && p.onGround) {
      p.vy = JUMP_FORCE
      p.onGround = false
      this._ptrJumpQueued = false
    }
    if (!p.onGround) this._ptrJumpQueued = false // annule si déjà en l'air

    // Gravity
    p.vy = Math.min(p.vy + GRAVITY * dt, MAX_FALL)

    // Move
    p.x += p.vx * dt
    p.y += p.vy * dt

    // World bounds
    p.x = Math.max(0, Math.min(this.world.width - p.w, p.x))
    p.y = Math.max(-p.h, p.y) // empêche de sortir par le haut

    // ── Collision ─────────────────────────────────────────────────────────
    p.onGround = false
    this._prevStandingOnBtn = this._standingOnBtn
    this._standingOnBtn = new Set()
    this._pressedBtn = null

    for (const plat of this.world.platforms) {
      this._resolvePlatform(p, plat)
    }
    for (const block of this.world.blocks) {
      this._resolveBlock(p, block)
    }

    // Bounce animation tick for blocks
    for (const block of this.world.blocks) {
      if (block.bounce > 0) {
        block.bounce = Math.max(0, block.bounce - 1.2 * dt)
      }
    }

    // Fall reset
    if (p.y > GROUND_Y + 200) {
      p.x = 80; p.y = GROUND_Y - p.h
      p.vx = 0; p.vy = 0
    }

    // Walk animation
    if (p.onGround && Math.abs(p.vx) > 0.5) {
      p.animTimer += dt
      if (p.animTimer >= 7) {
        p.animTimer = 0
        p.animFrame = 1 - p.animFrame
      }
    } else {
      p.animFrame = 0
    }

    // Camera smooth follow (player at ~35% from left)
    this.targetCamX = p.x - VW * 0.35
    this.targetCamX = Math.max(0, Math.min(this.world.width - VW, this.targetCamX))
    this.camera.x += (this.targetCamX - this.camera.x) * 0.08 * dt

    // Clamp player to visible screen — jamais en dehors de ce que la caméra montre
    const camLeft  = this.camera.x
    const camRight = this.camera.x + VW - p.w
    if (p.x < camLeft)  { p.x = camLeft;  p.vx = 0 }
    if (p.x > camRight) { p.x = camRight; p.vx = 0 }
  }

  _resolvePlatform(p, plat) {
    if (plat.type === 'button' && !['projects', 'project_detail'].includes(this.gameMode)) return
    if (!this._aabb(p, plat)) return

    const prevBottom = p.y + p.h - p.vy
    const prevRight  = p.x + p.w - p.vx
    const prevLeft   = p.x - p.vx

    // Landing on top
    if (prevBottom <= plat.y + 4 && p.vy >= 0) {
      p.y = plat.y - p.h
      p.vy = 0
      p.onGround = true

      if (plat.type === 'button') {
        this._standingOnBtn.add(plat.action)
        this._pressedBtn = plat.action
        // Déclencher seulement si le joueur vient d'arriver (pas déjà dessus)
        if (!this._prevStandingOnBtn.has(plat.action)) {
          this.onButtonAction(plat.action)
        }
      }
      return
    }

    // Head bump (bottom of platform)
    if (prevBottom > plat.y + plat.h - 4 && p.vy < 0 &&
        p.y < plat.y + plat.h) {
      p.y = plat.y + plat.h
      p.vy = Math.abs(p.vy) * 0.2
      return
    }

    // Side collisions
    if (prevRight <= plat.x + 4) {
      p.x = plat.x - p.w
      p.vx = 0
    } else if (prevLeft >= plat.x + plat.w - 4) {
      p.x = plat.x + plat.w
      p.vx = 0
    }
  }

  _resolveBlock(p, block) {
    if (!block.visibleIn.includes(this.gameMode)) return
    if (!this._aabb(p, block)) return

    const prevBottom = p.y + p.h - p.vy
    const prevTop    = p.y - p.vy
    const prevRight  = p.x + p.w - p.vx
    const prevLeft   = p.x - p.vx

    // Atterrissage sur le dessus du bloc
    if (prevBottom <= block.y + 4 && p.vy >= 0) {
      p.y = block.y - p.h
      p.vy = 0
      p.onGround = true
      return
    }

    // Coup par dessous — ouvre l'overlay (re-déclenchable)
    if (prevTop >= block.y + block.h - 2 && p.vy < 0) {
      p.y = block.y + block.h
      p.vy = Math.abs(p.vy) * 0.3
      block.bounce = 8
      this.onBlockHit(block.type)
      return
    }

    // Collisions latérales
    if (prevRight <= block.x + 4) {
      p.x = block.x - p.w
      p.vx = 0
    } else if (prevLeft >= block.x + block.w - 4) {
      p.x = block.x + block.w
      p.vx = 0
    }
  }

  _aabb(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    )
  }

  // ── Render ────────────────────────────────────────────────────────────────

  _render() {
    const ctx = this.ctx
    const { canvas, scale, ox, oy, camera, world, player, time } = this

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Apply virtual resolution transform
    ctx.save()
    ctx.translate(ox, oy)
    ctx.scale(scale, scale)

    const cw = VW
    const ch = VH
    const camX = camera.x

    // Background
    drawBackground(ctx, cw, ch, camX, time)
    drawStars(ctx, world.stars, camX, ch, time, 1)
    drawMoon(ctx, camX, 1)
    drawClouds(ctx, world.clouds, camX, 1)

    // World elements (back to front)
    for (const c of world.tileClusters) {
      drawTileCluster(ctx, c, camX, 1)
    }

    for (const pipe of world.pipes) {
      drawPipe(ctx, pipe, camX, 1)
    }

    // Ground
    const ground = world.platforms.find(p => p.type === 'ground')
    if (ground) drawGround(ctx, ground, camX, 1, cw, ch)

    // Regular & button platforms
    for (const plat of world.platforms) {
      if (plat.type === 'ground') continue
      if (plat.type === 'button') {
        if (!['projects', 'project_detail'].includes(this.gameMode)) continue
        drawButtonPlatform(ctx, plat, camX, 1, this._pressedBtn === plat.action)
      } else {
        drawPlatform(ctx, plat, camX, 1)
      }
    }

    // Blocks — seulement ceux visibles dans le mode courant
    for (const block of world.blocks) {
      if (!block.visibleIn.includes(this.gameMode)) continue
      drawBlock(ctx, block, camX, 1, time)
    }

    // Player
    drawPlayer(ctx, player, 1, time)

    // HUD
    drawHUD(ctx, cw, ch, 1)

    ctx.restore()
  }
}
