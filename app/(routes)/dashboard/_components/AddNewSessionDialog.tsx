"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import React, { useState } from "react";
import axios from "axios";
import DoctorAgentCard, { doctorAgent } from "./DoctorAgentCard";
import { AIDoctorAgents } from "@/shared/list";
import { useRouter } from "next/navigation";
import VoiceRecorder from "@/components/VoiceRecorder";
import { toEnglish } from "@/utils/translate";
import { useLanguage } from "@/context/LanguageContext";

function AddNewSessionDialog() {
  const [note, setNote] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [suggestedDoctors, setSuggestedDoctors] = useState<doctorAgent[]>();
  const [selectedDoctor, setSelectedDoctor] = useState<doctorAgent | null>(null);
  const router = useRouter();
  const { language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  // ✅ Instant client-side keyword matching
  const findDoctorsLocally = (text: string): doctorAgent[] => {
    const keywords = text.toLowerCase();
    const matches = new Set<string>();

    if (keywords.includes("knee") || keywords.includes("bone") || keywords.includes("joint"))
      matches.add("Orthopedic");
    if (keywords.includes("fever") || keywords.includes("cold") || keywords.includes("flu") || keywords.includes("stomach") || keywords.includes("infection"))
      matches.add("General Physician");
    if (keywords.includes("child") || keywords.includes("baby") || keywords.includes("kids"))
      matches.add("Pediatrician");
    if (keywords.includes("skin") || keywords.includes("acne") || keywords.includes("rash"))
      matches.add("Dermatologist");
    if (keywords.includes("ear") || keywords.includes("throat") || keywords.includes("nose"))
      matches.add("ENT Specialist");
    if (keywords.includes("diet") || keywords.includes("weight") || keywords.includes("food"))
      matches.add("Nutritionist");
    if (keywords.includes("heart") || keywords.includes("pressure"))
      matches.add("Cardiologist");
    if (keywords.includes("mental") || keywords.includes("stress") || keywords.includes("depress"))
      matches.add("Psychologist");
    if (keywords.includes("pregnancy") || keywords.includes("period") || keywords.includes("woman"))
      matches.add("Gynecologist");
    if (keywords.includes("teeth") || keywords.includes("tooth") || keywords.includes("dental"))
      matches.add("Dentist");

    return AIDoctorAgents.filter(doc => matches.has(doc.specialist));
  };

  const onClickNext = async () => {
    try {
      setLoading(true);
      let text = note;

      // ✅ Skip translation if English
      if (language !== "en") {
        text = await toEnglish(note);
      }

      // ✅ Try client-side matching first
      const localDoctors = findDoctorsLocally(text);
      if (localDoctors.length > 0) {
        setSuggestedDoctors(localDoctors);
        return;
      }

      // ✅ Fallback to server API if nothing matched
      const result = await axios.post("/api/suggest-doctors", { notes: text });
      if (result.data.length === 0) {
        alert("Please describe your symptoms in more detail so we can connect you with the right specialist.");
        return;
      }
      setSuggestedDoctors(result.data);
    } catch (error) {
      console.error("Error suggesting doctors:", error);
      alert("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const startConsultation = async () => {
    if (!selectedDoctor) {
      alert("Please select a doctor.");
      return;
    }
    try {
      setLoading(true);
      const result = await axios.post("/api/create-session", {
        notes: note,
        selectedSpecialist: selectedDoctor.specialist,
      });
      if (result.data.success) {
        setIsOpen(false); // ✅ Close modal instantly
        router.push(`/session/${result.data.session.id}`);
      } else {
        alert(`Error: ${result.data.error || "Failed to start consultation."}`);
      }
    } catch (err: any) {
      console.error("Error creating session:", err?.response?.data || err);
      const errorMessage = err.response?.data?.error || err.message || "Failed to start consultation.";
      alert(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseDialog = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      setSuggestedDoctors(undefined);
      setSelectedDoctor(null);
      setNote("");
    }
  };

  const isRTL = ["ar", "ur", "he", "fa"].includes(language);

  return (
    <Dialog open={isOpen} onOpenChange={handleCloseDialog}>
      <DialogTrigger asChild>
        <button className="btn-primary flex items-center gap-2 text-sm sm:text-base cursor-pointer" onClick={() => setIsOpen(true)}>
          <Sparkles className="w-5 h-5 text-white animate-pulse" />
          <span>Start New Consultation</span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl glass-card border-0 bg-white/95 dark:bg-slate-900/95 sm:rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-600 to-cyan-600 dark:from-teal-400 dark:to-cyan-400">
            New Health Session
          </DialogTitle>
          <DialogDescription className="text-slate-500 dark:text-slate-400">
            Tell us how you're feeling, and our AI will connect you with the right specialist.
          </DialogDescription>
        </DialogHeader>

        {!suggestedDoctors ? (
          <div className="space-y-4 py-4">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Describe Your Symptoms
            </h2>
            <div className="space-y-4">
              <Textarea
                placeholder="I have a headache and..."
                className="h-[200px] bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 focus:ring-teal-500/50 resize-none text-base p-4 rounded-xl"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                lang={language}
                dir={isRTL ? "rtl" : "ltr"}
              />
              <div className="flex items-center justify-between gap-4 p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Or use voice input</p>
                    <p className="text-xs text-slate-500">Speak naturally in your language</p>
                  </div>
                </div>
                <VoiceRecorder
                  onTranscription={(text: string | null) =>
                    setNote((prev) => `${prev} ${text ?? ""}`.trim())
                  }
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="py-4">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-4">
              Recommended Specialists
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {suggestedDoctors.map((doctor, index) => (
                <DoctorAgentCard
                  doctorAgent={doctor}
                  key={index}
                  onSelect={() => setSelectedDoctor(doctor)}
                  isSelected={selectedDoctor?.specialist === doctor.specialist}
                />
              ))}
            </div>
          </div>
        )}

        <DialogFooter className="sm:justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          {!suggestedDoctors ? (
            <Button
              disabled={!note || loading}
              onClick={onClickNext}
              className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white rounded-xl px-8 h-12 w-full sm:w-auto"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing Symptoms...
                </>
              ) : (
                <>
                  Find Specialist <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          ) : (
            <Button
              onClick={startConsultation}
              disabled={!selectedDoctor || loading}
              className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-xl px-8 h-12 w-full sm:w-auto"
            >
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Start Consultation
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default AddNewSessionDialog;
