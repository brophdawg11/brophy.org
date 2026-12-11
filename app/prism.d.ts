declare module 'prismjs' {
  interface Grammar {
    [key: string]: unknown
  }

  const Prism: {
    highlight(code: string, grammar: Grammar, language: string): string
    languages: Record<string, Grammar | undefined>
  }

  export default Prism
}

declare module 'prismjs/components/prism-bash.js'
declare module 'prismjs/components/prism-json.js'
declare module 'prismjs/components/prism-markdown.js'
declare module 'prismjs/components/prism-typescript.js'
