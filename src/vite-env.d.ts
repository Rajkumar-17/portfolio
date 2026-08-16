/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * Formspree form endpoint, e.g. https://formspree.io/f/xxxxxxxx
   * When unset the contact form is hidden and only the direct links show.
   */
  readonly VITE_FORMSPREE_ENDPOINT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
