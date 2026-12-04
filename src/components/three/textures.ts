import * as THREE from 'three'
import type { RoastVariant } from '../../types/coffee'

/**
 * Seamless 1024x1024 front panel texture mapped directly onto the sculpted coffee pouch.
 */
export function createPouchFrontTexture(variant: RoastVariant): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 1024
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = variant.pouchColor
  ctx.fillRect(0, 0, 1024, 1024)

  const sheen = ctx.createLinearGradient(0, 0, 1024, 0)
  sheen.addColorStop(0, 'rgba(0, 0, 0, 0.34)')
  sheen.addColorStop(0.14, 'rgba(255, 240, 225, 0.04)')
  sheen.addColorStop(0.32, 'rgba(255, 240, 225, 0.09)')
  sheen.addColorStop(0.55, 'rgba(255, 240, 225, 0.02)')
  sheen.addColorStop(0.86, 'rgba(0, 0, 0, 0.06)')
  sheen.addColorStop(1, 'rgba(0, 0, 0, 0.36)')
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, 1024, 1024)

  for (let i = 0; i < 2400; i++) {
    const gx = Math.random() * 1024
    const gy = Math.random() * 1024
    const alpha = Math.random() * 0.025
    ctx.fillStyle =
      i % 2 === 0
        ? `rgba(255, 245, 235, ${alpha})`
        : `rgba(0, 0, 0, ${alpha * 1.4})`
    ctx.fillRect(gx, gy, 2, 2)
  }

  // Signature flush matte-copper vertical top seal tab
  const tabW = 196
  const tabH = 258
  const tabX = (1024 - tabW) / 2
  ctx.save()
  ctx.shadowColor = 'rgba(0, 0, 0, 0.38)'
  ctx.shadowBlur = 14
  ctx.shadowOffsetY = 5
  ctx.fillStyle = variant.gussetColor
  ctx.beginPath()
  ctx.roundRect(tabX, -12, tabW, tabH + 12, [0, 0, 10, 10])
  ctx.fill()
  ctx.restore()

  ctx.fillStyle = 'rgba(245, 235, 224, 0.45)'
  ctx.fillRect(tabX + 26, tabH - 28, tabW - 52, 2)

  // Printed KŌHĪ wordmark
  ctx.save()
  ctx.fillStyle = variant.wordmarkColor
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '500 108px "Cormorant Garamond", Georgia, serif'
  ctx.fillText('KŌHĪ', 512, 420)
  ctx.restore()

  // Crisp off-white rectangular textured paper sticker label
  const lx = 224
  const ly = 500
  const lw = 576
  const lh = 356

  ctx.save()
  ctx.shadowColor = 'rgba(0, 0, 0, 0.32)'
  ctx.shadowBlur = 16
  ctx.shadowOffsetY = 6
  ctx.fillStyle = variant.labelBgColor
  ctx.beginPath()
  ctx.roundRect(lx, ly, lw, lh, 6)
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.beginPath()
  ctx.roundRect(lx, ly, lw, lh, 6)
  ctx.clip()

  ctx.strokeStyle =
    variant.id === 'light'
      ? 'rgba(245, 235, 224, 0.22)'
      : 'rgba(24, 20, 18, 0.14)'
  ctx.lineWidth = 2
  ctx.strokeRect(lx + 20, ly + 20, lw - 40, lh - 40)

  ctx.fillStyle = variant.labelTextColor
  ctx.textAlign = 'left'
  ctx.font = '600 18px "JetBrains Mono", monospace'
  ctx.globalAlpha = 0.62
  ctx.fillText('SINGLE ORIGIN', lx + 44, ly + 62)

  ctx.textAlign = 'right'
  ctx.fillStyle = variant.accentHex
  ctx.globalAlpha = 1
  ctx.fillText(variant.roastLevel, lx + lw - 44, ly + 62)

  ctx.fillStyle = variant.labelTextColor
  ctx.textAlign = 'left'
  ctx.font = '700 42px "Cormorant Garamond", Georgia, serif'
  const cleanTitle = variant.productName.replace(' — 250G', '')
  ctx.fillText(cleanTitle, lx + 44, ly + 122)

  ctx.strokeStyle = variant.accentHex
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(lx + 44, ly + 146)
  ctx.lineTo(lx + 136, ly + 146)
  ctx.stroke()

  ctx.fillStyle = variant.labelTextColor
  ctx.globalAlpha = 0.8
  ctx.font = '500 19px "JetBrains Mono", monospace'
  ctx.fillText(`${variant.altitude}  ·  ${variant.process}`, lx + 44, ly + 190)

  ctx.globalAlpha = 0.58
  ctx.font = '600 15px "JetBrains Mono", monospace'
  ctx.fillText('TASTING NOTES', lx + 44, ly + 234)

  ctx.globalAlpha = 0.94
  ctx.font = '500 17px "JetBrains Mono", monospace'
  ctx.fillText(variant.tastingSummary, lx + 44, ly + 262)

  ctx.strokeStyle =
    variant.id === 'light'
      ? 'rgba(245, 235, 224, 0.16)'
      : 'rgba(24, 20, 18, 0.14)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(lx + 44, ly + 292)
  ctx.lineTo(lx + lw - 44, ly + 292)
  ctx.stroke()

  ctx.globalAlpha = 0.72
  ctx.font = '500 18px "JetBrains Mono", monospace'
  ctx.fillText('ACEH TENGAH · ID', lx + 44, ly + 324)

  ctx.textAlign = 'right'
  ctx.globalAlpha = 1
  ctx.font = '600 20px "JetBrains Mono", monospace'
  ctx.fillText(`NET ${variant.weight}`, lx + lw - 44, ly + 324)
  ctx.restore()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}

/**
 * Generates an artisan roasted coffee bean skin texture with natural warm roasted
 * mottling, micro-pores, and silverskin grain.
 */
export function createBeanSkinTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')!

  const base = ctx.createLinearGradient(0, 0, 512, 512)
  base.addColorStop(0, '#4E2A16')
  base.addColorStop(0.5, '#3A1E0F')
  base.addColorStop(1, '#281308')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, 512, 512)

  // Organic roast oil variations
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 512
    const y = Math.random() * 512
    const r = 6 + Math.random() * 26
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r)
    if (i % 2 === 0) {
      grad.addColorStop(0, 'rgba(116, 65, 34, 0.18)')
      grad.addColorStop(1, 'rgba(116, 65, 34, 0)')
    } else {
      grad.addColorStop(0, 'rgba(20, 9, 4, 0.22)')
      grad.addColorStop(1, 'rgba(20, 9, 4, 0)')
    }
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }

  // Subtle longitudinal bean grain streaks
  ctx.strokeStyle = 'rgba(22, 10, 4, 0.18)'
  for (let i = 0; i < 95; i++) {
    const x = Math.random() * 512
    ctx.lineWidth = 1 + Math.random() * 2.5
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.bezierCurveTo(x + 12, 170, x - 12, 340, x + 6, 512)
    ctx.stroke()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

/**
 * Generates a rich 1024x1024 Rosetta Latte Art & Golden Crema surface texture
 * matching frame 00:05–00:06 of the reference video.
 */
export function createLatteArtTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 1024
  const ctx = canvas.getContext('2d')!

  // Deep golden-amber espresso crema base
  const bg = ctx.createRadialGradient(512, 512, 70, 512, 512, 512)
  bg.addColorStop(0, '#C48145')
  bg.addColorStop(0.55, '#A7632D')
  bg.addColorStop(0.86, '#7E431C')
  bg.addColorStop(1, '#4C240E')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 1024, 1024)

  // Soft outer espresso swirl ring
  ctx.save()
  ctx.translate(512, 512)
  for (let i = 0; i < 24; i++) {
    ctx.beginPath()
    ctx.arc(0, 0, 340 + i * 5.5, i * 0.3, i * 0.3 + 2.4)
    ctx.strokeStyle =
      i % 2 === 0 ? 'rgba(235, 196, 146, 0.14)' : 'rgba(72, 34, 14, 0.18)'
    ctx.lineWidth = 6
    ctx.stroke()
  }

  // Layered Rosetta Latte Art Petals in velvety steamed milk (#F7EFE4)
  const drawLeafPair = (yPos: number, spread: number, thickness: number, curve: number) => {
    for (const dir of [-1, 1]) {
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(0, yPos)
      ctx.bezierCurveTo(
        dir * spread * 0.45,
        yPos - thickness * 0.9,
        dir * spread * 0.95,
        yPos - curve,
        dir * spread,
        yPos + thickness * 0.35,
      )
      ctx.bezierCurveTo(
        dir * spread * 0.72,
        yPos + thickness * 1.1,
        dir * spread * 0.3,
        yPos + thickness * 0.55,
        0,
        yPos + thickness * 0.28,
      )
      ctx.closePath()

      const leafGrad = ctx.createLinearGradient(0, yPos, dir * spread, yPos)
      leafGrad.addColorStop(0, '#F9F2E8')
      leafGrad.addColorStop(0.75, '#F2E4D1')
      leafGrad.addColorStop(1, 'rgba(220, 184, 140, 0.65)')
      ctx.fillStyle = leafGrad
      ctx.fill()
      ctx.restore()
    }
  }

  // Wide sweeping base tulip wrap
  ctx.save()
  ctx.beginPath()
  ctx.arc(0, 48, 315, Math.PI * 0.12, Math.PI * 0.88)
  ctx.strokeStyle = 'rgba(248, 240, 228, 0.85)'
  ctx.lineWidth = 42
  ctx.lineCap = 'round'
  ctx.stroke()
  ctx.restore()

  // Fern leaves rising along the rosetta spine
  drawLeafPair(210, 260, 44, 52)
  drawLeafPair(130, 245, 42, 48)
  drawLeafPair(52, 220, 38, 44)
  drawLeafPair(-22, 185, 34, 38)
  drawLeafPair(-88, 142, 28, 30)
  drawLeafPair(-144, 96, 22, 22)

  // Crown heart at top of rosetta
  ctx.save()
  ctx.fillStyle = '#FAF4EB'
  ctx.beginPath()
  ctx.moveTo(0, -172)
  ctx.bezierCurveTo(-96, -290, -152, -165, 0, -104)
  ctx.bezierCurveTo(152, -165, 96, -290, 0, -172)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  // Crisp espresso pull line cleanly bisecting the rosetta stem
  ctx.save()
  const stemGrad = ctx.createLinearGradient(0, -245, 0, 290)
  stemGrad.addColorStop(0, '#6B3416')
  stemGrad.addColorStop(0.5, '#9A5425')
  stemGrad.addColorStop(1, 'rgba(154, 84, 37, 0.2)')
  ctx.strokeStyle = stemGrad
  ctx.lineWidth = 10
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(0, -238)
  ctx.lineTo(0, 275)
  ctx.stroke()
  ctx.restore()

  // Subtle microfoam gloss highlights
  for (let i = 0; i < 650; i++) {
    const a = Math.random() * Math.PI * 2
    const r = Math.sqrt(Math.random()) * 470
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(255, 248, 236, 0.14)' : 'rgba(92, 46, 18, 0.08)'
    ctx.beginPath()
    ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 1 + Math.random() * 2.4, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}

export function createCremaTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')!

  const grad = ctx.createRadialGradient(240, 238, 24, 256, 256, 256)
  grad.addColorStop(0, '#E8BA7B')
  grad.addColorStop(0.38, '#D1914D')
  grad.addColorStop(0.72, '#A7632D')
  grad.addColorStop(1, '#4C240E')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 512)

  for (let i = 0; i < 800; i++) {
    const a = Math.random() * Math.PI * 2
    const r = Math.sqrt(Math.random()) * 240
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(255, 230, 188, 0.12)' : 'rgba(72, 34, 12, 0.1)'
    ctx.beginPath()
    ctx.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 1 + Math.random() * 2, 0, Math.PI * 2)
    ctx.fill()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

export function createSteamTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')!

  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60)
  grad.addColorStop(0, 'rgba(255, 250, 244, 0.45)')
  grad.addColorStop(0.5, 'rgba(223, 180, 146, 0.16)')
  grad.addColorStop(1, 'rgba(255, 250, 244, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}
