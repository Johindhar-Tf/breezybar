import { useEffect, useMemo, useState } from 'react'

const staticAssets = import.meta.glob('/src/assets/*', { eager: true, import: 'default' })
const galleryModules = import.meta.glob('/src/assets/gallery/*', { eager: true })
const imagePattern = /\.(png|jpe?g|webp|avif|gif|svg)$/i

const logoSrc = staticAssets['/src/assets/logo.png']
const heroSrc = staticAssets['/src/assets/hero.jpg']

const galleryImages = Object.entries(galleryModules)
  .map(([path, module], index) => {
    const source = typeof module === 'string' ? module : module?.default
    return {
      id: `${path}-${index}`,
      path,
      src: source,
      alt: path.split('/').pop()?.replace(/\.[a-zA-Z0-9]+$/, '').replace(/[-_]/g, ' ') || 'Breezy Bar gallery image',
    }
  })
  .filter((item) => typeof item.src === 'string')
  .filter((item) => imagePattern.test(item.path))
  .sort((a, b) => a.path.localeCompare(b.path))

const navItems = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Book Now', href: '#book' },
]

const eventTypes = ['Wedding', 'Birthday', 'Corporate Event', 'Private Party', 'Other']
const guestCounts = ['Under 25', '25-50', '50-100', '100+', 'Not sure yet']

const initialForm = {
  name: '',
  phone: '',
  eventType: 'Wedding',
  eventDate: '',
  guestCount: 'Under 25',
  website: '',
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [formData, setFormData] = useState(initialForm)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  const lightboxImage = useMemo(() => {
    if (lightboxIndex === null || galleryImages.length === 0) {
      return null
    }
    return galleryImages[lightboxIndex]
  }, [lightboxIndex])

  useEffect(() => {
    const sections = document.querySelectorAll('.fade-section')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.18 },
    )

    sections.forEach((section) => observer.observe(section))

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (lightboxIndex === null) {
      return undefined
    }

    const onKeydown = (event) => {
      if (event.key === 'Escape') {
        setLightboxIndex(null)
      }
      if (event.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)
      }
      if (event.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev + 1) % galleryImages.length)
      }
    }

    window.addEventListener('keydown', onKeydown)

    return () => window.removeEventListener('keydown', onKeydown)
  }, [lightboxIndex])

  const handleFormChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFeedback({ type: '', message: '' })
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error('Request failed')
      }

      setFeedback({
        type: 'success',
        message: "We got it! We'll reach out soon to lock in your event 🥃",
      })
      setFormData(initialForm)
    } catch {
      setFeedback({
        type: 'error',
        message: 'Something went wrong. Please call us directly at 956-586-9345',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="bg-charcoal text-ivory font-body selection:bg-amber/80 selection:text-charcoal">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-amber/35 bg-charcoal/95 backdrop-blur-sm">
        <nav className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-3 md:px-8">
          <a href="#home" className="flex items-center gap-3">
            {logoSrc ? (
              <img src={logoSrc} alt="Breezy Bar logo" className="h-12 w-12 rounded-full object-cover" />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber text-charcoal font-bold">BB</div>
            )}
            <span className="font-heading text-xl tracking-wide text-ivory">Breezy Bar</span>
          </a>

          <ul className="hidden items-center gap-8 text-sm font-semibold uppercase tracking-[0.14em] md:flex">
            {navItems.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="text-ivory/85 transition hover:text-honey">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <a
            href="#book"
            className="hidden rounded-full bg-amber px-5 py-2 text-xs font-black uppercase tracking-[0.14em] text-charcoal transition hover:bg-honey md:inline-flex"
          >
            Book Your Event
          </a>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-amber/50 text-amber md:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            <span className="text-2xl leading-none">{menuOpen ? '×' : '☰'}</span>
          </button>
        </nav>

        {menuOpen && (
          <div className="border-t border-amber/30 bg-charcoal px-5 pb-5 md:hidden">
            <ul className="space-y-3 pt-4 text-sm font-semibold uppercase tracking-[0.15em]">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="block text-ivory/90 hover:text-honey" onClick={closeMenu}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <a
              href="#book"
              className="mt-4 inline-flex rounded-full bg-amber px-5 py-2 text-xs font-black uppercase tracking-[0.15em] text-charcoal"
              onClick={closeMenu}
            >
              Book Your Event
            </a>
          </div>
        )}
      </header>

      <main>
        <section
          id="home"
          className="relative flex min-h-screen items-center overflow-hidden bg-cover bg-center pt-20"
          style={{
            backgroundImage: heroSrc
              ? `linear-gradient(rgba(10,10,10,0.55), rgba(10,10,10,0.68)), url(${heroSrc})`
              : 'linear-gradient(130deg, #2C1A0E 0%, #0A0A0A 55%, #0A0A0A 100%)',
          }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(201,136,26,0.25),transparent_55%)]" />
          <div className="fade-section relative mx-auto w-full max-w-6xl px-5 pb-14 md:px-8">
            <p className="mb-3 text-sm uppercase tracking-[0.22em] text-honey">Private Bartender Service</p>
            <h1 className="font-heading text-5xl font-black leading-tight text-white md:text-7xl">Your Event. Elevated.</h1>
            <p className="mt-4 max-w-2xl text-lg text-ivory/90 md:text-xl">
              Private bartending and custom cocktails for any occasion - professional, seamless, unforgettable
            </p>
            <p className="mt-4 text-base italic text-amber md:text-lg">
              Custom Cocktails · Professional Service · Any Event 🥃
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#book"
                className="rounded-full bg-amber px-7 py-3 text-sm font-black uppercase tracking-[0.15em] text-charcoal transition hover:bg-honey"
              >
                Book Your Event
              </a>
              <a
                href="#gallery"
                className="rounded-full border border-white px-7 py-3 text-sm font-black uppercase tracking-[0.15em] text-white transition hover:border-honey hover:text-honey"
              >
                See Our Work
              </a>
            </div>

            <div className="mt-10 grid gap-3 text-sm text-ivory/90 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-md border border-amber/30 bg-charcoal/55 px-4 py-3">🥃 Custom Cocktails</div>
              <div className="rounded-md border border-amber/30 bg-charcoal/55 px-4 py-3">🎉 Any Event</div>
              <div className="rounded-md border border-amber/30 bg-charcoal/55 px-4 py-3">⭐ Professional Service</div>
              <div className="rounded-md border border-amber/30 bg-charcoal/55 px-4 py-3">📍 Pharr, TX</div>
            </div>
          </div>
        </section>

        <section id="about" className="fade-section bg-walnut bg-leather py-20">
          <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
            <h2 className="font-heading text-4xl text-ivory md:text-5xl">What is Breezy Bar?</h2>
            <p className="mt-5 max-w-4xl text-base leading-relaxed text-ivory/90 md:text-lg">
              Breezy Bar is a private bartending service based in Pharr, TX. We bring the full bar experience directly to
              your event - custom cocktail menus, professional service, and everything you need for a smooth and stylish
              celebration. Whether it&apos;s a wedding, birthday, corporate event, or private party - we show up ready to
              pour, mix, and make memories.
            </p>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              <article className="rounded-2xl border border-amber/35 bg-charcoal/65 p-6 shadow-amber">
                <h3 className="font-heading text-2xl text-honey">🥃 Custom Cocktails</h3>
                <p className="mt-3 text-ivory/85">
                  We craft cocktails tailored to your taste, theme, and event style.
                </p>
              </article>
              <article className="rounded-2xl border border-amber/35 bg-charcoal/65 p-6 shadow-amber">
                <h3 className="font-heading text-2xl text-honey">🎉 Any Occasion</h3>
                <p className="mt-3 text-ivory/85">
                  Weddings, birthdays, corporate events, private parties and more.
                </p>
              </article>
              <article className="rounded-2xl border border-amber/35 bg-charcoal/65 p-6 shadow-amber">
                <h3 className="font-heading text-2xl text-honey">⭐ Professional Service</h3>
                <p className="mt-3 text-ivory/85">Experienced, reliable, and always on time.</p>
              </article>
            </div>
          </div>
        </section>

        <section id="gallery" className="fade-section bg-charcoal py-20">
          <div className="mx-auto w-full max-w-7xl px-5 md:px-8">
            <h2 className="font-heading text-4xl text-ivory md:text-5xl">What We Bring 🥃</h2>
            <p className="mt-3 text-ivory/80 md:text-lg">Custom setups, handcrafted cocktails, unforgettable service</p>

            {galleryImages.length > 0 ? (
              <div className="mt-10 columns-2 gap-4 md:columns-3 lg:columns-4">
                {galleryImages.map((image, index) => (
                  <button
                    key={image.id}
                    type="button"
                    className="group relative mb-4 block w-full overflow-hidden rounded-xl border border-amber/20 bg-walnut/25 text-left break-inside-avoid"
                    onClick={() => setLightboxIndex(index)}
                    aria-label={`Open ${image.alt}`}
                  >
                    <img
                      src={image.src}
                      alt={image.alt}
                      className="h-auto w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 rounded-xl opacity-0 ring-2 ring-honey/50 transition group-hover:opacity-100" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((card) => (
                  <div
                    key={card}
                    className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed border-amber/45 bg-walnut/35 p-6 text-center"
                  >
                    <p className="text-4xl">🍸</p>
                    <p className="mt-3 text-sm text-ivory/80">Gallery image placeholder</p>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-10 text-center">
              <a
                href="#book"
                className="inline-flex rounded-full bg-amber px-8 py-3 text-sm font-black uppercase tracking-[0.15em] text-charcoal transition hover:bg-honey"
              >
                Ready to Book? Let&apos;s Talk
              </a>
            </div>
          </div>
        </section>

        <section id="book" className="fade-section bg-walnut py-20">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 md:grid-cols-[1.4fr_1fr] md:px-8">
            <div>
              <h2 className="font-heading text-4xl text-ivory md:text-5xl">Book Breezy Bar 🥃</h2>
              <p className="mt-3 text-ivory/85 md:text-lg">Tell us about your event and we&apos;ll get back to you</p>

              <form
                className="mt-8 rounded-2xl border border-amber/35 bg-charcoal/80 p-6 shadow-amber md:p-8"
                onSubmit={handleSubmit}
              >
                <div className="grid gap-5 md:grid-cols-2">
                  <label className="text-sm font-semibold uppercase tracking-[0.1em] text-ivory/80">
                    Full Name
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleFormChange}
                      required
                      className="mt-2 w-full rounded-lg border border-amber/35 bg-walnut/60 px-4 py-3 text-ivory placeholder:text-ivory/40 focus:border-honey focus:outline-none"
                      placeholder="Your name"
                    />
                  </label>

                  <label className="text-sm font-semibold uppercase tracking-[0.1em] text-ivory/80">
                    Phone Number
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleFormChange}
                      required
                      className="mt-2 w-full rounded-lg border border-amber/35 bg-walnut/60 px-4 py-3 text-ivory placeholder:text-ivory/40 focus:border-honey focus:outline-none"
                      placeholder="956-000-0000"
                    />
                  </label>

                  <label className="text-sm font-semibold uppercase tracking-[0.1em] text-ivory/80">
                    Event Type
                    <select
                      name="eventType"
                      value={formData.eventType}
                      onChange={handleFormChange}
                      required
                      className="mt-2 w-full rounded-lg border border-amber/35 bg-walnut/60 px-4 py-3 text-ivory focus:border-honey focus:outline-none"
                    >
                      {eventTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="text-sm font-semibold uppercase tracking-[0.1em] text-ivory/80">
                    Event Date
                    <input
                      type="date"
                      name="eventDate"
                      value={formData.eventDate}
                      onChange={handleFormChange}
                      required
                      className="mt-2 w-full rounded-lg border border-amber/35 bg-walnut/60 px-4 py-3 text-ivory focus:border-honey focus:outline-none"
                    />
                  </label>

                  <label className="text-sm font-semibold uppercase tracking-[0.1em] text-ivory/80 md:col-span-2">
                    Estimated Guest Count
                    <select
                      name="guestCount"
                      value={formData.guestCount}
                      onChange={handleFormChange}
                      className="mt-2 w-full rounded-lg border border-amber/35 bg-walnut/60 px-4 py-3 text-ivory focus:border-honey focus:outline-none"
                    >
                      {guestCounts.map((count) => (
                        <option key={count} value={count}>
                          {count}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <input
                  type="text"
                  name="website"
                  value={formData.website}
                  onChange={handleFormChange}
                  style={{ display: 'none' }}
                  tabIndex="-1"
                  autoComplete="off"
                />

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-6 inline-flex rounded-full bg-amber px-7 py-3 text-sm font-black uppercase tracking-[0.15em] text-charcoal transition hover:bg-honey disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? 'Sending...' : 'Send My Request 🥃'}
                </button>

                {feedback.message && (
                  <p className={`mt-4 text-sm ${feedback.type === 'success' ? 'text-green-300' : 'text-red-300'}`}>
                    {feedback.message}
                  </p>
                )}
              </form>
            </div>

            <aside className="rounded-2xl border border-amber/30 bg-charcoal/70 p-6 shadow-amber md:p-8">
              <h3 className="font-heading text-2xl text-honey">Contact Breezy Bar</h3>
              <div className="mt-6 space-y-4 text-lg text-ivory/90">
                <p>📞 956-586-9345</p>
                <p>📍 Pharr, TX</p>
                <p>
                  📸 Instagram:{' '}
                  <a
                    href="https://www.instagram.com/breezybar__/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-honey underline decoration-amber/50 underline-offset-4"
                  >
                    @breezybar__
                  </a>
                </p>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <footer className="border-t border-amber/40 bg-charcoal py-12">
        <div className="mx-auto w-full max-w-4xl px-5 text-center md:px-8">
          {logoSrc ? (
            <img src={logoSrc} alt="Breezy Bar logo" className="mx-auto h-16 w-16 rounded-full object-cover" />
          ) : (
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber font-bold text-charcoal">BB</div>
          )}

          <p className="mt-4 font-heading text-xl text-ivory">Private Bartender · Custom Cocktails · Any Event</p>

          <div className="mx-auto mt-6 h-px w-44 bg-amber/60" />

          <div className="mt-6 space-y-2 text-ivory/85">
            <p>
              📘 Facebook:{' '}
              <a
                href="https://www.facebook.com/breezy.bar.2025"
                target="_blank"
                rel="noreferrer"
                className="text-honey underline decoration-amber/50 underline-offset-4"
              >
                facebook.com/breezy.bar.2025
              </a>
            </p>
            <p>
              📸 Instagram:{' '}
              <a
                href="https://www.instagram.com/breezybar__/"
                target="_blank"
                rel="noreferrer"
                className="text-honey underline decoration-amber/50 underline-offset-4"
              >
                @breezybar__
              </a>
            </p>
            <p>📞 956-586-9345</p>
            <p>📍 Pharr, TX</p>
          </div>
        </div>
      </footer>

      {lightboxImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4">
          <button
            type="button"
            className="absolute right-5 top-5 rounded-full border border-amber/50 px-4 py-2 text-lg text-amber"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close lightbox"
          >
            ×
          </button>

          <button
            type="button"
            className="absolute left-4 rounded-full border border-amber/40 bg-charcoal/70 p-3 text-2xl text-honey md:left-10"
            onClick={() => setLightboxIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)}
            aria-label="Previous image"
          >
            ‹
          </button>

          <figure className="max-h-[90vh] max-w-6xl">
            <img src={lightboxImage.src} alt={lightboxImage.alt} className="max-h-[82vh] rounded-lg object-contain shadow-amber" />
            <figcaption className="mt-3 text-center text-sm text-ivory/80">{lightboxImage.alt}</figcaption>
          </figure>

          <button
            type="button"
            className="absolute right-4 rounded-full border border-amber/40 bg-charcoal/70 p-3 text-2xl text-honey md:right-10"
            onClick={() => setLightboxIndex((prev) => (prev + 1) % galleryImages.length)}
            aria-label="Next image"
          >
            ›
          </button>
        </div>
      )}
    </div>
  )
}

export default App
