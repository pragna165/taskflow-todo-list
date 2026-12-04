# TaskFlow — To-Do List Manager

TaskFlow is a clean, responsive To-Do List Manager built with **React**, **Tailwind CSS**, and **Supabase**. Created as a student project for *Web Application Development Using AI*, it demonstrates complete **CRUD** (Create, Read, Update, Delete) database operations with real cloud persistence.

---

## Features

- **Create Tasks**: Add tasks with a required title (validated non-empty), optional description, priority (`Low`, `Medium`, `High`), and due date.
- **Read & Filter Tasks**: View all tasks stored in Supabase with status, priority, and due date. Filter by **All Tasks**, **Pending**, or **Completed**, filter by priority, and search by keyword.
- **Update Tasks**: Edit any task's title, description, priority, or due date, or toggle completion status between pending and completed.
- **Delete Tasks**: Remove tasks permanently after confirming in a safe confirmation dialog.
- **Dashboard Summary**: Live counters for Total Tasks, Pending Tasks, and Completed Tasks.
- **User Feedback & States**: Loading skeletons while fetching data, success/error banners for database actions, friendly empty states, and an honest setup view when Supabase credentials are missing.

---

## Technologies Used

- **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide React Icons
- **Database & Client**: Supabase (PostgreSQL) via `@supabase/supabase-js`
- **Language**: TypeScript / JSX

---

## Project Structure

```text
├── .env.example                 # Template for required Supabase environment variables
├── .gitignore                   # Excludes node_modules, dist, and local .env files
├── index.html                   # App entry HTML and Google Fonts
├── package.json                 # Dependencies and scripts
├── supabase/
│   └── schema.sql               # SQL script to create the `tasks` table & RLS policy
└── src/
    ├── App.tsx                  # Main application layout and CRUD state orchestration
    ├── index.css                # Tailwind CSS configuration and typography rules
    ├── lib/
    │   └── supabase.ts          # Official Supabase client initialization
    ├── services/
    │   └── taskService.ts       # CRUD functions (fetch, create, update, toggle, delete)
    ├── types/
    │   └── task.ts              # Task data model types
    └── components/
        ├── Navbar.tsx           # Top navigation bar with logo and Add Task button
        ├── StatsSummary.tsx     # Total, Pending, and Completed summary strip
        ├── TaskToolbar.tsx      # Status tabs, search bar, priority filter, refresh
        ├── TaskList.tsx         # Task rows, loading skeletons, and empty states
        ├── TaskFormModal.tsx    # Add / Edit Task modal form with validation
        ├── DeleteConfirmModal.tsx # Confirmation dialog before deleting a task
        ├── FeedbackBanner.tsx   # Success and error alert banner
        └── SetupGuide.tsx       # Built-in Supabase setup instructions
```

---

## Step-by-Step Setup Instructions

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com/) and sign in (or create a free account).
2. Click **New Project**, choose a name (e.g., `taskflow-db`), set a database password, and select a region close to you.
3. Wait ~1–2 minutes for the database to finish provisioning.

### 2. Create the `tasks` Table in Supabase

1. Open your Supabase project dashboard and go to **SQL Editor** in the left sidebar.
2. Click **New query**.
3. Copy the SQL from [`supabase/schema.sql`](./supabase/schema.sql) (also shown below) and click **Run**:

```sql
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High')),
  due_date date,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.tasks enable row level security;

drop policy if exists "Allow public CRUD access on tasks" on public.tasks;

create policy "Allow public CRUD access on tasks"
  on public.tasks
  for all
  to anon, authenticated
  using (true)
  with check (true);
```

### 3. Configure Environment Variables

1. In Supabase, go to **Project Settings** &rarr; **API**.
2. Copy your **Project URL** and your **anon / public** API key.
   > **Security Note:** Never use or expose the `service_role` key in frontend code or `.env` files committed to GitHub.
3. In your project folder, copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

4. Open `.env` and fill in your real values:

```env
VITE_SUPABASE_URL="https://your-project-id.supabase.co"
VITE_SUPABASE_ANON_KEY="your-supabase-anon-key"
```

### 4. Run the Application Locally

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. Open the URL shown in your terminal (for example `http://localhost:3000`).

---

## How to Test All CRUD Features

1. **Create**: Click **Add Task**, leave the title blank and click **Add Task** to confirm validation triggers. Then enter a title, description, priority, and due date, and submit. Verify the new task appears and the **Total Tasks** counter increases.
2. **Read & Filter**: Click **Pending**, **Completed**, and **All Tasks**, test the search input, and refresh the page (`F5`) to confirm tasks remain loaded from Supabase.
3. **Update**: Click **Complete** (or the checkbox) on a task and confirm **Pending Tasks** decreases while **Completed Tasks** increases. Click **Edit** on a task, change its title or priority, and click **Save Changes**.
4. **Delete**: Click **Delete** on a task, verify the confirmation dialog appears, click **Delete Task**, and confirm the task is removed from both the UI and Supabase Table Editor.

---

## How to Upload to GitHub

Make sure `.env` is **not** committed (`.gitignore` already ignores `.env`). Then run:

```bash
git init
git add .
git commit -m "Initial commit: TaskFlow To-Do List Manager with React and Supabase"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/taskflow-todo-manager.git
git push -u origin main
```
Feature branch update: TaskFlow project maintained using Git.