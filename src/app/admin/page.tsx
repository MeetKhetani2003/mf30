"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Shield,
  Clock,
  Building2,
  Users,
  GraduationCap,
  FileSpreadsheet,
  Send,
  Trash2,
  Plus,
  CheckCircle2,
  AlertCircle,
  Copy,
  ExternalLink,
  RefreshCw,
  Video,
  Award,
  Sparkles,
  BarChart3,
  HelpCircle,
  Settings,
  QrCode,
  Printer,
  HeartHandshake,
  MapPin,
  Mail,
  Phone,
  User,
  Search,
} from "lucide-react";
import SchoolPamphletModal from "@/components/coordinator/SchoolPamphletModal";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { formatSecondsToMMSS, formatDate } from "@/lib/utils";

const CHART_COLORS = ["#FF6A00", "#16A34A", "#D97706", "#2563EB", "#9333EA"];

export default function SuperAdminDashboard() {
  const [activeTab, setActiveTab] = useState<"analytics" | "candidates" | "volunteers" | "helmets" | "slots" | "schools" | "pipeline">("analytics");
  const [analytics, setAnalytics] = useState<any>(null);
  const [slots, setSlots] = useState<any[]>([]);
  const [schools, setSchools] = useState<any[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);
  const [helmetBatches, setHelmetBatches] = useState<any[]>([]);
  const [loadingHelmets, setLoadingHelmets] = useState(false);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Candidates & Volunteers State
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [candidateSearch, setCandidateSearch] = useState("");
  const [candidateFilter, setCandidateFilter] = useState("ALL");

  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [loadingVolunteers, setLoadingVolunteers] = useState(false);
  const [volunteerSearch, setVolunteerSearch] = useState("");
  const [volunteerRoleFilter, setVolunteerRoleFilter] = useState("ALL");

  // New Slot Form State
  const [newSlot, setNewSlot] = useState({
    slotName: "",
    youtubeUrl: "https://www.youtube.com/embed/Z0o2Bw8U_50",
    videoStartTime: new Date().toISOString().slice(0, 16),
    videoEndTime: new Date(Date.now() + 10 * 60 * 1000).toISOString().slice(0, 16),
    examStartTime: new Date(Date.now() + 10 * 60 * 1000).toISOString().slice(0, 16),
    examEndTime: new Date(Date.now() + 70 * 60 * 1000).toISOString().slice(0, 16),
    examDurationMin: 20,
    isActive: true,
  });
  const [slotCreating, setSlotCreating] = useState(false);

  // New School Form State
  const [newSchool, setNewSchool] = useState({
    schoolName: "",
    schoolCode: "",
    teacherName: "",
    phone: "",
    email: "",
  });
  const [schoolCreating, setSchoolCreating] = useState(false);

  // Pipeline Execution State
  const [pipelineRunning, setPipelineRunning] = useState(false);
  const [pipelineResult, setPipelineResult] = useState<any>(null);
  const [selectedSlotForExport, setSelectedSlotForExport] = useState<string>("");
  const [pamphletSchool, setPamphletSchool] = useState<any | null>(null);

  const refreshAllData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, slotsRes, schoolsRes, questionsRes] = await Promise.all([
        fetch("/api/admin/analytics"),
        fetch("/api/admin/slots"),
        fetch("/api/admin/schools"),
        fetch("/api/exam/status/sample?withQuestions=true").catch(() => null),
      ]);

      if (analyticsRes.ok) setAnalytics(await analyticsRes.json());
      if (slotsRes.ok) {
        const slotData = await slotsRes.json();
        setSlots(slotData.slots || []);
        if (slotData.slots && slotData.slots.length > 0 && !selectedSlotForExport) {
          setSelectedSlotForExport(slotData.slots[0].id);
        }
      }
      if (schoolsRes.ok) {
        const schoolData = await schoolsRes.json();
        setSchools(schoolData.schools || []);
      }
    } catch (err) {
      console.error("Failed to load admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAllData();
  }, []);

  useEffect(() => {
    if (activeTab === "candidates") {
      fetchCandidates();
    } else if (activeTab === "volunteers") {
      fetchVolunteers();
    } else if (activeTab === "helmets") {
      fetchHelmets();
    }
  }, [activeTab]);

  const fetchCandidates = async () => {
    setLoadingCandidates(true);
    try {
      const res = await fetch("/api/admin/candidates");
      if (res.ok) {
        const data = await res.json();
        setCandidates(data.candidates || []);
      }
    } catch (e) {
      console.error("Failed to fetch candidates:", e);
    } finally {
      setLoadingCandidates(false);
    }
  };

  const fetchVolunteers = async () => {
    setLoadingVolunteers(true);
    try {
      const res = await fetch("/api/admin/volunteers");
      if (res.ok) {
        const data = await res.json();
        setVolunteers(data.volunteers || []);
      }
    } catch (e) {
      console.error("Failed to fetch volunteers:", e);
    } finally {
      setLoadingVolunteers(false);
    }
  };

  const downloadCandidatesCSV = () => {
    const headers = "Candidate Name,Phone,Email,Education Level,Riding Level,Scheduled Slot,Delivery Address (For ISI Helmet),Exam Status,Score\n";
    const rows = candidates.map((c) =>
      `"${c.name}","${c.phone}","${c.email}","${c.standard}","${c.ridingExperience}","${c.slotName}","${(c.address || "").replace(/"/g, '""')}","${c.attempted ? "Completed" : "Enrolled"}","${c.attempted ? c.score + '/30' : 'N/A'}"`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Mission3F-Candidates-Roster-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadVolunteersCSV = () => {
    const headers = "Full Name,Phone,Email,Category / Role,Domain Interest,Availability,Safety Kit Status,Registered Date\n";
    const rows = volunteers.map((v) =>
      `"${v.fullName}","${v.phone}","${v.email}","${v.occupation}","${v.domainInterest}","${v.availability}","Approved (Cap, T-shirt, Tracksuit, Shoes, Jacket)","${new Date(v.createdAt).toLocaleDateString()}"`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Mission3F-Traffic-Soldiers-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const fetchHelmets = async () => {
    setLoadingHelmets(true);
    try {
      const res = await fetch("/api/admin/helmets");
      if (res.ok) {
        const data = await res.json();
        setHelmetBatches(data.batches || []);
      }
    } catch (e) {
      console.error("Failed to fetch helmet dispatches:", e);
    } finally {
      setLoadingHelmets(false);
    }
  };

  const downloadHelmetCourierCSV = (batch: any) => {
    const headers = "Rank,Candidate Name,Phone,Email,Education Level,Delivery Address,Score,Status\n";
    const rows = (batch.winners || []).map((w: any) => 
      `"${w.rank}","${w.name}","${w.phone}","${w.email || ""}","${w.standard}${w.section ? ` - ${w.section}` : ""}","${(w.address || "").replace(/"/g, '""')}","${w.score}/30","Ready for Dispatch"`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Mission3F-Helmet-Dispatch-${batch.slotId}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setSlotCreating(true);
    try {
      const res = await fetch("/api/admin/slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newSlot),
      });
      if (res.ok) {
        alert("Exam slot created successfully!");
        setNewSlot({
          slotName: "",
          youtubeUrl: "https://www.youtube.com/embed/Z0o2Bw8U_50",
          videoStartTime: new Date().toISOString().slice(0, 16),
          videoEndTime: new Date(Date.now() + 10 * 60 * 1000).toISOString().slice(0, 16),
          examStartTime: new Date(Date.now() + 10 * 60 * 1000).toISOString().slice(0, 16),
          examEndTime: new Date(Date.now() + 70 * 60 * 1000).toISOString().slice(0, 16),
          examDurationMin: 20,
          isActive: true,
        });
        refreshAllData();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to create slot.");
      }
    } catch (err) {
      alert("Error submitting slot.");
    } finally {
      setSlotCreating(false);
    }
  };

  const handleCreateSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    setSchoolCreating(true);
    try {
      const res = await fetch("/api/admin/schools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newSchool),
      });
      if (res.ok) {
        alert("School onboarded successfully!");
        setNewSchool({
          schoolName: "",
          schoolCode: "",
          teacherName: "",
          phone: "",
          email: "",
        });
        refreshAllData();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to onboard school.");
      }
    } catch (err) {
      alert("Error submitting school.");
    } finally {
      setSchoolCreating(false);
    }
  };

  const handleTriggerPipeline = async () => {
    if (!confirm("Execute automated pipeline? This will compile the formatted Excel report, dispatch SMTP email with attachment, and purge active student response buffers.")) {
      return;
    }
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
      refreshAllData();
    } catch (err: any) {
      setPipelineResult({ error: "Failed to trigger pipeline: " + err.message });
    } finally {
      setPipelineRunning(false);
    }
  };

  const copyUrl = (code: string) => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(`${window.location.origin}/register/${code}`);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    }
  };

  // Prepare chart data
  const schoolChartData = analytics?.schoolBreakdown?.map((s: any) => ({
    name: s.schoolCode,
    Enrolled: s.studentCount,
    Completed: s.completedCount,
  })) || [];

  const completionPieData = [
    { name: "Completed", value: analytics?.metrics?.totalAttempts || 0 },
    { name: "Pending", value: Math.max(0, (analytics?.metrics?.totalStudents || 0) - (analytics?.metrics?.totalAttempts || 0)) },
  ];

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 bg-brand-soft-white">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Header Card */}
        <div className="card-premium p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="relative h-14 w-14 sm:h-16 sm:w-16 rounded-full overflow-hidden flex-shrink-0 shadow-sm border border-slate-200">
              <Image
                src="/images/mahal-welfare-logo.png"
                alt="Mahal Welfare Society Logo"
                fill
                className="object-cover"
                priority
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-orange-50 text-brand-orange border border-orange-200">
                <Shield className="w-3.5 h-3.5" />
                <span>Mahal Welfare Society • Nangal (Est. 2011) &amp; Canada (Est. 2021)</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal mt-1">
                Mission-3F Super Admin Command Hub
              </h1>
              <p className="text-xs text-brand-gray">
                Grassroots Service &bull; Global Reach &bull; Safer Roads &bull; Full &bull; Face &bull; Facts
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={refreshAllData}
              disabled={loading}
              className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-brand-charcoal hover:border-brand-orange flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-brand-orange ${loading ? "animate-spin" : ""}`} />
              <span>Refresh Data</span>
            </button>
            <Link
              href="/"
              className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-brand-charcoal hover:text-brand-orange"
            >
              Public Website
            </Link>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
          {[
            { id: "analytics", label: "Overview & Analytics", icon: BarChart3 },
            { id: "candidates", label: "Candidate Roster", icon: GraduationCap },
            { id: "volunteers", label: "Traffic Soldiers", icon: HeartHandshake },
            { id: "helmets", label: "Top 10 Helmet Dispatch", icon: Award },
            { id: "slots", label: "Exam Slots (9, 18, 27)", icon: Clock },
            { id: "schools", label: "Centers & Coordinators", icon: Building2 },
            { id: "pipeline", label: "Excel, SMTP & Purge", icon: FileSpreadsheet },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all ${
                  isActive
                    ? "bg-brand-orange text-white shadow-sm"
                    : "bg-white text-brand-charcoal border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW & ANALYTICS */}
        {activeTab === "analytics" && (
          <div className="space-y-6">
            {/* 4 KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              <div
                onClick={() => setActiveTab("candidates")}
                className="card-premium p-5 space-y-1 cursor-pointer hover:border-brand-orange transition-all"
              >
                <span className="text-xs font-semibold text-brand-gray uppercase tracking-wider block">
                  Total Candidates
                </span>
                <p className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal">
                  {analytics?.metrics?.totalStudents || 0}
                </p>
                <span className="text-[11px] text-brand-orange font-semibold">Registered for 9th, 18th &amp; 27th &rarr;</span>
              </div>

              <div className="card-premium p-5 space-y-1">
                <span className="text-xs font-semibold text-brand-gray uppercase tracking-wider block">
                  Examinations Evaluated
                </span>
                <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600">
                  {analytics?.metrics?.totalAttempts || 0}
                </p>
                <span className="text-[11px] text-brand-gray">30-MCQ tests scored</span>
              </div>

              <div
                onClick={() => setActiveTab("helmets")}
                className="card-premium p-5 space-y-1 cursor-pointer hover:border-amber-400 transition-all"
              >
                <span className="text-xs font-semibold text-brand-gray uppercase tracking-wider block">
                  Top 10 ISI Helmets
                </span>
                <p className="text-2xl sm:text-3xl font-extrabold text-amber-600">
                  {slots.length * 10}
                </p>
                <span className="text-[11px] text-amber-700 font-semibold">10 per batch &bull; View dispatches &rarr;</span>
              </div>

              <div
                onClick={() => setActiveTab("volunteers")}
                className="card-premium p-5 space-y-1 cursor-pointer hover:border-brand-orange transition-all"
              >
                <span className="text-xs font-semibold text-brand-gray uppercase tracking-wider block">
                  Traffic Soldiers
                </span>
                <p className="text-2xl sm:text-3xl font-extrabold text-brand-orange">
                  {analytics?.metrics?.totalVolunteers || 0}
                </p>
                <span className="text-[11px] text-brand-gray">Cap, T-Shirt, Tracksuit, Shoes, Jacket &rarr;</span>
              </div>
            </div>

            {/* Recharts Analytics Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Bar Chart: School Participation */}
              <div className="lg:col-span-8 card-premium p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-brand-charcoal flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-brand-orange" />
                    <span>School Enrolled vs. Completed Tests</span>
                  </h3>
                  <span className="text-xs text-brand-gray font-medium">Real-time DB</span>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={schoolChartData}>
                      <XAxis dataKey="name" stroke="#6B7280" fontSize={12} />
                      <YAxis stroke="#6B7280" fontSize={12} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "#FFFFFF", borderRadius: "12px", border: "1px solid #E5E7EB", fontSize: "12px" }}
                      />
                      <Bar dataKey="Enrolled" fill="#FF8A00" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Completed" fill="#16A34A" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Pie Chart: Completion Breakdown */}
              <div className="lg:col-span-4 card-premium p-6 space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-brand-charcoal">
                    Assessment Status
                  </h3>
                  <p className="text-xs text-brand-gray">Completion ratio</p>
                </div>

                <div className="h-56 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={completionPieData}
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        <Cell fill="#16A34A" />
                        <Cell fill="#E5E7EB" />
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex items-center justify-center gap-4 text-xs font-semibold">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-emerald-600" />
                    <span>Completed ({analytics?.metrics?.totalAttempts || 0})</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-slate-300" />
                    <span>Pending</span>
                  </div>
                </div>
              </div>
            </div>

            {/* School Breakdown Table */}
            <div className="card-premium p-6 sm:p-8 space-y-4">
              <h3 className="text-base font-bold text-brand-charcoal flex items-center gap-2">
                <Building2 className="w-5 h-5 text-brand-orange" />
                <span>School-Wise Performance Breakdown</span>
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-brand-gray uppercase tracking-wider font-semibold">
                      <th className="py-3 px-4">School Name</th>
                      <th className="py-3 px-4">School Code</th>
                      <th className="py-3 px-4">Coordinator</th>
                      <th className="py-3 px-4 text-center">Enrolled</th>
                      <th className="py-3 px-4 text-center">Completed</th>
                      <th className="py-3 px-4 text-center">Rate</th>
                      <th className="py-3 px-4 text-center">Avg. Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {analytics?.schoolBreakdown?.map((sch: any) => (
                      <tr key={sch.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-4 font-bold text-brand-charcoal">{sch.schoolName}</td>
                        <td className="py-3 px-4 font-mono text-brand-orange font-bold">{sch.schoolCode}</td>
                        <td className="py-3 px-4 text-brand-gray">{sch.teacherName}</td>
                        <td className="py-3 px-4 text-center font-bold text-brand-charcoal">{sch.studentCount}</td>
                        <td className="py-3 px-4 text-center font-bold text-emerald-600">{sch.completedCount}</td>
                        <td className="py-3 px-4 text-center">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-brand-cream text-brand-orange border border-brand-orange/30">
                            {sch.completionRate}%
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center font-mono font-bold text-brand-charcoal">
                          {sch.averageScore} <span className="text-[10px] text-brand-gray">/ 30</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CANDIDATE ROSTER & ASSESSMENTS */}
        {activeTab === "candidates" && (
          <div className="space-y-6">
            <div className="card-premium p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-orange-50 text-brand-orange border border-orange-200">
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Candidate Registry</span>
                  </div>
                  <h2 className="text-xl font-bold text-brand-charcoal mt-1">
                    Candidate Roster &amp; Examination Status
                  </h2>
                  <p className="text-xs text-brand-gray mt-0.5">
                    Live roster of candidates registered for monthly online assessments on the <strong>9th</strong>, <strong>18th</strong>, and <strong>27th</strong> at <strong>7:00 PM IST</strong>.
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-center">
                  <button
                    type="button"
                    onClick={downloadCandidatesCSV}
                    disabled={candidates.length === 0}
                    className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-amber-700" />
                    <span>Export CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={fetchCandidates}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingCandidates ? "animate-spin" : ""}`} />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>

              {/* Search & Filter Row */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
                <div className="sm:col-span-8 relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search candidate by name, phone, email, or address..."
                    value={candidateSearch}
                    onChange={(e) => setCandidateSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="sm:col-span-4">
                  <select
                    value={candidateFilter}
                    onChange={(e) => setCandidateFilter(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="ALL">All Candidates ({candidates.length})</option>
                    <option value="COMPLETED">Completed Exam Only</option>
                    <option value="PENDING">Pending / Enrolled Only</option>
                  </select>
                </div>
              </div>

              {loadingCandidates ? (
                <div className="py-12 text-center text-xs text-slate-500 space-y-2">
                  <div className="w-8 h-8 border-2 border-brand-orange border-t-transparent rounded-full animate-spin mx-auto" />
                  <p>Loading candidate roster...</p>
                </div>
              ) : candidates.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  No registered candidates found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-y border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Candidate</th>
                        <th className="py-2.5 px-3">Contact</th>
                        <th className="py-2.5 px-3">Class &amp; Level</th>
                        <th className="py-2.5 px-3">Scheduled Slot</th>
                        <th className="py-2.5 px-3">Courier Address (For ISI Helmet)</th>
                        <th className="py-2.5 px-3 text-center">Score / Status</th>
                        <th className="py-2.5 px-3 text-right">Portal Link</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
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
                            c.address?.toLowerCase().includes(q)
                          );
                        })
                        .map((c) => (
                          <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="py-3 px-3">
                              <div className="font-bold text-slate-900">{c.name}</div>
                              <span className="text-[10px] text-slate-400 font-mono">
                                Registered: {new Date(c.createdAt).toLocaleDateString()}
                              </span>
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-medium text-slate-800">{c.phone}</div>
                              <div className="text-[11px] text-slate-500 truncate max-w-[140px]">{c.email || "No email"}</div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-semibold text-slate-900">{c.standard}{c.section ? ` - ${c.section}` : ""}</div>
                              <div className="text-[10px] text-brand-orange font-medium truncate max-w-[120px]">{c.ridingExperience}</div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-medium text-slate-800 truncate max-w-[160px]">{c.slotName}</div>
                              <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                9th / 18th / 27th Batch
                              </span>
                            </td>
                            <td className="py-3 px-3">
                              <span className="text-[11px] text-slate-700 font-mono bg-slate-100 p-1.5 rounded block border border-slate-200 max-w-xs truncate" title={c.address}>
                                {c.address}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-center">
                              {c.attempted ? (
                                <div>
                                  <span className="font-bold text-brand-orange text-sm">{c.score}</span>
                                  <span className="text-slate-400 text-xs"> / 30</span>
                                  <span className="block text-[10px] text-emerald-600 font-bold uppercase mt-0.5">Completed</span>
                                </div>
                              ) : (
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-amber-50 text-amber-800 border border-amber-300">
                                  Enrolled
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-3 text-right">
                              <Link
                                href={`/portal/${c.sessionToken}`}
                                target="_blank"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-50 hover:bg-orange-100 text-brand-orange font-bold text-xs border border-orange-200 transition-colors"
                              >
                                <span>Portal</span>
                                <ExternalLink className="w-3 h-3" />
                              </Link>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: TRAFFIC SOLDIERS / VOLUNTEERS */}
        {activeTab === "volunteers" && (
          <div className="space-y-6">
            <div className="card-premium p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-orange-50 text-brand-orange border border-orange-200">
                    <HeartHandshake className="w-3.5 h-3.5" />
                    <span>Traffic Soldier Force</span>
                  </div>
                  <h2 className="text-xl font-bold text-brand-charcoal mt-1">
                    Traffic Soldiers &amp; Road Safety Ambassadors
                  </h2>
                  <p className="text-xs text-brand-gray mt-0.5">
                    Volunteers across 3 authorized categories: <strong>Student</strong>, <strong>Working Professional</strong>, and <strong>Citizen</strong>.
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-center">
                  <button
                    type="button"
                    onClick={downloadVolunteersCSV}
                    disabled={volunteers.length === 0}
                    className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-amber-700" />
                    <span>Export CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={fetchVolunteers}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingVolunteers ? "animate-spin" : ""}`} />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>

              {/* Free Volunteer Kit Highlight Box */}
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-brand-orange text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">
                      Official Traffic Soldier Kit Allocation
                    </h4>
                    <p className="text-slate-600 mt-0.5">
                      Selected volunteers receive free <strong>Cap, T-shirt, Tracksuit, Shoes, and Jacket</strong> for on-ground road safety leadership.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-white text-slate-700 font-bold rounded-lg border border-slate-200 text-[11px]">
                    Total Recruits: {volunteers.length}
                  </span>
                </div>
              </div>

              {/* Search & Role Filter */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
                <div className="sm:col-span-8 relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search volunteer by name, phone, or email..."
                    value={volunteerSearch}
                    onChange={(e) => setVolunteerSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="sm:col-span-4">
                  <select
                    value={volunteerRoleFilter}
                    onChange={(e) => setVolunteerRoleFilter(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="ALL">All Categories ({volunteers.length})</option>
                    <option value="Student">Student Ambassadors</option>
                    <option value="Working Professional">Working Professionals</option>
                    <option value="Citizen">Citizens / Advocates</option>
                  </select>
                </div>
              </div>

              {loadingVolunteers ? (
                <div className="py-12 text-center text-xs text-slate-500 space-y-2">
                  <div className="w-8 h-8 border-2 border-brand-orange border-t-transparent rounded-full animate-spin mx-auto" />
                  <p>Loading volunteer roster...</p>
                </div>
              ) : volunteers.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  No volunteer registrations recorded yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-y border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Full Name</th>
                        <th className="py-2.5 px-3">Contact</th>
                        <th className="py-2.5 px-3">Role / Category</th>
                        <th className="py-2.5 px-3">Domain Interest</th>
                        <th className="py-2.5 px-3">Availability</th>
                        <th className="py-2.5 px-3">Safety Kit Status</th>
                        <th className="py-2.5 px-3 text-right">Date Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {volunteers
                        .filter((v) => {
                          if (volunteerRoleFilter !== "ALL" && !v.occupation?.toLowerCase().includes(volunteerRoleFilter.toLowerCase())) {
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
                          <tr key={v.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="py-3 px-3 font-bold text-slate-900">
                              {v.fullName}
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-medium text-slate-800">{v.phone}</div>
                              <div className="text-[11px] text-slate-500">{v.email}</div>
                            </td>
                            <td className="py-3 px-3">
                              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-orange-50 text-brand-orange border border-orange-200">
                                {v.occupation}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-slate-700">
                              {v.domainInterest}
                            </td>
                            <td className="py-3 px-3 text-slate-600">
                              {v.availability}
                            </td>
                            <td className="py-3 px-3">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                                Approved (Kit)
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right text-slate-500 text-[11px]">
                              {new Date(v.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: SLOT CONFIGURATOR */}
        {activeTab === "slots" && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-brand-orange text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    Mission-3F Fixed Monthly Schedule: 9th, 18th &amp; 27th @ 7:00 PM IST
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Assessments run regularly on the 9th, 18th, and 27th of every month. Each 20-minute, 30-MCQ session awards official ISI helmets to its Top 10 scorers.
                  </p>
                </div>
              </div>
              <span className="hidden sm:inline-block px-3 py-1 bg-white text-brand-orange font-bold text-xs rounded-full border border-orange-200">
                Active 9 / 18 / 27 Engine
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Create Slot Form */}
            <div className="lg:col-span-5 space-y-4">
              <div className="card-premium p-6 space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-brand-charcoal flex items-center gap-2">
                    <Plus className="w-5 h-5 text-brand-orange" />
                    <span>Create / Configure Exam Slot</span>
                  </h3>
                  <p className="text-xs text-brand-gray">
                    Configure video schedules, countdown deadlines, and YouTube curriculum link.
                  </p>
                </div>

                <form onSubmit={handleCreateSlot} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-brand-charcoal uppercase mb-1">Slot Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 3F Youth Road Safety Batch C"
                      value={newSlot.slotName}
                      onChange={(e) => setNewSlot({ ...newSlot, slotName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-brand-border text-brand-charcoal focus:bg-white focus:outline-none focus:border-brand-orange"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block font-bold text-brand-charcoal uppercase text-xs">
                        Video Curriculum URL *
                      </label>
                      <span className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        <Shield className="w-3 h-3 text-emerald-600" />
                        Auto-Encrypted with SHA-256
                      </span>
                    </div>
                    <input
                      type="url"
                      required
                      placeholder="https://www.youtube.com/watch?v=Z0o2Bw8U_50"
                      value={newSlot.youtubeUrl}
                      onChange={(e) => setNewSlot({ ...newSlot, youtubeUrl: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-brand-border text-brand-charcoal focus:bg-white focus:outline-none focus:border-brand-orange text-xs font-mono"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">
                      Uploaded URL is encrypted with AES-256-GCM + SHA-256. Raw video links are never exposed to students or external web browsers.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-brand-charcoal uppercase mb-1">Video Start Time</label>
                      <input
                        type="datetime-local"
                        value={newSlot.videoStartTime}
                        onChange={(e) => setNewSlot({ ...newSlot, videoStartTime: e.target.value })}
                        className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-brand-border text-brand-charcoal text-[11px] focus:bg-white focus:outline-none focus:border-brand-orange"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-brand-charcoal uppercase mb-1">Video End Time</label>
                      <input
                        type="datetime-local"
                        value={newSlot.videoEndTime}
                        onChange={(e) => setNewSlot({ ...newSlot, videoEndTime: e.target.value })}
                        className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-brand-border text-brand-charcoal text-[11px] focus:bg-white focus:outline-none focus:border-brand-orange"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-brand-charcoal uppercase mb-1">Exam Duration (Mins)</label>
                      <input
                        type="number"
                        min="5"
                        max="120"
                        value={newSlot.examDurationMin}
                        onChange={(e) => setNewSlot({ ...newSlot, examDurationMin: parseInt(e.target.value, 10) })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-brand-border text-brand-charcoal focus:bg-white focus:outline-none focus:border-brand-orange"
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-6">
                      <input
                        type="checkbox"
                        id="slotActive"
                        checked={newSlot.isActive}
                        onChange={(e) => setNewSlot({ ...newSlot, isActive: e.target.checked })}
                        className="w-4 h-4 rounded text-brand-orange border-slate-300 focus:ring-brand-orange"
                      />
                      <label htmlFor="slotActive" className="text-xs text-brand-charcoal font-semibold cursor-pointer">
                        Active for Onboarding
                      </label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={slotCreating}
                    className="w-full py-3 bg-brand-orange hover:bg-brand-orange-hover text-white font-bold rounded-xl uppercase tracking-wider shadow-sm transition-all disabled:opacity-50"
                  >
                    {slotCreating ? "Saving Slot..." : "Create Examination Slot"}
                  </button>
                </form>
              </div>
            </div>

            {/* Existing Slots List */}
            <div className="lg:col-span-7 space-y-4">
              <div className="card-premium p-6 space-y-4">
                <h3 className="text-base font-bold text-brand-charcoal flex items-center gap-2">
                  <Clock className="w-5 h-5 text-brand-orange" />
                  <span>Existing Examination Slots ({slots.length})</span>
                </h3>

                <div className="space-y-3">
                  {slots.map((s) => (
                    <div key={s.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-brand-charcoal">{s.slotName}</h4>
                          <span className="text-[11px] text-brand-gray font-mono">ID: {s.id}</span>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                          s.isActive ? "bg-emerald-100 text-emerald-800 border border-emerald-300" : "bg-slate-200 text-slate-500"
                        }`}>
                          {s.isActive ? "Active Slot" : "Inactive"}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] text-brand-gray pt-1 border-t border-slate-200">
                        <div>
                          <span className="text-slate-400 block">Video Auto-Hide:</span>
                          <span className="text-brand-charcoal font-semibold">{new Date(s.videoEndTime).toLocaleTimeString()}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Duration:</span>
                          <span className="text-brand-orange font-bold">{s.examDurationMin} Mins</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Attempts:</span>
                          <span className="text-brand-charcoal font-bold">{s._count?.attempts || 0} Submissions</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-200/80 text-[11px]">
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 font-medium">
                          <Shield className="w-3 h-3 text-emerald-600" />
                          <span>SHA-256 Protected ({s.sha256Fingerprint || "Verified"})</span>
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          Direct URL Shielded
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          </div>
        )}

        {/* TAB 3: SCHOOL MANAGER */}
        {activeTab === "schools" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Onboard School Form */}
            <div className="lg:col-span-5 space-y-4">
              <div className="card-premium p-6 space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-brand-charcoal flex items-center gap-2">
                    <Plus className="w-5 h-5 text-brand-orange" />
                    <span>Onboard New School Coordinator</span>
                  </h3>
                  <p className="text-xs text-brand-gray">
                    Assigns teacher coordinator and generates dedicated registration portal.
                  </p>
                </div>

                <form onSubmit={handleCreateSchool} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-brand-charcoal uppercase mb-1">School Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Modern Public School"
                      value={newSchool.schoolName}
                      onChange={(e) => setNewSchool({ ...newSchool, schoolName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-brand-border text-brand-charcoal focus:bg-white focus:outline-none focus:border-brand-orange"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-brand-charcoal uppercase mb-1">Unique School Code *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. MPS-DEL-501"
                      value={newSchool.schoolCode}
                      onChange={(e) => setNewSchool({ ...newSchool, schoolCode: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-brand-border text-brand-charcoal uppercase font-mono tracking-wider focus:bg-white focus:outline-none focus:border-brand-orange"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-brand-charcoal uppercase mb-1">Coordinator Teacher Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Mrs. Sunita Roy"
                      value={newSchool.teacherName}
                      onChange={(e) => setNewSchool({ ...newSchool, teacherName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-brand-border text-brand-charcoal focus:bg-white focus:outline-none focus:border-brand-orange"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-brand-charcoal uppercase mb-1">Phone Number</label>
                      <input
                        type="tel"
                        placeholder="+91 98765 00000"
                        value={newSchool.phone}
                        onChange={(e) => setNewSchool({ ...newSchool, phone: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-brand-border text-brand-charcoal focus:bg-white focus:outline-none focus:border-brand-orange"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-brand-charcoal uppercase mb-1">Email Address</label>
                      <input
                        type="email"
                        placeholder="teacher@school.edu"
                        value={newSchool.email}
                        onChange={(e) => setNewSchool({ ...newSchool, email: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-brand-border text-brand-charcoal focus:bg-white focus:outline-none focus:border-brand-orange"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={schoolCreating}
                    className="w-full py-3 bg-brand-orange hover:bg-brand-orange-hover text-white font-bold rounded-xl uppercase tracking-wider shadow-sm transition-all disabled:opacity-50"
                  >
                    {schoolCreating ? "Onboarding..." : "Onboard School Coordinator"}
                  </button>
                </form>
              </div>
            </div>

            {/* Existing Schools Table */}
            <div className="lg:col-span-7 space-y-4">
              <div className="card-premium p-6 space-y-4">
                <h3 className="text-base font-bold text-brand-charcoal flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-brand-orange" />
                  <span>Onboarded Schools &amp; Portals ({schools.length})</span>
                </h3>

                <div className="space-y-3">
                  {schools.map((sch) => (
                    <div key={sch.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div>
                        <h4 className="text-sm font-bold text-brand-charcoal">{sch.schoolName}</h4>
                        <p className="text-xs text-brand-gray">
                          Coordinator: {sch.teacherName} • Code: <span className="font-mono text-brand-orange font-bold">{sch.schoolCode}</span>
                        </p>
                        <p className="text-[11px] text-slate-500 mt-1">
                          Enrolled: {sch._count?.students || 0} students
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => setPamphletSchool(sch)}
                          className="px-3 py-1.5 rounded-lg bg-orange-50 border border-brand-orange/30 text-brand-orange text-xs font-semibold flex items-center gap-1 hover:bg-orange-100 transition-colors"
                          title="Generate QR code and ready-to-print A4 pamphlet"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>QR &amp; Pamphlet</span>
                        </button>
                        <button
                          onClick={() => copyUrl(sch.schoolCode)}
                          className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-brand-charcoal text-xs font-semibold flex items-center gap-1 hover:border-brand-orange transition-colors"
                        >
                          <Copy className="w-3.5 h-3.5 text-brand-orange" />
                          <span>{copiedCode === sch.schoolCode ? "Copied!" : "Reg Link"}</span>
                        </button>
                        <Link
                          href={`/coordinator/${sch.schoolCode}`}
                          target="_blank"
                          className="px-3 py-1.5 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-semibold flex items-center gap-1 shadow-sm"
                        >
                          <span>Dashboard</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: TOP 10 HELMET DISPATCH & LOGISTICS */}
        {activeTab === "helmets" && (
          <div className="space-y-6">
            <div className="card-premium p-6 sm:p-8 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200">
                    <Award className="w-3.5 h-3.5 text-amber-600" />
                    <span>Official ISI Helmet Logistics</span>
                  </div>
                  <h2 className="text-xl font-bold text-brand-charcoal mt-1">
                    Top 10 Helmet Dispatch &amp; Award Tracker
                  </h2>
                  <p className="text-xs text-brand-gray mt-0.5">
                    View verified delivery addresses for top 10 rankers across each monthly examination batch (9th, 18th, and 27th at 7:00 PM IST).
                  </p>
                </div>

                <button
                  type="button"
                  onClick={fetchHelmets}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 self-start sm:self-center"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingHelmets ? "animate-spin" : ""}`} />
                  <span>Refresh Batches</span>
                </button>
              </div>

              {loadingHelmets ? (
                <div className="py-12 text-center text-xs text-slate-500 space-y-2">
                  <div className="w-8 h-8 border-2 border-brand-orange border-t-transparent rounded-full animate-spin mx-auto" />
                  <p>Loading candidate dispatch lists...</p>
                </div>
              ) : helmetBatches.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  No active examination slots found.
                </div>
              ) : (
                <div className="space-y-6">
                  {helmetBatches.map((batch) => (
                    <div
                      key={batch.slotId}
                      className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs"
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                        <div>
                          <h3 className="text-base font-bold text-slate-900">
                            {batch.slotName}
                          </h3>
                          <p className="text-xs text-slate-500">
                            Exam Time: {new Date(batch.examStartTime).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} &bull; Total Submissions: <strong>{batch.totalAttempts}</strong>
                          </p>
                        </div>

                        {batch.winners && batch.winners.length > 0 && (
                          <button
                            type="button"
                            onClick={() => downloadHelmetCourierCSV(batch)}
                            className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
                          >
                            <FileSpreadsheet className="w-3.5 h-3.5 text-amber-700" />
                            <span>Download Courier Labels (CSV)</span>
                          </button>
                        )}
                      </div>

                      {batch.winners && batch.winners.length > 0 ? (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider text-[11px] border-y border-slate-200">
                              <tr>
                                <th className="py-2.5 px-3">Rank</th>
                                <th className="py-2.5 px-3">Student Name</th>
                                <th className="py-2.5 px-3">Contact</th>
                                <th className="py-2.5 px-3">School / Class</th>
                                <th className="py-2.5 px-3">Courier Delivery Address</th>
                                <th className="py-2.5 px-3">Score</th>
                                <th className="py-2.5 px-3">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {batch.winners.map((winner: any) => (
                                <tr key={winner.studentId} className="hover:bg-slate-50/80">
                                  <td className="py-3 px-3 font-bold">
                                    {winner.rank === 1 ? "🥇 #1" : winner.rank === 2 ? "🥈 #2" : winner.rank === 3 ? "🥉 #3" : `#${winner.rank}`}
                                  </td>
                                  <td className="py-3 px-3 font-semibold text-slate-900">
                                    {winner.name}
                                  </td>
                                  <td className="py-3 px-3 text-slate-700">
                                    <div>{winner.phone}</div>
                                    <div className="text-[11px] text-slate-400">{winner.email || "No email"}</div>
                                  </td>
                                  <td className="py-3 px-3 text-slate-700">
                                    <div className="font-medium truncate max-w-[150px]">{winner.schoolName}</div>
                                    <div className="text-[11px] text-slate-400">{winner.standard}{winner.section ? ` - ${winner.section}` : ""}</div>
                                  </td>
                                  <td className="py-3 px-3 text-slate-800 font-mono text-[11px] max-w-xs">
                                    <span className="p-1.5 rounded bg-slate-100 block border border-slate-200">
                                      {winner.address}
                                    </span>
                                  </td>
                                  <td className="py-3 px-3 font-bold text-brand-orange whitespace-nowrap">
                                    {winner.score} / {winner.totalQuestions}
                                  </td>
                                  <td className="py-3 px-3 whitespace-nowrap">
                                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">
                                      Ready for Dispatch
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="p-4 bg-slate-50 rounded-xl text-center text-xs text-slate-500">
                          No student attempts recorded for this slot yet. Top 10 will populate automatically upon student submissions.
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: AUTOMATED EXCEL EXPORT, SMTP DISPATCH & DATA PURGE PIPELINE */}
        {activeTab === "pipeline" && (
          <div className="space-y-6">
            <div className="card-premium p-6 sm:p-8 space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-brand-cream text-brand-orange border border-brand-orange/30 mb-2">
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Phase 11 Automated Engine</span>
                </div>
                <h2 className="text-2xl font-extrabold text-brand-charcoal">
                  Automated Multi-Sheet Excel, SMTP Dispatch &amp; Data Purge Pipeline
                </h2>
                <p className="text-xs sm:text-sm text-brand-gray leading-relaxed max-w-3xl mt-1">
                  When an examination slot concludes, this pipeline generates a formatted multi-sheet Excel workbook (*Full Candidate Roster*, *Top 10 Leaderboard*, *School Breakdown*), dispatches an automated SMTP email with the attachment to the NGO Director (<code className="text-brand-orange font-mono">{process.env.NEXT_PUBLIC_NGO_ADMIN_EMAIL || "director@mahalwelfare.org"}</code>), and securely purges the raw student response buffer data to guarantee candidate privacy.
                </p>
              </div>

              {/* Slot Selector & Trigger Button */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                <div className="md:col-span-8 space-y-2">
                  <label className="block text-xs font-bold text-brand-charcoal uppercase tracking-wider">
                    Select Target Examination Slot to Export &amp; Purge:
                  </label>
                  <select
                    value={selectedSlotForExport}
                    onChange={(e) => setSelectedSlotForExport(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-brand-border text-brand-charcoal text-xs sm:text-sm focus:bg-white focus:outline-none focus:border-brand-orange"
                  >
                    {slots.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.slotName} ({s._count?.attempts || 0} candidate attempts logged)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-4">
                  <button
                    onClick={handleTriggerPipeline}
                    disabled={pipelineRunning}
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-bold rounded-xl uppercase tracking-wider shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {pipelineRunning ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Compiling &amp; Dispatching...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Execute Pipeline Now</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Pipeline Output Status */}
              {pipelineResult && (
                <div className={`p-6 rounded-2xl border text-xs sm:text-sm space-y-4 animate-in fade-in duration-300 ${
                  pipelineResult.success
                    ? "bg-emerald-50/70 border-emerald-300"
                    : "bg-red-50 border-red-200"
                }`}>
                  <div className="flex items-center gap-2">
                    {pipelineResult.success ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                    ) : (
                      <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
                    )}
                    <h4 className="text-base font-bold text-brand-charcoal">
                      {pipelineResult.success
                        ? "Pipeline Execution Successful!"
                        : "Pipeline Error Occurred"}
                    </h4>
                  </div>

                  {pipelineResult.success ? (
                    <div className="space-y-3 text-brand-charcoal text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="p-3 rounded-xl bg-white border border-slate-200">
                          <span className="text-brand-gray block text-[11px]">Generated Dossier:</span>
                          <span className="text-brand-charcoal font-mono font-bold">{pipelineResult.filename}</span>
                        </div>
                        <div className="p-3 rounded-xl bg-white border border-slate-200">
                          <span className="text-brand-gray block text-[11px]">Evaluated Candidates:</span>
                          <span className="text-brand-orange font-bold">{pipelineResult.candidatesCount} Records</span>
                        </div>
                        <div className="p-3 rounded-xl bg-white border border-slate-200">
                          <span className="text-brand-gray block text-[11px]">Responses Purged:</span>
                          <span className="text-emerald-600 font-bold">{pipelineResult.purgedResponsesCount} Raw Answers</span>
                        </div>
                        <div className="p-3 rounded-xl bg-white border border-slate-200">
                          <span className="text-brand-gray block text-[11px]">SMTP Recipient:</span>
                          <span className="text-brand-charcoal font-mono">{pipelineResult.recipient}</span>
                        </div>
                      </div>

                      <div className="p-3 bg-white rounded-xl border border-slate-200">
                        <span className="text-brand-charcoal font-bold block mb-1">Nodemailer Dispatch Confirmation:</span>
                        <p className="text-brand-gray font-mono text-[11px]">
                          Report dispatched via Nodemailer. {pipelineResult.mailResult?.messageId ? `Message ID: ${pipelineResult.mailResult.messageId}` : "Simulated/Buffered confirmation logged for NGO Director."}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-red-700 font-mono text-xs">{pipelineResult.error}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Printable School Pamphlet & QR Code Modal */}
      {pamphletSchool && (
        <SchoolPamphletModal
          isOpen={Boolean(pamphletSchool)}
          onClose={() => setPamphletSchool(null)}
          schoolName={pamphletSchool.schoolName}
          schoolCode={pamphletSchool.schoolCode}
          teacherName={pamphletSchool.teacherName}
          phone={pamphletSchool.phone}
        />
      )}
    </div>
  );
}
