import * as fs from 'node:fs'

import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { router } from '../router.ts'
import { routes } from '../routes.ts'

const siteCss = fs.readFileSync(new URL('./public/site.css', import.meta.url), 'utf8')
const markdownCss = fs.readFileSync(new URL('./public/markdown.css', import.meta.url), 'utf8')

describe('color scheme', () => {
  it('keeps the light palette and follows the system on a dark screen', () => {
    assert.match(siteCss, /color-scheme:\s*light dark/)
    assert.match(siteCss, /@media print\s*\{[\s\S]*?color-scheme:\s*light;/)
    assert.equal(siteCss.includes('localStorage'), false)

    let light = rootProps(siteCss)
    assert.equal(light.get('white'), 'white')
    assert.equal(light.get('offwhite'), '#fafafa')
    assert.equal(light.get('offblack'), '#181818')
    assert.equal(light.get('darkgrey'), '#444')
    assert.equal(light.get('grey'), 'grey')
    assert.equal(light.get('lightgrey'), '#eee')
    assert.equal(light.get('orange'), '#a25901')

    let dark = darkRootProps(siteCss)
    assert.equal(dark.get('offwhite'), '#181614')
    assert.equal(dark.get('offblack'), '#fafafa')
    assert.equal(dark.get('darkgrey'), '#c2b8ac')
    assert.equal(dark.get('grey'), '#8a8178')
    assert.equal(dark.get('lightgrey'), '#0c0a08')
    assert.equal(dark.get('orange'), '#c9710d')

    let page = color(dark, 'offwhite')
    let text = color(dark, 'offblack')
    let link = color(dark, 'orange')
    let muted = color(dark, 'darkgrey')
    let border = color(dark, 'grey')
    let quote = color(dark, 'lightgrey')

    atLeast(text, page, 4.5, 'body text')
    atLeast(link, page, 4.5, 'links')
    atLeast(link, text, 3, 'links against body text')
    atLeast(page, link, 4.5, 'button label on the orange fill')
    atLeast(muted, page, 4.5, 'muted text')
    atLeast(text, quote, 4.5, 'blockquote text')
    atLeast(link, quote, 4.5, 'blockquote links')
    atLeast(muted, quote, 4.5, 'muted text on a blockquote')
    atLeast(border, page, 3, 'borders')
    atLeast(border, quote, 3, 'borders on a blockquote')
    atLeast(link, page, 3, 'focus outline')
  })

  it('keeps the light Prism theme and meets AA for dark tokens', () => {
    let light = rootProps(markdownCss)
    assert.equal(light.get('inline-code-bg'), '#f8f8f8')
    assert.equal(light.get('inline-code-shadow'), 'black')
    assert.equal(light.get('prism-fg'), '#000')
    assert.equal(light.get('prism-bg'), '#f5f2f0')
    assert.equal(light.get('prism-shadow'), '#fff')
    assert.equal(light.get('prism-selection'), '#b3d4fc')
    assert.equal(light.get('prism-comment'), '#708090')
    assert.equal(light.get('prism-punctuation'), '#999')
    assert.equal(light.get('prism-tag'), '#905')
    assert.equal(light.get('prism-string'), '#690')
    assert.equal(light.get('prism-operator'), '#9a6e3a')
    assert.equal(light.get('prism-operator-bg'), 'hsla(0, 0%, 100%, 0.5)')
    assert.equal(light.get('prism-keyword'), '#07a')
    assert.equal(light.get('prism-function'), '#dd4a68')
    assert.equal(light.get('prism-regex'), '#e90')

    let dark = darkRootProps(markdownCss)
    let site = darkRootProps(siteCss)
    // Highlighted code sits on the pre, which uses the page color. The prism
    // background is the darker fallback on pre[class*='language-'].
    assert.match(markdownCss, /\.u-post-styles pre\s*\{[^}]*background:\s*var\(--offwhite\)/)
    let block = color(site, 'offwhite')
    let prismBg = color(dark, 'prism-bg')
    let codeFg = color(dark, 'prism-fg')
    atLeast(color(site, 'offblack'), color(dark, 'inline-code-bg'), 4.5, 'inline code')
    atLeast(color(site, 'orange'), color(dark, 'inline-code-bg'), 4.5, 'links on inline code')
    atLeast(color(site, 'grey'), block, 3, 'code block border')
    atLeast(codeFg, block, 4.5, 'code text')
    atLeast(codeFg, prismBg, 4.5, 'code text on the prism background')
    atLeast(codeFg, color(dark, 'prism-selection'), 4.5, 'selected code')
    for (let token of [
      'prism-comment',
      'prism-punctuation',
      'prism-tag',
      'prism-string',
      'prism-operator',
      'prism-keyword',
      'prism-function',
      'prism-regex',
    ]) {
      atLeast(color(dark, token), block, 4.5, `${token} on the code block`)
      atLeast(color(dark, token), prismBg, 4.5, `${token} on the prism background`)
    }
    assert.match(darkMedia(markdownCss), /\.token\.namespace\s*\{[^}]*opacity:\s*1/)
  })

  it('draws the logo in the text color and adds no theme toggle', async () => {
    let response = await router.fetch(new URL(routes.home.href(), 'http://localhost'))
    let html = await response.text()
    assert.match(html, /viewBox="-4 -4 108 122"/)
    assert.match(html, /fill="currentColor"/)
    assert.match(html, /aria-label="Matt Brophy Logo"/)
    assert.equal(/<img[^>]+logo\.png/.test(html), false)
    assert.equal(html.includes('invert(1)'), false)
    assert.equal(html.includes('localStorage'), false)
    assert.equal(/theme/i.test(html), false)
  })
})

function rootProps(source: string): Map<string, string> {
  let at = source.indexOf(':root')
  return declarations(braceBlock(source, source.indexOf('{', at)))
}

function darkRootProps(source: string): Map<string, string> {
  let media = darkMedia(source)
  let at = media.indexOf(':root')
  return declarations(braceBlock(media, media.indexOf('{', at)))
}

function darkMedia(source: string): string {
  let header = '@media screen and (prefers-color-scheme: dark)'
  let at = source.indexOf(header)
  assert.notEqual(at, -1)
  return braceBlock(source, source.indexOf('{', at))
}

function braceBlock(source: string, open: number): string {
  let depth = 0
  for (let i = open; i < source.length; i++) {
    let char = source[i]
    if (char === '{') depth++
    else if (char === '}') {
      depth--
      if (depth === 0) return source.slice(open + 1, i)
    }
  }
  throw new Error('unclosed block')
}

function declarations(block: string): Map<string, string> {
  let props = new Map<string, string>()
  for (let match of block.matchAll(/--([A-Za-z0-9-]+)\s*:\s*([^;]+);/g)) {
    let name = match[1]
    let value = match[2]
    if (!name || !value) continue
    props.set(name, value.trim())
  }
  return props
}

function color(props: Map<string, string>, name: string): string {
  let value = props.get(name)
  if (!value || !value.startsWith('#')) throw new Error(`missing # color --${name}`)
  return value
}

function atLeast(foreground: string, background: string, minimum: number, label: string) {
  let ratio = contrast(foreground, background)
  if (ratio < minimum) {
    throw new Error(
      `${label}: ${foreground} on ${background} is ${ratio.toFixed(2)}, need ${minimum}`,
    )
  }
}

function contrast(foreground: string, background: string): number {
  let lighter = luminance(foreground)
  let darker = luminance(background)
  if (darker > lighter) {
    let swap = lighter
    lighter = darker
    darker = swap
  }
  return (lighter + 0.05) / (darker + 0.05)
}

function luminance(hex: string): number {
  let [red, green, blue] = rgb(hex)
  return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue)
}

function rgb(hex: string): [number, number, number] {
  let digits = hex.slice(1)
  if (digits.length === 3) {
    let [r, g, b] = digits
    if (!r || !g || !b) throw new Error(`bad color ${hex}`)
    digits = `${r}${r}${g}${g}${b}${b}`
  }
  return [
    Number.parseInt(digits.slice(0, 2), 16),
    Number.parseInt(digits.slice(2, 4), 16),
    Number.parseInt(digits.slice(4, 6), 16),
  ]
}

function linear(channel: number): number {
  let value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}
