import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import Nav from '@/app/components/Nav'
import Footer from '@/app/components/Footer'
import { guideSchema, type GuideSeo } from '@/lib/guide-seo'

const wrap = 'mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-14'

export function RealEstateGuide({ seo, children }: { seo: GuideSeo; children: ReactNode }) {
  return (
    <div className='bg-[#F8F6F2] font-body'>
      <Nav alwaysSolid />
      <main className='mx-auto max-w-7xl pt-20 text-[17px] leading-relaxed [&_h2]:mb-4 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:leading-tight [&_h2]:font-bold [&_h3]:mb-2 [&_h3]:font-condensed [&_h3]:text-xl [&_h3]:leading-tight [&_h3]:font-bold [&_p+p]:mt-3 sm:[&_h2]:text-3xl'>
        <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(guideSchema(seo)).replace(/</g, '\\u003c') }} />
        {children}
      </main>
      <Footer />
    </div>
  )
}

export function GuideHero({ seo, title, label, intro, children }: {
  seo: GuideSeo
  title: string
  label: string
  intro: string
  children: ReactNode
}) {
  const [home, parent, current] = seo.breadcrumbs

  return (
    <header className='relative isolate overflow-hidden bg-foreground text-white'>
      <Image src={seo.image} alt='' fill priority sizes='(max-width: 1280px) 100vw, 1280px' className='-z-20 object-cover' />
      <div className='absolute inset-0 -z-10 bg-gradient-to-r from-black/90 via-black/75 to-black/45' />
      <div className={`${wrap} py-10 sm:py-16`}>
        <nav aria-label='Breadcrumb' className='mb-9 text-sm text-white/80'>
          <ol className='flex flex-wrap gap-x-2'>
            {[home, parent].map(({ label, path }) => (
              <li key={path} className='flex gap-2'>
                <Link href={path} className='hover:underline'>{label}</Link>
                <span aria-hidden='true'>›</span>
              </li>
            ))}
            <li aria-current='page'>{current.label}</li>
          </ol>
        </nav>
        <span className='mb-4 block font-condensed text-sm font-bold tracking-[0.2em] text-[#F48882] uppercase'>{label}</span>
        <h1 className='max-w-4xl font-serif text-4xl leading-tight font-bold sm:text-5xl lg:text-6xl'>{title}</h1>
        <p className='mt-5 max-w-2xl text-lg text-white/90'>{intro}</p>
        <GuideActions>{children}</GuideActions>
      </div>
    </header>
  )
}

export function GuideSection({ children, id, tone = 'light' }: {
  children: ReactNode
  id?: string
  tone?: 'light' | 'alt' | 'dark'
}) {
  const backgrounds = { light: 'bg-white', alt: 'bg-[#F8F6F2]', dark: 'bg-foreground text-white' }
  return (
    <section id={id} data-tone={tone} className={`scroll-mt-20 py-12 sm:py-16 ${backgrounds[tone]}`}>
      <div className={wrap}>{children}</div>
    </section>
  )
}

export function GuideActions({ children }: { children: ReactNode }) {
  return <div className='mt-6 flex flex-wrap gap-3'>{children}</div>
}

export function GuideButton({ href, children, variant = 'primary' }: {
  href: string
  children: ReactNode
  variant?: 'primary' | 'light' | 'dark'
}) {
  const variants = {
    primary: 'border-primary bg-primary text-white hover:border-[#8B0A0C] hover:bg-[#8B0A0C]',
    light: 'border-white/60 text-white hover:bg-white/15',
    dark: 'border-primary text-primary hover:bg-primary/5',
  }
  const className = `inline-flex max-w-full items-center justify-center rounded-sm border px-5 py-3 text-center font-condensed text-sm font-bold tracking-wider uppercase transition-colors ${variants[variant]}`
  return href.startsWith('/') ? (
    <Link href={href} className={className}>{children}</Link>
  ) : (
    <a href={href} className={className}>{children}</a>
  )
}

export function GuideFaq({ seo }: { seo: GuideSeo }) {
  return (
    <div className='mx-auto max-w-4xl'>
      <h2>{seo.faqTitle}</h2>
      {seo.faq.map(({ question, answer }, index) => (
        <details key={question} open={index === 0} className='mt-3 rounded-sm border border-black/15 bg-white px-5 py-4'>
          <summary className='cursor-pointer font-condensed text-xl font-bold marker:text-primary'>{question}</summary>
          <p className='mt-3'>{answer}</p>
        </details>
      ))}
    </div>
  )
}

export function GuideAgent({ children }: { children: ReactNode }) {
  return (
    <div className='grid items-center gap-6 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-10'>
      <Image src='/fredshot.jpg' alt='Fred Porter, Fort Collins Realtor' width={160} height={160} className='aspect-square rounded-sm object-cover' />
      {children}
    </div>
  )
}
