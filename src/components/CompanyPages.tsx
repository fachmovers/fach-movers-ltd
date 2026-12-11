import { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { HUB_DETAILS } from '../lib/quoteEngine';

export function AboutPage({
  onNavigatePath,
}: {
  onNavigatePath: (path: string) => void;
}) {
  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#B45309] mb-2">
                About Fach Movers & Logistics Ltd
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                Disciplined relocation logistics built in Kenya
              </h1>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                Founded to replace informal truck hiring with engineered moving standards, Fach Movers & Logistics Ltd operates permanent regional hubs in Nairobi (Westlands & Embakasi), Mombasa, and Kitengela. Every relocation combines vetted full-time crews, hydraulic-tailgate enclosed trucks, quilted blanket wrapping, and digital booking transparency.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigatePath('/quote')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] cursor-pointer"
              >
                Calculate Instant Quote
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigatePath('/contact')}
                className="px-5 py-3 text-sm font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-white cursor-pointer"
              >
                Contact Our Dispatch Desk
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-xl overflow-hidden border border-slate-200 min-h-[320px]">
            <img
              src="/assets/web/crew-checklist.webp"
              alt="Fach Movers uniformed crew lead conducting a pre-move inventory check with clients"
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top lg:h-full"
            />
          </div>
        </div>

        {/* Operating Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              code: '01',
              title: 'Vetted Permanent Crews',
              body: 'Our packers, carpenters, and drivers are trained permanent staff in clean uniforms—never random roadside day laborers.',
            },
            {
              code: '02',
              title: 'Enclosed Weather-Tight Fleet',
              body: 'From 3-Ton urban canters to 10-Ton tandem box trucks, every bay features rain seals, E-track strapping rails, and hydraulic lifts.',
            },
            {
              code: '03',
              title: 'Documented Transit Protection',
              body: 'Every booking includes standard goods-in-transit indemnity with optional up-to-KES 3M comprehensive cover and digital inventory logging.',
            },
          ].map((pillar) => (
            <div key={pillar.code} className="bg-white border border-slate-200 rounded-xl p-6">
              <span className="font-mono text-xs font-semibold text-[#B45309]">{pillar.code}</span>
              <h2 className="mt-2 font-display text-xl font-bold text-slate-900">
                {pillar.title}
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{pillar.body}</p>
            </div>
          ))}
        </div>

        {/* Field Operations Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <figure className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="aspect-[16/10] w-full overflow-hidden border-b border-slate-200">
              <img
                src="/assets/web/street-dispatch.webp"
                alt="Fach Movers high-visibility field crew loading wrapped household items into an enclosed truck"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <figcaption className="p-4 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">Active Street & Apartment Dispatch</span>
              <span className="mx-2 text-slate-400">·</span>
              High-visibility crews loading wrapped mattresses and double-walled cartons directly at apartment gates.
            </figcaption>
          </figure>
          <figure className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="aspect-[16/10] w-full overflow-hidden border-b border-slate-200">
              <img
                src="/assets/web/residential-wrap.webp"
                alt="Fach Movers white-glove crew stretch-wrapping living room upholstery"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <figcaption className="p-4 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">White-Glove Interior Wrapping</span>
              <span className="mx-2 text-slate-400">·</span>
              Multi-layer stretch film and quilted blankets applied inside your living space before lifting.
            </figcaption>
          </figure>
        </div>

        {/* Regional Offices */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-6">
            Physical Kenyan Branch Offices & Yards
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HUB_DETAILS.map((hub) => (
              <div key={hub.name} className="border border-slate-200 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-slate-900">{hub.name}</h3>
                <p className="mt-1 text-xs text-slate-600">{hub.address}</p>
                <p className="mt-2 text-xs text-slate-500">{hub.coverage}</p>
                <p className="mt-2 text-[11px] font-mono tabular-nums text-slate-700">
                  {hub.dispatchHours}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactPage({
  onNavigatePath,
}: {
  onNavigatePath: (path: string) => void;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+254 ');
  const [email, setEmail] = useState('');
  const [hub, setHub] = useState('Nairobi Westlands');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || phone.trim().length < 7) return;
    setSubmitted(true);
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Info */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#B45309] mb-2">
              Dispatch & Survey Desk
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              Talk to a Fach Movers Coordinator
            </h1>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              Reach our Nairobi, Mombasa, or Kitengela dispatch teams directly for custom corporate tenders, site visits, or immediate move assistance.
            </p>
          </div>

          <div className="bg-[#0B1426] text-white rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-[#FFB400] shrink-0" />
              <div>
                <div className="text-xs text-slate-300">24/7 Helpline & WhatsApp</div>
                <div className="text-base font-mono tabular-nums font-semibold">
                  +254 704 440 831
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-[#FFB400] shrink-0" />
              <div>
                <div className="text-xs text-slate-300">Official Dispatch Email</div>
                <div className="text-sm font-medium">info@fachmovers.com</div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {HUB_DETAILS.map((h) => (
              <div key={h.name} className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">{h.name}</h2>
                    <p className="text-xs text-slate-600">{h.address}</p>
                    <p className="mt-1 text-[11px] font-mono tabular-nums text-slate-500">
                      {h.dispatchHours}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Form */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-10 self-start">
          {submitted ? (
            <div className="py-8 space-y-4">
              <div className="flex items-center gap-2.5 text-emerald-700">
                <CheckCircle2 className="w-6 h-6" />
                <span className="text-xs font-semibold">Inquiry Logged · {hub}</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Thank you, {name}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Our {hub} coordinator will reach out on <span className="font-mono">{phone}</span> shortly. Want an instant rate right now? Try our online calculator or reserve your slot directly.
              </p>
              <div className="pt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigatePath('/quote')}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] cursor-pointer"
                >
                  Calculate Instant Quote
                </button>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Request a Site Survey or Callback
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  For corporate tenders, multi-truck villas, or specialised rigging inquiries.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block text-xs font-semibold text-slate-700">
                  Full Name
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name or company"
                    className="mt-1.5 block w-full h-11 px-3 border border-slate-300 rounded-lg text-sm"
                  />
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Phone / WhatsApp
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+254 712 345 678"
                    className="mt-1.5 block w-full h-11 px-3 border border-slate-300 rounded-lg text-sm font-mono"
                  />
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Email Address
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.co.ke"
                    className="mt-1.5 block w-full h-11 px-3 border border-slate-300 rounded-lg text-sm"
                  />
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Nearest Hub
                  <select
                    value={hub}
                    onChange={(e) => setHub(e.target.value)}
                    className="mt-1.5 block w-full h-11 px-3 bg-white border border-slate-300 rounded-lg text-sm"
                  >
                    {HUB_DETAILS.map((h) => (
                      <option key={h.name} value={h.name}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block text-xs font-semibold text-slate-700">
                Move Route, Date & Requirements
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share origin, destination, home/office size, and preferred moving date..."
                  className="mt-1.5 block w-full p-3 border border-slate-300 rounded-lg text-sm"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  Response within 30 minutes during dispatch hours
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 text-sm font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] cursor-pointer"
                >
                  Submit Inquiry
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
