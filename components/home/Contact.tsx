import { contact, site } from '@/content/home'
import ContactForm from './ContactForm'

export default function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <h2 id="contact-title">{contact.title}</h2>
      <p>{contact.text}</p>
      <ContactForm email={site.email} />
    </section>
  )
}
