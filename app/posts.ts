import * as fs from 'node:fs'
import * as path from 'node:path'
import { fileURLToPath } from 'node:url'

import { marked } from 'marked'

import { siteBase } from './site-base.ts'

const postsDir = fileURLToPath(new URL('../posts/', import.meta.url))

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

const WORDS_PER_MINUTE = 200

export interface Post {
  title: string
  author: string
  postDate: string
  slug: string
  tags: string[]
  /** Root-absolute permalink, including the trailing slash. Apply `withBase` at the link. */
  permalink: `/${string}`
  excerpt: string
  displayDate: string
  readingTime: string
  draft: boolean
  crossPostName?: string
  crossPostUrl?: string
}

let cached: Post[] | undefined

export function getPublishedPosts(): Post[] {
  cached ??= readPosts()
    .filter((post) => !post.draft)
    .toSorted((a, b) => b.postDate.localeCompare(a.postDate))
  return cached
}

export function getPublishedPost(slug: string): Post | undefined {
  return getPublishedPosts().find((post) => post.slug === slug)
}

export function isPublishedTag(tag: string): boolean {
  return getPublishedPosts().some((post) => post.tags.includes(tag))
}

/** Prefix root-absolute URLs from markdown so the preview stays under `SITE_BASE`. */
export function prefixSitePaths(html: string): string {
  if (!siteBase) return html
  return html.replaceAll(/(href|src)="\/(?!\/)/g, `$1="${siteBase}/`)
}

function readPosts(): Post[] {
  return fs
    .readdirSync(postsDir)
    .filter((filename) => filename.endsWith('.md'))
    .map((filename) => readPost(filename))
}

function readPost(filename: string): Post {
  let source = fs.readFileSync(path.join(postsDir, filename), 'utf8')
  let { attributes, body } = parseFrontMatter(source, filename)
  let slug = filename.slice(0, -'.md'.length)
  let renderedExcerpt = attributes.crossPostExcerpt
    ? renderMarkdown(attributes.crossPostExcerpt)
    : renderMarkdown(body)

  return {
    title: attributes.title,
    author: attributes.author,
    postDate: attributes.postDate,
    slug,
    tags: attributes.tags.split(','),
    permalink: `/post/${slug}/`,
    excerpt: firstParagraph(renderedExcerpt),
    displayDate: displayDate(attributes.postDate),
    readingTime: readingTimeText(body),
    draft: attributes.draft === 'true',
    crossPostName: attributes.crossPostName,
    crossPostUrl: attributes.crossPostUrl,
  }
}

interface FrontMatter {
  title: string
  author: string
  postDate: string
  tags: string
  draft?: string
  crossPostName?: string
  crossPostUrl?: string
  crossPostExcerpt?: string
}

function parseFrontMatter(
  source: string,
  filename: string,
): { attributes: FrontMatter; body: string } {
  if (!source.startsWith('---\n')) throw new Error(`${filename} is missing front matter`)
  let end = source.indexOf('\n---\n', 4)
  if (end === -1) throw new Error(`${filename} has unterminated front matter`)

  let attributes: Record<string, string> = {}
  for (let line of source.slice(4, end).split('\n')) {
    if (line.length === 0) continue
    let colon = line.indexOf(':')
    if (colon === -1) throw new Error(`${filename} has a bad front matter line`)
    attributes[line.slice(0, colon).trim()] = line.slice(colon + 1).trim()
  }

  return {
    attributes: {
      title: required(attributes, 'title', filename),
      author: required(attributes, 'author', filename),
      postDate: required(attributes, 'postDate', filename),
      tags: required(attributes, 'tags', filename),
      draft: attributes.draft,
      crossPostName: attributes.crossPostName,
      crossPostUrl: attributes.crossPostUrl,
      crossPostExcerpt: attributes.crossPostExcerpt,
    },
    body: source.slice(end + '\n---\n'.length),
  }
}

function required(attributes: Record<string, string>, key: string, filename: string): string {
  let value = attributes[key]
  if (!value) throw new Error(`${filename} is missing ${key}`)
  return value
}

function renderMarkdown(source: string): string {
  // marked 12 left quotes alone. marked 18 encodes them as &#39; and &quot;,
  // which makes the same posts render differently from the live list.
  return marked
    .parse(source, { async: false, gfm: true })
    .replaceAll('&#39;', "'")
    .replaceAll('&quot;', '"')
}

function firstParagraph(html: string): string {
  // Keep the inner HTML, including trailing spaces. The live list does.
  let match = /<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/.exec(html)
  return match?.[1] ?? ''
}

/** UTC calendar day written in the file, formatted like the live tooltip (`Nov 15, 2017`). */
function displayDate(postDate: string): string {
  let match = /^(\d{4})-(\d{2})-(\d{2})/.exec(postDate)
  let year = match?.[1]
  let month = Number(match?.[2])
  let day = match?.[3]
  let monthName = MONTHS[month - 1]
  if (!year || !day || !monthName) throw new Error(`bad postDate: ${postDate}`)
  return `${monthName} ${day}, ${year}`
}

function readingTimeText(text: string): string {
  let words = 0
  let start = 0
  let end = text.length - 1
  while (start < text.length && isWordBound(text[start] ?? '')) start++
  while (end >= 0 && isWordBound(text[end] ?? '')) end--

  let normalized = `${text}\n`
  for (let i = start; i <= end; i++) {
    let current = normalized[i] ?? ''
    let next = normalized[i + 1] ?? ''
    if (!isWordBound(current) && isWordBound(next)) words++
  }

  let minutes = words / WORDS_PER_MINUTE
  let displayed = Math.ceil(Number(minutes.toFixed(2)))
  return `${displayed} min read`
}

function isWordBound(char: string): boolean {
  return char === ' ' || char === '\n' || char === '\r' || char === '\t'
}
