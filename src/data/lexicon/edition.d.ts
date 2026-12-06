declare module '@edition' {
  export const lexicon: import('./types').LexiconBundle;
  export const studyGlossOverrides: Readonly<Record<string, readonly string[]>>;
}
