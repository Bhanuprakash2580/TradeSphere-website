import type { Metadata } from 'next'
import { PageHead } from '@/components/page-head'
import { ProductGrid } from '@/components/product-grid'
import { getCategories, getProducts } from '@/lib/site'
import { toCard } from '@/lib/view'

export const metadata: Metadata = { title: 'Products', description: 'Products we import and export, with specifications, packing and minimum orders.' }

export default async function Products() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()])
  const cards = products.map((p) => toCard(p, categories))
  return (
    <>
      <PageHead title="Products" text="Specifications, packing and minimum orders. Ask for a sample or a price on any of them." />
      <section className="band"><div className="wrap">
        <ProductGrid products={cards} categories={categories.map((c) => c.name).filter((name) => cards.some((c) => c.category === name))} />
      </div></section>
    </>
  )
}
