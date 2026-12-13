# STUDYNEX

A responsive student productivity app starter built with React, TypeScript, Vite, Framer Motion, React Three Fiber and Supabase.

## Included

- Public-first experience with guest mode (no forced login on arrival)
- Responsive sidebar and mobile navigation
- Dashboard with study stats, task list, course progress and a subtle 3D hero object
- Courses, Notes, Assignments, Study Planner, AI Assistant preview, Quizzes, Flashcards, Analytics, Study Groups and Settings screens
- Local demo interactions for tasks, flashcards and sample notes
- Supabase email/password authentication wiring
- Supabase SQL schema with row-level security policies
- Reduced-motion CSS support

## Run locally

1. Install Node.js 20 or newer.
2. Extract the project and open a terminal in this folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL printed by Vite (usually `http://localhost:5173`).

## Connect Supabase

1. Create a project at [supabase.com](https://supabase.com/).
2. In Supabase, open **SQL Editor** and run `supabase/schema.sql`.
3. Copy `.env.example` to `.env`.
4. Add your project URL and anon/public key:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```

5. Restart the Vite server.

The anon key is designed for frontend use when Row Level Security is correctly configured. **Never put the Supabase service-role key in frontend code.**

## Important implementation notes

- The app runs in guest/demo mode when Supabase credentials are absent. Demo changes are held in React state and are not persistent.
- Supabase authentication is wired, and the SQL schema is provided. The screens currently use sample/demo data; CRUD queries still need to be connected to the tables before treating this as a production app.
- The AI assistant currently shows a safe preview response. To enable real AI responses, create a server-side API route or Supabase Edge Function and keep your AI provider key on the server. Never expose private AI keys in `VITE_` variables.
- Course detail editor, persistent notes editor, event creation, quiz generation, file uploads, group chat and full analytics are extension points rather than completed production workflows.
- For production, add server-side validation, error boundaries, rate limiting, email verification, storage bucket policies, and tests.

## Suggested next steps

1. Connect course, note, assignment and calendar CRUD to Supabase.
2. Add Supabase Storage buckets for note attachments and avatars.
3. Implement an Edge Function for AI summarization and quiz generation.
4. Add automated tests and deploy the Vite app to Vercel or Netlify.
