import { CONFIG } from '../config'
import { useReveal } from '../hooks/useMotion'
import ContactForm from './ContactForm'
import FeedbackForm from './FeedbackForm'

export default function ContactSection({ withFeedback = true }: { withFeedback?: boolean }) {
  const ref = useReveal<HTMLElement>()
  return (
    <section ref={ref} id="contact" className="section">
      <div className="container-x grid gap-14 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 data-reveal className="h2">Have an idea?<br />Let's build it.</h2>
          <p data-reveal className="lead mt-6">Tell us about your next project. Let's explore what intelligent technology can make possible.</p>
          <p data-reveal className="mt-8 text-sm text-mist">Prefer email?</p>
          <a data-reveal href={`mailto:${CONFIG.email}`} className="mt-1 inline-block break-all font-display text-lg font-semibold text-emerald hover:text-white">{CONFIG.email}</a>
        </div>
        <div data-reveal><ContactForm /></div>
      </div>
      {withFeedback && (
        <div id="feedback" className="container-x mt-24 grid gap-14 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="font-display text-2xl font-bold uppercase sm:text-3xl">Tell us how we're doing</h2>
            <p className="lead mt-4">Rate your experience with IS LOOPX or share a suggestion. Every message is read by our team.</p>
          </div>
          <FeedbackForm />
        </div>
      )}
    </section>
  )
}
