import Link from 'next/link'
import { PageHead } from '@/components/page-head'

export default function NotFound() {
  return <PageHead title="We cannot find that page" text="It may have moved, or the product may no longer be listed."><Link href="/products" className="button">Browse products</Link></PageHead>
}
