/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Compass,
  Globe2,
  Mail,
  MapPin,
  Phone,
  Rocket,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Zap,
  CreditCard,
} from 'lucide-react';
import type { Branding, Project, Service, Subscription, Testimonial } from './types';
import AdminDashboard from './components/AdminDashboard';
import MpesaPaymentModal from './components/MpesaPaymentModal';

const fallbackServices: Service[] = [
  {
    id: 'websites',
    title: 'Website Development',
    category: 'Web',
    description: 'Modern business websites, landing pages, and company portals designed to impress and convert.',
    price: 65000,
    billing: 'one-time',
    icon: 'Globe2',
    features: ['Responsive design', 'SEO-ready pages', 'Fast deployment'],
  },
  {
    id: 'backend',
    title: 'Backend Systems',
    category: 'Backend',
    description: 'Reliable APIs, database architecture, and business logic for scalable digital products.',
    price: 110000,
    billing: 'monthly',
    icon: 'Rocket',
    features: ['REST APIs', 'Database design', 'Automation workflows'],
  },
  {
    id: 'frontend',
    title: 'Frontend Applications',
    category: 'Frontend',
    description: 'Interactive dashboards, customer portals, and sleek user interfaces for modern teams.',
    price: 90000,
    billing: 'monthly',
    icon: 'Compass',
    features: ['React interfaces', 'Admin panels', 'User-friendly UX'],
  },
  {
    id: 'pos',
    title: 'POS & Business Systems',
    category: 'POS',
    description: 'Point-of-sale systems and business operations tools tailored for retail and service companies.',
    price: 140000,
    billing: 'one-time',
    icon: 'ShieldCheck',
    features: ['POS workflows', 'Inventory control', 'Sales reporting'],
  },
];

const fallbackProjects: Project[] = [
  {
    id: 'project-1',
    title: 'Northstar Finance',
    description: 'A modern financial operations platform for SMEs with mobile-first customer journeys.',
    category: 'Web App',
    tags: ['React', 'Fintech', 'Analytics'],
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=80',
    link: '#contact',
  },
  {
    id: 'project-2',
    title: 'Sage Healthcare',
    description: 'A secure patient engagement experience that reduced appointment drop-offs significantly.',
    category: 'Product',
    tags: ['Healthcare', 'Accessibility', 'UX'],
    image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80',
    link: '#contact',
  },
];

const fallbackTestimonials: Testimonial[] = [
  {
    id: 'testimonial-1',
    name: 'Amina Otieno',
    role: 'COO',
    company: 'Northstar Capital',
    comment: 'They transformed our web presence into a growth engine in just a few weeks.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 'testimonial-2',
    name: 'James Kariuki',
    role: 'Founder',
    company: 'Sage Health',
    comment: 'Clear process, sharp thinking, and a team that feels like part of ours.',
    rating: 5,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
  },
];

export default function App() {
  const [branding, setBranding] = useState<Branding>({
    name: 'Infinity Hub Tech Solutions',
    logo: 'Globe2',
    slogan: 'We build websites, backend systems, frontend apps, POS solutions, and full digital platforms',
    email: 'hello@infinityhubtech.com',
    phone: '+254 700 000 000',
    address: 'Nairobi, Kenya',
  });

  const [services, setServices] = useState<Service[]>(fallbackServices);
  const [projects, setProjects] = useState<Project[]>(fallbackProjects);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(fallbackTestimonials);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [selectedServiceForPayment, setSelectedServiceForPayment] = useState<Service | null>(null);
  const [lastCompletedSubscription, setLastCompletedSubscription] = useState<Subscription | null>(null);

  useEffect(() => {
    const loadBrandingAndContent = async () => {
      try {
        const [brandRes, srvRes, projRes, testRes] = await Promise.all([
          fetch('/api/branding'),
          fetch('/api/services'),
          fetch('/api/portfolio'),
          fetch('/api/testimonials'),
        ]);

        if (brandRes.ok) {
          const nextBranding = await brandRes.json();
          setBranding(nextBranding);
        }
        if (srvRes.ok) {
          const nextServices = await srvRes.json();
          if (nextServices?.length) setServices(nextServices);
        }
        if (projRes.ok) {
          const nextProjects = await projRes.json();
          if (nextProjects?.length) setProjects(nextProjects);
        }
        if (testRes.ok) {
          const nextTestimonials = await testRes.json();
          if (nextTestimonials?.length) setTestimonials(nextTestimonials);
        }
      } catch (err) {
        console.error('Failed to load profile content:', err);
      }
    };

    loadBrandingAndContent();
  }, []);

  const highlights = [
    { icon: Users, label: 'Clients served', value: '120+' },
    { icon: TrendingUp, label: 'Growth uplift', value: '3.4x' },
    { icon: ShieldCheck, label: 'Uptime standard', value: '99.9%' },
  ];

  const processSteps = [
    {
      title: 'Discover',
      text: 'We listen closely, define the audience, and map the business goals.',
    },
    {
      title: 'Design',
      text: 'We shape a crisp, conversion-focused experience with clear messaging.',
    },
    {
      title: 'Deliver',
      text: 'We build and launch with measurable results and a sustainable roadmap.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 antialiased overflow-x-hidden selection:bg-indigo-500/20 selection:text-indigo-300">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.18),_transparent_32%),radial-gradient(circle_at_80%_0%,_rgba(16,185,129,0.14),_transparent_24%)]" />
      <div className="absolute top-0 left-0 w-full h-[480px] bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-10 pointer-events-none -z-10" />

      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 sm:px-8">
          <a href="#hero" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20">
              {branding.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-white">{branding.name}</p>
              <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-emerald-400">Trusted growth partner</p>
            </div>
          </a>

          <nav className="hidden items-center gap-7 text-xs font-semibold uppercase tracking-[0.25em] text-slate-400 md:flex">
            <a href="#about" className="transition hover:text-white">About</a>
            <a href="#services" className="transition hover:text-white">Services</a>
            <a href="#work" className="transition hover:text-white">Work</a>
            <a href="#contact" className="transition hover:text-white">Contact</a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAdminModal(true)}
              className="rounded-full border border-slate-700/50 px-3 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
            >
              Admin
            </button>
            <a
              href="#contact"
              className="rounded-full border border-indigo-500/50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-indigo-300 transition hover:bg-indigo-500 hover:text-white"
            >
              Book a Call
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-24 px-6 py-12 sm:px-8 lg:py-16">
        <section id="hero" className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-8"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Digital agency for modern brands
            </div>

            <div className="space-y-5">
              <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
                {branding.slogan}
              </h1>
              <p className="max-w-2xl text-base leading-8 text-slate-400 sm:text-lg">
                We help businesses grow with modern websites, reliable backend systems, smooth frontend experiences, and smart POS solutions that make daily operations easier.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href="#services"
                className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold uppercase tracking-[0.25em] text-white transition hover:bg-indigo-500"
              >
                Explore Services
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#work"
                className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/70 px-6 py-3 text-sm font-semibold uppercase tracking-[0.25em] text-slate-300 transition hover:border-slate-700 hover:text-white"
              >
                View Our Work
              </a>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                    <div className="mb-3 inline-flex rounded-full bg-indigo-500/10 p-2 text-indigo-300">
                      <Icon className="h-4 w-4" />
                    </div>
                    <p className="text-xl font-semibold text-white">{item.value}</p>
                    <p className="mt-1 text-sm text-slate-500">{item.label}</p>
                  </div>
                );
              })}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.45 }}
            className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl shadow-slate-950/40"
          >
            <div className="mb-6 flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-slate-500">Company profile</p>
                <p className="text-lg font-semibold text-white">A modern studio built for impact</p>
              </div>
              <div className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-emerald-300">
                Available now
              </div>
            </div>

            <div className="space-y-4">
              {[
                'Custom websites and business portals',
                'Scalable backend systems and APIs',
                'Admin dashboards that update the public site automatically',
              ].map((item) => (
                <div key={item} className="flex items-start gap-3 rounded-2xl border border-slate-800/70 bg-slate-950/60 p-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-indigo-400" />
                  <p className="text-sm text-slate-300">{item}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-indigo-500/20 bg-indigo-500/10 p-4">
              <p className="text-sm font-semibold text-white">Need a partner who makes strategy feel actionable?</p>
              <p className="mt-2 text-sm text-slate-300">We help companies turn ambitious ideas into polished, customer-ready experiences with full support from planning to launch.</p>
            </div>
          </motion.div>
        </section>

        <section id="about" className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="space-y-4">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-300">About us</p>
              <h2 className="text-3xl font-semibold text-white sm:text-4xl">We combine strategy, design, and engineering into one reliable delivery team.</h2>
              <p className="text-base leading-8 text-slate-400">
                {branding.name} partners with startups, growing businesses, and established organizations to build websites, APIs, customer-facing apps, POS systems, and admin dashboards that truly work.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                title: 'Insight-led work',
                text: 'Every engagement starts with audience, market, and business context.',
                icon: Compass,
              },
              {
                title: 'Fast-moving delivery',
                text: 'We stay focused on momentum, clarity, and long-term maintainability.',
                icon: Zap,
              },
              {
                title: 'Trusted collaboration',
                text: 'We become a calm, dependable partner through the full delivery cycle.',
                icon: Users,
              },
              {
                title: 'Measured impact',
                text: 'We track what matters most so your team can make smart decisions.',
                icon: BarChart3,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
                  <div className="mb-3 inline-flex rounded-full bg-slate-800 p-2 text-indigo-300">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-400">{item.text}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section id="services" className="space-y-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-300">Services</p>
              <h2 className="text-3xl font-semibold text-white sm:text-4xl">Solutions for every digital need.</h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-slate-400">
              From custom websites and frontend apps to backend systems, POS software, and admin dashboards, we help teams move with confidence.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => (
              <div key={service.id} className="flex h-full flex-col rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-300">
                  {service.icon ? <span className="text-lg">{service.icon}</span> : <Briefcase className="h-5 w-5" />}
                </div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-slate-500">{service.category}</p>
                <h3 className="mt-2 text-xl font-semibold text-white">{service.title}</h3>
                <div className="my-4 flex items-baseline gap-2 border-b border-slate-800 pb-3">
                  <p className="text-2xl font-bold text-indigo-400">KES {service.price.toLocaleString()}</p>
                  <p className="text-xs text-slate-400">/ {service.billing === 'monthly' ? 'month' : 'one-time'}</p>
                </div>

                <p className="flex-1 text-sm leading-7 text-slate-400">{service.description}</p>
                <ul className="mt-5 space-y-2 mb-6">
                  {service.features?.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-slate-300">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-400" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => setSelectedServiceForPayment(service)}
                  className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 text-sm uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CreditCard className="w-4 h-4" />
                  Subscribe Now
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-8 rounded-3xl border border-slate-800 bg-slate-900/70 p-8 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-300">How we work</p>
            <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">A simple process that keeps momentum high.</h2>
            <p className="mt-4 max-w-2xl text-base leading-8 text-slate-400">
              We keep strategy practical and delivery transparent so your team always knows what comes next.
            </p>
          </div>

          <div className="space-y-4">
            {processSteps.map((step, index) => (
              <div key={step.title} className="flex gap-4 rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-indigo-500/10 text-sm font-semibold text-indigo-300">
                  0{index + 1}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">{step.title}</h3>
                  <p className="mt-1 text-sm leading-7 text-slate-400">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="work" className="space-y-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-300">Selected work</p>
              <h2 className="text-3xl font-semibold text-white sm:text-4xl">Recent engagements with measurable impact.</h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-slate-400">We focus on experiences that strengthen trust, improve clarity, and support long-term growth.</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {projects.map((project) => (
              <div key={project.id} className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/70">
                <img src={project.image} alt={project.title} className="h-56 w-full object-cover" />
                <div className="p-6">
                  <div className="mb-3 flex flex-wrap gap-2">
                    {project.tags?.slice(0, 3).map((tag) => (
                      <span key={tag} className="rounded-full border border-slate-800 bg-slate-950/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-400">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h3 className="text-xl font-semibold text-white">{project.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-400">{project.description}</p>
                  <a href={project.link} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.25em] text-indigo-300 transition hover:text-white">
                    See the story
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="testimonials" className="space-y-8">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-300">Testimonials</p>
            <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">Trusted by leadership teams across industries.</h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {testimonials.map((testimonial) => (
              <div key={testimonial.id} className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
                <div className="flex gap-1 text-indigo-400">
                  {Array.from({ length: testimonial.rating }).map((_, index) => (
                    <Star key={index} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-4 text-lg leading-8 text-slate-300">“{testimonial.comment}”</p>
                <div className="mt-6 flex items-center gap-3">
                  <img src={testimonial.avatar} alt={testimonial.name} className="h-12 w-12 rounded-full object-cover" />
                  <div>
                    <p className="font-semibold text-white">{testimonial.name}</p>
                    <p className="text-sm text-slate-500">{testimonial.role} · {testimonial.company}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/60 p-8 lg:p-10">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="space-y-5">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-300">Let’s talk</p>
              <h2 className="text-3xl font-semibold text-white sm:text-4xl">Ready to build something powerful?</h2>
              <p className="max-w-xl text-base leading-8 text-slate-400">
                Share your goals and we will shape a thoughtful plan for your next project. We also support admin dashboards where services can be added and instantly appear on the public site.
              </p>
              <div className="space-y-3 text-sm text-slate-300">
                <a href={`mailto:${branding.email}`} className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-3 transition hover:border-slate-700">
                  <Mail className="h-4 w-4 text-indigo-300" />
                  {branding.email}
                </a>
                <a href={`tel:${branding.phone}`} className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-3 transition hover:border-slate-700">
                  <Phone className="h-4 w-4 text-indigo-300" />
                  {branding.phone}
                </a>
                <div className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-3">
                  <MapPin className="h-4 w-4 text-indigo-300" />
                  {branding.address}
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-6">
              <h3 className="text-lg font-semibold text-white">Tell us about your next project</h3>
              <p className="mt-2 text-sm leading-7 text-slate-400">We will help you turn your ambition into a clear plan and a polished experience.</p>
              <div className="mt-6 space-y-4">
                <input className="w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white outline-none ring-0 placeholder:text-slate-500" placeholder="Your name" />
                <input className="w-full rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white outline-none ring-0 placeholder:text-slate-500" placeholder="Work email" />
                <textarea rows={4} className="w-full resize-none rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white outline-none ring-0 placeholder:text-slate-500" placeholder="Tell us about your goals, timeline, and challenges." />
                <button className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-3 text-sm font-semibold uppercase tracking-[0.25em] text-white transition hover:bg-indigo-500">
                  Send Inquiry
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 bg-slate-950/90">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© 2026 {branding.name}. Crafted for ambitious brands.</p>
          <div className="flex gap-4">
            <a href="#services" className="transition hover:text-white">Services</a>
            <a href="#work" className="transition hover:text-white">Work</a>
            <a href="#contact" className="transition hover:text-white">Contact</a>
          </div>
        </div>
      </footer>

      {showAdminModal && (
        <AdminDashboard 
          onClose={() => setShowAdminModal(false)}
          onRefreshBranding={() => {
            // Reload branding after updates
            fetch('/api/branding')
              .then(res => res.json())
              .then(data => setBranding(data))
              .catch(err => console.error('Failed to refresh branding:', err));
          }}
        />
      )}

      {selectedServiceForPayment && (
        <MpesaPaymentModal
          service={selectedServiceForPayment}
          onClose={() => setSelectedServiceForPayment(null)}
          onSuccess={() => setSelectedServiceForPayment(null)}
        />
      )}
    </div>
  );
}
