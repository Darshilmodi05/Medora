// app/(routes)/dashboard/_components/DoctorAgentCard.tsx
"use client";

import { Card } from "@/components/ui/card";
import Image from "next/image";
import React from "react";

export type doctorAgent = {
  id: number;
  specialist: string;
  description: string;
  image: string;
  voiceId: string;
  agentPrompt: string;
  subscriptionRequired: boolean;
};

interface Props {
  doctorAgent: doctorAgent;
  isSelected?: boolean;
  onSelect: () => void;
}

const DoctorAgentCard: React.FC<Props> = ({ doctorAgent, onSelect, isSelected }) => {
  return (
    <div
      onClick={onSelect}
      className={`relative group cursor-pointer transition-all duration-300 rounded-2xl p-5 border h-full flex flex-col items-center justify-between ${isSelected
          ? "bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-teal-900/30 dark:to-cyan-900/30 border-teal-500 hover:shadow-teal-500/20 shadow-lg"
          : "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 hover:border-teal-200 dark:hover:border-teal-800 hover:shadow-xl hover:-translate-y-1"
        }`}
    >
      {/* Selection Indicator */}
      {isSelected && (
        <div className="absolute top-3 right-3 w-4 h-4 bg-teal-500 rounded-full flex items-center justify-center animate-in zoom-in">
          <div className="w-1.5 h-1.5 bg-white rounded-full" />
        </div>
      )}

      <div className="flex flex-col items-center space-y-4 w-full">
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden ring-4 ring-slate-50 dark:ring-slate-700 group-hover:ring-teal-100 dark:group-hover:ring-teal-900 transition-all duration-300 shadow-md">
          <Image
            src={doctorAgent.image}
            alt={doctorAgent.specialist}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-500"
          />
        </div>

        <div className="text-center space-y-1 w-full">
          <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
            {doctorAgent.specialist}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 line-clamp-2 px-2">
            {doctorAgent.description}
          </p>
        </div>
      </div>

      {/* Optional Tag or Action */}
      <div className="mt-4 pt-4 w-full border-t border-slate-100 dark:border-slate-700/50 flex justify-center">
        <span className="text-xs font-semibold text-teal-600 dark:text-teal-400 opacity-0 group-hover:opacity-100 transition-opacity">
          Select Specialist
        </span>
      </div>
    </div>
  );
};

export default DoctorAgentCard;
