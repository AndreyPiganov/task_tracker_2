import { useEffect, useRef, useState } from 'react';
import { errorMessage, tasksApi } from './api/tasks';
import { CreateTaskForm } from './components/CreateTaskForm';
import { TaskCard } from './components/TaskCard';
import { TaskProgress } from './components/TaskProgress';
import type { Task } from './types/task';

const filters = [
  { value: 'all', label: 'Все', empty: 'Задач пока нет. Добавьте первую.' },
  { value: 'active', label: 'Активные', empty: 'Активных задач нет.' },
  { value: 'completed', label: 'Выполненные', empty: 'Выполненных задач пока нет.' },
] as const;

type TaskFilter = typeof filters[number]['value'];

const matchesFilter = (task: Task, filter: TaskFilter) =>
  filter === 'all' || task.completed === (filter === 'completed');

export function App() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [error, setError] = useState('');
  const [refreshRequest, setRefreshRequest] = useState<number | null>(0);
  const [announcement, setAnnouncement] = useState('');

  function refreshTasks() {
    setError('');
    setRefreshRequest((previous) => (previous ?? 0) + 1);
  }

  useEffect(() => {
    function onVisibilityChange() {
      if (document.visibilityState === 'visible') refreshTasks();
    }

    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useEffect(() => {
    if (refreshRequest === null) return;
    const controller = new AbortController();
    tasksApi.list(controller.signal).then(
      (loadedTasks) => {
        if (controller.signal.aborted) return;
        setRefreshRequest(null);
        setTasks(loadedTasks);
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setRefreshRequest(null);
        setError(errorMessage(error, 'Не удалось загрузить задачи.'));
      },
    );
    return () => controller.abort();
    // Restart an outstanding read if another write changes the local list.
  }, [refreshRequest, tasks]);

  const total = tasks?.length ?? 0;
  const completed = tasks?.filter((task) => task.completed).length ?? 0;
  const counts = { all: total, active: total - completed, completed };
  const visibleTasks = tasks?.filter((task) => matchesFilter(task, filter)) ?? [];
  const activeFilter = filters.find(({ value }) => value === filter);

  function createTask(task: Task) {
    setTasks((current) => [task, ...(current ?? []).filter(({ id }) => id !== task.id)]);
    setFilter((current) => current === 'completed' ? 'active' : current);
    setAnnouncement(`Добавлена задача «${task.title}».`);
  }

  function updateTask(updatedTask: Task) {
    setTasks((current) => current?.map((task) => task.id === updatedTask.id ? updatedTask : task) ?? null);
    setAnnouncement(`Задача «${updatedTask.title}» сохранена.`);
    if (!matchesFilter(updatedTask, filter)) headingRef.current?.focus({ preventScroll: true });
  }

  function deleteTask(deletedTask: Task) {
    setTasks((current) => current?.filter((task) => task.id !== deletedTask.id) ?? null);
    setAnnouncement(`Задача «${deletedTask.title}» удалена.`);
    headingRef.current?.focus({ preventScroll: true });
  }

  function handleMissing(task: Task) {
    deleteTask(task);
    refreshTasks();
  }

  return (
    <>
      <header className="site-header">
        <div className="shell brand">
          <span className="brand-mark" aria-hidden="true" />
          <span>Список дел</span>
        </div>
      </header>

      <main className="shell workspace">
        <h1>Мои задачи</h1>
        <div className="workspace-grid">
          <section className="board" aria-labelledby="tasks-title">
            <CreateTaskForm disabled={tasks === null} onCreated={createTask} />
            <div className="list-heading">
              <h2 id="tasks-title" ref={headingRef} tabIndex={-1}>Задачи</h2>
              <div className="filters" role="group" aria-label="Фильтр задач">
                {filters.map(({ value, label }) => (
                  <button type="button" key={value} aria-pressed={filter === value}
                    onClick={() => setFilter(value)}>
                    {label}
                    {tasks && <span className="filter-count">{counts[value]}</span>}
                  </button>
                ))}
              </div>
            </div>

            {error ? (
              <div className="list-message">
                <p className="error" role="alert">{error}</p>
                <button className="button secondary-button" type="button" onClick={refreshTasks}>Повторить</button>
              </div>
            ) : null}
            {tasks === null ? (
              !error && <p className="list-message" role="status">Загружаем задачи…</p>
            ) : visibleTasks.length === 0 ? (
              <p className="list-message">{activeFilter?.empty}</p>
            ) : (
              <ul className="task-list">
                {visibleTasks.map((task) => (
                  <TaskCard key={task.id} task={task} onUpdated={updateTask} onDeleted={deleteTask} onMissing={handleMissing} />
                ))}
              </ul>
            )}
          </section>
          {tasks && <TaskProgress total={total} completed={completed} />}
        </div>
        <p className="sr-only" role="status">{announcement}</p>
      </main>
    </>
  );
}
