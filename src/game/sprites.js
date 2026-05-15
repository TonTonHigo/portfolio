import { C } from './constants'

// Color index → actual color (0 = transparent)
export const PALETTE = {
  0: null,
  1: C.hair,
  2: C.skin,
  3: C.shirt,
  4: C.shirtDark,
  5: C.pants,
  6: C.pantsDark,
  7: C.shoes,
  8: C.eye,
  9: C.white,
}

// 8×12 pixel sprites
// Each row is one scanline, left to right
export const SPRITES = {
  stand: [
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 0],
    [0, 1, 2, 8, 2, 8, 1, 0],
    [0, 1, 2, 2, 2, 2, 1, 0],
    [0, 0, 2, 2, 2, 2, 0, 0],
    [0, 0, 3, 3, 3, 3, 0, 0],
    [0, 4, 3, 3, 3, 3, 4, 0],
    [0, 4, 3, 3, 3, 3, 4, 0],
    [0, 0, 3, 3, 3, 3, 0, 0],
    [0, 0, 5, 5, 5, 5, 0, 0],
    [0, 6, 0, 0, 0, 0, 6, 0],
    [0, 7, 7, 0, 0, 7, 7, 0],
  ],
  walk1: [
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 0],
    [0, 1, 2, 8, 2, 8, 1, 0],
    [0, 1, 2, 2, 2, 2, 1, 0],
    [0, 0, 2, 2, 2, 2, 0, 0],
    [0, 0, 3, 3, 3, 3, 0, 0],
    [0, 4, 3, 3, 3, 3, 4, 0],
    [0, 4, 3, 3, 3, 3, 0, 0],
    [0, 0, 3, 3, 3, 4, 0, 0],
    [0, 0, 5, 5, 6, 0, 0, 0],
    [0, 6, 0, 5, 0, 0, 0, 0],
    [0, 7, 7, 7, 0, 0, 0, 0],
  ],
  walk2: [
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 0],
    [0, 1, 2, 8, 2, 8, 1, 0],
    [0, 1, 2, 2, 2, 2, 1, 0],
    [0, 0, 2, 2, 2, 2, 0, 0],
    [0, 0, 3, 3, 3, 3, 0, 0],
    [0, 0, 3, 3, 3, 3, 4, 0],
    [0, 0, 4, 3, 3, 3, 4, 0],
    [0, 0, 6, 3, 3, 3, 0, 0],
    [0, 0, 0, 0, 5, 5, 0, 0],
    [0, 0, 0, 0, 0, 5, 6, 0],
    [0, 0, 0, 0, 0, 7, 7, 0],
  ],
  jump: [
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 0],
    [0, 1, 2, 8, 2, 8, 1, 0],
    [0, 1, 2, 2, 2, 2, 1, 0],
    [0, 0, 2, 2, 2, 2, 0, 0],
    [0, 0, 3, 3, 3, 3, 0, 0],
    [4, 4, 3, 3, 3, 3, 4, 4],
    [0, 0, 3, 3, 3, 3, 0, 0],
    [0, 5, 5, 0, 0, 5, 5, 0],
    [0, 6, 0, 0, 0, 0, 6, 0],
    [0, 7, 7, 0, 0, 7, 7, 0],
    [0, 0, 0, 0, 0, 0, 0, 0],
  ],
}

export function drawSprite(ctx, spriteData, x, y, pixelSize, facingLeft = false) {
  const w = spriteData[0].length
  ctx.save()
  ctx.translate(x, y)
  if (facingLeft) {
    ctx.scale(-1, 1)
    ctx.translate(-w * pixelSize, 0)
  }

  for (let row = 0; row < spriteData.length; row++) {
    for (let col = 0; col < spriteData[row].length; col++) {
      const colorIdx = spriteData[row][col]
      if (colorIdx === 0) continue
      ctx.fillStyle = PALETTE[colorIdx]
      ctx.fillRect(col * pixelSize, row * pixelSize, pixelSize, pixelSize)
    }
  }

  ctx.restore()
}
