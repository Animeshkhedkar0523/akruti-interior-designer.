import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, MessageCircle, CheckCircle2 } from 'lucide-react';
import { BUSINESS, getWhatsAppHref } from '../data/siteData';

const PROPERTY_TYPES = ['2BHK', '3BHK', '4BHK', 'Bungalow', 'Office', 'Shop'];
const BUDGET_RANGES = [
  'Under ₹5 Lakh',
  '₹5 – ₹10 Lakh',
  '₹10 – ₹20 Lakh',
  '₹20 – ₹35 Lakh',
  '₹35 Lakh+',
];

interface ContactSectionProps {
  compactHeading?: boolean;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ compactHeading = false }) => {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    propertyType: '3BHK',
    budget: '₹10 – ₹20 Lakh',
    message: '',
    website: '', // hidden honeypot field for spam protection
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent'>('idle');

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.website.trim().length > 0) {
      setStatus('sent');
      return;
    }
    setStatus('submitting');

    // Lazy-invoke Supabase Edge Function `submit-lead` (keeps supabase-js out of homepage initial bundle)
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    if (supabaseUrl && anonKey && !supabaseUrl.includes('YOUR_PROJECT_REF')) {
      try {
        await fetch(`${supabaseUrl.replace(/\/$/, '')}/functions/v1/submit-lead`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: anonKey,
            Authorization: `Bearer ${anonKey}`,
          },
          body: JSON.stringify({
            ...form,
            sourcePage: window.location.pathname,
          }),
        });
      } catch {
        // graceful fallback to Formspree / WhatsApp handoff
      }
    }

    // Optional Formspree backup
    if (BUSINESS.formspreeEndpoint) {
      try {
        await fetch(BUSINESS.formspreeEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(form),
        });
      } catch {
        // graceful fallback to WhatsApp handoff shown below
      }
    }

    setStatus('sent');
  };

  const waSummary = `Hello Akruti Interior Designer, I am ${form.name || 'interested in a consultation'}.
Phone: ${form.phone}
Email: ${form.email}
Property: ${form.propertyType}
Budget: ${form.budget}
Details: ${form.message}`;

  return (
    <section id="contact" className="py-20 sm:py-28 bg-[var(--bg)] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        {!compactHeading && (
          <div className="max-w-2xl mb-14 space-y-4">
            <div className="flex items-center gap-3">
              <span className="accent-rule" />
              <span className="text-xs uppercase tracking-[0.24em] text-[var(--accent-text)] font-semibold">
                Begin Your Project
              </span>
            </div>
            <h2 className="font-serif-display text-4xl sm:text-5xl font-medium tracking-tight text-[var(--text)]">
              Book a Free Studio Consultation
            </h2>
            <p className="text-[var(--text-secondary)] text-sm sm:text-base leading-relaxed">
              Share a few details about your home or workspace in Surat, and Mrs. Divya Patel’s
              team will reach out to schedule a relaxed walkthrough and estimate.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 sm:p-9 shadow-[var(--shadow-card)]">
              {status === 'sent' ? (
                <div className="py-10 text-center space-y-5">
                  <div className="w-14 h-14 rounded-full bg-[var(--sage)]/20 text-[var(--sage-text)] mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="font-serif-display text-3xl font-medium text-[var(--text)]">
                    Thank you, {form.name || 'Friend'}!
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
                    Your inquiry is ready. For the fastest response from Akruti Interiors, send
                    this brief directly to us on WhatsApp or await our callback.
                  </p>
                  <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                    <a
                      href={getWhatsAppHref(waSummary)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#25D366] hover:bg-[#1ebe5d] text-white text-sm font-semibold transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Send via WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => setStatus('idle')}
                      className="px-6 py-3 rounded-lg border border-[var(--border)] text-sm font-medium text-[var(--text)] hover:border-[var(--accent)] transition-colors cursor-pointer"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Honeypot field hidden from real users */}
                  <input
                    type="text"
                    name="website"
                    value={form.website}
                    onChange={handleChange}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <label className="block space-y-1.5">
                      <span className="text-xs uppercase tracking-[0.14em] font-medium text-[var(--text-secondary)]">
                        Full Name *
                      </span>
                      <input
                        required
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="e.g. Rajesh Shah"
                        className="w-full px-4 py-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] placeholder:text-[var(--text-secondary)]/60 text-sm focus:outline-none focus:border-[var(--accent)] transition-colors"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs uppercase tracking-[0.14em] font-medium text-[var(--text-secondary)]">
                        Phone Number *
                      </span>
                      <input
                        required
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+91 98XXX XXXXX"
                        className="w-full px-4 py-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] placeholder:text-[var(--text-secondary)]/60 text-sm focus:outline-none focus:border-[var(--accent)] transition-colors"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <label className="block space-y-1.5">
                      <span className="text-xs uppercase tracking-[0.14em] font-medium text-[var(--text-secondary)]">
                        Email Address
                      </span>
                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        className="w-full px-4 py-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] placeholder:text-[var(--text-secondary)]/60 text-sm focus:outline-none focus:border-[var(--accent)] transition-colors"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs uppercase tracking-[0.14em] font-medium text-[var(--text-secondary)]">
                        Estimated Budget
                      </span>
                      <select
                        name="budget"
                        value={form.budget}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:border-[var(--accent)] transition-colors"
                      >
                        {BUDGET_RANGES.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="space-y-2">
                    <span className="block text-xs uppercase tracking-[0.14em] font-medium text-[var(--text-secondary)]">
                      Property Type
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {PROPERTY_TYPES.map((pt) => {
                        const active = form.propertyType === pt;
                        return (
                          <button
                            key={pt}
                            type="button"
                            onClick={() => setForm((p) => ({ ...p, propertyType: pt }))}
                            className={`px-4 py-2 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                              active
                                ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text)]'
                            }`}
                          >
                            {pt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="block space-y-1.5">
                    <span className="text-xs uppercase tracking-[0.14em] font-medium text-[var(--text-secondary)]">
                      Tell Us About Your Space
                    </span>
                    <textarea
                      name="message"
                      rows={4}
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Area in Surat (e.g. Vesu, Dindoli, Adajan), approximate possession date, and preferred style..."
                      className="w-full px-4 py-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] placeholder:text-[var(--text-secondary)]/60 text-sm focus:outline-none focus:border-[var(--accent)] transition-colors resize-none"
                    />
                  </label>

                  <div className="flex flex-col sm:flex-row gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-[0.14em] transition-all cursor-pointer disabled:opacity-60"
                    >
                      <Send className="w-4 h-4" />
                      {status === 'submitting' ? 'Sending...' : 'Request Free Consultation'}
                    </button>
                    <a
                      href={getWhatsAppHref(waSummary)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] bg-[var(--bg)] text-[var(--text)] text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-[#25D366]" />
                      WhatsApp Direct
                    </a>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Studio Details + Theme-Styled Google Map */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7 space-y-5">
              <h3 className="font-serif-display text-2xl font-medium text-[var(--text)]">
                Studio Information
              </h3>
              <ul className="space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-1" />
                  <div>
                    <p className="text-[var(--text)] font-medium">Studio Address</p>
                    <p className="text-[var(--text-secondary)]">
                      {BUSINESS.address}, {BUSINESS.city}
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-1" />
                  <div>
                    <p className="text-[var(--text)] font-medium">Phone &amp; WhatsApp</p>
                    <p className="text-[var(--text-secondary)]">{BUSINESS.phone}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-1" />
                  <div>
                    <p className="text-[var(--text)] font-medium">Email</p>
                    <p className="text-[var(--text-secondary)]">{BUSINESS.email}</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-1" />
                  <div>
                    <p className="text-[var(--text)] font-medium">Working Hours</p>
                    <p className="text-[var(--text-secondary)]">{BUSINESS.hours}</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-[var(--border)] overflow-hidden flex-1 min-h-[260px] relative bg-[var(--surface)] shadow-[var(--shadow-card)]">
              <iframe
                title="Akruti Interior Designer Surat Location Map"
                src={BUSINESS.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full min-h-[260px] border-0 transition-[filter] duration-500"
                style={{ filter: 'var(--map-filter)' }}
              />
              <a
                href={BUSINESS.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-3 right-3 px-3.5 py-2 rounded-lg bg-[var(--bg)]/95 border border-[var(--border)] text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)] shadow-md backdrop-blur-sm transition-colors"
              >
                Open in Google Maps →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
