"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Shield,
  Clock,
  Users,
  GraduationCap,
  FileSpreadsheet,
  Send,
  Plus,
  CheckCircle2,
  AlertCircle,
  Copy,
  ExternalLink,
  RefreshCw,
  Award,
  BarChart3,
  HeartHandshake,
  MapPin,
  Mail,
  Phone,
  Search,
  Package,
  Truck,
  LogOut,
  Calendar,
  ChevronRight,
  X,
  Check,
  FileQuestion,
  Edit3,
  Trash2,
  ArrowUp,
  ArrowDown,
  Video,
  Eye,
  EyeOff,
} from "lucide-react";
import { formatSecondsToMMSS } from "@/lib/utils";

type AdminTab = "overview" | "winners" | "exampaper" | "candidates" | "volunteers" | "reports";

interface QuestionItem {
  id: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: "A" | "B" | "C" | "D";
  category: string | null;
  explanation: string | null;
  orderIndex: number;
  isActive: boolean;
}

interface WinnerItem {
  rank: number;
  attemptId: string;
  studentId: string;
  name: string;
  phone: string;
  email: string | null;
  address: string;
  candidateCode: string;
  standard: string;
  ridingExperience: string;
  score: number;
  totalQuestions: number;
  timeTakenSec: number;
  submittedAt: string;
  prizeStatus: string;
  courierName: string;
  trackingNumber: string;
  shippedAt: string | null;
  dispatchNotifiedAt: string | null;
  winnerNotifiedAt: string | null;
}

interface BatchCandidate {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  standard: string;
  ridingExperience: string;
  candidateCode: string;
  sessionToken: string;
  attempted: boolean;
  score: number | null;
  totalQuestions: number;
  timeTakenSec: number | null;
  createdAt: string;
}

interface BatchItem {
  slotId: string;
  slotName: string;
  batchName: string;
  examStartTime: string;
  examEndTime: string;
  examDurationMin: number;
  status: "UPCOMING" | "LIVE" | "COMPLETED";
  winnersNotifiedAt: string | null;
  adminSummarySentAt: string | null;
  totalRegistered: number;
  totalAttempts: number;
  winners: WinnerItem[];
  candidates: BatchCandidate[];
}

function AdminDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [authChecked, setAuthChecked] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [selectedBatchId, setSelectedBatchId] = useState<string>("");
  const [batchSubTab, setBatchSubTab] = useState<"winners" | "candidates">("winners");

  // Data States
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [batchCandidateSearch, setBatchCandidateSearch] = useState("");
  const [questionSearch, setQuestionSearch] = useState("");
  const [questionCategoryFilter, setQuestionCategoryFilter] = useState("ALL");
  const [candidateSearch, setCandidateSearch] = useState("");
  const [candidateFilter, setCandidateFilter] = useState("ALL");
  const [volunteerSearch, setVolunteerSearch] = useState("");
  const [volunteerRoleFilter, setVolunteerRoleFilter] = useState("ALL");

  // Exam Paper Editor State
  const [editingQuestion, setEditingQuestion] = useState<Partial<QuestionItem> | null>(null);
  const [savingQuestion, setSavingQuestion] = useState(false);

  // Feedback Banner
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Finalize & Winner Email State
  const [finalizingBatchId, setFinalizingBatchId] = useState<string | null>(null);

  // Ship Parcel Modal State
  const [shipModalWinner, setShipModalWinner] = useState<{
    winner: WinnerItem;
    batchName: string;
  } | null>(null);
  const [courierName, setCourierName] = useState("India Post Speed Post");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [shipNotes, setShipNotes] = useState("");
  const [shippingSubmitting, setShippingSubmitting] = useState(false);

  // Custom Batch Create Modal
  const [showCreateBatchModal, setShowCreateBatchModal] = useState(false);
  const [newBatch, setNewBatch] = useState({
    batchName: "",
    youtubeUrl: "https://www.youtube.com/embed/-OU_22VLVrU",
    examStartTime: new Date().toISOString().slice(0, 16),
    examDurationMin: 20,
  });
  const [creatingBatch, setCreatingBatch] = useState(false);

  // Excel Pipeline State
  const [selectedSlotForExport, setSelectedSlotForExport] = useState<string>("");
  const [pipelineRunning, setPipelineRunning] = useState(false);
  const [pipelineResult, setPipelineResult] = useState<any>(null);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 6000);
  };

  // Sync URL query params (?tab=winners&batchId=...)
  useEffect(() => {
    const urlTab = searchParams.get("tab");
    const urlBatchId = searchParams.get("batchId");
    if (urlTab && ["overview", "winners", "exampaper", "candidates", "volunteers", "reports"].includes(urlTab)) {
      setActiveTab(urlTab as AdminTab);
    }
    if (urlBatchId) {
      setSelectedBatchId(urlBatchId);
      if (!urlTab) {
        setActiveTab("winners");
      }
      setBatchSubTab("winners");
    }
  }, [searchParams]);

  // Verify Admin Auth on mount
  useEffect(() => {
    async function verifySession() {
      try {
        const res = await fetch("/api/auth/me");
        if (!res.ok) {
          const currentPath =
            typeof window !== "undefined"
              ? window.location.pathname + window.location.search
              : "/admin";
          router.replace(`/admin/login?redirect=${encodeURIComponent(currentPath)}`);
          return;
        }
        const data = await res.json();
        setAdminEmail(data.admin?.email || "admin@mahalwelfare.org");
        setAuthChecked(true);
      } catch {
        router.replace("/admin/login");
      }
    }
    verifySession();
  }, [router]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, batchesRes, candidatesRes, volunteersRes, questionsRes] = await Promise.all([
        fetch("/api/admin/analytics"),
        fetch("/api/admin/helmets"),
        fetch("/api/admin/candidates"),
        fetch("/api/admin/volunteers"),
        fetch("/api/admin/questions"),
      ]);

      if (analyticsRes.ok) {
        setAnalytics(await analyticsRes.json());
      }
      if (questionsRes.ok) {
        const qData = await questionsRes.json();
        setQuestions(qData.questions || []);
      }
      if (batchesRes.ok) {
        const bData = await batchesRes.json();
        const loadedBatches: BatchItem[] = bData.batches || [];
        setBatches(loadedBatches);
        if (loadedBatches.length > 0) {
          setSelectedBatchId((prev) => {
            if (prev && loadedBatches.some((b) => b.slotId === prev)) return prev;
            const urlBatch = searchParams.get("batchId");
            if (urlBatch && loadedBatches.some((b) => b.slotId === urlBatch)) return urlBatch;
            const withAttempts = loadedBatches.find((b) => b.totalAttempts > 0);
            return (withAttempts || loadedBatches[0]).slotId;
          });
          setSelectedSlotForExport((prev) => prev || loadedBatches[0].slotId);
        }
      }
      if (candidatesRes.ok) {
        const cData = await candidatesRes.json();
        setCandidates(cData.candidates || []);
      }
      if (volunteersRes.ok) {
        const vData = await volunteersRes.json();
        setVolunteers(vData.volunteers || []);
      }
    } catch (err) {
      console.error("Admin load error:", err);
      showToast("error", "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authChecked) {
      loadAllData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authChecked]);

  const handleLogout = async () => {
    await fetch("/api/auth/me", { method: "DELETE" });
    localStorage.removeItem("mws_admin_logged");
    router.push("/admin/login");
  };

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleFinalizeBatch = async (batch: BatchItem, forceResend = false) => {
    if (batch.totalAttempts === 0) {
      showToast("error", `No exam submissions yet in ${batch.batchName}.`);
      return;
    }
    const actionLabel = forceResend
      ? `Resend Top 10 Winner prize emails AND the single summary email for "${batch.batchName}"?`
      : `Finalize "${batch.batchName}", email all Top 10 winners about their ISI Helmet prize, and send the summary email with the "See Winners" link?`;

    if (!confirm(actionLabel)) return;

    setFinalizingBatchId(batch.slotId);
    try {
      const res = await fetch("/api/admin/batches/finalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slotId: batch.slotId, forceResend }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to finalize batch");
      }
      showToast(
        "success",
        `Done! Notified ${data.winnerEmailsSent || 0} winners in ${batch.batchName} & sent single summary email to ${data.adminRecipients}.`
      );
      await loadAllData();
    } catch (err: any) {
      showToast("error", err.message || "Error finalizing batch.");
    } finally {
      setFinalizingBatchId(null);
    }
  };

  const openShipModal = (winner: WinnerItem, batchName: string) => {
    setShipModalWinner({ winner, batchName });
    setCourierName(winner.courierName || "India Post Speed Post");
    setTrackingNumber(winner.trackingNumber || "");
    setShipNotes("");
  };

  const handleConfirmShipParcel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipModalWinner) return;

    setShippingSubmitting(true);
    try {
      const res = await fetch("/api/admin/winners/ship", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptId: shipModalWinner.winner.attemptId,
          courierName,
          trackingNumber,
          notes: shipNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to send shipping email");
      }
      showToast(
        "success",
        `Parcel marked as Shipped for ${shipModalWinner.winner.name}! Shipping email dispatched${data.emailSentTo ? ` to ${data.emailSentTo}` : ""}.`
      );
      setShipModalWinner(null);
      await loadAllData();
    } catch (err: any) {
      showToast("error", err.message || "Failed to update shipping status.");
    } finally {
      setShippingSubmitting(false);
    }
  };

  const handleCreateCustomBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingBatch(true);
    try {
      const start = new Date(newBatch.examStartTime);
      const end = new Date(start.getTime() + 60 * 60 * 1000);
      const videoStart = new Date(start.getTime() - 15 * 60 * 1000);
      const res = await fetch("/api/admin/slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotName: newBatch.batchName,
          batchName: newBatch.batchName,
          youtubeUrl: newBatch.youtubeUrl,
          videoStartTime: videoStart.toISOString(),
          videoEndTime: start.toISOString(),
          examStartTime: start.toISOString(),
          examEndTime: end.toISOString(),
          examDurationMin: newBatch.examDurationMin,
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create batch");

      showToast("success", `Batch "${newBatch.batchName}" created!`);
      setShowCreateBatchModal(false);
      setNewBatch({
        batchName: "",
        youtubeUrl: "https://www.youtube.com/embed/-OU_22VLVrU",
        examStartTime: new Date().toISOString().slice(0, 16),
        examDurationMin: 20,
      });
      await loadAllData();
      if (data.slot?.id) {
        setSelectedBatchId(data.slot.id);
        setActiveTab("winners");
      }
    } catch (err: any) {
      showToast("error", err.message || "Error creating batch.");
    } finally {
      setCreatingBatch(false);
    }
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuestion) return;
    setSavingQuestion(true);
    try {
      const isEdit = Boolean(editingQuestion.id);
      const url = isEdit ? `/api/admin/questions/${editingQuestion.id}` : "/api/admin/questions";
      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingQuestion),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save question");
      showToast("success", isEdit ? "Exam question updated!" : "New question added to exam paper!");
      setEditingQuestion(null);
      await loadAllData();
    } catch (err: any) {
      showToast("error", err.message || "Error saving question.");
    } finally {
      setSavingQuestion(false);
    }
  };

  const handleToggleQuestionActive = async (q: QuestionItem) => {
    try {
      const res = await fetch(`/api/admin/questions/${q.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !q.isActive }),
      });
      if (!res.ok) throw new Error("Failed to toggle question status");
      showToast("success", !q.isActive ? "Question enabled in live exam." : "Question hidden from live exam.");
      await loadAllData();
    } catch (err: any) {
      showToast("error", err.message);
    }
  };

  const handleDeleteQuestion = async (q: QuestionItem) => {
    if (!confirm(`Delete Question "${q.questionText.slice(0, 60)}..."?`)) return;
    try {
      const res = await fetch(`/api/admin/questions/${q.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete question");
      showToast("success", data.deactivatedOnly ? data.message : "Question deleted from exam paper.");
      await loadAllData();
    } catch (err: any) {
      showToast("error", err.message);
    }
  };

  const handleMoveQuestion = async (id: string, direction: "up" | "down") => {
    try {
      const res = await fetch("/api/admin/questions/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, direction }),
      });
      if (!res.ok) throw new Error("Failed to reorder question");
      await loadAllData();
    } catch (err: any) {
      showToast("error", err.message);
    }
  };

  const handleTriggerPipeline = async () => {
    if (!selectedSlotForExport) return;
    if (!confirm("Generate Excel report, email it to NGO Director, and purge raw answer records?")) return;
    setPipelineRunning(true);
    setPipelineResult(null);
    try {
      const res = await fetch(`/api/admin/trigger-export?slotId=${selectedSlotForExport}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slotId: selectedSlotForExport }),
      });
      const data = await res.json();
      setPipelineResult(data);
      if (data.success) {
        showToast("success", "Excel report generated and emailed successfully.");
      }
      await loadAllData();
    } catch (err: any) {
      setPipelineResult({ error: err.message });
    } finally {
      setPipelineRunning(false);
    }
  };

  const downloadCourierCSV = (batch: BatchItem) => {
    const headers = "Rank,Candidate Name,Code,Phone,Email,Education Level,Delivery Address,Score,Time Taken,Prize Status,Courier,Tracking ID\n";
    const rows = (batch.winners || [])
      .map(
        (w) =>
          `"${w.rank}","${w.name}","${w.candidateCode}","${w.phone}","${w.email || ""}","${w.standard}","${(w.address || "").replace(/"/g, '""')}","${w.score}/${w.totalQuestions}","${formatSecondsToMMSS(w.timeTakenSec)}","${w.prizeStatus}","${w.courierName || ""}","${w.trackingNumber || ""}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Mission3F-Winners-${batch.slotId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadCandidatesCSV = () => {
    const headers = "Name,Code,Phone,Email,Education Level,Batch,Address,Status,Score\n";
    const rows = candidates
      .map(
        (c) =>
          `"${c.name}","${c.candidateCode || ""}","${c.phone}","${c.email}","${c.standard}","${c.batchName || c.slotName}","${(c.address || "").replace(/"/g, '""')}","${c.attempted ? "Completed" : "Enrolled"}","${c.attempted ? `${c.score}/30` : "Pending"}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Mission3F-All-Candidates-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadVolunteersCSV = () => {
    const headers = "Full Name,Phone,Email,Category,Domain Interest,Availability,Joined Date\n";
    const rows = volunteers
      .map(
        (v) =>
          `"${v.fullName}","${v.phone}","${v.email}","${v.occupation}","${v.domainInterest}","${v.availability}","${new Date(v.createdAt).toLocaleDateString()}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Mission3F-Traffic-Soldiers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFDF9]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-brand-orange border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Verifying Admin Session...
          </p>
        </div>
      </div>
    );
  }

  const activeBatch = batches.find((b) => b.slotId === selectedBatchId) || batches[0] || null;
  const totalWinnersCount = batches.reduce((sum, b) => sum + (b.winners?.length || 0), 0);
  const totalShippedCount = batches.reduce(
    (sum, b) => sum + (b.winners?.filter((w) => w.prizeStatus === "SHIPPED").length || 0),
    0
  );

  const navItems: { id: AdminTab; label: string; shortLabel: string; icon: any }[] = [
    { id: "overview", label: "Overview", shortLabel: "Home", icon: BarChart3 },
    { id: "winners", label: "Batches & Winners", shortLabel: "Batches", icon: Award },
    { id: "exampaper", label: "Exam Paper Design", shortLabel: "Exam", icon: FileQuestion },
    { id: "candidates", label: "All Candidates", shortLabel: "Students", icon: GraduationCap },
    { id: "volunteers", label: "Traffic Soldiers", shortLabel: "Team", icon: HeartHandshake },
    { id: "reports", label: "Excel & Export", shortLabel: "Reports", icon: FileSpreadsheet },
  ];

  const formatIstTime = (iso: string) =>
    new Date(iso).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    }) + " IST";

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 lg:pb-10">
      {/* Top Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative w-10 h-10 rounded-full overflow-hidden border border-slate-200 flex-shrink-0">
              <Image src="/images/mahal-welfare-logo.png" alt="Logo" fill className="object-cover" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-lg font-extrabold text-slate-900 truncate">
                Mission-3F Admin Hub
              </h1>
              <p className="text-[11px] text-slate-500 truncate">{adminEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadAllData}
              disabled={loading}
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5"
              title="Refresh data"
            >
              <RefreshCw className={`w-4 h-4 text-brand-orange ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              onClick={handleLogout}
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold flex items-center gap-1.5"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
          <div
            className={`p-3.5 rounded-xl border text-xs sm:text-sm font-medium flex items-center justify-between gap-3 shadow-sm ${
              toast.type === "success"
                ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                : "bg-red-50 border-red-300 text-red-900"
            }`}
          >
            <div className="flex items-center gap-2">
              {toast.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              )}
              <span>{toast.text}</span>
            </div>
            <button onClick={() => setToast(null)} className="text-slate-400 hover:text-slate-700">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Layout: Desktop Sidebar + Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 space-y-2">
          <div className="bg-white rounded-2xl border border-slate-200 p-3 space-y-1 sticky top-24 shadow-xs">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full px-4 py-3 rounded-xl text-sm font-semibold flex items-center justify-between transition-all ${
                    isActive
                      ? "bg-brand-orange text-white shadow-sm"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === "winners" && (
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                        isActive ? "bg-white/20 text-white" : "bg-orange-50 text-brand-orange"
                      }`}
                    >
                      {batches.length}
                    </span>
                  )}
                  {item.id === "exampaper" && (
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                        isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {questions.filter((q) => q.isActive !== false).length}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="pt-3 mt-3 border-t border-slate-100">
              <Link
                href="/students"
                target="_blank"
                className="w-full px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-brand-orange hover:bg-orange-50/50 flex items-center justify-between"
              >
                <span>Open Public Exam Page</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Content Workspace */}
        <main className="lg:col-span-9 space-y-6">
          {/* ========================================================= */}
          {/* TAB 1: OVERVIEW                                           */}
          {/* ========================================================= */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* 4 Mobile-friendly KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                <button
                  onClick={() => setActiveTab("candidates")}
                  className="bg-white rounded-2xl border border-slate-200 p-4 text-left hover:border-brand-orange transition-all shadow-xs"
                >
                  <span className="text-[11px] font-bold uppercase text-slate-500">Registered</span>
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                    {analytics?.metrics?.totalStudents ?? candidates.length}
                  </p>
                  <span className="text-[11px] text-brand-orange font-semibold">View all &rarr;</span>
                </button>

                <button
                  onClick={() => setActiveTab("winners")}
                  className="bg-white rounded-2xl border border-slate-200 p-4 text-left hover:border-emerald-400 transition-all shadow-xs"
                >
                  <span className="text-[11px] font-bold uppercase text-slate-500">Exams Taken</span>
                  <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1">
                    {analytics?.metrics?.totalAttempts ?? 0}
                  </p>
                  <span className="text-[11px] text-slate-500">{batches.length} batches</span>
                </button>

                <button
                  onClick={() => setActiveTab("winners")}
                  className="bg-white rounded-2xl border border-slate-200 p-4 text-left hover:border-amber-400 transition-all shadow-xs"
                >
                  <span className="text-[11px] font-bold uppercase text-slate-500">Prizes Shipped</span>
                  <p className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1">
                    {totalShippedCount}
                    <span className="text-sm font-semibold text-slate-400"> / {totalWinnersCount}</span>
                  </p>
                  <span className="text-[11px] text-amber-700 font-semibold">Manage dispatch &rarr;</span>
                </button>

                <button
                  onClick={() => setActiveTab("volunteers")}
                  className="bg-white rounded-2xl border border-slate-200 p-4 text-left hover:border-brand-orange transition-all shadow-xs"
                >
                  <span className="text-[11px] font-bold uppercase text-slate-500">Traffic Soldiers</span>
                  <p className="text-2xl sm:text-3xl font-extrabold text-brand-orange mt-1">
                    {analytics?.metrics?.totalVolunteers ?? volunteers.length}
                  </p>
                  <span className="text-[11px] text-slate-500">Active volunteers</span>
                </button>
              </div>

              {/* Monthly Exam Batches Quick Cards */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-brand-orange" />
                      <span>Exam Batches (9th, 18th &amp; 27th @ 5:00 PM IST)</span>
                    </h2>
                    <p className="text-xs text-slate-500">
                      Tap any batch to view registered students, Top 10 winners, addresses &amp; shipping controls.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
                    <button
                      onClick={() => setActiveTab("exampaper")}
                      className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-slate-800"
                    >
                      <FileQuestion className="w-4 h-4" />
                      <span>Edit Exam Paper ({questions.filter((q) => q.isActive !== false).length} Qs)</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab("winners");
                        setShowCreateBatchModal(true);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-brand-orange text-white text-xs font-bold flex items-center gap-1.5 hover:bg-orange-600"
                    >
                      <Plus className="w-4 h-4" />
                      <span>New Custom Batch</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {batches.map((b) => (
                    <div
                      key={b.slotId}
                      onClick={() => {
                        setSelectedBatchId(b.slotId);
                        setActiveTab("winners");
                        setBatchSubTab("winners");
                      }}
                      className="cursor-pointer p-4 rounded-xl border border-slate-200 hover:border-brand-orange bg-slate-50/70 hover:bg-orange-50/30 transition-all flex items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              b.status === "LIVE"
                                ? "bg-emerald-100 text-emerald-800"
                                : b.status === "COMPLETED"
                                ? "bg-slate-200 text-slate-700"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {b.status}
                          </span>
                          {b.winnersNotifiedAt && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Winners Mailed ✓
                            </span>
                          )}
                        </div>
                        <h3 className="font-bold text-slate-900 text-sm truncate">{b.batchName}</h3>
                        <p className="text-[11px] text-slate-500">{formatIstTime(b.examStartTime)}</p>
                        <p className="text-xs font-semibold text-slate-700 pt-1">
                          {b.totalRegistered} Registered &bull;{" "}
                          <span className="text-brand-orange">{b.totalAttempts} Submitted</span>
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400 flex-shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 2: EXAM BATCHES & TOP 10 WINNERS                      */}
          {/* ========================================================= */}
          {activeTab === "winners" && (
            <div className="space-y-5">
              {/* Batch Selector Bar */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Select Exam Batch ({batches.length})
                  </span>
                  <button
                    onClick={() => setShowCreateBatchModal(true)}
                    className="px-3 py-1.5 rounded-lg bg-orange-50 text-brand-orange border border-orange-200 text-xs font-bold flex items-center gap-1 hover:bg-orange-100"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Batch</span>
                  </button>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-1">
                  {batches.map((b) => {
                    const active = activeBatch?.slotId === b.slotId;
                    return (
                      <button
                        key={b.slotId}
                        onClick={() => setSelectedBatchId(b.slotId)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-all flex items-center gap-2 ${
                          active
                            ? "bg-brand-orange text-white border-brand-orange shadow-xs"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        <span>{b.batchName}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                            active ? "bg-white/20 text-white" : "bg-white text-slate-600"
                          }`}
                        >
                          {b.totalAttempts}/{b.totalRegistered}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeBatch ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-5 shadow-xs">
                  {/* Batch Header & Bulk Actions */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-orange-50 text-brand-orange border border-orange-200">
                          {activeBatch.status}
                        </span>
                        {activeBatch.winnersNotifiedAt ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Top 10 + Self Summary Mailed ✓
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            Winner Mail Pending
                          </span>
                        )}
                      </div>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                        {activeBatch.batchName}
                      </h2>
                      <p className="text-xs text-slate-500">
                        Slot Opens: <strong className="text-slate-700">{formatIstTime(activeBatch.examStartTime)}</strong> &bull;{" "}
                        {activeBatch.totalRegistered} Registered &bull; {activeBatch.totalAttempts} Submissions
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={finalizingBatchId === activeBatch.slotId || activeBatch.totalAttempts === 0}
                        onClick={() =>
                          handleFinalizeBatch(activeBatch, Boolean(activeBatch.winnersNotifiedAt))
                        }
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF8A00] to-[#FF6A00] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm disabled:opacity-40 hover:opacity-95"
                      >
                        <Mail className="w-4 h-4" />
                        <span>
                          {finalizingBatchId === activeBatch.slotId
                            ? "Sending Emails..."
                            : activeBatch.winnersNotifiedAt
                            ? "Resend Winner & Self Summary Mails"
                            : "Send Top 10 Prize & Summary Mails"}
                        </span>
                      </button>

                      {activeBatch.winners.length > 0 && (
                        <button
                          type="button"
                          onClick={() => downloadCourierCSV(activeBatch)}
                          className="px-3.5 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold flex items-center gap-1.5"
                        >
                          <FileSpreadsheet className="w-4 h-4 text-amber-700" />
                          <span>Courier CSV</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Sub-tabs inside Batch */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setBatchSubTab("winners")}
                      className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                        batchSubTab === "winners"
                          ? "bg-slate-900 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      <Award className="w-4 h-4" />
                      <span>Top 10 Winners ({activeBatch.winners.length})</span>
                    </button>
                    <button
                      onClick={() => setBatchSubTab("candidates")}
                      className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                        batchSubTab === "candidates"
                          ? "bg-slate-900 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      <Users className="w-4 h-4" />
                      <span>All Batch Students ({activeBatch.candidates.length})</span>
                    </button>
                  </div>

                  {/* SUB-TAB A: TOP 10 WINNERS & PRIZE SHIPPING */}
                  {batchSubTab === "winners" && (
                    <div className="space-y-3">
                      {activeBatch.winners.length === 0 ? (
                        <div className="p-8 bg-slate-50 rounded-2xl text-center space-y-2 border border-slate-200">
                          <Award className="w-8 h-8 text-slate-400 mx-auto" />
                          <p className="text-sm font-bold text-slate-700">No Exam Submissions Yet</p>
                          <p className="text-xs text-slate-500">
                            Top 10 winners will appear here automatically once students complete the {activeBatch.batchName} exam.
                          </p>
                        </div>
                      ) : (
                        activeBatch.winners.map((w) => {
                          const isShipped = w.prizeStatus === "SHIPPED";
                          return (
                            <div
                              key={w.attemptId}
                              className={`rounded-2xl border p-4 sm:p-5 transition-all space-y-3 ${
                                isShipped
                                  ? "bg-emerald-50/30 border-emerald-200"
                                  : "bg-white border-slate-200 hover:border-orange-300"
                              }`}
                            >
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-start gap-3">
                                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-900 font-extrabold text-sm flex items-center justify-center flex-shrink-0">
                                    {w.rank === 1 ? "🥇" : w.rank === 2 ? "🥈" : w.rank === 3 ? "🥉" : `#${w.rank}`}
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <h3 className="font-bold text-slate-900 text-sm sm:text-base">{w.name}</h3>
                                      <span className="text-[11px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                                        {w.candidateCode}
                                      </span>
                                      <span
                                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                          isShipped
                                            ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                            : "bg-amber-100 text-amber-800 border border-amber-300"
                                        }`}
                                      >
                                        {isShipped ? "Parcel Shipped ✓" : "Pending Dispatch"}
                                      </span>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                      {w.standard} &bull; Score:{" "}
                                      <strong className="text-brand-orange">
                                        {w.score}/{w.totalQuestions}
                                      </strong>{" "}
                                      &bull; Time: {formatSecondsToMMSS(w.timeTakenSec)}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 self-start sm:self-center">
                                  <button
                                    type="button"
                                    onClick={() => openShipModal(w, activeBatch.batchName)}
                                    className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                                      isShipped
                                        ? "bg-white border border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                                        : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                                    }`}
                                  >
                                    <Truck className="w-4 h-4" />
                                    <span>{isShipped ? "Update / Resend Shipped Mail" : "Send Parcel Shipped Mail"}</span>
                                  </button>
                                </div>
                              </div>

                              {/* Contact + Full Address Box */}
                              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-100 text-xs">
                                <div className="md:col-span-5 space-y-1">
                                  <a
                                    href={`tel:${w.phone}`}
                                    className="flex items-center gap-1.5 font-semibold text-slate-800 hover:text-brand-orange"
                                  >
                                    <Phone className="w-3.5 h-3.5 text-brand-orange" />
                                    <span>{w.phone}</span>
                                  </a>
                                  <div className="flex items-center gap-1.5 text-slate-600 break-all">
                                    <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                                    <span>{w.email || "No email provided"}</span>
                                  </div>
                                  {isShipped && (
                                    <div className="text-[11px] text-emerald-700 font-medium pt-1">
                                      Courier: {w.courierName}
                                      {w.trackingNumber ? ` • Tracking: ${w.trackingNumber}` : ""}
                                    </div>
                                  )}
                                </div>

                                <div className="md:col-span-7 bg-slate-50 rounded-xl p-3 border border-slate-200 flex items-start justify-between gap-2">
                                  <div className="flex items-start gap-2">
                                    <MapPin className="w-4 h-4 text-brand-orange flex-shrink-0 mt-0.5" />
                                    <div>
                                      <span className="text-[10px] font-bold uppercase text-slate-400 block">
                                        Courier Delivery Address
                                      </span>
                                      <p className="text-slate-900 font-medium leading-snug">{w.address}</p>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => copyText(w.address, `addr-${w.attemptId}`)}
                                    className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 hover:border-brand-orange flex items-center gap-1 flex-shrink-0"
                                  >
                                    {copiedId === `addr-${w.attemptId}` ? (
                                      <>
                                        <Check className="w-3 h-3 text-emerald-600" />
                                        <span>Copied</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3 h-3" />
                                        <span>Copy</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}

                  {/* SUB-TAB B: ALL BATCH CANDIDATES */}
                  {batchSubTab === "candidates" && (
                    <div className="space-y-4">
                      <div className="relative">
                        <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Search student in this batch by name, phone, email, or code..."
                          value={batchCandidateSearch}
                          onChange={(e) => setBatchCandidateSearch(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                      </div>

                      {activeBatch.candidates.length === 0 ? (
                        <div className="p-8 bg-slate-50 rounded-xl text-center text-xs text-slate-500">
                          No students registered for {activeBatch.batchName} yet.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {activeBatch.candidates
                            .filter((st) => {
                              if (!batchCandidateSearch) return true;
                              const q = batchCandidateSearch.toLowerCase();
                              return (
                                st.name.toLowerCase().includes(q) ||
                                st.phone.includes(q) ||
                                st.email.toLowerCase().includes(q) ||
                                st.candidateCode.toLowerCase().includes(q)
                              );
                            })
                            .map((st) => (
                              <div
                                key={st.id}
                                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <h4 className="font-bold text-slate-900 text-sm">{st.name}</h4>
                                    <span className="text-[11px] font-mono text-brand-orange font-semibold">
                                      {st.candidateCode} &bull; {st.standard}
                                    </span>
                                  </div>
                                  {st.attempted ? (
                                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                                      {st.score}/{st.totalQuestions}
                                    </span>
                                  ) : (
                                    <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-[11px]">
                                      Enrolled
                                    </span>
                                  )}
                                </div>
                                <div className="text-slate-600 space-y-0.5">
                                  <p>{st.phone} &bull; {st.email || "No email"}</p>
                                  <p className="text-slate-500 truncate" title={st.address}>{st.address}</p>
                                </div>
                                <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between">
                                  <Link
                                    href={`/portal/${st.sessionToken}`}
                                    target="_blank"
                                    className="text-brand-orange font-bold flex items-center gap-1 hover:underline"
                                  >
                                    <span>Exam Link</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </Link>
                                  <span className="text-[11px] text-slate-400">
                                    {new Date(st.createdAt).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
                  No batches found. Click &ldquo;Add Batch&rdquo; to create one.
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 2B: EXAM PAPER DESIGN & EXISTING QUESTION EDITOR      */}
          {/* ========================================================= */}
          {activeTab === "exampaper" && (
            <div className="space-y-5">
              {/* Header & Video Reference Card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-orange">
                      Exam Paper Designer &amp; Question Bank
                    </span>
                    <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 mt-0.5">
                      Active Examination Paper ({questions.filter((q) => q.isActive !== false).length} Active / {questions.length} Total)
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Edit any existing question, update correct answers, reorder questions, or add new questions for the live 9th/18th/27th exam.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setEditingQuestion({
                        questionText: "",
                        optionA: "",
                        optionB: "",
                        optionC: "",
                        optionD: "",
                        correctOption: "B",
                        category: "Intersection Right-of-Way",
                        explanation: "",
                        isActive: true,
                      })
                    }
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF8A00] to-[#FF6A00] text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-sm self-start sm:self-center hover:opacity-95"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Question</span>
                  </button>
                </div>

                {/* Linked Training Video Box */}
                <div className="bg-orange-50/70 border border-orange-200 rounded-xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-start sm:items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-orange text-white flex items-center justify-center flex-shrink-0">
                      <Video className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="font-bold text-slate-900 block">
                        Linked Training Video: Who Goes First? 95% Get This Rule Wrong
                      </span>
                      <span className="text-slate-600 font-mono text-[11px] break-all">
                        https://www.youtube.com/watch?v=-OU_22VLVrU
                      </span>
                    </div>
                  </div>
                  <a
                    href="https://www.youtube.com/watch?v=-OU_22VLVrU"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-lg bg-white border border-orange-300 text-brand-orange font-bold flex items-center gap-1.5 hover:bg-orange-50 self-start sm:self-center flex-shrink-0"
                  >
                    <span>Watch Video</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                {/* Search & Category Filter */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-7 relative">
                    <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search questions or options..."
                      value={questionSearch}
                      onChange={(e) => setQuestionSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <select
                      value={questionCategoryFilter}
                      onChange={(e) => setQuestionCategoryFilter(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="ALL">All Categories ({questions.length})</option>
                      {Array.from(new Set(questions.map((q) => q.category || "General"))).map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Questions List */}
              <div className="space-y-3">
                {questions
                  .filter((q) => {
                    if (
                      questionCategoryFilter !== "ALL" &&
                      (q.category || "General") !== questionCategoryFilter
                    ) {
                      return false;
                    }
                    if (!questionSearch) return true;
                    const s = questionSearch.toLowerCase();
                    return (
                      q.questionText.toLowerCase().includes(s) ||
                      q.optionA.toLowerCase().includes(s) ||
                      q.optionB.toLowerCase().includes(s) ||
                      q.optionC.toLowerCase().includes(s) ||
                      q.optionD.toLowerCase().includes(s) ||
                      (q.category || "").toLowerCase().includes(s)
                    );
                  })
                  .map((q, idx) => (
                    <div
                      key={q.id}
                      className={`rounded-2xl border p-4 sm:p-5 space-y-3 shadow-xs transition-all ${
                        q.isActive !== false
                          ? "bg-white border-slate-200"
                          : "bg-slate-100/80 border-slate-300 opacity-75"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-white text-[11px] font-bold">
                              Q{idx + 1}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-brand-orange border border-orange-200 text-[10px] font-bold">
                              {q.category || "Intersection Right-of-Way"}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleToggleQuestionActive(q)}
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 border ${
                                q.isActive !== false
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-slate-200 text-slate-600 border-slate-300"
                              }`}
                            >
                              {q.isActive !== false ? (
                                <>
                                  <Eye className="w-3 h-3" />
                                  <span>Active in Exam</span>
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3 h-3" />
                                  <span>Hidden</span>
                                </>
                              )}
                            </button>
                          </div>

                          <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                            {q.questionText}
                          </h3>
                        </div>

                        {/* Reorder / Edit / Delete Controls */}
                        <div className="flex items-center gap-1.5 self-start flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => handleMoveQuestion(q.id, "up")}
                            disabled={idx === 0}
                            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-30"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveQuestion(q.id, "down")}
                            disabled={idx === questions.length - 1}
                            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-30"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingQuestion({ ...q })}
                            className="px-3 py-2 rounded-lg bg-orange-50 hover:bg-orange-100 text-brand-orange border border-orange-200 text-xs font-bold flex items-center gap-1"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteQuestion(q)}
                            className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200"
                            title="Delete Question"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* 4 Options Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {(["A", "B", "C", "D"] as const).map((opt) => {
                          const text =
                            opt === "A"
                              ? q.optionA
                              : opt === "B"
                              ? q.optionB
                              : opt === "C"
                              ? q.optionC
                              : q.optionD;
                          const isCorrect = q.correctOption === opt;
                          return (
                            <div
                              key={opt}
                              className={`p-2.5 rounded-xl border flex items-start gap-2 ${
                                isCorrect
                                  ? "bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold"
                                  : "bg-slate-50 border-slate-200 text-slate-700"
                              }`}
                            >
                              <span
                                className={`w-5 h-5 rounded-md flex items-center justify-center text-[11px] font-bold flex-shrink-0 ${
                                  isCorrect
                                    ? "bg-emerald-600 text-white"
                                    : "bg-slate-200 text-slate-700"
                                }`}
                              >
                                {opt}
                              </span>
                              <span className="leading-snug flex-1">{text}</span>
                              {isCorrect && (
                                <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {q.explanation && (
                        <p className="text-[11px] text-slate-500 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                          <strong>Explanation:</strong> {q.explanation}
                        </p>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 3: ALL CANDIDATES                                     */}
          {/* ========================================================= */}
          {activeTab === "candidates" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-5 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    All Registered Candidates ({candidates.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Complete student registry across all monthly batches.
                  </p>
                </div>
                <button
                  onClick={downloadCandidatesCSV}
                  disabled={candidates.length === 0}
                  className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold flex items-center gap-1.5 self-start sm:self-center disabled:opacity-50"
                >
                  <FileSpreadsheet className="w-4 h-4 text-amber-700" />
                  <span>Export CSV</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-8 relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search name, phone, email, batch, or address..."
                    value={candidateSearch}
                    onChange={(e) => setCandidateSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div className="sm:col-span-4">
                  <select
                    value={candidateFilter}
                    onChange={(e) => setCandidateFilter(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="ALL">All Statuses ({candidates.length})</option>
                    <option value="COMPLETED">Completed Exam Only</option>
                    <option value="PENDING">Pending / Enrolled Only</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                {candidates
                  .filter((c) => {
                    if (candidateFilter === "COMPLETED" && !c.attempted) return false;
                    if (candidateFilter === "PENDING" && c.attempted) return false;
                    if (!candidateSearch) return true;
                    const q = candidateSearch.toLowerCase();
                    return (
                      c.name?.toLowerCase().includes(q) ||
                      c.phone?.includes(q) ||
                      c.email?.toLowerCase().includes(q) ||
                      c.address?.toLowerCase().includes(q) ||
                      c.batchName?.toLowerCase().includes(q)
                    );
                  })
                  .map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-900 text-sm">{c.name}</span>
                          <span className="text-[11px] font-mono text-brand-orange font-semibold">
                            {c.candidateCode}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-200/70 text-slate-700 text-[10px] font-bold">
                            {c.standard}
                          </span>
                        </div>
                        <p className="text-slate-600">
                          {c.phone} &bull; {c.email || "No email"} &bull;{" "}
                          <strong className="text-slate-800">{c.batchName || c.slotName}</strong>
                        </p>
                        <p className="text-slate-500 truncate max-w-xl">{c.address}</p>
                      </div>

                      <div className="flex items-center gap-3 self-start sm:self-center flex-shrink-0">
                        {c.attempted ? (
                          <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                            Score: {c.score}/30
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-bold">
                            Enrolled
                          </span>
                        )}
                        <Link
                          href={`/portal/${c.sessionToken}`}
                          target="_blank"
                          className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-800 font-bold hover:border-brand-orange flex items-center gap-1"
                        >
                          <span>Portal</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 4: TRAFFIC SOLDIERS (VOLUNTEERS)                      */}
          {/* ========================================================= */}
          {activeTab === "volunteers" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-5 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    Traffic Soldiers &amp; Volunteers ({volunteers.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Categories: Student, Working Professional, and Citizen.
                  </p>
                </div>
                <button
                  onClick={downloadVolunteersCSV}
                  disabled={volunteers.length === 0}
                  className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold flex items-center gap-1.5 self-start sm:self-center disabled:opacity-50"
                >
                  <FileSpreadsheet className="w-4 h-4 text-amber-700" />
                  <span>Export CSV</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-8 relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search volunteer name, phone, or email..."
                    value={volunteerSearch}
                    onChange={(e) => setVolunteerSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div className="sm:col-span-4">
                  <select
                    value={volunteerRoleFilter}
                    onChange={(e) => setVolunteerRoleFilter(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="ALL">All Categories ({volunteers.length})</option>
                    <option value="Student">Student</option>
                    <option value="Working Professional">Working Professional</option>
                    <option value="Citizen">Citizen</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {volunteers
                  .filter((v) => {
                    if (
                      volunteerRoleFilter !== "ALL" &&
                      v.occupation?.toLowerCase() !== volunteerRoleFilter.toLowerCase()
                    ) {
                      return false;
                    }
                    if (!volunteerSearch) return true;
                    const q = volunteerSearch.toLowerCase();
                    return (
                      v.fullName?.toLowerCase().includes(q) ||
                      v.phone?.includes(q) ||
                      v.email?.toLowerCase().includes(q)
                    );
                  })
                  .map((v) => (
                    <div
                      key={v.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">{v.fullName}</h4>
                          <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-50 text-brand-orange border border-orange-200">
                            {v.occupation}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {new Date(v.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="text-slate-700 space-y-0.5">
                        <p>{v.phone} &bull; {v.email}</p>
                        <p className="text-slate-500">Focus: {v.domainInterest}</p>
                        <p className="text-slate-500">Availability: {v.availability}</p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 5: EXCEL & EMAIL REPORTS                              */}
          {/* ========================================================= */}
          {activeTab === "reports" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5 shadow-xs">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  Batch Excel Export &amp; NGO Report Mailer
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Compile a formatted multi-sheet Excel dossier for any batch and email it directly to NGO leadership.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                <div className="md:col-span-8 space-y-1.5">
                  <label className="block text-xs font-bold uppercase text-slate-700">
                    Select Exam Batch
                  </label>
                  <select
                    value={selectedSlotForExport}
                    onChange={(e) => setSelectedSlotForExport(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-xs sm:text-sm font-medium"
                  >
                    {batches.map((b) => (
                      <option key={b.slotId} value={b.slotId}>
                        {b.batchName} ({b.totalAttempts} submissions)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-4">
                  <button
                    onClick={handleTriggerPipeline}
                    disabled={pipelineRunning || !selectedSlotForExport}
                    className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>{pipelineRunning ? "Exporting..." : "Send Excel Report"}</span>
                  </button>
                </div>
              </div>

              {pipelineResult && (
                <div
                  className={`p-4 rounded-xl border text-xs ${
                    pipelineResult.success
                      ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                      : "bg-red-50 border-red-200 text-red-900"
                  }`}
                >
                  {pipelineResult.success ? (
                    <p>
                      Report <strong>{pipelineResult.filename}</strong> ({pipelineResult.candidatesCount} candidates) sent to{" "}
                      <strong>{pipelineResult.recipient}</strong>.
                    </p>
                  ) : (
                    <p>{pipelineResult.error}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 grid grid-cols-6 px-1 py-1.5 shadow-lg">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[9px] font-bold transition-colors ${
                isActive ? "text-brand-orange bg-orange-50/70" : "text-slate-500"
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* ========================================================= */}
      {/* MODAL: ADD / EDIT EXAM PAPER QUESTION                     */}
      {/* ========================================================= */}
      {editingQuestion && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-2xl w-full p-5 sm:p-6 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-bold uppercase text-brand-orange">
                  Exam Paper Design
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {editingQuestion.id ? "Edit Existing Exam Question" : "Add New Exam Question"}
                </h3>
              </div>
              <button
                onClick={() => setEditingQuestion(null)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestion} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Intersection Right-of-Way"
                    value={editingQuestion.category || ""}
                    onChange={(e) =>
                      setEditingQuestion({ ...editingQuestion, category: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Correct Answer Option *</label>
                  <select
                    value={editingQuestion.correctOption || "B"}
                    onChange={(e) =>
                      setEditingQuestion({
                        ...editingQuestion,
                        correctOption: e.target.value as "A" | "B" | "C" | "D",
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold"
                  >
                    <option value="A">Option A is Correct</option>
                    <option value="B">Option B is Correct</option>
                    <option value="C">Option C is Correct</option>
                    <option value="D">Option D is Correct</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Question Text *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Enter the question based on the video scenario..."
                  value={editingQuestion.questionText || ""}
                  onChange={(e) =>
                    setEditingQuestion({ ...editingQuestion, questionText: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Option A *</label>
                  <input
                    type="text"
                    required
                    value={editingQuestion.optionA || ""}
                    onChange={(e) =>
                      setEditingQuestion({ ...editingQuestion, optionA: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Option B *</label>
                  <input
                    type="text"
                    required
                    value={editingQuestion.optionB || ""}
                    onChange={(e) =>
                      setEditingQuestion({ ...editingQuestion, optionB: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Option C *</label>
                  <input
                    type="text"
                    required
                    value={editingQuestion.optionC || ""}
                    onChange={(e) =>
                      setEditingQuestion({ ...editingQuestion, optionC: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Option D *</label>
                  <input
                    type="text"
                    required
                    value={editingQuestion.optionD || ""}
                    onChange={(e) =>
                      setEditingQuestion({ ...editingQuestion, optionD: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Answer Explanation (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Why is this option correct?"
                  value={editingQuestion.explanation || ""}
                  onChange={(e) =>
                    setEditingQuestion({ ...editingQuestion, explanation: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={editingQuestion.isActive !== false}
                  onChange={(e) =>
                    setEditingQuestion({ ...editingQuestion, isActive: e.target.checked })
                  }
                  className="w-4 h-4 rounded text-brand-orange"
                />
                <span>Active in live student exam paper</span>
              </label>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingQuestion(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingQuestion}
                  className="px-5 py-2.5 rounded-xl bg-brand-orange hover:bg-orange-600 text-white font-bold flex items-center gap-1.5 disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{savingQuestion ? "Saving..." : "Save Exam Question"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: PARCEL SHIPPED NOTIFICATION                        */}
      {/* ========================================================= */}
      {shipModalWinner && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-bold uppercase text-emerald-700">
                  Prize Parcel Dispatch
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Inform Winner: Parcel Shipped
                </h3>
              </div>
              <button
                onClick={() => setShipModalWinner(null)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 text-xs space-y-1">
              <p className="font-bold text-slate-900">
                #{shipModalWinner.winner.rank} {shipModalWinner.winner.name} ({shipModalWinner.batchName})
              </p>
              <p className="text-slate-600">{shipModalWinner.winner.email || "No email on file"}</p>
              <p className="text-slate-700 font-medium pt-1">
                <strong>Address:</strong> {shipModalWinner.winner.address}
              </p>
            </div>

            <form onSubmit={handleConfirmShipParcel} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Courier Service Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. India Post / Delhivery / BlueDart"
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Tracking Number / AWB (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. EK123456789IN"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Note for Winner (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Expected delivery in 3-5 working days"
                  value={shipNotes}
                  onChange={(e) => setShipNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShipModalWinner(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={shippingSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Package className="w-4 h-4" />
                  <span>{shippingSubmitting ? "Sending Mail..." : "Mark Shipped & Send Mail"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: CREATE CUSTOM EXAM BATCH                           */}
      {/* ========================================================= */}
      {showCreateBatchModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-extrabold text-slate-900">Create Custom Exam Batch</h3>
              <button
                onClick={() => setShowCreateBatchModal(false)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomBatch} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Batch Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. January 9, 2027 Batch"
                  value={newBatch.batchName}
                  onChange={(e) => setNewBatch({ ...newBatch, batchName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Exam Open Date &amp; Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={newBatch.examStartTime}
                  onChange={(e) => setNewBatch({ ...newBatch, examStartTime: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Orientation Video URL *</label>
                <input
                  type="url"
                  required
                  value={newBatch.youtubeUrl}
                  onChange={(e) => setNewBatch({ ...newBatch, youtubeUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateBatchModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingBatch}
                  className="px-5 py-2.5 rounded-xl bg-brand-orange text-white font-bold disabled:opacity-50"
                >
                  {creatingBatch ? "Saving..." : "Create Batch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SuperAdminDashboard() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
          <div className="w-8 h-8 border-4 border-brand-orange border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
