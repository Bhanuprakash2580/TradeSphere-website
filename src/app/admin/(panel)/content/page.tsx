import { ActionButton, ActionForm } from '@/components/admin/ui'
import { requireOwner } from '@/lib/auth'
import { completeContent, CONTENT, pairsToText, type ContentKey, type Pair } from '@/lib/content'
import { PORTS, ROLES } from '@/lib/ports'
import type { ContentRow } from '@/lib/types'
import { discardDraft, saveContent } from '../../actions'

export default async function Content() {
  const rows = await (await requireOwner()).list<ContentRow>('site_content')
  const draftFirst = [...rows].sort((a) => (a.status === 'draft' ? -1 : 1))
  const content = completeContent(draftFirst)
  const waiting = (key: string) => {
    const [draft, live] = (['draft', 'published'] as const).map((s) => rows.find((r) => r.key === key && r.status === s))
    return Boolean(draft && JSON.stringify(completeContent([draft])) !== JSON.stringify(completeContent(live ? [live] : [])))
  }
  const end = (key: string) => (
    <div className="row">
      <button className="button" name="publish" value="1">Save and publish</button>
      <button className="plain-button">Save draft</button>
      {waiting(key) && <><span className="tag">Draft not published</span><ActionButton run={discardDraft.bind(null, key)}>Discard draft</ActionButton></>}
    </div>
  )
  return (
    <>
      <h1>Pages and company</h1>
      <p>Anything left empty is left off the website.</p>
      {(Object.keys(CONTENT) as ContentKey[]).map((key) => {
        const values = content[key] as Record<string, string | Pair[]>
        return (
          <details key={key} id={key} className="panel" open={key === 'company' || key === 'contact'}>
            <summary><h2>{CONTENT[key].title}</h2></summary>
            <ActionForm action={saveContent} key={JSON.stringify(values)}>
              <input type="hidden" name="key" value={key} />
              {CONTENT[key].fields.map((f) => {
                const id = `${key}-${f.name}`
                const value = values[f.name]
                const help = 'help' in f ? f.help : ''
                const note = [f.type === 'pairs' && 'One per line, like this: Title: text.', help].filter(Boolean).join(' ')
                const shared = { id, name: f.name, defaultValue: typeof value === 'string' ? value : pairsToText(value), 'aria-describedby': note ? `${id}-note` : undefined }
                return <div key={f.name} className="field"><label htmlFor={id}>{f.label}</label>{f.type === 'line' ? <input {...shared} maxLength={200} /> : <textarea {...shared} rows={f.type === 'pairs' ? 5 : 4} />}{note && <p id={`${id}-note`} className="note">{note}</p>}</div>
              })}
              {end(key)}
            </ActionForm>
          </details>
        )
      })}
      <details id="network" className="panel">
        <summary><h2>Where we work</h2></summary>
        <p>Mark only places you trade with today. They appear on the map.</p>
        <ActionForm action={saveContent} key={JSON.stringify(content.network)}>
          <input type="hidden" name="key" value="network" />
          <div className="ports">
            {PORTS.map((p) => (
              <label key={p.code}><span>{p.name}, {p.country}</span>
                <select name={`port-${p.code}`} defaultValue={content.network.stops.find((s) => s.code === p.code)?.role ?? ''}><option value="">Not shown</option>{Object.entries(ROLES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
              </label>
            ))}
          </div>
          {end('network')}
        </ActionForm>
      </details>
    </>
  )
}
