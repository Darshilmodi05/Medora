"use client";

import { Button } from '@/components/ui/button';
import React, { useState, useEffect } from 'react';
import AddNewSessionDialog from './AddNewSessionDialog';
import { IconHistory, IconCalendarPlus, IconStethoscope, IconArrowRight, IconClock, IconLoader2 } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';

interface SessionItem {
    id: number;
    notes: string;
    doctorSpecialist: string;
    createdAt: string;
}

function HistoryList() {
    const [historyList, setHistoryList] = useState<SessionItem[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const fetchSessions = async () => {
            try {
                const res = await fetch('/api/sessions');
                if (res.ok) {
                    const data = await res.json();
                    setHistoryList(data.sessions || []);
                }
            } catch (error) {
                console.error('Failed to fetch sessions:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchSessions();
    }, []);

    const handleViewSession = (sessionId: number) => {
        router.push(`/session/${sessionId}`);
    };

    if (loading) {
        return (
            <div className='mt-10 space-y-6'>
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400">
                            <IconHistory className="w-6 h-6" />
                        </div>
                        Consultation History
                    </h2>
                </div>
                <div className="flex items-center justify-center py-20">
                    <IconLoader2 className="w-8 h-8 text-teal-500 animate-spin" />
                </div>
            </div>
        );
    }

    return (
        <div className='mt-10 space-y-6'>
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400">
                        <IconHistory className="w-6 h-6" />
                    </div>
                    Consultation History
                </h2>
                {historyList.length > 0 && (
                    <Button variant="ghost" className="text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-900/20">
                        View All
                    </Button>
                )}
            </div>

            {historyList.length === 0 ? (
                <div className='group relative overflow-hidden glass-card rounded-3xl flex flex-col items-center justify-center py-20 px-6 text-center border border-slate-200 dark:border-slate-800 transition-all duration-500 hover:shadow-2xl hover:border-teal-100 dark:hover:border-teal-900/30'>

                    {/* Background Decor */}
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-teal-50/30 dark:to-teal-900/5 pointer-events-none" />
                    <div className="absolute -top-24 -right-24 w-64 h-64 bg-teal-100/20 dark:bg-teal-500/5 rounded-full blur-3xl group-hover:bg-teal-100/30 transition-all duration-1000" />

                    <div className="relative z-10 w-24 h-24 rounded-full bg-slate-50 dark:bg-slate-800/80 shadow-sm flex items-center justify-center mb-6 ring-8 ring-slate-50/50 dark:ring-slate-800/30 group-hover:scale-110 transition-transform duration-500 ease-out">
                        <IconCalendarPlus className="w-10 h-10 text-slate-400 dark:text-slate-500 group-hover:text-teal-500 transition-colors duration-300" />
                    </div>

                    <h2 className='font-bold text-2xl text-slate-800 dark:text-slate-100 mb-3'>
                        No Consultations Yet
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-10 text-base leading-relaxed">
                        Your medical journey starts here. Start a new session to consult with our AI specialists and track your health history.
                    </p>

                    <div className="relative z-10 opacity-90 hover:opacity-100 transition-all duration-300 transform hover:-translate-y-1">
                        <AddNewSessionDialog />
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {historyList.map((item) => (
                        <div
                            key={item.id}
                            className="group flex items-center p-5 bg-white dark:bg-slate-800/50 border border-neutral-100 dark:border-neutral-800 rounded-2xl hover:shadow-lg hover:border-teal-100 dark:hover:border-teal-900/30 transition-all duration-300 cursor-pointer"
                            onClick={() => handleViewSession(item.id)}
                        >
                            <div className="h-12 w-12 rounded-full bg-teal-50 dark:bg-teal-900/20 flex items-center justify-center text-teal-600 dark:text-teal-400 mr-4">
                                <IconStethoscope size={24} />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-slate-900 dark:text-white">
                                    {item.doctorSpecialist} Consultation
                                </h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                                    {item.notes}
                                </p>
                                <div className="flex items-center text-xs text-slate-500 mt-1 gap-3">
                                    <span className="flex items-center gap-1">
                                        <IconClock size={14} />
                                        {item.createdAt ? formatDistanceToNow(new Date(item.createdAt), { addSuffix: true }) : 'Recently'}
                                    </span>
                                    <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-medium">
                                        {item.doctorSpecialist}
                                    </span>
                                </div>
                            </div>
                            <Button size="icon" variant="ghost" className="text-slate-400 hover:text-teal-600">
                                <IconArrowRight size={20} />
                            </Button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default HistoryList
