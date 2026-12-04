import { useCallback, useEffect, useMemo, useState } from 'react';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { FeedbackBanner, type FeedbackMessage } from './components/FeedbackBanner';
import { Navbar, type ActiveView } from './components/Navbar';
import { SetupGuide } from './components/SetupGuide';
import { StatsSummary } from './components/StatsSummary';
import { TaskFormModal } from './components/TaskFormModal';
import { TaskList } from './components/TaskList';
import { TaskToolbar } from './components/TaskToolbar';
import { getSupabaseConfigError, isSupabaseConfigured } from './lib/supabase';
import {
  createTask,
  deleteTask,
  fetchTasks,
  toggleTaskCompletion,
  updateTask,
} from './services/taskService';
import type { Task, TaskFilter, TaskFormData, TaskPriority } from './types/task';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('tasks');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

  const [statusFilter, setStatusFilter] = useState<TaskFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<'All' | TaskPriority>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [busyTaskId, setBusyTaskId] = useState<string | null>(null);

  const configError = getSupabaseConfigError();

  const loadTasks = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const data = await fetchTasks();
      setTasks(data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to fetch tasks from Supabase.';
      setFeedback({ type: 'error', text: message });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const counts = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((task) => task.completed).length;
    const pending = total - completed;
    return { all: total, pending, completed };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return tasks.filter((task) => {
      if (statusFilter === 'pending' && task.completed) {
        return false;
      }
      if (statusFilter === 'completed' && !task.completed) {
        return false;
      }
      if (priorityFilter !== 'All' && task.priority !== priorityFilter) {
        return false;
      }
      if (normalizedQuery) {
        const matchesTitle = task.title.toLowerCase().includes(normalizedQuery);
        const matchesDescription = (task.description ?? '')
          .toLowerCase()
          .includes(normalizedQuery);
        if (!matchesTitle && !matchesDescription) {
          return false;
        }
      }
      return true;
    });
  }, [tasks, statusFilter, priorityFilter, searchQuery]);

  function openAddModal() {
    setEditingTask(null);
    setIsFormOpen(true);
  }

  function openEditModal(task: Task) {
    setEditingTask(task);
    setIsFormOpen(true);
  }

  async function handleFormSubmit(formData: TaskFormData) {
    setIsSubmitting(true);
    try {
      if (editingTask) {
        const updated = await updateTask(editingTask.id, formData);
        setTasks((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        setFeedback({ type: 'success', text: 'Task updated successfully.' });
      } else {
        const created = await createTask(formData);
        setTasks((prev) => [created, ...prev]);
        setFeedback({ type: 'success', text: 'New task added to your list.' });
      }
      setIsFormOpen(false);
      setEditingTask(null);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not save task to Supabase.';
      setFeedback({ type: 'error', text: message });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggleComplete(task: Task) {
    setBusyTaskId(task.id);
    try {
      const updated = await toggleTaskCompletion(task.id, !task.completed);
      setTasks((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setFeedback({
        type: 'success',
        text: updated.completed
          ? `"${updated.title}" marked as completed.`
          : `"${updated.title}" moved back to pending.`,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not update task status.';
      setFeedback({ type: 'error', text: message });
    } finally {
      setBusyTaskId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!taskToDelete) {
      return;
    }
    setIsDeleting(true);
    setBusyTaskId(taskToDelete.id);
    try {
      await deleteTask(taskToDelete.id);
      setTasks((prev) => prev.filter((item) => item.id !== taskToDelete.id));
      setFeedback({
        type: 'success',
        text: `Deleted "${taskToDelete.title}".`,
      });
      setTaskToDelete(null);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not delete task from Supabase.';
      setFeedback({ type: 'error', text: message });
    } finally {
      setIsDeleting(false);
      setBusyTaskId(null);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar
        activeView={activeView}
        onSelectView={setActiveView}
        onAddTaskClick={openAddModal}
        canAddTask={isSupabaseConfigured}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {activeView === 'setup' || !isSupabaseConfigured ? (
          <SetupGuide
            isConnected={isSupabaseConfigured}
            configError={configError}
            onBackToTasks={() => setActiveView('tasks')}
          />
        ) : (
          <>
            {/* Page Heading */}
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                To-Do List Manager
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Organize your daily tasks, set priorities, and track completion in Supabase.
              </p>
            </div>

            {/* Database Feedback Banner */}
            <FeedbackBanner
              feedback={feedback}
              onDismiss={() => setFeedback(null)}
              onRetry={feedback?.type === 'error' ? loadTasks : undefined}
            />

            {/* Dashboard Summary */}
            <StatsSummary
              totalCount={counts.all}
              pendingCount={counts.pending}
              completedCount={counts.completed}
              isLoading={isLoading}
            />

            {/* Filter & Search Toolbar */}
            <TaskToolbar
              activeFilter={statusFilter}
              onFilterChange={setStatusFilter}
              priorityFilter={priorityFilter}
              onPriorityFilterChange={setPriorityFilter}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onRefresh={loadTasks}
              isLoading={isLoading}
              counts={counts}
            />

            {/* Task List */}
            <TaskList
              tasks={filteredTasks}
              totalTaskCount={tasks.length}
              activeFilter={statusFilter}
              hasActiveSearchOrPriority={
                priorityFilter !== 'All' || searchQuery.trim().length > 0
              }
              isLoading={isLoading}
              busyTaskId={busyTaskId}
              onToggleComplete={handleToggleComplete}
              onEditTask={openEditModal}
              onRequestDelete={setTaskToDelete}
              onAddTaskClick={openAddModal}
              onClearFilters={() => {
                setStatusFilter('all');
                setPriorityFilter('All');
                setSearchQuery('');
              }}
            />
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
          <span>TaskFlow &mdash; Web Application Development Project</span>
          <button
            type="button"
            onClick={() => setActiveView(activeView === 'setup' ? 'tasks' : 'setup')}
            className="font-medium text-blue-600 hover:underline"
          >
            {activeView === 'setup' ? 'Return to Task Dashboard' : 'Supabase Setup Instructions'}
          </button>
        </div>
      </footer>

      {/* Add / Edit Task Modal */}
      <TaskFormModal
        isOpen={isFormOpen}
        editingTask={editingTask}
        isSubmitting={isSubmitting}
        onClose={() => {
          if (!isSubmitting) {
            setIsFormOpen(false);
            setEditingTask(null);
          }
        }}
        onSubmit={handleFormSubmit}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        task={taskToDelete}
        isDeleting={isDeleting}
        onCancel={() => {
          if (!isDeleting) {
            setTaskToDelete(null);
          }
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
