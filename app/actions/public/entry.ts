import { run } from 'remix/component'
import type { FrameReloadStartEvent } from 'remix/component'

const codePenSrc = 'https://cpwebassets.codepen.io/assets/embed/ei.js'

declare global {
  interface Window {
    __CPEmbed?: () => void
  }
}

if (await multipleImportMaps()) {
  let app = run({
    async loadModule(moduleUrl, exportName) {
      let mod = await import(moduleUrl)
      let Component = mod[exportName]
      if (typeof Component !== 'function') {
        throw new Error(`Unknown component: ${moduleUrl}#${exportName}`)
      }
      return Component
    },
  })

  // The top frame is the document. reloadStart does not fire for the initial hydration,
  // so a full load still embeds through the script in the post head.
  app.frames.top.addEventListener('reloadStart', (event) => {
    void embedCodePens(event)
  })
}

// Browsers that support multiple import maps can boot frame navigation. The rest stay a
// prerendered document: normal links, no polyfill. Importing the Remix detector pulls that
// polyfill into this entry, so the check lives here.
function multipleImportMaps(): Promise<boolean> {
  if (typeof document === 'undefined') return Promise.resolve(false)
  if (
    typeof HTMLScriptElement.supports !== 'function' ||
    !HTMLScriptElement.supports('importmap')
  ) {
    return Promise.resolve(false)
  }

  return new Promise((resolve) => {
    let iframe = document.createElement('iframe')
    iframe.hidden = true
    let settled = false
    let timer = setTimeout(() => finish(false), 1000)

    function finish(supported: boolean) {
      if (settled) return
      settled = true
      clearTimeout(timer)
      window.removeEventListener('message', onMessage)
      iframe.remove()
      resolve(supported)
    }

    function onMessage(event: MessageEvent) {
      if (event.source !== iframe.contentWindow) return
      if (event.data === 'maps:1') finish(true)
      if (event.data === 'maps:0') finish(false)
    }

    window.addEventListener('message', onMessage)
    iframe.srcdoc = `<script>b=s=>URL.createObjectURL(new Blob([s],{type:'text/javascript'}));i=t=>{let s=document.createElement('script');s.type='importmap';s.textContent=t;document.head.appendChild(s)};e=b('');i(JSON.stringify({imports:{x:e}}));i(JSON.stringify({imports:{y:e}}));import('y').then(()=>parent.postMessage('maps:1','*'),()=>parent.postMessage('maps:0','*'))</script>`
    document.documentElement.appendChild(iframe)
  })
}

let codePenReady: Promise<void> | undefined

function codePenEmbed(): (() => void) | undefined {
  // oxlint-disable-next-line no-underscore-dangle -- CodePen's Delayed Embeds hook
  return window.__CPEmbed
}

function loadCodePen(): Promise<void> {
  if (codePenEmbed()) return Promise.resolve()
  if (codePenReady) return codePenReady
  codePenReady = new Promise((resolve, reject) => {
    let script = document.createElement('script')
    script.async = true
    script.src = codePenSrc
    script.addEventListener('load', () => resolve(), { once: true })
    script.addEventListener(
      'error',
      () => {
        codePenReady = undefined
        reject(new Error('CodePen embed script failed to load'))
      },
      { once: true },
    )
    document.head.appendChild(script)
  })
  return codePenReady
}

async function embedCodePens(event: FrameReloadStartEvent) {
  let signal: AbortSignal
  try {
    signal = await event.finished
  } catch {
    return
  }
  if (signal.aborted || document.querySelector('.codepen') == null) return
  await loadCodePen()
  if (document.querySelector('.codepen') == null) return
  codePenEmbed()?.()
}
