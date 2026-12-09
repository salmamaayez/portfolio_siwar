import { MotionConfig } from 'framer-motion'
import { useState } from 'react'
import { Cursor } from './components/Cursor'
import { Intro } from './components/Intro'
import { Nav } from './components/Nav'
import { ProjectModal } from './components/ProjectModal'
import type { Project } from './data/content'
import { usePrefersReducedMotion } from './hooks/useMedia'
import { SmoothScrollProvider } from './hooks/useSmoothScroll'
import { About } from './sections/About'
import { Certifications } from './sections/Certifications'
import { Contact } from './sections/Contact'
import { DataLab } from './sections/DataLab'
import { Experience } from './sections/Experience'
import { Hero } from './sections/Hero'
import { Projects } from './sections/Projects'
import { Skills } from './sections/Skills'

export default function App() {
  const reduced = usePrefersReducedMotion()
  const [ready, setReady] = useState(false)
  const [project, setProject] = useState<Project | null>(null)

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider>
        <a
          href="#about"
          className="fixed left-4 top-4 z-[95] -translate-y-24 rounded-full bg-blush px-4 py-2 text-sm font-semibold text-ink transition focus:translate-y-0"
        >
          Skip to content
        </a>
        <Intro onDone={() => setReady(true)} skip={reduced} />
        <Cursor />
        <div aria-hidden className="grain" />
        <Nav />
        <main>
          <Hero ready={ready} />
          <About />
          <DataLab />
          <Skills />
          <Projects onOpen={setProject} />
          <Experience onOpen={setProject} />
          <Certifications />
        </main>
        <Contact />
        <ProjectModal project={project} onClose={() => setProject(null)} />
      </SmoothScrollProvider>
    </MotionConfig>
  )
}
