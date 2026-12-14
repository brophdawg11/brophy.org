import * as fs from 'node:fs'

import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { router } from './router.ts'
import { routes } from './routes.ts'
import { logoPath } from './logo.ts'

describe('logo', () => {
  it('inlines the exact glyph and keeps the favicon on the same path', async () => {
    let response = await router.fetch(new URL(routes.home.href(), 'http://localhost'))
    let html = await response.text()
    assert.equal(html.includes(logoPath), true)

    let svg = fs.readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8')
    assert.equal(svg.includes(logoPath), true)
    assert.equal(svg.includes('viewBox="-4 -4 108 122"'), false)
    assert.match(svg, /@media \(prefers-color-scheme: dark\)/)
    assert.match(svg, /fill: #181818/)
    assert.match(svg, /fill: #fafafa/)
  })

  it('ships a 512px social image, a 180px touch icon, and a 16/32/48 favicon', () => {
    let [width, height] = pngSize(read('app/images/public/logo.png'))
    assert.equal(width, 453)
    assert.equal(height, 512)

    let [touchWidth, touchHeight] = pngSize(read('public/apple-touch-icon.png'))
    assert.equal(touchWidth, 180)
    assert.equal(touchHeight, 180)

    assert.equal(icoSizes(read('public/favicon.ico')).join(','), '16,32,48')
  })
})

function read(relative: string): Buffer {
  return fs.readFileSync(new URL(`../${relative}`, import.meta.url))
}

function pngSize(png: Buffer): [number, number] {
  assert.equal(png.toString('ascii', 1, 4), 'PNG')
  return [png.readUInt32BE(16), png.readUInt32BE(20)]
}

function icoSizes(ico: Buffer): number[] {
  assert.equal(ico.readUInt16LE(0), 0)
  assert.equal(ico.readUInt16LE(2), 1)
  let count = ico.readUInt16LE(4)
  let sizes: number[] = []
  for (let i = 0; i < count; i++) {
    let width = ico.readUInt8(6 + i * 16)
    let height = ico.readUInt8(7 + i * 16)
    assert.equal(width, height)
    sizes.push(width === 0 ? 256 : width)
  }
  return sizes
}
