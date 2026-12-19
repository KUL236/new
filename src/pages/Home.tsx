import Seo from '../components/Seo'
import Hero from '../components/Hero'
import VideoSection from '../components/VideoSection'
import About from '../components/About'
import BuildSequence from '../components/BuildSequence'
import Services from '../components/Services'
import Work from '../components/Work'
import Process from '../components/Process'
import Why from '../components/Why'
import ContactSection from '../components/ContactSection'

export default function Home() {
  return (
    <>
      <Seo title="IS LOOPX | Building the Future with Intelligence" />
      <Hero />
      <VideoSection />
      <About />
      <BuildSequence />
      <Services />
      <Work />
      <Process />
      <Why />
      <ContactSection />
    </>
  )
}
