"use client";

import { motion } from "motion/react";
import { UserButton, useUser, SignedIn, SignedOut } from "@clerk/nextjs";
import Link from "next/link";
import { useState } from "react";
import Dashboard from "@/app/(routes)/dashboard/_components/dashboard";
import {
  IconStethoscope,
  IconCalendarEvent,
  IconMessageChatbot,
  IconShieldCheck,
  IconClock24,
  IconLanguage,
  IconHeartbeat,
  IconUserPlus,
  IconPhone,
  IconMail,
  IconMapPin,
  IconBrandTwitter,
  IconBrandLinkedin,
  IconBrandFacebook,
} from "@tabler/icons-react";

export default function Home() {
  const [showDashboard, setShowDashboard] = useState(false);
  const { user } = useUser();

  if (showDashboard) {
    return <Dashboard />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800">
      <HeroSection onGetStarted={() => setShowDashboard(true)} />

      <FeaturesSection />
      <HowItWorksSection />
      <TestimonialsSection />
      <CTASection />
      <Footer />
    </div>
  );
}

// ============================================
// HERO SECTION
// ============================================
const HeroSection = ({ onGetStarted }: { onGetStarted: () => void }) => {
  return (
    <section className="relative overflow-hidden py-20 lg:py-32">
      {/* Background Decorations */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-cyan-400/20 to-teal-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-teal-400/20 to-cyan-500/20 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 text-sm font-medium mb-6">
              <IconShieldCheck className="w-4 h-4" />
              HIPAA Compliant & Secure
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white leading-tight mb-6">
              Your AI Health
              <span className="text-gradient block">Assistant</span>
              Available 24/7
            </h1>

            <p className="text-lg text-slate-600 dark:text-slate-300 mb-8 max-w-lg">
              Speak naturally to get instant medical guidance, book appointments with specialists, and manage your healthcare journey — all through voice.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <SignedOut>
                <Link href="/sign-up">
                  <button className="btn-cta flex items-center justify-center gap-2 w-full sm:w-auto">
                    <IconUserPlus className="w-5 h-5" />
                    Start Free Consultation
                  </button>
                </Link>
              </SignedOut>
              <SignedIn>
                <button
                  onClick={onGetStarted}
                  className="btn-cta flex items-center justify-center gap-2 w-full sm:w-auto"
                >
                  <IconMessageChatbot className="w-5 h-5" />
                  Start Consultation
                </button>
              </SignedIn>
              <button className="btn-secondary flex items-center justify-center gap-2 w-full sm:w-auto">
                <IconPhone className="w-5 h-5" />
                Watch Demo
              </button>
            </div>


          </motion.div>

          {/* Right Content - Hero Image/Illustration */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <div className="relative bg-gradient-to-br from-teal-500 to-cyan-600 rounded-3xl p-8 shadow-2xl shadow-teal-500/20">
              {/* Mock AI Interface */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-700">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center">
                    <IconMessageChatbot className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">Medora AI</h3>
                    <p className="text-sm text-green-500 flex items-center gap-1">
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                      Listening...
                    </p>
                  </div>
                </div>

                {/* Chat Messages */}
                <div className="space-y-3">
                  <ChatBubble isAI>
                    Hello! I'm your AI health assistant. How can I help you today?
                  </ChatBubble>
                  <ChatBubble>
                    I've been having headaches for the past few days.
                  </ChatBubble>
                  <ChatBubble isAI>
                    I understand. Let me ask you a few questions to better assess your symptoms. Is the headache constant or does it come and go?
                  </ChatBubble>
                </div>

                {/* Voice Input Indicator */}
                <div className="flex items-center justify-center gap-2 pt-4">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="w-1 bg-teal-500 rounded-full"
                        animate={{ height: [8, 24, 8] }}
                        transition={{
                          duration: 0.8,
                          repeat: Infinity,
                          delay: i * 0.1,
                        }}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-slate-500 ml-2">Speak now...</span>
                </div>
              </div>

              {/* Floating Elements */}
              <motion.div
                animate={{ y: [-5, 5, -5] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -top-6 -right-6 bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-xl"
              >
                <IconClock24 className="w-8 h-8 text-teal-500" />
              </motion.div>
              <motion.div
                animate={{ y: [5, -5, 5] }}
                transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
                className="absolute -bottom-6 -left-6 bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-xl"
              >
                <IconLanguage className="w-8 h-8 text-orange-500" />
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const ChatBubble = ({ children, isAI }: { children: React.ReactNode; isAI?: boolean }) => (
  <div className={`flex ${isAI ? 'justify-start' : 'justify-end'}`}>
    <div
      className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm ${isAI
        ? 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-bl-md'
        : 'bg-teal-500 text-white rounded-br-md'
        }`}
    >
      {children}
    </div>
  </div>
);



// ============================================
// FEATURES SECTION
// ============================================
const FeaturesSection = () => {
  const features = [
    {
      icon: IconMessageChatbot,
      title: "AI Voice Consultations",
      description: "Natural conversations with our AI for instant symptom assessment and health guidance.",
      color: "from-teal-500 to-cyan-500",
    },
    {
      icon: IconCalendarEvent,
      title: "Smart Scheduling",
      description: "Book appointments with specialists automatically based on your symptoms and availability.",
      color: "from-orange-500 to-amber-500",
    },
    {
      icon: IconStethoscope,
      title: "Doctor Network",
      description: "Access verified healthcare professionals across multiple specialties.",
      color: "from-purple-500 to-indigo-500",
    },
    {
      icon: IconLanguage,
      title: "Multilingual Support",
      description: "Communicate in your preferred language with real-time translation.",
      color: "from-pink-500 to-rose-500",
    },
    {
      icon: IconShieldCheck,
      title: "Privacy First",
      description: "Your health data is encrypted and protected with enterprise-grade security.",
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: IconClock24,
      title: "24/7 Availability",
      description: "Get health assistance anytime, anywhere — no waiting rooms or office hours.",
      color: "from-blue-500 to-sky-500",
    },
  ];

  return (
    <section id="features" className="py-24 bg-slate-50 dark:bg-slate-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Everything You Need for
            <span className="text-gradient"> Better Healthcare</span>
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300">
            Powered by advanced AI to deliver personalized, accessible healthcare assistance.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="feature-card group"
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                <feature.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-3">
                {feature.title}
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ============================================
// HOW IT WORKS SECTION
// ============================================
const HowItWorksSection = () => {
  const steps = [
    {
      step: "01",
      title: "Start a Conversation",
      description: "Simply speak or type your health concerns to Medora AI.",
    },
    {
      step: "02",
      title: "Get AI Assessment",
      description: "Our AI analyzes your symptoms and provides initial guidance.",
    },
    {
      step: "03",
      title: "Connect with Doctors",
      description: "Book appointments with specialists matched to your needs.",
    },
    {
      step: "04",
      title: "Follow-up Care",
      description: "Receive reminders, track progress, and get ongoing support.",
    },
  ];

  return (
    <section id="how-it-works" className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">
            How <span className="text-gradient">Medora</span> Works
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300">
            Get started in minutes with our simple, intuitive process.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15 }}
              className="relative text-center"
            >
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-8 left-1/2 w-full h-0.5 bg-gradient-to-r from-teal-500 to-cyan-500" />
              )}

              <div className="relative">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-teal-500/30">
                  <span className="text-2xl font-bold text-white">{item.step}</span>
                </div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-3">
                  {item.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-400 max-w-xs mx-auto">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ============================================
// TESTIMONIALS SECTION
// ============================================
const TestimonialsSection = () => {
  const testimonials = [
    {
      name: "Dr. Sarah Johnson",
      role: "Family Physician",
      content: "Medora has transformed how I manage patient follow-ups. The AI pre-assessment saves valuable consultation time.",
      avatar: "👩‍⚕️",
    },
    {
      name: "Rahul Sharma",
      role: "Patient",
      content: "I got connected with a cardiologist within minutes! The voice consultation felt natural and reassuring.",
      avatar: "👨",
    },
    {
      name: "Dr. Emily Chen",
      role: "Pediatrician",
      content: "The multilingual support is a game-changer for my diverse patient base. Highly recommended!",
      avatar: "👩‍⚕️",
    },
  ];

  return (
    <section id="testimonials" className="py-24 bg-slate-50 dark:bg-slate-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Trusted by <span className="text-gradient">Healthcare Heroes</span>
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300">
            See what doctors and patients are saying about Medora.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-lg border border-slate-100 dark:border-slate-700"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-teal-100 to-cyan-100 dark:from-teal-900 dark:to-cyan-900 flex items-center justify-center text-2xl">
                  {testimonial.avatar}
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 dark:text-white">{testimonial.name}</h4>
                  <p className="text-sm text-teal-600 dark:text-teal-400">{testimonial.role}</p>
                </div>
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                "{testimonial.content}"
              </p>
              <div className="flex gap-1 mt-4">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-amber-400">★</span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ============================================
// CTA SECTION
// ============================================
const CTASection = () => {
  return (
    <section className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative bg-gradient-to-r from-teal-600 to-cyan-600 rounded-3xl p-12 lg:p-16 text-center overflow-hidden"
        >
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-40 h-40 bg-white rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-0 w-60 h-60 bg-white rounded-full blur-3xl" />
          </div>

          <div className="relative z-10">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
              Ready to Transform Your
              <br />Healthcare Experience?
            </h2>
            <p className="text-lg text-white/80 max-w-2xl mx-auto mb-8">
              Join thousands of users who trust Medora for their health needs. Start your free consultation today.
            </p>
            <SignedOut>
              <Link href="/sign-up">
                <button className="btn-cta text-lg px-10 py-4">
                  Get Started — It's Free
                </button>
              </Link>
            </SignedOut>
            <SignedIn>
              <Link href="/dashboard">
                <button className="btn-cta text-lg px-10 py-4">
                  Go to Dashboard
                </button>
              </Link>
            </SignedIn>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// ============================================
// FOOTER COMPONENT
// ============================================
const Footer = () => {
  return (
    <footer id="contact" className="bg-slate-900 text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center">
                <IconHeartbeat className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold">Medora</span>
            </div>
            <p className="text-slate-400 mb-6">
              AI-powered healthcare assistant available 24/7 for your health needs.
            </p>
            <div className="flex gap-4">
              <SocialLink href="#" icon={IconBrandTwitter} />
              <SocialLink href="#" icon={IconBrandLinkedin} />
              <SocialLink href="#" icon={IconBrandFacebook} />
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-3 text-slate-400">
              <li><a href="#features" className="hover:text-teal-400 transition-colors">Features</a></li>
              <li><a href="#how-it-works" className="hover:text-teal-400 transition-colors">How It Works</a></li>
              <li><a href="#testimonials" className="hover:text-teal-400 transition-colors">Testimonials</a></li>
              <li><a href="#" className="hover:text-teal-400 transition-colors">Pricing</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-3 text-slate-400">
              <li><a href="#" className="hover:text-teal-400 transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-teal-400 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-teal-400 transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-teal-400 transition-colors">HIPAA Compliance</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-3 text-slate-400">
              <li className="flex items-center gap-2">
                <IconMail className="w-4 h-4" />
                support@medora.ai
              </li>
              <li className="flex items-center gap-2">
                <IconPhone className="w-4 h-4" />
                +1 (800) MEDORA
              </li>
              <li className="flex items-center gap-2">
                <IconMapPin className="w-4 h-4" />
                San Francisco, CA
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 text-center text-slate-500 text-sm">
          © 2026 Medora. All rights reserved. Made with ❤️ for better healthcare.
        </div>
      </div>
    </footer>
  );
};

const SocialLink = ({ href, icon: Icon }: { href: string; icon: React.ComponentType<{ className?: string }> }) => (
  <a
    href={href}
    className="w-10 h-10 rounded-full bg-slate-800 hover:bg-teal-600 flex items-center justify-center transition-colors"
  >
    <Icon className="w-5 h-5" />
  </a>
);
