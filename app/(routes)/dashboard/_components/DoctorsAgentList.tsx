// app/(routes)/dashboard/_components/DoctorsAgentList.tsx
"use client";

import { AIDoctorAgents } from "@/shared/list";
import React from "react";
import DoctorAgentCard from "./DoctorAgentCard";

function DoctorsAgentList() {
  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-teal-600 to-cyan-600 dark:from-teal-400 dark:to-cyan-400">
            Available Specialists
          </span>
          <span className="text-sm font-normal text-slate-500 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">
            {AIDoctorAgents.length}
          </span>
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {AIDoctorAgents.map((doctor, index) => (
          <DoctorAgentCard
            key={index}
            doctorAgent={doctor}
            onSelect={() => { }} // no-op function, required prop
          />
        ))}
      </div>
    </div>
  );
}

export default DoctorsAgentList;
