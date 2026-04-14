import { SignIn } from '@clerk/nextjs'

export default function Page() {
  return <div className='flex items-center h-screen justify-center'>
    <SignIn
      fallbackRedirectUrl="/dashboard"
      appearance={{
        elements: {
          headerTitle: "Sign in to Medora",
          headerSubtitle: "Welcome back! Please sign in to continue",
          footer: "hidden"
        }
      }}
    />
  </div>
}