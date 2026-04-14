"use client"

import { UserButton, useUser, SignInButton } from "@clerk/nextjs"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { IconHeartbeat } from "@tabler/icons-react"
import { LayoutDashboard, Home, Stethoscope, Menu, X, Star, MessageCircle, Phone, Sparkles, Search, Bell, Settings, Moon, Sun } from "lucide-react"
import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useTheme } from "next-themes"

export default function MenuBar() {
    const { theme, setTheme } = useTheme()
    const { isSignedIn, isLoaded } = useUser()
    const pathname = usePathname()
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const [activeDropdown, setActiveDropdown] = useState<"notifications" | "settings" | null>(null)
    const [hasUnread, setHasUnread] = useState(true)
    const dropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setActiveDropdown(null)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    // Base navigation items
    const baseNavItems = [
        { name: "Home", href: "/", icon: Home },
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ]

    // Landing page specific items
    const landingItems = [
        { name: "Features", href: "/#features", icon: Sparkles },
        { name: "How it Works", href: "/#how-it-works", icon: MessageCircle },
        { name: "Reviews", href: "/#testimonials", icon: Star },
        { name: "Contact", href: "/#contact", icon: Phone },
    ]

    // Combine items for a consistent experience
    const navItems = [...baseNavItems, ...landingItems]

    return (
        <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-4 pt-4">
            <div className="glass border border-white/20 backdrop-blur-xl bg-white/70 dark:bg-slate-900/80 mx-auto max-w-7xl rounded-2xl px-6 h-16 flex items-center justify-between shadow-sm relative gap-4">
                {/* Logo and Nav Wrapper */}
                <div className="flex items-center gap-6">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group shrink-0">
                        <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center shadow-lg group-hover:shadow-cyan-500/30 transition-all duration-300">
                            <IconHeartbeat className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-lg md:text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-600 to-teal-500 whitespace-nowrap">
                            Medora
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center gap-1 bg-muted/50 p-1 rounded-full border border-white/20">
                        {navItems.map((item) => {
                            const Icon = item.icon
                            const isActive = pathname === item.href

                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200
                                        ${isActive
                                            ? "bg-white dark:bg-slate-800 text-teal-600 shadow-sm"
                                            : "text-muted-foreground hover:bg-white/50 dark:hover:bg-slate-800/50 hover:text-foreground"
                                        }`}
                                >
                                    <Icon className="w-4 h-4" />
                                    {item.name}
                                </Link>
                            )
                        })}
                    </nav>
                </div>

                {/* Search Bar - Visible when signed in */}
                {isSignedIn && (
                    <div className="hidden md:flex flex-1 max-w-md mx-4">
                        <div className="relative w-full group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="h-4 w-4 text-muted-foreground group-focus-within:text-teal-500 transition-colors" />
                            </div>
                            <input
                                type="text"
                                className="block w-full pl-9 pr-3 py-2 border-none rounded-xl bg-muted/50 focus:bg-white dark:focus:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition-all"
                                placeholder="Search appointments, doctors, or records..."
                            />
                        </div>
                    </div>
                )}

                {/* Desktop Actions */}
                <div className="hidden md:flex items-center gap-4 shrink-0">
                    {isLoaded && isSignedIn ? (
                        <div className="flex items-center gap-3 relative" ref={dropdownRef}>
                            <button 
                                onClick={() => setActiveDropdown(activeDropdown === "notifications" ? null : "notifications")}
                                className={`p-2 rounded-full transition-colors relative ${activeDropdown === "notifications" ? "bg-teal-50 text-teal-600 dark:bg-slate-800" : "hover:bg-muted text-muted-foreground hover:text-primary"}`}
                            >
                                <Bell className="w-5 h-5" />
                                {hasUnread && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>}
                            </button>
                            <button 
                                onClick={() => setActiveDropdown(activeDropdown === "settings" ? null : "settings")}
                                className={`p-2 rounded-full transition-colors ${activeDropdown === "settings" ? "bg-teal-50 text-teal-600 dark:bg-slate-800" : "hover:bg-muted text-muted-foreground hover:text-primary"}`}
                            >
                                <Settings className="w-5 h-5" />
                            </button>

                            {/* Dropdowns */}
                            <AnimatePresence>
                                {activeDropdown === "notifications" && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        transition={{ duration: 0.2 }}
                                        className="absolute top-full right-16 mt-4 w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-800/60 p-4 z-50 cursor-default"
                                    >
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="font-bold text-lg">Notifications</h3>
                                            {hasUnread && <span className="text-xs font-semibold bg-teal-100 text-teal-700 px-2.5 py-1 rounded-full dark:bg-teal-900/40 dark:text-teal-400">1 New</span>}
                                        </div>
                                        <div className="space-y-3">
                                            {hasUnread ? (
                                                <div className="flex gap-3 items-start p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors cursor-pointer border border-transparent hover:border-teal-100 dark:hover:border-teal-900/30">
                                                    <div className="w-10 h-10 rounded-full bg-teal-100 dark:bg-teal-900/40 flex items-center justify-center shrink-0">
                                                        <Sparkles className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Welcome to Medora!</p>
                                                        <p className="text-xs text-muted-foreground mt-0.5 max-w-[200px] leading-relaxed">Your AI medical assistant is ready. Book an appointment today.</p>
                                                        <span className="text-[10px] uppercase font-bold tracking-wider text-teal-600/70 dark:text-teal-400/70 mt-2 block">Just now</span>
                                                    </div>
                                                    <div className="w-2.5 h-2.5 bg-teal-500 rounded-full mt-1.5 shrink-0 shadow-[0_0_8px_rgba(20,184,166,0.6)]"></div>
                                                </div>
                                            ) : (
                                                <div className="text-center py-6 text-muted-foreground text-sm flex flex-col items-center">
                                                    <Sparkles className="w-8 h-8 mb-2 opacity-50 text-teal-500" />
                                                    <p>You're all caught up!</p>
                                                </div>
                                            )}
                                        </div>
                                        {hasUnread && (
                                            <button onClick={() => setHasUnread(false)} className="w-full text-center text-sm font-medium text-teal-600 dark:text-teal-400 mt-4 pt-3 border-t border-gray-100 dark:border-slate-800 hover:text-teal-700 transition-colors">
                                                Mark all as read
                                            </button>
                                        )}
                                    </motion.div>
                                )}

                                {activeDropdown === "settings" && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        transition={{ duration: 0.2 }}
                                        className="absolute top-full right-8 mt-4 w-56 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-800/60 p-2 z-50 cursor-default"
                                    >
                                        <div className="p-2 mb-1 border-b border-gray-100 dark:border-slate-800">
                                            <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-200">App Settings</h3>
                                        </div>
                                        <div className="p-1 space-y-1">
                                            <button className="w-full text-left px-3 py-2.5 text-sm font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors text-muted-foreground hover:text-foreground flex items-center justify-between group">
                                                Language <span className="text-xs text-teal-500 opacity-0 group-hover:opacity-100 transition-opacity">Auto</span>
                                            </button>
                                            <button 
                                                onClick={() => setTheme(theme === "dark" ? "light" : theme === "light" ? "system" : "dark")} 
                                                className="w-full text-left px-3 py-2.5 text-sm font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors text-muted-foreground hover:text-foreground flex items-center justify-between group"
                                            >
                                                Theme <span className="text-xs text-slate-400 capitalize">{theme || "system"}</span>
                                            </button>
                                            <button 
                                                onClick={() => { setActiveDropdown(null); window.location.href = '/#contact' }} 
                                                className="w-full text-left px-3 py-2.5 text-sm font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors text-muted-foreground hover:text-foreground"
                                            >
                                                Support & Feedback
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div className="w-px h-6 bg-border mx-1"></div>
                            <UserButton
                                appearance={{
                                    elements: {
                                        avatarBox: "w-9 h-9 border-2 border-primary/20 hover:border-primary transition-colors"
                                    }
                                }}
                            />
                        </div>
                    ) : (
                        <SignInButton mode="modal">
                            <button className="btn-primary py-2 px-4 text-sm scale-90">
                                Sign In
                            </button>
                        </SignInButton>
                    )}
                </div>

                {/* Mobile Menu Toggle */}
                <div className="flex md:hidden items-center gap-4">
                    {isLoaded && isSignedIn && (
                        <UserButton
                            appearance={{
                                elements: {
                                    avatarBox: "w-8 h-8 border-2 border-primary/20"
                                }
                            }}
                        />
                    )}
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="p-2 -mr-2 text-muted-foreground hover:text-primary transition-colors"
                    >
                        {isMobileMenuOpen ? <X /> : <Menu />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu Dropdown */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-24 left-4 right-4 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-white/20 p-4 md:hidden flex flex-col gap-2 origin-top"
                    >
                        {navItems.map((item) => {
                            const Icon = item.icon
                            const isActive = pathname === item.href
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-all duration-200
                                        ${isActive
                                            ? "bg-primary/10 text-primary"
                                            : "text-muted-foreground hover:bg-muted"
                                        }`}
                                >
                                    <Icon className="w-5 h-5" />
                                    {item.name}
                                </Link>
                            )
                        })}

                        {/* Mobile Actions */}
                        {isSignedIn && (
                            <>
                                <div className="h-px bg-border my-2" />
                                <div className="relative w-full mb-2">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Search className="h-4 w-4 text-muted-foreground" />
                                    </div>
                                    <input
                                        type="text"
                                        className="block w-full pl-9 pr-3 py-3 border-none rounded-xl bg-muted/50 focus:bg-muted text-base focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition-all dark:bg-slate-800"
                                        placeholder="Search appointments & doctors..."
                                    />
                                </div>
                                <button onClick={() => alert("Language selector coming soon!")} className="flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-muted-foreground hover:bg-muted w-full text-left">
                                    <Settings className="w-5 h-5" />
                                    Language: Auto
                                </button>
                                <button 
                                    onClick={() => setTheme(theme === "dark" ? "light" : theme === "light" ? "system" : "dark")} 
                                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-muted-foreground hover:bg-muted w-full text-left"
                                >
                                    {theme === "dark" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                                    Theme: <span className="capitalize">{theme || "system"}</span>
                                </button>
                                <button onClick={() => { setHasUnread(false); alert("Notification center coming soon!") }} className="flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-muted-foreground hover:bg-muted w-full text-left">
                                    <Bell className="w-5 h-5" />
                                    Notifications
                                    {hasUnread && <span className="ml-auto text-xs font-semibold bg-red-100 text-red-600 px-2 py-0.5 rounded-full">1 New</span>}
                                </button>
                                <button 
                                    onClick={() => { setIsMobileMenuOpen(false); window.location.href = '/#contact' }} 
                                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-muted-foreground hover:bg-muted w-full text-left"
                                >
                                    <Settings className="w-5 h-5" />
                                    Support & Feedback
                                </button>
                            </>
                        )}

                        {!isSignedIn && (
                            <div className="pt-2 mt-2 border-t border-dashed border-gray-200 dark:border-gray-700">
                                <SignInButton mode="modal">
                                    <button className="w-full btn-primary py-3 text-center">
                                        Sign In
                                    </button>
                                </SignInButton>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    )
}
