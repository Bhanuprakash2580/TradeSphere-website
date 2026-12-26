import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { photoUrl } from '@/lib/media'
import { getCategories, getProducts } from '@/lib/site'

type Props = PageProps<'/products/[slug]'>
const find = async (props: Props) => {
  const { slug } = await props.params
  return (await getProducts()).find((p) => p.slug === slug)
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const product = await find(props)
  if (!product) return {}
  return { title: product.name, description: product.summary, openGraph: product.image_public_id ? { images: [photoUrl(product.image_public_id, 1200)] } : undefined }
}

export default async function ProductPage(props: Props) {
  const product = await find(props)
  if (!product) notFound()
  const category = (await getCategories()).find((c) => c.id === product.category_id)
  const rows = [
    { label: 'Origin', value: product.origin_country }, { label: 'HS code', value: product.hs_code }, ...product.specifications,
    { label: 'Packing', value: product.packaging }, { label: 'Minimum order', value: product.min_order },
  ].filter((row) => row.value)
  return (
    <section className="product">
      <div className="wrap">
        <div className="product-image">
          {/* eslint-disable-next-line @next/next/no-img-element -- already sized by the CDN */}
          {product.image_public_id && <img src={photoUrl(product.image_public_id, 1200)} alt={product.image_alt} width={1000} height={1000} />}
        </div>
        <div>
          <nav aria-label="Breadcrumb" className="crumbs"><Link href="/products">Products</Link>{category && <span> / {category.name}</span>}</nav>
          <h1>{product.name}</h1>
          <p className="lead">{product.summary}</p>
          <table><caption className="sr-only">Specifications for {product.name}</caption><tbody>
            {rows.map((row) => <tr key={row.label}><th scope="row">{row.label}</th><td>{row.value}</td></tr>)}
          </tbody></table>
          <Link href={`/contact?product=${product.slug}`} className="button">Ask about this product</Link>
        </div>
      </div>
    </section>
  )
}
