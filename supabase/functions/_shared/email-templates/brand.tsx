/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

// RAGify brand tokens for auth emails.
// The Body background stays #ffffff on purpose: email clients render white
// backgrounds most reliably, even for a dark-themed app.
export const NEON = '#D4FF00'
export const INK = '#0a0a0a'
export const MUTED = '#55575d'
export const FAINT = '#999999'
export const LINE = '#e6e6e6'

export const main = {
  backgroundColor: '#ffffff',
  fontFamily: "'Inter', Arial, Helvetica, sans-serif",
  margin: '0',
  padding: '24px 0',
}

export const container = {
  maxWidth: '560px',
  margin: '0 auto',
  padding: '32px 28px',
  border: `1px solid ${LINE}`,
  borderRadius: '12px',
}

export const wordmark = {
  fontFamily: "'Lora', Georgia, 'Times New Roman', serif",
  fontSize: '20px',
  fontWeight: 'bold' as const,
  letterSpacing: '0.1em',
  color: INK,
  margin: '0 0 6px',
}

export const accentBar = {
  display: 'block' as const,
  width: '44px',
  height: '3px',
  borderRadius: '999px',
  backgroundColor: NEON,
  margin: '0 0 28px',
}

export const h1 = {
  fontFamily: "'Lora', Georgia, 'Times New Roman', serif",
  fontSize: '24px',
  fontWeight: 'bold' as const,
  color: INK,
  margin: '0 0 16px',
  lineHeight: '1.25',
}

export const text = {
  fontSize: '14px',
  color: MUTED,
  lineHeight: '1.6',
  margin: '0 0 22px',
}

export const link = { color: INK, textDecoration: 'underline' }

export const button = {
  backgroundColor: NEON,
  color: INK,
  fontSize: '14px',
  fontWeight: 'bold' as const,
  fontFamily: "'Inter', Arial, Helvetica, sans-serif",
  border: `1px solid ${NEON}`,
  borderRadius: '8px',
  padding: '13px 24px',
  textDecoration: 'none',
  display: 'inline-block',
}

export const codeStyle = {
  fontFamily: "'JetBrains Mono', 'Courier New', monospace",
  fontSize: '26px',
  fontWeight: 'bold' as const,
  color: INK,
  letterSpacing: '0.18em',
  margin: '0 0 28px',
}

export const footer = {
  fontSize: '12px',
  color: FAINT,
  lineHeight: '1.5',
  margin: '28px 0 0',
}

// Rendered as a text child inside <style>, which React may HTML-escape:
// keep this CSS free of >, &, and quotes.
export const brandCss = `
  @media (prefers-color-scheme: dark) {
    .dm-btn { background-color: #D4FF00 !important; color: #0a0a0a !important; border-color: #D4FF00 !important; }
  }
  [data-ogsc] .dm-btn { background-color: #D4FF00 !important; color: #0a0a0a !important; }
  [data-ogsb] .dm-btn { background-color: #D4FF00 !important; color: #0a0a0a !important; }
`

export const Wordmark = () => (
  <div style={wordmark}>
    RAG<span style={{ color: '#8a9a00' }}>IFY</span>
  </div>
)
