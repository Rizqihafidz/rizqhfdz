import { contact, site } from '@/content/home'
import ContactForm from './ContactForm'

export default function Contact() {
  return (
    <section className="contact copy veil" id="contact" data-a="16.7" data-b="99" aria-labelledby="contact-title">
      <h2 id="contact-title">{contact.title}</h2>
      <p>{contact.text}</p>
      <ContactForm email={site.email} />
    </section>
  )
}
