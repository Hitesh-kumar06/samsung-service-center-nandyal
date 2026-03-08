export default function Home() {
  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Track Repair", href: "/track" },
    { label: "Services", href: "/#services" },
    { label: "Contact Us", href: "/#contact" },
  ];

  const brands = [
    { name: "Samsung", emoji: "📱" },
    { name: "Realme", emoji: "📲" },
    { name: "OnePlus", emoji: "➕" },
    { name: "Oppo", emoji: "⭕" },
    { name: "Vivo", emoji: "🔊" },
  ];

  const services = [
    { title: "Screen Repair", emoji: "🖥️" },
    { title: "Battery Replacement", emoji: "🔋" },
    { title: "Water Damage", emoji: "💧" },
    { title: "Charging Port", emoji: "⚡" },
    { title: "Speaker Fix", emoji: "🔈" },
    { title: "Software Issues", emoji: "🛠️" },
  ];

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-blue-100 bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <a href="#" className="text-xl font-bold text-blue-600 sm:text-2xl">
              Samsung & Realme Service Center
            </a>
            <nav className="flex flex-wrap gap-4 sm:gap-6">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-sm font-medium text-gray-600 transition-colors hover:text-blue-600 sm:text-base"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="bg-blue-600 px-4 py-16 sm:py-24 lg:py-32">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-3xl font-bold leading-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
              Your Phone Repaired. Track It Live.
            </h1>
            <p className="mt-4 text-lg text-blue-100 sm:text-xl">
              Fast, reliable repair service with real-time tracking
            </p>
            <a
              href="/track"
              className="mt-8 inline-block rounded-lg bg-white px-10 py-4 text-lg font-semibold text-blue-600 shadow-lg transition hover:bg-blue-50 sm:px-12 sm:py-5 sm:text-xl"
            >
              Track My Repair
            </a>
          </div>
        </section>

        {/* Track Repair Section */}
        <section id="track" className="px-4 py-12 sm:py-16">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="mb-4 text-2xl font-bold text-gray-900">Track Your Repair</h2>
            <p className="mb-6 text-gray-600">Enter your repair ID below to check status</p>
            <a
              href="/track"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-8 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              Go to Track Page
            </a>
          </div>
        </section>

        {/* Brands Section */}
        <section className="px-4 py-12 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <h2 className="mb-8 text-center text-2xl font-bold text-gray-900 sm:text-3xl">
              We Service These Brands
            </h2>
            <div className="flex flex-wrap justify-center gap-6 sm:gap-8 md:gap-10">
              {brands.map((brand) => (
                <div
                  key={brand.name}
                  className="flex flex-col items-center gap-2 rounded-xl border border-blue-100 bg-white px-8 py-6 shadow-sm transition hover:border-blue-200 hover:shadow-md sm:px-10 sm:py-8"
                >
                  <span className="text-4xl sm:text-5xl">{brand.emoji}</span>
                  <span className="font-semibold text-gray-800">{brand.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section id="services" className="bg-gray-50 px-4 py-12 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <h2 className="mb-8 text-center text-2xl font-bold text-gray-900 sm:text-3xl">
              Our Services
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <div
                  key={service.title}
                  className="rounded-xl border border-blue-100 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md"
                >
                  <span className="text-3xl sm:text-4xl">{service.emoji}</span>
                  <h3 className="mt-3 text-lg font-semibold text-gray-900">
                    {service.title}
                  </h3>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="contact" className="border-t border-blue-100 bg-blue-600 px-4 py-10 text-white sm:py-12">
        <div className="mx-auto max-w-7xl">
          <h3 className="mb-6 text-xl font-bold">Samsung & Realme Service Center</h3>
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:gap-8">
            <div>
              <p className="text-sm font-medium text-blue-100">Address</p>
              <p className="text-white">123 Service Center Street, Your City</p>
            </div>
            <div>
              <p className="text-sm font-medium text-blue-100">Phone</p>
              <a href="tel:+911234567890" className="text-white hover:underline">
                +91 12345 67890
              </a>
            </div>
            <div>
              <p className="text-sm font-medium text-blue-100">WhatsApp</p>
              <a
                href="https://wa.me/911234567890"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-green-500 px-4 py-2 font-medium text-white transition hover:bg-green-600"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
