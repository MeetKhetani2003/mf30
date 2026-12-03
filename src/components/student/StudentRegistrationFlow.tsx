"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import QRCode from "qrcode";
import {
  Shield,
  QrCode,
  Download,
  Play,
  RotateCcw,
  CheckCircle2,
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  MapPin,
  GraduationCap,
  Bike,
  Building2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Copy,
  ExternalLink,
  Award,
  AlertCircle,
  Lock,
  MessageCircle,
} from "lucide-react";

interface SlotOption {
  id: string;
  day: number;
  dateLabel: string;
  timeLabel: string;
  durationMin: number;
  slotName: string;
  batchName?: string;
  studentCount: number;
  isLocked: boolean;
}

interface Props {
  initialSchoolCode?: string;
}

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

function formatVideoClock(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function StudentRegistrationFlow({ initialSchoolCode }: Props) {
  // Sequence: Phase 1: Form -> Phase 2: Video -> Modal Confirmation -> Phase 3: Slot Pick -> Phase 4: Exam Link & Updates
  const [phase, setPhase] = useState<"form" | "video" | "slot" | "success">("form");

  // Video State (Synced with YouTube IFrame Player API: 60% unlocks orientation, Continue Watching tracks till 100% end)
  const [videoWatched, setVideoWatched] = useState(false);
  const [continueWatching, setContinueWatching] = useState(false);
  const [videoFullEnded, setVideoFullEnded] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [watchedSec, setWatchedSec] = useState(0);
  const [videoDurationSec, setVideoDurationSec] = useState(0);

  const playerRef = useRef<any>(null);
  const continueWatchingRef = useRef(false);
  const hasOpened60ModalRef = useRef(false);
  const hasOpenedEndModalRef = useRef(false);

  // Available Slots
  const [slots, setSlots] = useState<SlotOption[]>([]);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [selectedSlotId, setSelectedSlotId] = useState<string>("");

  // Registration Form State
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [standard, setStandard] = useState("Class 10");
  const [ridingExperience, setRidingExperience] = useState("Learner (Practicing / Cycle)");
  const [consentConfirmed, setConsentConfirmed] = useState(true);

  // Submission & Result State
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedData, setConfirmedData] = useState<{
    sessionToken: string;
    candidateCode: string;
    studentName: string;
    schoolName: string;
    batchName?: string;
    slotDateStr: string;
    portalUrl: string;
    deliveryAddress: string;
  } | null>(null);

  const [copiedLink, setCopiedLink] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  // QR Code URL & reliable client-side DataURL generation
  const qrEndpoint = `/api/school/${initialSchoolCode || "M3F"}/qr?format=png`;

  useEffect(() => {
    const targetUrl =
      typeof window !== "undefined"
        ? initialSchoolCode
          ? `${window.location.origin}/register/${initialSchoolCode}`
          : `${window.location.origin}/students`
        : "https://mission3f.org/students";

    QRCode.toDataURL(targetUrl, {
      width: 512,
      margin: 2,
      errorCorrectionLevel: "H",
      color: { dark: "#1F2937", light: "#FFFFFF" },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => {});
  }, [initialSchoolCode]);

  // Fetch slots on mount
  useEffect(() => {
    async function loadConfig() {
      try {
        const res = await fetch("/api/exam/slots/available");
        if (res.ok) {
          const data = await res.json();
          setSlots(data.slots || []);
          if (data.slots && data.slots.length > 0) {
            setSelectedSlotId(data.slots[0].id);
          }
        }
      } catch (err) {
        console.error("Config fetch error:", err);
      } finally {
        setLoadingConfig(false);
      }
    }
    loadConfig();
  }, []);

  // Sync Orientation Progress directly with YouTube Player API (-OU_22VLVrU)
  useEffect(() => {
    continueWatchingRef.current = continueWatching;
  }, [continueWatching]);

  useEffect(() => {
    if (phase !== "video") {
      if (playerRef.current && typeof playerRef.current.destroy === "function") {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
      return;
    }

    let cancelled = false;
    let pollInterval: ReturnType<typeof setInterval> | null = null;

    const initPlayer = () => {
      if (cancelled || !window.YT?.Player) return;
      const container = document.getElementById("m3f-yt-player");
      if (!container) return;

      if (playerRef.current && typeof playerRef.current.destroy === "function") {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
      }

      playerRef.current = new window.YT.Player("m3f-yt-player", {
        videoId: "-OU_22VLVrU",
        playerVars: {
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          controls: 1,
        },
        events: {
          onReady: (event: any) => {
            if (cancelled) return;
            const dur = event.target?.getDuration?.() || 0;
            if (dur > 0) setVideoDurationSec(dur);
          },
          onStateChange: (event: any) => {
            if (cancelled) return;
            const YTState = window.YT?.PlayerState;
            if (!YTState) return;

            if (event.data === YTState.PLAYING) {
              setVideoPlaying(true);
              const dur = event.target?.getDuration?.() || 0;
              if (dur > 0) setVideoDurationSec(dur);
            } else if (event.data === YTState.PAUSED) {
              setVideoPlaying(false);
            } else if (event.data === YTState.ENDED) {
              setVideoPlaying(false);
              const dur = event.target?.getDuration?.() || 0;
              if (dur > 0) {
                setVideoDurationSec(dur);
                setWatchedSec(dur);
              }
              setVideoProgress(100);
              setVideoWatched(true);
              setVideoFullEnded(true);
              hasOpened60ModalRef.current = true;
              hasOpenedEndModalRef.current = true;
              setShowVideoModal(true);
            }
          },
        },
      });

      pollInterval = setInterval(() => {
        const p = playerRef.current;
        if (!p || typeof p.getCurrentTime !== "function" || typeof p.getDuration !== "function") {
          return;
        }
        const cur = Number(p.getCurrentTime()) || 0;
        const dur = Number(p.getDuration()) || 0;
        if (dur <= 0) return;

        setVideoDurationSec(dur);
        setWatchedSec(cur);

        const target60Sec = dur * 0.6;

        if (!continueWatchingRef.current) {
          // Up to 60% of video length fulfills the Orientation Progress bar to 100%
          const pct = Math.min(100, (cur / target60Sec) * 100);
          setVideoProgress(pct);

          if (cur >= target60Sec && !hasOpened60ModalRef.current) {
            hasOpened60ModalRef.current = true;
            setVideoWatched(true);
            setVideoProgress(100);
            try {
              p.pauseVideo?.();
            } catch {
              // ignore
            }
            setShowVideoModal(true);
          }
        } else {
          // Continue watching mode: progress tracks from 60% all the way to 100% (end of video)
          const pct = Math.min(100, (cur / dur) * 100);
          setVideoProgress(pct);

          if (cur >= dur - 0.8 && !hasOpenedEndModalRef.current) {
            hasOpenedEndModalRef.current = true;
            setVideoProgress(100);
            setVideoWatched(true);
            setVideoFullEnded(true);
            setShowVideoModal(true);
          }
        }
      }, 500);
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      const existingScript = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      if (!existingScript) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(tag);
      }
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (prevReady) prevReady();
        initPlayer();
      };
    }

    return () => {
      cancelled = true;
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [phase]);

  // Handler: Step 1 Form Complete -> Proceed to Step 2 Video
  const handleFormNext = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, "");
    if (!fullName.trim() || !phone.trim() || !email.trim() || !address.trim()) {
      setErrorMessage("Please fill all required fields (Full Name, Mobile Number, Email, Delivery Address).");
      return;
    }
    if (cleanPhone.length < 10) {
      setErrorMessage("Please enter a valid 10-digit mobile / WhatsApp number.");
      return;
    }
    if (!consentConfirmed) {
      setErrorMessage("Please confirm parent/guardian consent to proceed.");
      return;
    }
    setErrorMessage(null);
    setPhase("video");
    window.scrollTo({ top: 300, behavior: "smooth" });
  };

  // Handler: Step 2 Video finished modal confirmation -> Proceed to Step 3 Slot Pick
  const handleReadyToSelectSlot = () => {
    setShowVideoModal(false);
    try {
      playerRef.current?.pauseVideo?.();
    } catch {
      // ignore
    }
    setPhase("slot");
    window.scrollTo({ top: 300, behavior: "smooth" });
  };

  const handleContinueWatchingVideo = () => {
    setShowVideoModal(false);
    setContinueWatching(true);
    continueWatchingRef.current = true;
    const p = playerRef.current;
    if (p) {
      const cur = Number(p.getCurrentTime?.()) || 0;
      const dur = Number(p.getDuration?.()) || 0;
      if (dur > 0) {
        setVideoProgress(Math.min(100, (cur / dur) * 100));
      }
      if (videoFullEnded) {
        setVideoFullEnded(false);
        hasOpenedEndModalRef.current = false;
        p.seekTo?.(0, true);
      }
      try {
        p.playVideo?.();
      } catch {
        // ignore
      }
    }
  };

  const handleReplayFromStart = () => {
    setShowVideoModal(false);
    setVideoFullEnded(false);
    setContinueWatching(false);
    continueWatchingRef.current = false;
    hasOpened60ModalRef.current = false;
    hasOpenedEndModalRef.current = false;
    setVideoWatched(false);
    setVideoProgress(0);
    setWatchedSec(0);
    try {
      playerRef.current?.seekTo?.(0, true);
      playerRef.current?.playVideo?.();
    } catch {
      // ignore
    }
  };

  // Confirm Slot & Finalize Registration
  const handleFinalSubmit = async () => {
    if (!selectedSlotId) {
      setErrorMessage("Please select an examination slot date.");
      return;
    }
    setSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/student/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          schoolCode: initialSchoolCode || "",
          name: fullName,
          phone,
          email,
          address,
          standard,
          section: "",
          ridingExperience,
          slotId: selectedSlotId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to complete registration");
      }

      setConfirmedData(data);
      setPhase("success");
      window.scrollTo({ top: 200, behavior: "smooth" });
    } catch (err: any) {
      setErrorMessage(err.message || "An error occurred during registration.");
    } finally {
      setSubmitting(false);
    }
  };

  const copyLink = () => {
    if (confirmedData?.portalUrl) {
      navigator.clipboard.writeText(confirmedData.portalUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF9] py-8 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* ========================================================= */}
        {/* TOP INSTITUTIONAL BANNER & DOWNLOADABLE / SCANNABLE QR    */}
        {/* ========================================================= */}
        <div className="bg-white rounded-2xl border border-orange-100 shadow-sm p-6 sm:p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left 8 cols: Campaign & Prize Info */}
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-xs font-semibold text-brand-orange">
                <Shield className="w-3.5 h-3.5" />
                <span>Mahal Welfare Society • Nangal (2011) &amp; Canada (2021) • Student Program</span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">
                Mission 3F Road Safety <span className="text-brand-orange">Digital Examination</span>
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Fill in your registration profile, complete the road safety training video, and select your monthly examination slot (<strong>9th, 18th &amp; 27th at 5:00 PM IST</strong>).
              </p>

              {/* Prize Highlight Box */}
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-500 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-amber-950 uppercase tracking-wide">
                    🏆 Top 10 Scorers Win an Official Mission 3F ISI Safety Helmet!
                  </h4>
                  <p className="text-xs text-amber-800 mt-1 leading-normal">
                    In every monthly batch (9th, 18th &amp; 27th at 5:00 PM IST), the top 10 scoring candidates receive a certified ISI helmet dispatched directly to their registered home delivery address.
                  </p>
                </div>
              </div>

              {/* Progress Step Pills */}
              <div className="pt-2 flex items-center gap-2 sm:gap-3 text-xs font-medium text-slate-500 overflow-x-auto">
                <span className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 ${phase === "form" ? "bg-brand-orange text-white font-bold" : "bg-slate-100 text-slate-700"}`}>
                  <User className="w-3 h-3" />
                  <span>1. Student Form</span>
                </span>
                <span className="text-slate-300">→</span>
                <span className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 ${phase === "video" ? "bg-brand-orange text-white font-bold" : "bg-slate-100 text-slate-700"}`}>
                  <Play className="w-3 h-3" />
                  <span>2. Watch Video</span>
                </span>
                <span className="text-slate-300">→</span>
                <span className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 ${phase === "slot" ? "bg-brand-orange text-white font-bold" : "bg-slate-100 text-slate-700"}`}>
                  <Calendar className="w-3 h-3" />
                  <span>3. Pick Date (9, 18, 27)</span>
                </span>
                <span className="text-slate-300">→</span>
                <span className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 ${phase === "success" ? "bg-emerald-600 text-white font-bold" : "bg-slate-100 text-slate-700"}`}>
                  <CheckCircle2 className="w-3 h-3" />
                  <span>4. Exam Link &amp; Updates</span>
                </span>
              </div>
            </div>

            {/* Right 4 cols: Scannable & Downloadable QR Card */}
            <div className="lg:col-span-4 bg-slate-50 rounded-2xl p-4 border border-slate-200 text-center flex flex-col items-center justify-center space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <QrCode className="w-4 h-4 text-brand-orange" />
                <span>Quick Registration QR Code</span>
              </div>

              {/* QR Image */}
              <div className="relative w-36 h-36 bg-white p-2 rounded-xl shadow-xs border border-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrDataUrl || qrEndpoint}
                  alt="Student Registration QR Code"
                  className="w-full h-full object-contain"
                />
              </div>

              <p className="text-[11px] text-slate-500 max-w-[200px]">
                Scan with mobile camera to register for the monthly road safety exam.
              </p>

              <a
                href={qrDataUrl || `${qrEndpoint}&download=true`}
                download="Mission-3F-Registration-QR.png"
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 bg-white hover:bg-slate-100 text-brand-charcoal text-xs font-semibold rounded-xl border border-slate-300 shadow-xs transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-brand-orange" />
                <span>Download QR (PNG)</span>
              </a>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* PHASE 1: STUDENT REGISTRATION FORM FIRST                  */}
        {/* ========================================================= */}
        {phase === "form" && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">Step 1 of 4 • Student Registration Profile</span>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                  Candidate Registration Details
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Provide your official details. Full delivery address is required for ISI helmet dispatch (Top 10 winners).
                </p>
              </div>

              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-xs font-bold text-brand-orange">
                <User className="w-3.5 h-3.5" />
                <span>Step 1: Fill Profile</span>
              </span>
            </div>

            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleFormNext} className="space-y-5">
              {/* Row 1: Candidate Name & Education Level (Class 6th to College, Graduate, Non-Graduate) */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-6">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Candidate Full Name (for Certificate &amp; Award) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rohan Varma"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="sm:col-span-6">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Class / Education Level *
                  </label>
                  <select
                    value={standard}
                    onChange={(e) => setStandard(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 font-medium"
                  >
                    <option value="Class 6">Class 6th</option>
                    <option value="Class 7">Class 7th</option>
                    <option value="Class 8">Class 8th</option>
                    <option value="Class 9">Class 9th</option>
                    <option value="Class 10">Class 10th</option>
                    <option value="Class 11">Class 11th</option>
                    <option value="Class 12">Class 12th</option>
                    <option value="College / Undergraduate">College / Undergraduate (Diploma / Degree)</option>
                    <option value="Graduate">Graduate (Completed Bachelor Degree)</option>
                    <option value="Post-Graduate & Above">Post-Graduate &amp; Above</option>
                    <option value="Non-Graduate">Non-Graduate</option>
                  </select>
                </div>
              </div>

              {/* Row 3: Email (Student or Parent/Guardian) & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Email Address (Student or Parent / Guardian) *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="student@gmail.com or parent@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <span className="text-[11px] text-slate-500 block mt-1">
                    Exam link, candidate code, and official updates will be sent to this email.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Mobile / WhatsApp Contact Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <span className="text-[11px] text-slate-500 block mt-1">
                    Used for courier dispatch contact and slot WhatsApp updates.
                  </span>
                </div>
              </div>

              {/* Row 4: Full Delivery Address for Helmet Dispatch */}
              <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-200 space-y-2">
                <label className="block text-xs font-bold text-amber-950 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-orange" />
                  <span>Full Courier Delivery Address (For ISI Helmet Dispatch to Top 10) *</span>
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="House/Flat No, Apartment/Street, Landmark, City, State, Pincode"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-amber-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <p className="text-[11px] text-amber-800">
                  Please provide a complete address. Top 10 scorers in each monthly batch receive a certified Mission 3F ISI Helmet shipped to this address!
                </p>
              </div>

              {/* Row 5: Two Wheeler Riding Experience */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Current Two-Wheeler Experience Level *
                </label>
                <select
                  value={ridingExperience}
                  onChange={(e) => setRidingExperience(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="Learner (Practicing / Cycle)">Learner (Practicing on bicycle or learning)</option>
                  <option value="Regular Pillion Rider">Regular Pillion Rider (Rides behind parents/friends)</option>
                  <option value="Active Two-Wheeler Rider">Active Two-Wheeler Rider (Scooter / Bike with helmet)</option>
                  <option value="Non-Rider (Pedestrian only)">Non-Rider (Pedestrian &amp; public transport)</option>
                </select>
              </div>

              {/* Consent Checkbox */}
              <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={consentConfirmed}
                  onChange={(e) => setConsentConfirmed(e.target.checked)}
                  className="mt-0.5 rounded text-orange-600 focus:ring-orange-500 h-4 w-4"
                />
                <span>
                  I confirm that the details provided are accurate and my parent/guardian has consented to my participation in the Mission 3F Road Safety Digital Certification.
                </span>
              </label>

              {/* Form Action: Submit Form -> Proceed to Video */}
              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  className="py-3 px-8 rounded-xl bg-gradient-to-r from-[#FF8A00] to-[#FF6A00] hover:from-[#FF6A00] hover:to-[#E65F00] text-white font-bold text-sm shadow-md shadow-orange-500/20 flex items-center gap-2 transition-all hover:scale-[1.01]"
                >
                  <span>Proceed to Road Safety Video (Step 2)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================= */}
        {/* PHASE 2: ROAD SAFETY ORIENTATION VIDEO                    */}
        {/* ========================================================= */}
        {phase === "video" && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">Step 2 of 4 • Road Safety Orientation</span>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                  Watch Road Safety Video Session
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Watch this certified road safety instructional session before picking your exam slot date.
                </p>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => setPhase("form")}
                  className="text-xs text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 font-medium"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Form</span>
                </button>
              </div>
            </div>

            {/* Video Container with YouTube Player API Sync & Overlay Shield */}
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-lg border border-slate-800">
              <div id="m3f-yt-player" className="w-full h-full" />

              {/* Watermark Protection Shield */}
              <div className="absolute top-4 left-4 pointer-events-none bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${videoPlaying ? "bg-emerald-400 animate-ping" : "bg-amber-400"}`} />
                <span className="text-white text-xs font-medium tracking-wide">
                  Mission 3F • {videoPlaying ? "Playing Training Stream" : "Press Play to Start Orientation"}
                </span>
              </div>
            </div>

            {/* Progress Bar & Status */}
            <div className="space-y-2.5 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <Play className="w-3.5 h-3.5 text-brand-orange" />
                  <span>
                    {continueWatching
                      ? "Orientation Progress (Watching Till End)"
                      : "Orientation Progress (60% of Video Unlocks Exam Date)"}
                  </span>
                </span>
                <div className="flex items-center gap-2 font-mono">
                  {videoDurationSec > 0 && (
                    <span className="text-[11px] text-slate-500">
                      {formatVideoClock(watchedSec)} /{" "}
                      {formatVideoClock(continueWatching ? videoDurationSec : videoDurationSec * 0.6)}
                    </span>
                  )}
                  <span className="text-brand-orange font-bold">
                    {Math.min(100, Math.round(videoProgress))}%
                  </span>
                </div>
              </div>

              <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                <div
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    videoFullEnded || (!continueWatching && videoWatched)
                      ? "bg-emerald-500"
                      : "bg-brand-orange"
                  }`}
                  style={{ width: `${Math.min(100, videoProgress)}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1">
                <span>
                  {videoFullEnded
                    ? "You have completed 100% of the orientation video."
                    : continueWatching
                    ? "Continuing till the end of the video. You may proceed to date selection anytime."
                    : videoWatched
                    ? "60% orientation requirement completed! Date selection is unlocked."
                    : "Watch 60% of the video to fulfill the orientation bar and unlock date selection."}
                </span>
                {videoWatched && (
                  <button
                    type="button"
                    onClick={() => setShowVideoModal(true)}
                    className="text-brand-orange font-bold underline hover:text-orange-700"
                  >
                    Open Confirmation Modal →
                  </button>
                )}
              </div>
            </div>

            {/* If video watched, show direct action to proceed to Step 3 */}
            {videoWatched && (
              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPhase("form")}
                  className="text-xs text-slate-600 hover:text-slate-900 flex items-center gap-1 font-medium"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Edit Form Details</span>
                </button>

                <button
                  type="button"
                  onClick={handleReadyToSelectSlot}
                  className="py-3 px-6 rounded-xl bg-gradient-to-r from-[#FF8A00] to-[#FF6A00] hover:from-[#FF6A00] hover:to-[#E65F00] text-white font-bold text-xs sm:text-sm shadow-md shadow-orange-500/20 flex items-center gap-2 transition-all hover:scale-[1.01]"
                >
                  <span>Proceed to Pick Exam Date (9th, 18th &amp; 27th)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* VIDEO COMPLETION CONFIRMATION MODAL                       */}
        {/* ========================================================= */}
        {showVideoModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-orange-100 text-center space-y-5 animate-in fade-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200 shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
                  {videoFullEnded ? "Full Video Completed (100%)" : "Orientation Completed (60% Video Reached)"}
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                  Ready to Pick Examination Date?
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed bg-orange-50/70 p-4 rounded-xl border border-orange-200 text-brand-charcoal italic">
                  &ldquo;Maine video jo hai, wo dekh li hai. Ab main aage proceed karne ke liye ready hoon, exam date pick karne ke liye ready hoon.&rdquo;
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={handleReadyToSelectSlot}
                  className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#FF8A00] to-[#FF6A00] hover:from-[#FF6A00] hover:to-[#E65F00] text-white font-bold text-sm shadow-md shadow-orange-500/20 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
                >
                  <span>I am Ready — Select Exam Date (9th, 18th, 27th)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {!videoFullEnded && (
                  <button
                    type="button"
                    onClick={handleContinueWatchingVideo}
                    className="w-full py-3 px-6 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <Play className="w-3.5 h-3.5 text-brand-orange" />
                    <span>Continue Watching Video (Till End)</span>
                  </button>
                )}

                {videoFullEnded && (
                  <button
                    type="button"
                    onClick={handleReplayFromStart}
                    className="w-full py-3 px-6 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                    <span>Watch Video Again From Beginning</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PHASE 3: FIXED EXAM SLOT PICKER (9th, 18th, 27th @ 5 PM) */}
        {/* ========================================================= */}
        {phase === "slot" && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">Step 3 of 4 • Pick Your Examination Date</span>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                  Fixed Date &amp; Time Selection
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Examinations are conducted exclusively on the <strong>9th</strong>, <strong>18th</strong>, and <strong>27th</strong> of every month at <strong>5:00 PM IST</strong> (Duration: 20 Minutes • 30 MCQs).
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPhase("video")}
                className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 font-medium"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Re-watch Video</span>
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Candidate Summary Pill */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <span className="text-slate-500">Candidate:</span>{" "}
                <strong className="text-slate-900">{fullName}</strong> ({standard})
              </div>
              <div>
                <span className="text-slate-500">Contact:</span>{" "}
                <strong className="text-slate-900">{phone}</strong> | {email}
              </div>
              <div>
                <span className="text-slate-500">Delivery Address:</span>{" "}
                <strong className="text-slate-900 truncate max-w-xs">{address}</strong>
              </div>
            </div>

            {/* Slot Options: 9th, 18th, 27th */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700">
                Select Your Preferred Exam Batch (5:00 PM IST):
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {slots.map((s) => {
                  const isSelected = selectedSlotId === s.id;
                  return (
                    <div
                      key={s.id}
                      onClick={() => setSelectedSlotId(s.id)}
                      className={`cursor-pointer rounded-2xl p-5 border-2 transition-all relative ${
                        isSelected
                          ? "border-brand-orange bg-orange-50/60 shadow-sm"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="w-8 h-8 rounded-xl bg-orange-100 text-brand-orange font-bold text-sm flex items-center justify-center">
                          {s.day}
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          {s.durationMin} Mins
                        </span>
                      </div>

                      <h4 className="font-bold text-slate-900 text-base">{s.batchName || s.dateLabel}</h4>
                      <p className="text-xs font-semibold text-brand-orange mt-0.5 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{s.dateLabel} &bull; {s.timeLabel}</span>
                      </p>

                      <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                        <span>30 MCQs</span>
                        <span className="font-medium text-slate-700">{s.studentCount} enrolled</span>
                      </div>

                      {isSelected && (
                        <div className="absolute top-3 right-3 text-brand-orange">
                          <CheckCircle2 className="w-5 h-5 fill-brand-orange text-white" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Lock Explanation Note */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-slate-500 mt-0.5 flex-shrink-0" />
              <div>
                <strong className="text-slate-800">Exam Room Lock Rule:</strong> Your personal examination link will be emailed to you immediately upon confirmation. The exam portal remains securely locked until <strong>5:00 PM IST</strong> on your chosen exam day. Once 5:00 PM arrives, you can verify your details and begin the 30-MCQ test.
              </div>
            </div>

            {/* Confirm & Send Button */}
            <div className="pt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setPhase("video")}
                className="py-2.5 px-4 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors"
              >
                ← Back to Video
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={handleFinalSubmit}
                className="py-3.5 px-8 rounded-xl bg-gradient-to-r from-[#FF8A00] to-[#FF6A00] hover:from-[#FF6A00] hover:to-[#E65F00] text-white font-bold text-sm shadow-md shadow-orange-500/20 flex items-center gap-2 transition-all hover:scale-[1.01] disabled:opacity-50"
              >
                {submitting ? (
                  <span>Generating Code &amp; Sending Exam Link...</span>
                ) : (
                  <>
                    <span>Confirm Date &amp; Get Exam Link</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PHASE 4: SUCCESS EXAM LINK & WHATSAPP / MAIL UPDATES      */}
        {/* ========================================================= */}
        {phase === "success" && confirmedData && (
          <div className="bg-white rounded-2xl border border-emerald-200 shadow-md p-6 sm:p-10 space-y-6 text-center">
            <div className="w-20 h-20 rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200 shadow-sm">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2 max-w-xl mx-auto">
              <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
                Step 4 of 4 &bull; Registration Confirmed &amp; Exam Link Ready
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                You are registered for Mission 3F!
              </h2>
              <p className="text-sm text-slate-600">
                Your examination link has been generated and dispatched to <strong>{email}</strong>.
              </p>
            </div>

            {/* Candidate Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 max-w-xl mx-auto text-left space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <span className="text-xs text-slate-500 uppercase font-semibold">Candidate Code</span>
                <span className="font-mono font-bold text-brand-orange text-lg tracking-wider">
                  {confirmedData.candidateCode}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Student Name:</span>
                <span className="font-bold text-slate-900">{confirmedData.studentName}</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Selected Batch:</span>
                <span className="font-bold text-brand-orange">{confirmedData.batchName || confirmedData.slotDateStr}</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Scheduled Exam Date &amp; Time:</span>
                <span className="font-bold text-slate-900">{confirmedData.slotDateStr}</span>
              </div>

              <div className="flex items-start justify-between text-xs pt-1 border-t border-slate-200/60">
                <span className="text-slate-500">Helmet Dispatch Address:</span>
                <span className="font-medium text-slate-800 text-right max-w-xs">{confirmedData.deliveryAddress}</span>
              </div>
            </div>

            {/* Direct Link Box */}
            <div className="max-w-xl mx-auto space-y-3">
              <label className="block text-xs font-bold text-slate-700 text-left">
                Your Personal Examination Access Link:
              </label>
              <div className="flex items-center gap-2 p-2 bg-slate-100 rounded-xl border border-slate-300">
                <input
                  type="text"
                  readOnly
                  value={confirmedData.portalUrl}
                  className="bg-transparent text-xs text-slate-700 font-mono w-full px-2 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={copyLink}
                  className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 flex items-center gap-1 transition-colors flex-shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedLink ? "Copied!" : "Copy Link"}</span>
                </button>
              </div>

              <Link
                href={`/portal/${confirmedData.sessionToken}`}
                className="w-full py-4 px-8 rounded-xl bg-gradient-to-r from-[#FF8A00] to-[#FF6A00] hover:from-[#FF6A00] hover:to-[#E65F00] text-white font-bold text-base shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
              >
                <span>Open Candidate Examination Portal</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>

            {/* ========================================================= */}
            {/* UPDATES SECTION: WHATSAPP GROUP JOIN & MAIL UPDATES       */}
            {/* ========================================================= */}
            <div className="max-w-xl mx-auto space-y-4 pt-2">
              {/* WhatsApp Group Join Card */}
              <div className="bg-[#E7F8EE] border-2 border-emerald-400 rounded-2xl p-5 text-left flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-[#25D366] text-white flex items-center justify-center flex-shrink-0 shadow-md">
                    <MessageCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-slate-900 text-sm sm:text-base">
                        Join WhatsApp Group for Updates
                      </h4>
                      <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        Live Alerts
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Join our official student group for exam countdown alerts, 4:45 PM room unlock reminders on the 9th, 18th &amp; 27th, and Top 10 ISI Helmet winner announcements.
                    </p>
                  </div>
                </div>
                <a
                  href="https://chat.whatsapp.com/J40x9Uy0kQi2mYP71US8GT?s=qs&p=i&iam=2"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-transform hover:scale-105 flex-shrink-0"
                >
                  <span>Join WhatsApp Group</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              {/* Mail for Updates Card */}
              <div className="bg-sky-50 border-2 border-sky-300 rounded-2xl p-5 text-left flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-sky-600 text-white flex items-center justify-center flex-shrink-0 shadow-md">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-slate-900 text-sm sm:text-base">
                        Mail Dispatched for Exam Updates
                      </h4>
                      <span className="bg-sky-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        Check Inbox
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Official access link and instructions have been emailed to <strong className="text-slate-900">{email}</strong>. Please check your Inbox and Spam folder. Future score updates and certificate links will also arrive here.
                    </p>
                  </div>
                </div>
                <a
                  href={`mailto:${email}`}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white hover:bg-sky-100 border border-sky-300 text-sky-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors flex-shrink-0"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Check Mail</span>
                </a>
              </div>
            </div>

            <div className="pt-4 text-xs text-slate-500">
              Mahal Welfare Services &bull; Nangal (Est. 2011) &amp; Canada (Est. 2021) &bull; Save this URL to access your examination.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
