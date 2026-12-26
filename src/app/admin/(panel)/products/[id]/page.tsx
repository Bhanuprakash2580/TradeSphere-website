import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ActionForm } from '@/components/admin/ui'
import { Uploader } from '@/components/admin/uploader'
import { requireOwner } from '@/lib/auth'
import { pairsToText } from '@/lib/content'
import { one } from '@/lib/db'
import { photoUrl } from '@/lib/media'
import type { Category, Product } from '@/lib/types'
import { saveProduct } from '../../../actions'

export default async function EditProduct(props: PageProps<'/admin/products/[id]'>) {
  const { id } = await props.params
  const db = await requireOwner()
  const product = id === 'new' ? null : /^[0-9a-f-]{36}$/.test(id) ? await one<Product>(db, 'products', { id }) : null
  if (id !== 'new' && !product) notFound()
  const [categories, all] = await Promise.all([db.list<Category>('categories', { order: 'display_order' }), db.list<Product>('products')])
  const live = product?.status === 'published'
  const field = (name: keyof Product, label: string, max: number, note?: string, required?: boolean) => (
    <div className="field"><label htmlFor={name}>{label}</label><input id={name} name={name} maxLength={max} required={required} defaultValue={(product?.[name] as string) ?? ''} aria-describedby={note ? `${name}-note` : undefined} />{note && <p id={`${name}-note`} className="note">{note}</p>}</div>
  )
  return (
    <>
      <p><Link href="/admin/products">Back to products</Link></p>
      <h1>{product ? product.name : 'New product'}</h1>
      <ActionForm action={saveProduct} className="panel" then={product ? undefined : '/admin/products/'} key={product?.id ?? 'new'}>
        <input type="hidden" name="id" value={product?.id ?? ''} />
        <Uploader kind="photo" name="image_public_id" value={product?.image_public_id ?? ''} current={product?.image_public_id && photoUrl(product.image_public_id, 600)} label="photo" />
        {field('image_alt', 'What the photo shows', 240)}
        <div className="pair">
          {field('name', 'Name', 120, undefined, true)}
          <div className="field"><label htmlFor="category_id">Category</label><select id="category_id" name="category_id" defaultValue={product?.category_id ?? ''}><option value="">None</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        </div>
        <div className="field"><label htmlFor="summary">Summary</label><textarea id="summary" name="summary" rows={2} maxLength={300} defaultValue={product?.summary} /></div>
        <div className="pair">{field('origin_country', 'Country of origin', 80)}{field('hs_code', 'HS code', 12)}{field('min_order', 'Minimum order', 80)}{field('packaging', 'Packing', 160)}</div>
        <div className="field"><label htmlFor="specifications">Specifications</label><textarea id="specifications" name="specifications" rows={5} defaultValue={product ? pairsToText(product.specifications.map((s) => ({ title: s.label, text: s.value }))) : ''} aria-describedby="spec-note" /><p id="spec-note" className="note">One per line, like this: Moisture: 12% maximum</p></div>
        <div className="pair">
          {field('slug', 'Web address', 120, 'Leave empty to make one from the name.')}
          <div className="field"><label htmlFor="display_order">Position in the list</label><input id="display_order" name="display_order" type="number" min={0} max={9999} defaultValue={product?.display_order ?? all.length + 1} /></div>
        </div>
        <div className="row">
          {live ? <><button className="button">Save and update live site</button><button className="plain-button" name="unpublish" value="1">Hide from site</button></> : <><button className="button" name="publish" value="1">Publish</button><button className="plain-button">Save as draft</button></>}
        </div>
      </ActionForm>
    </>
  )
}
