import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { onIdTokenChanged, type User } from 'firebase/auth';
import { auth, completeGoogleRedirect, refreshCurrentUser } from './lib/firebase';
import type {
  PropertySize,
  QuoteBreakdown,
  QuoteInput,
  SavedQuote,
  ServiceType,
} from './types/moving';
import { KENYA_CITIES } from './lib/quoteEngine';
import { getServiceBySlug } from './data/servicesData';
import { getGeoPageBySlug } from './data/geoPagesData';
import { getBlogArticleBySlug, getBlogCategoryBySlug } from './data/blogData';
import { updatePageMeta } from './lib/seo';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { QuoteCalculator } from './components/QuoteCalculator';
import { SiteFooter } from './components/SiteFooter';

const BookingFlow = lazy(() =>
  import('./components/BookingFlow').then((m) => ({ default: m.BookingFlow }))
);
const CustomerDashboard = lazy(() =>
  import('./components/CustomerDashboard').then((m) => ({ default: m.CustomerDashboard }))
);
const AdminPortal = lazy(() =>
  import('./components/AdminPortal').then((m) => ({ default: m.AdminPortal }))
);
const ServicesPage = lazy(() =>
  import('./components/ServicesPage').then((m) => ({ default: m.ServicesPage }))
);
const PricingPage = lazy(() =>
  import('./components/PricingPage').then((m) => ({ default: m.PricingPage }))
);
const AboutPage = lazy(() =>
  import('./components/CompanyPages').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./components/CompanyPages').then((m) => ({ default: m.ContactPage }))
);
const BlogPages = lazy(() =>
  import('./components/BlogPages').then((m) => ({ default: m.BlogPages }))
);
const GeoLandingView = lazy(() =>
  import('./components/GeoLandingView').then((m) => ({ default: m.GeoLandingView }))
);

function RouteLoadingFallback() {
  return (
    <div className="min-h-[60vh] bg-slate-50 flex items-center justify-center p-8">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <div className="h-4 w-32 bg-slate-200 rounded animate-pulse" />
        <div className="h-3 w-full bg-slate-100 rounded animate-pulse" />
        <div className="h-3 w-2/3 bg-slate-100 rounded animate-pulse" />
      </div>
    </div>
  );
}

const DEFAULT_QUOTE_INPUT: QuoteInput = {
  serviceType: 'residential',
  propertySize: '2_bedroom',
  originCity: 'Nairobi',
  originArea: 'Westlands',
  destinationCity: 'Nairobi',
  destinationArea: 'Kilimani',
  originFloor: 2,
  destinationFloor: 1,
  hasElevatorOrigin: true,
  hasElevatorDest: false,
  packingTier: 'white_glove',
  storageDays: 0,
  extraServices: ['furniture_assembly'],
};

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '');
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [, setAuthRevision] = useState(0);
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );

  const [quoteInput, setQuoteInput] = useState<QuoteInput>(DEFAULT_QUOTE_INPUT);
  const [bookingSeedInput, setBookingSeedInput] = useState<QuoteInput>(DEFAULT_QUOTE_INPUT);
  const [sourceQuoteId, setSourceQuoteId] = useState<string | null>(null);
  const [sourceQuoteRef, setSourceQuoteRef] = useState<string | null>(null);
  const [highlightBookingRef, setHighlightBookingRef] = useState<string | null>(null);

  useEffect(() => {
    completeGoogleRedirect().catch(() => {
      // Redirect result handled silently; errors surface during active sign-in attempts
    });
    const unsubscribe = onIdTokenChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthRevision((r) => r + 1);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const handleRefreshAuth = useCallback(async () => {
    const refreshed = await refreshCurrentUser();
    setUser(refreshed);
    setAuthRevision((r) => r + 1);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = useCallback((rawPath: string) => {
    const clean = normalizePath(rawPath);
    if (clean === '/book') {
      setSourceQuoteId(null);
      setSourceQuoteRef(null);
    }
    if (window.location.pathname !== clean) {
      window.history.pushState({}, '', clean);
    }
    setCurrentPath(clean);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Update SEO document title, meta description, canonical URL & Schema.org JSON-LD dynamically
  useEffect(() => {
    if (currentPath === '/') {
      updatePageMeta(
        'Best Movers in Kenya (Nairobi, Mombasa, Eldoret, Kisumu, Nakuru)',
        'Rated among the best movers in Kenya serving Nairobi, Mombasa, Eldoret, Kisumu, Nakuru, Kitengela & all 47 counties. Calculate instant KES quotes, book online, and track your move.',
        '/'
      );
      return;
    }
    if (currentPath === '/services') {
      updatePageMeta(
        'Moving & Relocation Services Across Kenya',
        'Explore residential moving, corporate office relocation, furniture transportation, packing, and inter-county freight services across Nairobi, Mombasa, Eldoret, Kisumu, and Nakuru.',
        '/services',
        {
          jsonLd: {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://fachmovers.com/' },
              { '@type': 'ListItem', position: 2, name: 'Services', item: 'https://fachmovers.com/services' },
            ],
          },
        }
      );
      return;
    }
    if (currentPath.startsWith('/services/')) {
      const slug = currentPath.replace('/services/', '');
      const svc = getServiceBySlug(slug);
      if (svc) {
        updatePageMeta(svc.title, svc.summary, currentPath, {
          jsonLd: [
            {
              '@type': 'Service',
              name: svc.title,
              description: svc.description,
              provider: { '@id': 'https://fachmovers.com/#organization' },
              areaServed: { '@type': 'Country', name: 'Kenya' },
              offers: {
                '@type': 'Offer',
                price: svc.startingKes,
                priceCurrency: 'KES',
              },
            },
            {
              '@type': 'FAQPage',
              mainEntity: svc.faqs.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a },
              })),
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://fachmovers.com/' },
                { '@type': 'ListItem', position: 2, name: 'Services', item: 'https://fachmovers.com/services' },
                { '@type': 'ListItem', position: 3, name: svc.title, item: `https://fachmovers.com${currentPath}` },
              ],
            },
          ],
        });
        return;
      }
    }
    if (currentPath === '/pricing') {
      updatePageMeta(
        'Moving Prices & Transparent KES Rate Card',
        'View transparent Kenyan house and office moving rates, packing packages, and inter-county highway estimates across Nairobi, Mombasa, Eldoret, Kisumu, and Nakuru.',
        '/pricing'
      );
      return;
    }
    if (currentPath === '/quote') {
      updatePageMeta(
        'Instant Moving Quote Calculator Kenya',
        'Calculate an itemized Kenyan Shilling moving quote based on home size, highway distance, floor access, and packing level.',
        '/quote',
        {
          jsonLd: {
            '@type': 'WebApplication',
            name: 'Fach Movers Instant Moving Quote Calculator',
            url: 'https://fachmovers.com/quote',
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'All',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'KES' },
          },
        }
      );
      return;
    }
    if (currentPath === '/book') {
      updatePageMeta(
        'Book a Move Online in Kenya',
        'Reserve your moving crew, arrival window, and itemized inventory checklist online with Fach Movers.',
        '/book'
      );
      return;
    }
    if (currentPath === '/dashboard') {
      updatePageMeta(
        'Customer Dashboard & Move Tracker',
        'Track your live move status, assigned truck plate, saved quotes, and room-by-room packing checklist.',
        '/dashboard',
        { noindex: true }
      );
      return;
    }
    if (currentPath === '/admin') {
      updatePageMeta(
        'Admin Operations & Dispatch Portal',
        'Internal dispatch and booking management portal for Fach Movers & Logistics Ltd.',
        '/admin',
        { noindex: true }
      );
      return;
    }
    if (currentPath === '/about') {
      updatePageMeta(
        'About Fach Movers & Logistics Ltd',
        'Learn about our Nairobi Westlands, Embakasi, Mombasa, and Kitengela hubs, vetted crews, and enclosed fleet standards serving all 47 counties in Kenya.',
        '/about'
      );
      return;
    }
    if (currentPath === '/contact') {
      updatePageMeta(
        'Contact Our Dispatch Desk',
        'Reach Fach Movers & Logistics Ltd at +254 704 440 831 or info@fachmovers.com for site surveys and bookings across Kenya.',
        '/contact'
      );
      return;
    }
    if (currentPath === '/blog') {
      updatePageMeta(
        'Relocation Guides & Kenyan Moving Tips',
        'Read 20 practical guides covering Kenyan moving costs, Nairobi estate checklists, and Nairobi–Mombasa, Eldoret, Kisumu, and Nakuru relocations.',
        '/blog'
      );
      return;
    }
    if (currentPath.startsWith('/blog/category/')) {
      const catSlug = currentPath.replace('/blog/category/', '');
      const cat = getBlogCategoryBySlug(catSlug);
      if (cat) {
        updatePageMeta(`${cat.name} Guides`, cat.description, currentPath);
        return;
      }
    }
    if (currentPath.startsWith('/blog/')) {
      const artSlug = currentPath.replace('/blog/', '');
      const art = getBlogArticleBySlug(artSlug);
      if (art) {
        updatePageMeta(art.title, art.excerpt, currentPath, {
          jsonLd: [
            {
              '@type': 'Article',
              headline: art.title,
              description: art.excerpt,
              datePublished: art.publishedDate,
              author: { '@type': 'Organization', name: 'Fach Movers & Logistics Ltd' },
              publisher: { '@id': 'https://fachmovers.com/#organization' },
              mainEntityOfPage: `https://fachmovers.com${currentPath}`,
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://fachmovers.com/' },
                { '@type': 'ListItem', position: 2, name: 'Guides', item: 'https://fachmovers.com/blog' },
                { '@type': 'ListItem', position: 3, name: art.title, item: `https://fachmovers.com${currentPath}` },
              ],
            },
          ],
        });
        return;
      }
    }
    const geo = getGeoPageBySlug(currentPath.slice(1));
    if (geo) {
      updatePageMeta(geo.title, geo.metaDescription, currentPath, {
        jsonLd: [
          {
            '@type': 'Service',
            name: geo.title,
            description: geo.intro,
            provider: { '@id': 'https://fachmovers.com/#organization' },
            areaServed: geo.neighborhoods.map((n) => ({ '@type': 'Place', name: n })),
          },
          {
            '@type': 'FAQPage',
            mainEntity: geo.faqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://fachmovers.com/' },
              { '@type': 'ListItem', position: 2, name: geo.title, item: `https://fachmovers.com${currentPath}` },
            ],
          },
        ],
      });
    }
  }, [currentPath]);

  const handleSelectServiceAndQuote = (serviceType: ServiceType) => {
    const nextSize: PropertySize =
      serviceType === 'corporate'
        ? 'small_office'
        : serviceType === 'long_distance'
          ? '3_bedroom'
          : '2_bedroom';

    const nextDestCity =
      serviceType === 'long_distance' && quoteInput.originCity === quoteInput.destinationCity
        ? 'Mombasa'
        : quoteInput.destinationCity;

    setQuoteInput((prev) => ({
      ...prev,
      serviceType,
      propertySize: nextSize,
      destinationCity: nextDestCity,
      destinationArea: nextDestCity === 'Mombasa' ? 'Nyali' : prev.destinationArea,
    }));

    if (currentPath !== '/') {
      navigateTo('/quote');
      return;
    }

    setTimeout(() => {
      const el = document.getElementById('quote-calculator');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleProceedToBooking = (input: QuoteInput, _breakdown: QuoteBreakdown) => {
    setBookingSeedInput(input);
    setSourceQuoteId(null);
    setSourceQuoteRef(null);
    navigateTo('/book');
  };

  const handleConvertQuoteToBooking = (quote: SavedQuote) => {
    setBookingSeedInput({
      serviceType: quote.serviceType,
      propertySize: quote.propertySize,
      originCity: quote.originCity,
      originArea: quote.originArea,
      destinationCity: quote.destinationCity,
      destinationArea: quote.destinationArea,
      originFloor: quote.originFloor,
      destinationFloor: quote.destinationFloor,
      hasElevatorOrigin: quote.hasElevatorOrigin,
      hasElevatorDest: quote.hasElevatorDest,
      packingTier: quote.packingTier,
      storageDays: quote.storageDays,
      extraServices: quote.extraServices,
    });
    setSourceQuoteId(quote.id);
    setSourceQuoteRef(quote.referenceCode);
    navigateTo('/book');
  };

  const handleBookingComplete = (bookingRef: string) => {
    setHighlightBookingRef(bookingRef);
    navigateTo('/dashboard');
  };

  // Resolve active view from currentPath
  const renderMainContent = () => {
    if (currentPath === '/services') {
      return (
        <ServicesPage
          onNavigatePath={navigateTo}
          onStartQuoteForService={(svc, size) => {
            setQuoteInput((prev) => ({ ...prev, serviceType: svc, propertySize: size }));
            navigateTo('/quote');
          }}
          onBookService={(svc, size) => {
            const seeded = { ...quoteInput, serviceType: svc, propertySize: size };
            setBookingSeedInput(seeded);
            navigateTo('/book');
          }}
        />
      );
    }

    if (currentPath.startsWith('/services/')) {
      const slug = currentPath.replace('/services/', '');
      return (
        <ServicesPage
          serviceSlug={slug}
          onNavigatePath={navigateTo}
          onStartQuoteForService={(svc, size) => {
            setQuoteInput((prev) => ({ ...prev, serviceType: svc, propertySize: size }));
            navigateTo('/quote');
          }}
          onBookService={(svc, size) => {
            const seeded = { ...quoteInput, serviceType: svc, propertySize: size };
            setBookingSeedInput(seeded);
            navigateTo('/book');
          }}
        />
      );
    }

    if (currentPath === '/pricing') {
      return (
        <PricingPage
          onOpenCalculator={(size, svc, destinationCity) => {
            const matchedCity = destinationCity
              ? KENYA_CITIES.find((c) => c.name === destinationCity)
              : undefined;
            setQuoteInput((prev) => ({
              ...prev,
              propertySize: size || prev.propertySize,
              serviceType: svc || prev.serviceType,
              ...(matchedCity
                ? {
                    originCity: 'Nairobi',
                    originArea: 'Westlands',
                    destinationCity: matchedCity.name,
                    destinationArea: matchedCity.sampleAreas[0] || 'CBD',
                  }
                : {}),
            }));
            navigateTo('/quote');
          }}
          onBookDirect={(size, svc) => {
            const seeded: QuoteInput = {
              ...quoteInput,
              propertySize: size || quoteInput.propertySize,
              serviceType: svc || quoteInput.serviceType,
            };
            setBookingSeedInput(seeded);
            navigateTo('/book');
          }}
        />
      );
    }

    if (currentPath === '/quote') {
      return (
        <QuoteCalculator
          quoteInput={quoteInput}
          onChangeQuoteInput={setQuoteInput}
          user={user}
          onProceedToBooking={handleProceedToBooking}
          onOpenDashboardQuotes={() => navigateTo('/dashboard')}
        />
      );
    }

    if (currentPath === '/book') {
      return (
        <BookingFlow
          initialQuoteInput={bookingSeedInput}
          sourceQuoteId={sourceQuoteId}
          sourceQuoteRef={sourceQuoteRef}
          user={user}
          onBackToHome={() => navigateTo('/')}
          onBookingComplete={handleBookingComplete}
        />
      );
    }

    if (currentPath === '/dashboard') {
      return (
        <CustomerDashboard
          user={user}
          authReady={authReady}
          onStartNewBooking={() => {
            setBookingSeedInput(quoteInput);
            navigateTo('/book');
          }}
          onConvertQuoteToBooking={handleConvertQuoteToBooking}
          onOpenCalculator={() => navigateTo('/quote')}
          onOpenAdminPortal={() => navigateTo('/admin')}
          initialHighlightRef={highlightBookingRef}
        />
      );
    }

    if (currentPath === '/admin') {
      return (
        <AdminPortal
          user={user}
          authReady={authReady}
          onNavigatePath={navigateTo}
          onRefreshAuth={handleRefreshAuth}
        />
      );
    }

    if (currentPath === '/about') {
      return <AboutPage onNavigatePath={navigateTo} />;
    }

    if (currentPath === '/contact') {
      return <ContactPage onNavigatePath={navigateTo} />;
    }

    if (currentPath === '/blog') {
      return <BlogPages onNavigatePath={navigateTo} />;
    }

    if (currentPath.startsWith('/blog/category/')) {
      const catSlug = currentPath.replace('/blog/category/', '');
      return <BlogPages categorySlug={catSlug} onNavigatePath={navigateTo} />;
    }

    if (currentPath.startsWith('/blog/')) {
      const artSlug = currentPath.replace('/blog/', '');
      return <BlogPages articleSlug={artSlug} onNavigatePath={navigateTo} />;
    }

    const geoMatch = getGeoPageBySlug(currentPath.slice(1));
    if (geoMatch) {
      return (
        <GeoLandingView
          page={geoMatch}
          onStartQuote={(preset) => {
            setQuoteInput((prev) => ({ ...prev, ...preset }));
            navigateTo('/quote');
          }}
          onBookNow={(preset) => {
            setBookingSeedInput({ ...quoteInput, ...preset });
            navigateTo('/book');
          }}
          onNavigatePath={navigateTo}
        />
      );
    }

    return (
      <LandingPage
        quoteInput={quoteInput}
        onChangeQuoteInput={setQuoteInput}
        user={user}
        onProceedToBooking={handleProceedToBooking}
        onOpenDashboard={() => navigateTo('/dashboard')}
        onSelectServiceAndQuote={handleSelectServiceAndQuote}
        onNavigatePath={navigateTo}
      />
    );
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar
          currentPath={currentPath}
          user={user}
          onNavigatePath={navigateTo}
        />

        <div className="flex-1">
          <Suspense fallback={<RouteLoadingFallback />}>{renderMainContent()}</Suspense>
        </div>

        {currentPath !== '/dashboard' && currentPath !== '/admin' && (
          <SiteFooter onNavigatePath={navigateTo} />
        )}
      </div>
    </ErrorBoundary>
  );
}
