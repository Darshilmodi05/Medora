"use client";

import { UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import React from 'react';
import { IconHeartbeat, IconBell, IconSettings, IconSearch } from '@tabler/icons-react';
import { motion } from 'motion/react';

function AppHeader() {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-4 z-40 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-8"
    >
      <div className="glass-card rounded-2xl px-6 py-4 flex items-center justify-between">
        {/* Logo Section */}
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center shadow-lg group-hover:shadow-cyan-500/30 transition-all duration-300">
            <IconHeartbeat className="w-6 h-6 text-white animate-heartbeat" />
          </div>
          <span className="text-2xl font-bold text-gradient hidden sm:block">Medora</span>
        </Link>

        {/* Search Bar - Advanced UI Element */}
        <div className="hidden md:flex flex-1 max-w-md mx-8">
          <div className="relative w-full group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <IconSearch className="h-5 w-5 text-slate-400 group-focus-within:text-teal-500 transition-colors" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2.5 border-none rounded-xl bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/50 transition-all"
              placeholder="Search appointments, doctors, or records..."
            />
          </div>
        </div>

        {/* Actions Section */}
        <div className="flex items-center gap-4">
          <button className="relative p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500 hover:text-teal-600">
            <IconBell className="w-5 h-5" />
            <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
          </button>

          <button className="hidden sm:flex p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500 hover:text-teal-600">
            <IconSettings className="w-5 h-5" />
          </button>

          <div className="w-px h-8 bg-slate-200 dark:bg-slate-700 mx-1"></div>

          <UserButton
            appearance={{
              elements: {
                avatarBox: "w-10 h-10 ring-2 ring-teal-500/20 hover:ring-teal-500/50 transition-all",
              },
            }}
          />
        </div>
      </div>
    </motion.header>
  );
}

export default AppHeader;
