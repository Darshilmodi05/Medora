# Medora - AI Medical Voice Assistant

AI-powered medical voice assistant that enables natural voice conversations for healthcare. Book appointments, get symptom triage, and connect with doctors — 24/7.

## Features

- 🗣️ **Voice Consultations** - Speak naturally to get medical assistance
- 📅 **Appointment Booking** - Schedule with real doctors
- 🌍 **Multi-language Support** - Communicate in your preferred language
- 🔒 **Secure Authentication** - Clerk-powered user management
- 💳 **Payments** - Razorpay integration ready

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Database**: Supabase PostgreSQL + Drizzle ORM
- **Auth**: Clerk
- **AI**: OpenAI, VAPI, AssemblyAI
- **Email**: Resend
- **Styling**: Tailwind CSS 4

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   Add these to your `.env` file:
   ```env
   # Supabase
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@db.YOUR_PROJECT.supabase.co:5432/postgres

   # Clerk
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
   CLERK_SECRET_KEY=

   # AI Services
   OPENAI_API_KEY=
   ASSEMBLYAI_API_KEY=
   VAPI_API_KEY=

   # Email
   RESEND_API_KEY=
   ```

3. **Run database migrations**
   ```bash
   npx drizzle-kit push
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
app/
├── (auth)/          # Auth pages
├── (routes)/        # Protected routes
├── api/             # API endpoints
└── emails/          # Email templates
components/          # React components
config/              # DB schema & config
lib/                 # Utilities & Supabase client
```

## License

MIT
