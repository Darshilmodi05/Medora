import { SignUp } from '@clerk/nextjs'

export default function Page() {
  return <div className='flex items-center justify-center h-screen'>
    <SignUp
      fallbackRedirectUrl="/dashboard"
      appearance={{
        elements: {
          headerTitle: "Join Medora",
          headerSubtitle: "Create your account to get started",
        }
      }}
    />
  </div>
}