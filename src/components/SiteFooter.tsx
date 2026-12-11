interface SiteFooterProps {
  onNavigatePath: (path: string) => void;
}

export function SiteFooter({ onNavigatePath }: SiteFooterProps) {
  const linkClass =
    'text-xs text-slate-600 hover:text-slate-900 transition-colors text-left cursor-pointer inline-block';

  const navAnchor = (path: string, label: string) => (
    <a
      href={path}
      onClick={(e) => {
        e.preventDefault();
        onNavigatePath(path);
      }}
      className={linkClass}
    >
      {label}
    </a>
  );

  return (
    <footer className="border-t border-slate-200 bg-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-3">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePath('/');
              }}
              aria-label="Fach Movers & Logistics Ltd Home"
              className="inline-flex items-center cursor-pointer"
            >
              <img
                src="/assets/web/fach-logo.webp"
                alt="Fach Movers & Logistics Ltd"
                width={200}
                height={100}
                loading="lazy"
                decoding="async"
                className="h-14 w-auto object-contain"
              />
            </a>
            <p className="text-xs text-slate-600 leading-relaxed max-w-sm">
              Licensed Kenyan residential, corporate, and long-distance moving carrier operating hydraulic-tailgate enclosed trucks across Nairobi, Mombasa, Eldoret, Kisumu, Nakuru, Kitengela, and all 47 counties.
            </p>
            <div className="pt-2 text-xs text-[#102A5C] font-semibold space-y-1 font-mono tabular-nums">
              <div>+254 704 440 831</div>
              <div className="font-sans text-slate-700 font-medium">info@fachmovers.com</div>
            </div>
          </div>

          {/* Core Pages */}
          <div className="lg:col-span-2 space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-900">Company</h3>
            <ul className="space-y-2">
              <li>{navAnchor('/about', 'About Fach Movers')}</li>
              <li>{navAnchor('/pricing', 'Pricing & Rate Card')}</li>
              <li>{navAnchor('/quote', 'Instant Quote Calculator')}</li>
              <li>{navAnchor('/book', 'Book a Move')}</li>
              <li>{navAnchor('/contact', 'Contact & Offices')}</li>
              <li>{navAnchor('/blog', 'Relocation Guides')}</li>
              <li>{navAnchor('/admin', 'Admin Login / Portal')}</li>
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-900">Moving Divisions</h3>
            <ul className="space-y-2">
              <li>{navAnchor('/services', 'All Moving Services')}</li>
              <li>{navAnchor('/services/residential-moving', 'Residential Moving')}</li>
              <li>{navAnchor('/services/office-corporate-relocation', 'Office & Corporate Relocation')}</li>
              <li>{navAnchor('/services/long-distance-relocation', 'Long-Distance Relocation')}</li>
              <li>{navAnchor('/services/furniture-removal-transportation', 'Furniture Transportation')}</li>
              <li>{navAnchor('/services/packing-unpacking', 'Packing & Unpacking')}</li>
              <li>{navAnchor('/services/specialised-moving-solutions', 'Specialised Rigging & Storage')}</li>
            </ul>
          </div>

          {/* Regional Hubs & Cities */}
          <div className="lg:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-900">Kenyan Cities & Corridors</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              <li>{navAnchor('/best-movers-in-kenya', 'Best Movers in Kenya')}</li>
              <li>{navAnchor('/movers-in-nairobi', 'Movers in Nairobi')}</li>
              <li>{navAnchor('/movers-in-mombasa', 'Movers in Mombasa')}</li>
              <li>{navAnchor('/movers-in-eldoret', 'Movers in Eldoret')}</li>
              <li>{navAnchor('/movers-in-kisumu', 'Movers in Kisumu')}</li>
              <li>{navAnchor('/movers-in-nakuru', 'Movers in Nakuru')}</li>
              <li>{navAnchor('/movers-in-kitengela', 'Movers in Kitengela')}</li>
              <li>{navAnchor('/movers-in-thika', 'Movers in Thika & Ruiru')}</li>
              <li>{navAnchor('/movers-in-nanyuki', 'Movers in Nanyuki & Nyeri')}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <span>
            Nairobi · Mombasa · Eldoret · Kisumu · Nakuru · Kitengela · Thika · Nanyuki · Naivasha · Machakos · Kilifi
          </span>
          <span>© {new Date().getFullYear()} Fach Movers & Logistics Ltd</span>
        </div>
      </div>
    </footer>
  );
}
