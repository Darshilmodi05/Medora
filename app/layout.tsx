import type { Metadata } from "next"
import "./globals.css"
import { ClerkProvider } from "@clerk/nextjs"
import Provider from "./provider"
import { LanguageProvider } from "@/context/LanguageContext"
import MenuBar from "@/app/_components/MenuBar"
import ScrollToTop from "@/app/_components/ScrollToTop"

export const metadata: Metadata = {
  title: "Medora",
  description: "Speak to an AI-powered medical assistant in your language. Get instant health consultations, book appointments, and connect with doctors - 24/7.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider
      appearance={{
        layout: {
          helpPageUrl: "https://clerk.com/support",
          logoPlacement: "inside",
        },
        variables: {
          colorPrimary: "#0d9488", // Teal color
        },
        elements: {
          headerTitle: "Medora",
        }
      }}
    >
      <html lang="en">
        <body className={`antialiased min-h-screen bg-background`}>
          <LanguageProvider> {/* ✅ Add language context globally */}
            <Provider>
              <MenuBar />
              <main className="pt-20">
                {children}
              </main>
              <ScrollToTop />
            </Provider>
          </LanguageProvider>
        </body>
      </html>
    </ClerkProvider>
  )
}
