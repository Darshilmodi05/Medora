"use client"

import { UserButton, useUser, SignInButton } from "@clerk/nextjs"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { IconHeartbeat } from "@tabler/icons-react"
import { LayoutDashboard, Home, Stethoscope, Menu, X, Star, MessageCircle, Phone, Sparkles, Search, Bell, Settings } from "lucide-react"
import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"

export default function MenuBar() {
    const { isSignedIn, isLoaded } = useUser()
    const pathname = usePathname()
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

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
                        <div className="flex items-center gap-3">
                            <button className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-primary transition-colors relative">
                                <Bell className="w-5 h-5" />
                                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
                            </button>
                            <button className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-primary transition-colors">
                                <Settings className="w-5 h-5" />
                            </button>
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
                                <button className="flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-muted-foreground hover:bg-muted w-full text-left">
                                    <Search className="w-5 h-5" />
                                    Search
                                </button>
                                <button className="flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-muted-foreground hover:bg-muted w-full text-left">
                                    <Bell className="w-5 h-5" />
                                    Notifications
                                </button>
                                <button className="flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-muted-foreground hover:bg-muted w-full text-left">
                                    <Settings className="w-5 h-5" />
                                    Settings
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
