"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Shield,
  ArrowRight,
  Clock,
  Sparkles,
  HeartHandshake,
  GraduationCap,
  Users,
  Target,
  Trees,
  Globe2,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="bg-[#FFFDF9]">
      {/* ========================================================= */}
      {/* 1. HERO SECTION                                           */}
      {/* ========================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-orange-50/20 to-white border-b border-brand-border py-10 lg:py-16">
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-orange/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="container mx-auto px-4 sm:px-6 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left 7 cols: Headline & Narrative */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6 text-center lg:text-left">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-xs font-semibold text-brand-orange w-fit mx-auto lg:mx-0">
                  <Globe2 className="w-3.5 h-3.5" />
                  <span>Mahal Welfare Society &bull; Nangal (2011) &amp; Canada (2021)</span>
                </div>

                <div className="space-y-1.5">
                  <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-slate-900 tracking-tight leading-[1.2]">
                    Mission-3F <span className="text-brand-orange font-bold text-2xl sm:text-3xl lg:text-[34px]">(Full &bull; Face &bull; Facts)</span>
                  </h1>
                  <p className="text-sm sm:text-base lg:text-lg font-semibold text-slate-700 tracking-wide">
                    <span className="text-brand-orange">Grassroots Service</span> &bull; Global Reach &bull; Safer Roads
                  </p>
                </div>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0 font-normal">
                  Mission-3F unites Mahal Welfare Services, Nangal (est. 2011) and Mahal Welfare Society, Canada (est. 2021) to turn community compassion into lasting action worldwide. Together, we support environmental care, youth well-being, women&apos;s leadership, senior citizens, and road safety.
                </p>
              </div>

              {/* Primary Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
                <Link
                  href="/students"
                  className="btn-primary w-full sm:w-auto px-6 py-3 text-xs sm:text-sm flex items-center justify-center gap-2 font-semibold shadow-md shadow-orange-500/20"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>Register for Monthly Exam (9th, 18th, 27th)</span>
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </Link>

                <Link
                  href="/volunteer"
                  className="btn-secondary w-full sm:w-auto px-6 py-3 text-xs sm:text-sm flex items-center justify-center gap-2 font-semibold"
                >
                  <HeartHandshake className="w-4 h-4 text-brand-orange" />
                  <span>Become a Traffic Soldier</span>
                  <ArrowRight className="w-4 h-4 text-brand-orange ml-0.5" />
                </Link>
              </div>

              {/* Three Pillars: Full • Face • Facts */}
              <div className="pt-4 border-t border-slate-200">
                <div className="grid grid-cols-3 gap-2 sm:gap-4">
                  <div className="flex items-center gap-2 justify-center lg:justify-start">
                    <div className="w-8 h-8 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center text-brand-orange flex-shrink-0">
                      <Shield className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-900">Full</p>
                      <p className="text-[11px] text-slate-500">Full Helmet Safety</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 justify-center lg:justify-start">
                    <div className="w-8 h-8 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center text-brand-orange flex-shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-900">Face</p>
                      <p className="text-[11px] text-slate-500">Face &amp; Chin Guard</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 justify-center lg:justify-start">
                    <div className="w-8 h-8 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center text-brand-orange flex-shrink-0">
                      <Target className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-900">Facts</p>
                      <p className="text-[11px] text-slate-500">Real Safety Facts</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 5 cols: Official Global Launch Visual */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-md p-3 sm:p-4 space-y-3">
                <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-slate-100">
                  <Image
                    src="/images/mission-3f-global-launch.jpg"
                    alt="Mission-3F Global Chapter Launch"
                    fill
                    className="object-cover"
                    priority
                  />
                  <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-slate-800 shadow-xs flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Global Launch: Mission-3F.org</span>
                  </div>
                </div>

                <div className="p-2 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900">Mahal Welfare Society</span>
                    <span className="font-semibold text-brand-orange">Est. 2011 &amp; 2021</span>
                  </div>
                  <p className="text-xs text-slate-500 leading-normal">
                    Grassroots teams in Nangal, Punjab and diaspora champions in Canada driving road safety, clean environments, and youth leadership.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 2. PAGE NAVIGATION BUTTONS HUB                             */}
      {/* ========================================================= */}
      <section className="py-14 sm:py-20 bg-white border-b border-slate-200">
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl space-y-10">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-orange-50 text-brand-orange border border-orange-200">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Explore The Platform</span>
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Quick Navigation to All Pages
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Select any section below to access dedicated programs, student assessments, volunteer registrations, and community initiatives.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* 1. About Us */}
            <Link
              href="/about"
              className="group p-6 rounded-2xl bg-slate-50/80 hover:bg-white border-2 border-slate-200 hover:border-brand-orange shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4 hover:-translate-y-1"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-orange-100 text-brand-orange flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Users className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Nangal &bull; Canada
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-orange transition-colors">
                    About Us
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Learn about Mahal Welfare Services (2011) and Mahal Welfare Society (2021).
                  </p>
                </div>
              </div>
              <div className="pt-2 flex items-center gap-1.5 text-xs font-bold text-brand-orange">
                <span>View About Page</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* 2. Mission-3F */}
            <Link
              href="/mission-3f"
              className="group p-6 rounded-2xl bg-orange-50/40 hover:bg-white border-2 border-orange-200 hover:border-brand-orange shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4 hover:-translate-y-1"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-brand-orange text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs">
                  <Shield className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-brand-orange uppercase tracking-wider">
                    Full &bull; Face &bull; Facts
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-orange transition-colors">
                    Mission-3F
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    The 3 Core Pillars: Full helmet protection, Face/chin safety, and road facts.
                  </p>
                </div>
              </div>
              <div className="pt-2 flex items-center gap-1.5 text-xs font-bold text-brand-orange">
                <span>Explore Mission-3F</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* 3. Students Exam */}
            <Link
              href="/students"
              className="group p-6 rounded-2xl bg-amber-50/40 hover:bg-white border-2 border-amber-200 hover:border-amber-500 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4 hover:-translate-y-1"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-amber-500 text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
                    Top 10 Win ISI Helmet
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-amber-600 transition-colors">
                    Students Exam
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Watch training video, enroll &amp; take monthly online test (9th, 18th, 27th @ 5 PM IST).
                  </p>
                </div>
              </div>
              <div className="pt-2 flex items-center gap-1.5 text-xs font-bold text-amber-600">
                <span>Student Portal</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* 4. Traffic Soldier / Volunteer */}
            <Link
              href="/volunteer"
              className="group p-6 rounded-2xl bg-orange-50/60 hover:bg-white border-2 border-orange-300 hover:border-brand-orange shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4 hover:-translate-y-1"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-[#FF8A00] to-[#FF6A00] text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-brand-orange uppercase tracking-wider">
                    Free Volunteer Kit
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-brand-orange transition-colors">
                    Traffic Soldier
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Volunteer &amp; receive free cap, T-shirt, tracksuit, shoes, and jacket.
                  </p>
                </div>
              </div>
              <div className="pt-2 flex items-center gap-1.5 text-xs font-bold text-brand-orange">
                <span>Join as Soldier</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* 5. Initiatives Gallery */}
            <Link
              href="/gallery"
              className="group p-6 rounded-2xl bg-emerald-50/40 hover:bg-white border-2 border-emerald-200 hover:border-emerald-500 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4 hover:-translate-y-1"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs">
                  <Trees className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                    Photo &bull; Video
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
                    Gallery
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    View Ek Rukh 100 Sukh, Plastic-Free, Buzurgan Di Fauj &amp; Nari Shakti drives.
                  </p>
                </div>
              </div>
              <div className="pt-2 flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                <span>View Gallery</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* 6. Events & Assessment Schedule */}
            <Link
              href="/events"
              className="group p-6 rounded-2xl bg-purple-50/40 hover:bg-white border-2 border-purple-200 hover:border-purple-500 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4 hover:-translate-y-1"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs">
                  <Clock className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-purple-700 uppercase tracking-wider">
                    9th &bull; 18th &bull; 27th @ 5 PM IST
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-purple-600 transition-colors">
                    Events
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Monthly road safety assessments schedule, webinar dates &amp; elder meets.
                  </p>
                </div>
              </div>
              <div className="pt-2 flex items-center gap-1.5 text-xs font-bold text-purple-600">
                <span>Check Events</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* 7. Contact Us */}
            <Link
              href="/contact"
              className="group p-6 rounded-2xl bg-slate-50/80 hover:bg-white border-2 border-slate-200 hover:border-slate-800 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4 hover:-translate-y-1 sm:col-span-2 lg:col-span-2"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-slate-800 text-white flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs">
                  <Globe2 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    India &bull; Canada
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-slate-800 transition-colors">
                    Contact Us
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Get in touch with Nangal HQ or Vancouver chapter for inquiries, questions, and community support.
                  </p>
                </div>
              </div>
              <div className="pt-2 flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <span>Reach Out</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* 3. FREQUENTLY ASKED QUESTIONS (AEO & GEO CLARITY)         */}
      {/* ========================================================= */}
      <section className="py-14 sm:py-16 bg-[#FFFDF9]" aria-labelledby="faq-heading">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: "What does Mission-3F stand for?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Mission-3F stands for Full, Face, and Facts — promoting ISI-certified full-face helmets, facial and chin-bar protection, and evidence-based road safety discipline led by Mahal Welfare Society (Nangal Est. 2011 & Canada Est. 2021).",
                  },
                },
                {
                  "@type": "Question",
                  name: "When does the Mission-3F Monthly Road Safety Exam take place?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "The Mission-3F Digital Road Safety Examination is conducted on the 9th, 18th, and 27th of every month at 5:00 PM IST. The 30-MCQ online test lasts 20 minutes, and registered candidates receive a personal exam link by email that opens at 5:00 PM IST on their chosen batch date.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Who can register for the Mission-3F Student Examination?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Anyone from Class 6th to Class 12th, College/Undergraduate, Graduate, Post-Graduate & Above, or Non-Graduate learners can register directly without needing a school partnership.",
                  },
                },
                {
                  "@type": "Question",
                  name: "What prize do Top 10 winners receive in each batch?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "The Top 10 highest-scoring candidates in every 9th, 18th, and 27th batch win an official Mission-3F ISI Certified Road Safety Helmet shipped free to their registered delivery address.",
                  },
                },
              ],
            }),
          }}
        />
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-orange">
              Quick Answers
            </span>
            <h2 id="faq-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Frequently Asked Questions about Mission-3F
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left">
            <article className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2 shadow-xs">
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                What does Mission-3F (Full &bull; Face &bull; Facts) mean?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                <strong>Full</strong> promotes full-head ISI-certified (IS 4151) helmets; <strong>Face</strong> highlights chin and facial protection against over 34% of impact forces; <strong>Facts</strong> replaces road myths with scientific traffic safety rules.
              </p>
            </article>

            <article className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2 shadow-xs">
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                When does the monthly exam link open?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Examinations run strictly on the <strong>9th, 18th, and 27th of every month at 5:00 PM IST</strong>. After registration and watching the orientation video, your personal exam link unlocks automatically at 5:00 PM IST on your chosen date.
              </p>
            </article>

            <article className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2 shadow-xs">
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                Who is eligible and what do Top 10 winners get?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Learners from <strong>Class 6th to College, Graduates, and Non-Graduates</strong> are welcome. Each batch&apos;s Top 10 scorers win a free certified <strong>Mission-3F ISI Safety Helmet</strong> shipped to their home address.
              </p>
            </article>

            <article className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2 shadow-xs">
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                How do Traffic Soldier volunteers participate?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                <strong>Students, Working Professionals, and Citizens</strong> can join our volunteer force. Selected Traffic Soldiers receive a safety gear kit (Cap, T-shirt, Tracksuit, Shoes, and Jacket) and official certification.
              </p>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
