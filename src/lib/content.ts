/** Page text the owner can edit. The dashboard forms and the public pages are both built from this list. */
export type Pair = { title: string; text: string }
type FieldType = 'line' | 'long' | 'pairs'
type Field = { name: string; label: string; type: FieldType; help?: string }

export const CONTENT = {
  company: {
    title: 'Company',
    fields: [
      { name: 'name', label: 'Company name', type: 'line' },
      { name: 'headline', label: 'What you do, in one sentence', type: 'line' },
      { name: 'intro', label: 'Introduction on the homepage', type: 'long' },
      { name: 'story', label: 'Company story (About page)', type: 'long' },
      { name: 'mission', label: 'Mission', type: 'long' },
      { name: 'vision', label: 'Vision', type: 'long' },
      { name: 'values', label: 'Values', type: 'pairs' },
      { name: 'strengths', label: 'Why buyers choose you', type: 'pairs', help: 'Only things you can back up.' },
      { name: 'certificates', label: 'Licences and certificates', type: 'pairs', help: 'Only ones you hold today. For example: Import Export Code: number and issuing office.' },
    ],
  },
  contact: {
    title: 'Contact details',
    fields: [
      { name: 'email', label: 'Email', type: 'line' },
      { name: 'phone', label: 'Phone', type: 'line' },
      { name: 'whatsapp', label: 'WhatsApp number', type: 'line', help: 'With country code, for example +91 98765 43210. The WhatsApp button appears once this is filled in.' },
      { name: 'address', label: 'Address', type: 'long' },
      { name: 'hours', label: 'Office hours', type: 'line' },
      { name: 'reply', label: 'How soon you reply', type: 'line', help: 'For example: We reply within one working day.' },
    ],
  },
  import: {
    title: 'Import services',
    fields: [
      { name: 'intro', label: 'Introduction', type: 'long' },
      { name: 'steps', label: 'How it works, step by step', type: 'pairs' },
      { name: 'documents', label: 'What the customer needs to provide', type: 'pairs' },
    ],
  },
  export: {
    title: 'Export services',
    fields: [
      { name: 'intro', label: 'Introduction', type: 'long' },
      { name: 'steps', label: 'How it works, step by step', type: 'pairs' },
      { name: 'documents', label: 'What the customer needs to provide', type: 'pairs' },
    ],
  },
  privacy: {
    title: 'Privacy page',
    fields: [{ name: 'text', label: 'Privacy policy', type: 'long', help: 'Have this checked against the law where you and your customers are.' }],
  },
} as const satisfies Record<string, { title: string; fields: readonly Field[] }>

export type ContentKey = keyof typeof CONTENT
type ValueOf<F> = F extends { type: 'pairs' } ? Pair[] : string
export type Content = {
  [K in ContentKey]: { [F in (typeof CONTENT)[K]['fields'][number] as F['name']]: ValueOf<F> }
} & {
  network: { stops: { code: string; role: 'from' | 'to' | 'both' }[] }
  sample: boolean
}

/** "Title: text" on each line. */
export const pairsToText = (pairs: Pair[]) => pairs.map((p) => (p.text ? `${p.title}: ${p.text}` : p.title)).join('\n')
export const textToPairs = (text: string): Pair[] =>
  text.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
    const at = line.indexOf(':')
    return at < 0 ? { title: line, text: '' } : { title: line.slice(0, at).trim(), text: line.slice(at + 1).trim() }
  })

/** Fills gaps, so a page never breaks because a field was not saved yet. */
export function completeContent(rows: { key: string; value: Record<string, unknown> }[]): Content {
  const result: Record<string, Record<string, unknown>> & { sample?: boolean } = {}
  for (const [key, group] of Object.entries(CONTENT)) {
    const saved = rows.find((row) => row.key === key)?.value ?? {}
    result[key] = Object.fromEntries(group.fields.map((f) => [f.name, saved[f.name] ?? (f.type === 'pairs' ? [] : '')]))
  }
  const network = rows.find((row) => row.key === 'network')?.value as Content['network'] | undefined
  result.network = { stops: network?.stops ?? [] }
  result.sample = rows.find((row) => row.key === 'sample')?.value.enabled === true
  return result as unknown as Content
}
