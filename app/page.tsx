import { Header } from '@/components/header'
import { Hero } from '@/components/hero'
import { Ticker } from '@/components/ticker'
import { AboutSection } from '@/components/about-section'
import { CharactersSection } from '@/components/characters-section'
import { HowToPlaySection } from '@/components/how-to-play-section'
import { RulesSection } from '@/components/rules-section'
import { Footer } from '@/components/footer'

export default function Page() {
  return (
    <main className="min-h-screen">
      <Header />
      <Hero />
      <Ticker />
      <AboutSection />
      <CharactersSection />
      <HowToPlaySection />
      <RulesSection />
      <Footer />
    </main>
  )
}
