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
  Trees,
  Globe2,
  Calendar,
  Award,
  BookOpen,
  Heart,
  Gift,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="bg-[#FFFDF9]">
      {/* ========================================================= */}
      {/* 1. HERO SECTION: HIGHWAY HELMET BACKDROP + SPLIT CARDS    */}
      {/* ========================================================= */}
      <section className="relative overflow-hidden border-b border-brand-border">
        {/* Full-bleed Highway & Glossy Black Helmet Backdrop (Desktop & Tablet) */}
        <div className="relative min-h-[540px] lg:min-h-[560px] flex items-center py-10 lg:py-12">
          <Image
            src="/images/hero-helmet-highway.jpg"
            alt="Mission-3F Official ISI Full-Face Helmet on Open Highway"
            fill
            className="object-cover object-[58%_65%] hidden lg:block"
            priority
          />
          {/* Left-side soft cream fade so left exam text reads cleanly while center helmet stays sharp */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#FFFDF9] via-orange-50/40 to-amber-50/40 lg:bg-gradient-to-r lg:from-[#FFFDF9]/98 lg:via-[#FFFDF9]/75 lg:to-transparent pointer-events-none" />

          <div className="container mx-auto px-4 sm:px-6 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-3 items-center">
              {/* LEFT 5 COLS: Dedicated Exam Information */}
              <div className="lg:col-span-5 flex flex-col justify-center space-y-4 text-center lg:text-left">
                <div className="space-y-2.5">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-orange-100/90 border border-orange-200 text-[11px] font-bold uppercase tracking-wider text-brand-orange w-fit mx-auto lg:mx-0 shadow-xs">
                    <Award className="w-3.5 h-3.5" />
                    <span>Monthly Road Safety Examination</span>
                  </span>

                  <h1 className="text-3xl sm:text-4xl xl:text-[44px] font-extrabold text-slate-900 tracking-tight leading-[1.12]">
                    Learn Road Safety.
                    <span className="block text-brand-orange mt-1">Test Your Knowledge.</span>
                  </h1>

                  <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed max-w-md mx-auto lg:mx-0 font-medium">
                    Take the <strong>Mission-3F (Full &bull; Face &bull; Facts)</strong> Road Safety Exam and become a more responsible road user.
                  </p>
                </div>

                {/* Schedule & Eligibility Pill Box */}
                <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-sm p-3 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-0 sm:divide-x sm:divide-slate-200 max-w-md mx-auto lg:mx-0 text-left">
                  <div className="flex items-center gap-2.5 sm:pr-3">
                    <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-100 text-brand-orange flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 block">Next Examination</span>
                      <p className="text-xs font-bold text-slate-900">
                        9th &bull; 18th &bull; 27th @ 5 PM IST
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 sm:pl-3">
                    <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-100 text-brand-orange flex items-center justify-center flex-shrink-0">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 block">Open For</span>
                      <p className="text-xs font-bold text-slate-900">
                        Class 6th to College &amp; Above
                      </p>
                    </div>
                  </div>
                </div>

                {/* Primary Exam & Volunteer CTAs */}
                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-2.5 pt-1">
                  <Link
                    href="/students"
                    className="btn-primary w-full sm:w-auto px-5 py-3 text-xs sm:text-sm flex items-center justify-center gap-2 font-bold shadow-md shadow-orange-500/25 rounded-full"
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>Explore Exams &amp; Register</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <Link
                    href="/volunteer"
                    className="w-full sm:w-auto px-5 py-3 text-xs sm:text-sm flex items-center justify-center gap-2 font-bold rounded-full bg-white/95 text-slate-800 border-2 border-slate-200 hover:border-brand-orange hover:text-brand-orange transition-all shadow-xs"
                  >
                    <Shield className="w-4 h-4 text-brand-orange" />
                    <span>Become a Traffic Soldier</span>
                    <ArrowRight className="w-4 h-4 text-brand-orange" />
                  </Link>
                </div>
              </div>

              {/* CENTER 2 COLS: Open Helmet Showcase + "Top Performers Get a Free Helmet!" Callout */}
              <div className="lg:col-span-2 flex flex-col items-center justify-start lg:self-start lg:pt-2">
                {/* Angled Speech-Bubble Callout above the Helmet */}
                <div className="relative inline-block -rotate-2 transform hover:rotate-0 transition-transform">
                  {/* Sparkle rays */}
                  <div className="hidden sm:block absolute -top-3 -right-4 text-brand-orange font-extrabold text-sm select-none">
                    &#10022;
                  </div>
                  <div className="bg-slate-900 text-white px-3.5 py-2 rounded-2xl border-2 border-brand-orange shadow-xl flex items-center gap-2 whitespace-nowrap">
                    <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
                      <Gift className="w-4 h-4 text-amber-300" />
                    </div>
                    <div className="text-left leading-tight">
                      <span className="text-[10px] font-bold text-white block">Top Performers</span>
                      <span className="text-xs font-extrabold text-amber-400">
                        Get a Free Helmet!
                      </span>
                    </div>
                  </div>
                  {/* Speech bubble pointer */}
                  <div className="w-3 h-3 bg-slate-900 border-r-2 border-b-2 border-brand-orange rotate-45 mx-auto -mt-1.5" />
                </div>

                {/* Mobile/Tablet visible Helmet showcase card */}
                <div className="mt-4 lg:hidden relative w-full max-w-md aspect-[16/9] rounded-2xl overflow-hidden border border-slate-200 shadow-md">
                  <Image
                    src="/images/hero-helmet-highway.jpg"
                    alt="Mission-3F Official ISI Full-Face Helmet on Highway"
                    fill
                    className="object-cover object-[60%_65%]"
                    priority
                  />
                </div>
              </div>

              {/* RIGHT 5 COLS: About Mahal Welfare Society Card (Exact Reference Match) */}
              <div className="lg:col-span-5">
                <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-7 relative overflow-hidden">
                  {/* Right-bottom Seamless Blended Volunteers Banner Photo */}
                  <div className="hidden sm:block absolute right-0 bottom-0 w-[56%] h-[70%] pointer-events-none select-none overflow-hidden">
                    <Image
                      src="/images/about-mahal-volunteers.jpg"
                      alt="Mission-3F Volunteers holding Full Face Facts Banner"
                      fill
                      className="object-cover object-right-bottom"
                      priority
                    />
                    {/* Soft white fade on left and top edges so photo melts cleanly into card */}
                    <div className="absolute inset-0 bg-gradient-to-r from-white via-white/75 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-b from-white via-transparent to-transparent" />
                  </div>

                  {/* Signature Orange Diagonal Corner Wedge */}
                  <div
                    className="absolute bottom-0 right-0 w-44 sm:w-52 h-14 sm:h-16 bg-gradient-to-tr from-[#FF6A00] to-[#FF8A00] pointer-events-none z-20"
                    style={{ clipPath: "polygon(100% 0, 100% 100%, 0 100%)" }}
                  />

                  {/* Foreground Card Content */}
                  <div className="relative z-10 space-y-3.5">
                    <div>
                      <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                        About Mahal Welfare Society
                      </h2>
                      <div className="w-16 h-[2.5px] bg-brand-orange rounded-full mt-1.5" />
                    </div>

                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed sm:max-w-[85%]">
                      Mahal Welfare Society, founded in 2011 (Nangal) &amp; 2021 (Canada), is a dedicated NGO working for safer roads, a greener environment, youth empowerment and community welfare.
                    </p>

                    {/* 2x2 Hairline Crosshair Icon Grid (Left Portion) + Mobile Photo */}
                    <div className="sm:w-[58%] pt-1">
                      <div className="grid grid-cols-2 border-collapse">
                        <div className="p-2.5 pr-3 pb-3 border-r border-b border-slate-200/80 text-center space-y-1">
                          <Shield className="w-5 h-5 text-brand-orange mx-auto" />
                          <p className="text-[11px] font-semibold text-slate-800 leading-tight">
                            Road Safety Initiatives
                          </p>
                        </div>

                        <div className="p-2.5 pl-3 pb-3 border-b border-slate-200/80 text-center space-y-1">
                          <Trees className="w-5 h-5 text-emerald-600 mx-auto" />
                          <p className="text-[11px] font-semibold text-slate-800 leading-tight">
                            Environmental Action
                          </p>
                        </div>

                        <div className="p-2.5 pr-3 pt-3 border-r border-slate-200/80 text-center space-y-1">
                          <Users className="w-5 h-5 text-amber-500 mx-auto" />
                          <p className="text-[11px] font-semibold text-slate-800 leading-tight">
                            Youth Leadership
                          </p>
                        </div>

                        <div className="p-2.5 pl-3 pt-3 text-center space-y-1">
                          <Heart className="w-5 h-5 text-brand-orange mx-auto" />
                          <p className="text-[11px] font-semibold text-slate-800 leading-tight">
                            Social Welfare
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Mobile Photo Preview (shown cleanly below grid on phones) */}
                    <div className="sm:hidden relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-slate-200">
                      <Image
                        src="/images/about-mahal-volunteers.jpg"
                        alt="Mission-3F Volunteers holding Full Face Facts Banner"
                        fill
                        className="object-cover"
                      />
                    </div>

                    {/* Know More Outline Pill Button */}
                    <div className="pt-1">
                      <Link
                        href="/about"
                        className="inline-flex items-center gap-1.5 px-5 py-1.5 rounded-full bg-white hover:bg-orange-50 text-brand-orange border border-orange-300 text-xs font-bold transition-colors shadow-2xs"
                      >
                        <span>Know More</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Hero Feature Strip */}
        <div className="bg-white border-t border-slate-200/80 py-4">
          <div className="container mx-auto px-4 sm:px-6 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="flex items-center gap-3 justify-start lg:justify-center">
              <div className="w-9 h-9 rounded-xl bg-orange-50 text-brand-orange flex items-center justify-center flex-shrink-0">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-slate-900">Get Certified</p>
                <p className="text-[11px] text-slate-500">for Your Knowledge</p>
              </div>
            </div>

            <div className="flex items-center gap-3 justify-start lg:justify-center">
              <div className="w-9 h-9 rounded-xl bg-orange-50 text-brand-orange flex items-center justify-center flex-shrink-0">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-slate-900">Take the Exam</p>
                <p className="text-[11px] text-slate-500">9th, 18th &amp; 27th @ 5 PM IST</p>
              </div>
            </div>

            <div className="flex items-center gap-3 justify-start lg:justify-center">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                <Trees className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-slate-900">Support a</p>
                <p className="text-[11px] text-slate-500">Safer &amp; Greener India</p>
              </div>
            </div>

            <div className="flex items-center gap-3 justify-start lg:justify-center">
              <div className="w-9 h-9 rounded-xl bg-orange-50 text-brand-orange flex items-center justify-center flex-shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-slate-900">Join a Community</p>
                <p className="text-[11px] text-slate-500">of Responsible Citizens</p>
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
