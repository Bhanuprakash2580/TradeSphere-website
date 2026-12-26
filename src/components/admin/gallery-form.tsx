'use client'

import { useState } from 'react'
import { addGalleryItem } from '@/app/admin/actions'
import type { Result } from '@/lib/types'
import { ActionForm } from './ui'
import { Uploader } from './uploader'

export function GalleryForm({ groups }: { groups: string[] }) {
  const [kind, setKind] = useState<'photo' | 'film'>('photo')
  const [round, setRound] = useState(0) // a new uploader after each item is added
  const add = async (form: FormData): Promise<Result> => {
    const result = await addGalleryItem(form)
    if (result.ok) setRound(round + 1)
    return result
  }
  return (
    <ActionForm action={add} className="panel" resetAfter>
      <h2>Add to the gallery</h2>
      <div className="field"><label htmlFor="kind">Type</label><select id="kind" name="kind" value={kind} onChange={(event) => setKind(event.target.value as 'photo' | 'film')}><option value="photo">Photo</option><option value="film">Film</option></select></div>
      <Uploader key={`${kind}${round}`} kind={kind} name="file" label={kind} />
      <div className="field"><label htmlFor="alt_text">What it shows</label><input id="alt_text" name="alt_text" maxLength={240} required /></div>
      <div className="pair">
        <div className="field"><label htmlFor="caption">Caption</label><input id="caption" name="caption" maxLength={160} /></div>
        <div className="field"><label htmlFor="category">Group</label><input id="category" name="category" maxLength={60} list="groups" /><datalist id="groups">{groups.map((g) => <option key={g} value={g} />)}</datalist></div>
      </div>
      <button className="button">Add to gallery</button>
    </ActionForm>
  )
}
