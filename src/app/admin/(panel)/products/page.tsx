import Link from 'next/link'
import { ActionButton, ActionForm } from '@/components/admin/ui'
import { requireOwner } from '@/lib/auth'
import { photoUrl } from '@/lib/media'
import type { Category, Product } from '@/lib/types'
import { deleteCategory, deleteProduct, saveCategory } from '../../actions'

export default async function Products() {
  const db = await requireOwner()
  const [products, categories] = await Promise.all([db.list<Product>('products', { order: 'display_order' }), db.list<Category>('categories', { order: 'display_order' })])
  return (
    <>
      <div className="head"><h1>Products</h1><Link href="/admin/products/new" className="button">Add a product</Link></div>
      {products.length ? (
        <ul className="item-list">
          {products.map((p) => (
            <li key={p.id}>
              {/* eslint-disable-next-line @next/next/no-img-element -- small dashboard thumbnail */}
              {p.image_public_id ? <img src={photoUrl(p.image_public_id, 200)} alt="" /> : <span className="no-poster" />}
              <div className="film-info"><Link href={`/admin/products/${p.id}`}>{p.name}</Link><span className="tag" data-live={p.status === 'published'}>{p.status === 'published' ? 'Live' : 'Hidden'}</span><span className="note">{categories.find((c) => c.id === p.category_id)?.name ?? 'No category'}</span></div>
              <ActionButton danger run={deleteProduct.bind(null, p.id)} label={`Delete ${p.name}`} confirm={{ title: `Delete “${p.name}”?`, text: 'The product and its photo are deleted. This cannot be undone.', yes: 'Delete product' }}>Delete</ActionButton>
            </li>
          ))}
        </ul>
      ) : <section className="panel"><p>No products yet. Products stay hidden from visitors until you publish them.</p></section>}
      <section className="panel">
        <h2>Categories</h2>
        {categories.map((c) => (
          <div key={c.id} className="row">
            <ActionForm action={saveCategory} className="row"><input type="hidden" name="id" value={c.id} /><input name="name" aria-label={`Category name: ${c.name}`} defaultValue={c.name} maxLength={60} required /><button className="plain-button">Rename</button></ActionForm>
            <ActionButton danger run={deleteCategory.bind(null, c.id)} label={`Delete category ${c.name}`} confirm={{ title: `Delete “${c.name}”?`, text: 'Move its products to another category first.', yes: 'Delete category' }}>Delete</ActionButton>
          </div>
        ))}
        <ActionForm action={saveCategory} className="row" resetAfter><input type="hidden" name="id" value="" /><input name="name" aria-label="New category name" placeholder="New category" maxLength={60} required /><button className="plain-button">Add category</button></ActionForm>
      </section>
    </>
  )
}
