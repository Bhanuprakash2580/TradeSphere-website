'use client'

import Link from 'next/link'
import { useState } from 'react'

export type ProductCard = { slug: string; name: string; summary: string; category: string; origin: string; minOrder: string; image: string | null; alt: string }

export function ProductTile({ product, level: Title = 'h3' }: { product: ProductCard; level?: 'h2' | 'h3' }) {
  return (
    <Link href={`/products/${product.slug}`} className="tile">
      <span className="tile-image">
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized by the CDN */}
        {product.image && <img src={product.image} alt={product.alt} loading="lazy" width={800} height={800} />}
      </span>
      <Title>{product.name}</Title>
      <span className="tile-text">{product.summary}</span>
      <span className="tile-meta">{[product.origin, product.minOrder && `Min. ${product.minOrder}`].filter(Boolean).join(' · ')}</span>
    </Link>
  )
}

export function ProductGrid({ products, categories }: { products: ProductCard[]; categories: string[] }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [origin, setOrigin] = useState('')
  const [sort, setSort] = useState('featured')
  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  const origins = [...new Set(products.map((p) => p.origin).filter(Boolean))].sort((a, b) => a.localeCompare(b))
  const found = products
    .filter((p) =>
      (!category || p.category === category) &&
      (!origin || p.origin === origin) &&
      words.every((word) => `${p.name} ${p.summary} ${p.category} ${p.origin}`.toLowerCase().includes(word)))
    .sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name)
      if (sort === 'origin') return a.origin.localeCompare(b.origin) || a.name.localeCompare(b.name)
      return 0
    })
  const active = Boolean(search || category || origin || sort !== 'featured')
  return (
    <>
      <div className="filters">
        <label className="search">
          <span>Search products</span>
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <div role="group" aria-label="Category" className="chips">
          {['', ...categories].map((name) => (
            <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)}>{name || 'All'}</button>
          ))}
        </div>
        <label className="filter-select">
          <span>Origin</span>
          <select value={origin} onChange={(event) => setOrigin(event.target.value)}>
            <option value="">All origins</option>
            {origins.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label className="filter-select">
          <span>Sort by</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="featured">Featured</option>
            <option value="name">Name A-Z</option>
            <option value="origin">Origin A-Z</option>
          </select>
        </label>
      </div>
      <div className="count-row">
        <p className="count" role="status">{found.length} {found.length === 1 ? 'product' : 'products'}</p>
        {active && <button type="button" className="clear-button" onClick={() => { setSearch(''); setCategory(''); setOrigin(''); setSort('featured') }}>Clear filters</button>}
      </div>
      {found.length ? (
        <div className="tiles">{found.map((p) => <ProductTile key={p.slug} product={p} level="h2" />)}</div>
      ) : (
        <div className="empty">
          <p>Nothing matches that search. We may still be able to source it.</p>
          <Link href="/contact" className="button">Ask us for a product</Link>
        </div>
      )}
    </>
  )
}
