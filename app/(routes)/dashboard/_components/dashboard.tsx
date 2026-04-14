"use client";

import React, { useEffect, useState } from "react";
import AddNewSessionDialog from "./AddNewSessionDialog";
// AppHeader removed to prevent duplicate header with global MenuBar
import DoctorsAgentList from "./DoctorsAgentList";
import HistoryList from "./HistoryList";
import { IconLoader2 } from "@tabler/icons-react";
import { formatDistanceToNow, format } from "date-fns";
import { useRouter } from "next/navigation";
import axios from "axios";

interface DashboardStats {
  totalSessions: number;
  totalAppointments: number;
  nextAppointment: {
    id: number;
    date: string;
    slotTime: string;
    status: string;
    doctorName: string;
    specialization: string;
  } | null;
}

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const router = useRouter();

  // Skin AI Scanner State
  const [skinFile, setSkinFile] = useState<File | null>(null);
  const [skinAnalyzing, setSkinAnalyzing] = useState(false);
  const [skinResult, setSkinResult] = useState<{
    diagnosis: string;
    riskLevel: string;
    description: string;
    confidence: string;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/dashboard/stats");
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
      } finally {
        setStatsLoading(false);
      }
    };

    fetchStats();
  }, []);

  const handleSkinScan = async (file: File) => {
    try {
      setSkinFile(file);
      setSkinAnalyzing(true);
      setSkinResult(null);

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/analyze-skin", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setSkinResult({
          diagnosis: data.diagnosis,
          riskLevel: data.riskLevel,
          description: data.description,
          confidence: data.confidence
        });
      } else {
        alert("Failed to analyze image. Please try again.");
      }
    } catch (error) {
      console.error("Skin analysis error:", error);
      alert("Error processing image.");
    } finally {
      setSkinAnalyzing(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!skinAnalyzing) setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (skinAnalyzing) return;

    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleSkinScan(file);
    }
  };

  const startDermatologistConsult = async () => {
    if (!skinResult) return;
    try {
      setSkinAnalyzing(true);
      const notes = `AI SKIN ANALYSIS:
Diagnosis: ${skinResult.diagnosis}
Risk Level: ${skinResult.riskLevel}
Match Confidence: ${skinResult.confidence}
AI Advice: ${skinResult.description}`;

      const response = await axios.post("/api/create-session", {
        notes: notes,
        selectedSpecialist: "Dermatologist",
      });

      if (response.data.success) {
        router.push(`/session/${response.data.session.id}`);
      }
    } catch (error) {
      console.error("Consultation error:", error);
      alert("Failed to start dermatologist consultation.");
    } finally {
      setSkinAnalyzing(false);
    }
  };

  const formatNextAppointment = () => {
    if (!stats?.nextAppointment) return "No upcoming";
    try {
      const date = new Date(stats.nextAppointment.slotTime || stats.nextAppointment.date);
      return format(date, "MMM dd, hh:mm a");
    } catch {
      return "Scheduled";
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-900 pb-20 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-teal-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Header removed - using global MenuBar */}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 relative z-10 pt-6">
        {/* Welcome & New Session Action */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-2">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
              Dashboard
            </h1>
            <p className="text-slate-500 dark:text-slate-400">
              Manage your health consultations and appointments.
            </p>
          </div>
          <div className="flex justify-start md:justify-end items-center">
            <AddNewSessionDialog />
          </div>
        </div>

        {/* content grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-8">
            <DoctorsAgentList />
            <HistoryList />
          </div>

          {/* Sidebar / Stats Area */}
          <div className="space-y-6">
            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Quick Stats</h3>
              {statsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <IconLoader2 className="w-6 h-6 text-teal-500 animate-spin" />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-teal-50 dark:bg-teal-900/20 border border-teal-100 dark:border-teal-900/30">
                    <div className="text-sm text-teal-600 dark:text-teal-400 mb-1">Total Sessions</div>
                    <div className="text-2xl font-bold text-slate-900 dark:text-white">
                      {stats?.totalSessions ?? 0}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-cyan-50 dark:bg-cyan-900/20 border border-cyan-100 dark:border-cyan-900/30">
                    <div className="text-sm text-cyan-600 dark:text-cyan-400 mb-1">Total Appointments</div>
                    <div className="text-2xl font-bold text-slate-900 dark:text-white">
                      {stats?.totalAppointments ?? 0}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-violet-50 dark:bg-violet-900/20 border border-violet-100 dark:border-violet-900/30">
                    <div className="text-sm text-violet-600 dark:text-violet-400 mb-1">Next Appointment</div>
                    <div className="text-lg font-semibold text-slate-900 dark:text-white">
                      {formatNextAppointment()}
                    </div>
                    {stats?.nextAppointment?.doctorName && (
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        with Dr. {stats.nextAppointment.doctorName}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="glass-card rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
              <div className="p-5 bg-teal-50/50 dark:bg-teal-900/10">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-teal-800 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-teal-600 dark:text-teal-400">
                      <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-slate-800 dark:text-white text-lg">Skin AI Scanner</h3>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-snug">
                  Upload an image of a skin lesion for instant AI-driven diagnostic analysis.
                </p>
              </div>

              <div className="p-6 pt-0">
                {skinResult ? (
                  <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <div className={`p-4 rounded-xl border ${skinResult.riskLevel === 'Low' ? 'bg-green-50/50 border-green-100 dark:bg-green-900/10 dark:border-green-800/30' :
                        skinResult.riskLevel === 'Critical' || skinResult.riskLevel === 'High' ? 'bg-red-50/50 border-red-100 dark:bg-red-900/10 dark:border-red-800/30' :
                          skinResult.riskLevel === 'N/A' || skinResult.riskLevel === 'Error' ? 'bg-slate-50/50 border-slate-200 dark:bg-slate-800/10 dark:border-slate-700/30' :
                            'bg-amber-50/50 border-amber-100 dark:bg-amber-900/10 dark:border-amber-800/30'
                      }`}>
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Analysis Result</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${skinResult.riskLevel === 'Low' ? 'bg-green-100 text-green-700' :
                            skinResult.riskLevel === 'Critical' || skinResult.riskLevel === 'High' ? 'bg-red-100 text-red-700' :
                              skinResult.riskLevel === 'N/A' ? 'bg-slate-100 text-slate-600' :
                                skinResult.riskLevel === 'Error' ? 'bg-orange-100 text-orange-700' :
                                  'bg-amber-100 text-amber-700'
                          }`}>
                          {skinResult.riskLevel} {skinResult.riskLevel !== 'N/A' && skinResult.riskLevel !== 'Error' ? 'Risk' : ''}
                        </span>
                      </div>
                      <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{skinResult.diagnosis}</h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
                        {skinResult.description}
                      </p>
                      {skinResult.riskLevel !== 'Error' && (
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                          <div className="h-2 flex-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div className="h-full bg-teal-500" style={{ width: skinResult.confidence }} />
                          </div>
                          <span>{skinResult.confidence} Match</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      {skinResult.riskLevel !== 'N/A' && skinResult.riskLevel !== 'Error' && (
                        <button
                          onClick={startDermatologistConsult}
                          disabled={skinAnalyzing}
                          className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20"
                        >
                          {skinAnalyzing ? <IconLoader2 className="w-4 h-4 animate-spin" /> : null}
                          Consult Dr. Emily Carter
                        </button>
                      )}
                      <button
                        onClick={() => { setSkinResult(null); setSkinFile(null); }}
                        className="w-full py-2 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl font-medium text-xs transition-all"
                      >
                        Scan New Image
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="block mt-4">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleSkinScan(file);
                      }}
                      disabled={skinAnalyzing}
                    />
                    <div 
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center gap-3 transition-all duration-300 ${
                        skinAnalyzing ? 'opacity-50 cursor-not-allowed border-teal-200 bg-teal-50/20' : 
                        isDragging ? 'border-teal-500 bg-teal-100/50 scale-[1.01] shadow-lg shadow-teal-500/10' : 
                        'border-teal-200 dark:border-teal-800 bg-teal-50/20 dark:bg-teal-900/5 cursor-pointer hover:border-teal-400 hover:bg-teal-50/40 dark:hover:bg-teal-900/10 shadow-sm'
                      } group`}
                    >
                      {skinAnalyzing ? (
                        <div className="flex flex-col items-center gap-3">
                          <div className="relative">
                            <div className="w-16 h-16 rounded-full border-4 border-teal-100 dark:border-teal-900 flex items-center justify-center">
                              <IconLoader2 className="w-8 h-8 text-teal-600 animate-spin" />
                            </div>
                            <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-teal-500 border-t-transparent animate-spin" />
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-bold text-teal-600 dark:text-teal-400">Analyzing Lesion...</p>
                            <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-bold">HAM10000 AI Model</p>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="w-12 h-12 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-600 group-hover:scale-110 transition-transform">
                            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" />
                            </svg>
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Click or drag to upload image</p>
                            <p className="text-xs text-slate-400 mt-1">Supported: JPG, PNG · Max 5MB</p>
                          </div>
                        </>
                      )}
                    </div>
                  </label>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
