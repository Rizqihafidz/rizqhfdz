import Header from '@/components/home/Header'
import Footer from '@/components/home/Footer'
import './projects.css'

// The project pages wear the home page's look: its header, menu and back-cover footer, without the 3D story.
export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <span id="top" />
      <Header home={false} />
      <main className="pp">{children}</main>
      <Footer home={false} />
    </>
  )
}
