import type { Metadata } from 'next'
import { PageHead } from '@/components/page-head'
import { getContent } from '@/lib/site'

export const metadata: Metadata = { title: 'Privacy' }

export default async function Privacy() {
  const { privacy } = await getContent()
  return <><PageHead title="Privacy" /><section className="plain"><div className="wrap lines prose">{privacy.text}</div></section></>
}
