 RLS Guard Dog
Live Demo:https://rls-guard-dog-7s49-git-main-sharanyaananthulas-projects.vercel.app/teacher-dashboard
A secure demonstration of Supabase Row Level Security (RLS) with Next.js, showcasing proper data access control between student and teacher roles.

 Overview

RLS Guard Dog is a web application that demonstrates how to implement row-level security in Supabase. It features:

- Role-based access control: Teachers can view and edit all data, while students can only view and edit their own data
- Secure authentication: Built with Supabase Auth
- Modern UI: Responsive design with TailwindCSS
- Progressive enhancement**: Built with Next.js App Router

 Features

- **User Authentication**: Secure login and signup with role selection
- **Student Dashboard**: View and manage personal progress and classroom data
- **Teacher Dashboard**: View and manage all students' progress and classroom data
- **RLS Policies**: Enforced security rules at the database level

 Tech Stack

- Frontend: Next.js, React, TailwindCSS
- Backend: Supabase (Postgres database with RLS)
- Authentication: Supabase Auth
- Styling: TailwindCSS

## Supabase Setup

This application requires the following tables in your Supabase database:

1. profiles - Stores user role information
    - id (uuid, references auth.users)
    - role (text, "student" or "teacher")

2. progress - Tracks student progress
    - id (uuid)
    - user_id (uuid, references auth.users)
    - progress_data (text)
    - created_at (timestamp)

3. classroom - Stores classroom data
    - id (uuid)
    - user_id (uuid, references auth.users)
    - classroom_data (text)
    - created_at (timestamp)

 RLS Policies

The application uses the following RLS policies:

Progress Table
```sql
-- Enable RLS
alter table progress enable row level security;

-- Students: view/update their own
create policy "Students can view their own progress"
on progress for select using (auth.uid() = user_id);

create policy "Students can update their own progress"
on progress for update using (auth.uid() = user_id);

create policy "Students can insert their own progress"
on progress for insert with check (auth.uid() = user_id);

-- Teachers: view/update all
create policy "Teachers can view all progress"
on progress for select
using (exists (select 1 from profiles where id = auth.uid() and role = 'teacher'));

create policy "Teachers can update all progress"
on progress for update
using (exists (select 1 from profiles where id = auth.uid() and role = 'teacher'));

create policy "Teachers can insert any progress"
on progress for insert
with check (exists (select 1 from profiles where id = auth.uid() and role = 'teacher'));
```
 Similar policies for the classroom table

 Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/rls-guard-dog.git
   cd rls-guard-dog
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

3. Set up environment variables:
   - Create a `.env.local` file in the root directory
   - Add your Supabase URL and anon key:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

4. Start the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

 Usage

1. Open your browser and navigate to `http://localhost:3000`
2. Sign up as either a student or teacher
3. Students can only view and edit their own data
4. Teachers can view and edit all students' data


 Deployment

This application can be deployed on Vercel:

1. Push your code to GitHub
2. Import the repository in Vercel
3. Add your environment variables
4. Deploy


 Acknowledgements

- [Next.js](https://nextjs.org/)
- [Supabase](https://supabase.io/)
- [TailwindCSS](https://tailwindcss.com/)
