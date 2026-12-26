import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageHead } from '@/components/page-head'
import { getContent } from '@/lib/site'

const PAGES = {
  import: { title: 'Import services', image: '/media/ship.jpg', other: 'export', otherText: 'Selling abroad instead? See export services' },
  export: { title: 'Export services', image: '/media/yard.jpg', other: 'import', otherText: 'Buying from abroad instead? See import services' },
} as const
type Props = PageProps<'/services/[kind]'>
const pick = async (props: Props) => {
  const { kind } = await props.params
  return kind === 'import' || kind === 'export' ? kind : null
}

export const generateStaticParams = () => [{ kind: 'import' }, { kind: 'export' }]

export async function generateMetadata(props: Props): Promise<Metadata> {
  const kind = await pick(props)
  return kind ? { title: PAGES[kind].title, description: (await getContent())[kind].intro } : {}
}

export default async function Service(props: Props) {
  const kind = await pick(props)
  if (!kind) notFound()
  const page = PAGES[kind]
  const { intro, steps, documents } = (await getContent())[kind]
  return (
    <>
      <PageHead title={page.title} text={intro} image={page.image}><Link href="/contact" className="button">Request a quotation</Link></PageHead>
      {steps.length > 0 && (
        <section className="band"><div className="wrap">
          <h2>How it works</h2>
          <ol className="steps">{steps.map((s) => <li key={s.title} className="reveal"><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
        </div></section>
      )}
      {documents.length > 0 && (
        <section className="plain"><div className="wrap split">
          <h2>What we need from you</h2>
          <ul className="ticks">{documents.map((d) => <li key={d.title}><strong>{d.title}</strong>{d.text && `: ${d.text}`}</li>)}</ul>
        </div></section>
      )}
      <section className="plain"><div className="wrap"><Link href={`/services/${page.other}`} className="text-link">{page.otherText}</Link></div></section>
    </>
  )
}
