import type { Task, TaskUpdate } from '../types/task';

export class TaskNotFoundError extends Error {}

async function request(path: string, init?: RequestInit) {
  const response = await fetch(`/api/tasks${path}`, init);
  if (response.ok) return response;
  if (response.status === 404 && (init?.method === 'PATCH' || init?.method === 'DELETE')) {
    throw new TaskNotFoundError('Задача уже удалена.');
  }

  const body: { message?: unknown } | null = await response.json().catch(() => null);
  const message = Array.isArray(body?.message) ? body.message[0] : body?.message;
  throw new Error(typeof message === 'string' ? message : 'Запрос не удалось выполнить.');
}

async function json<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await request(path, init);
  return response.json();
}

function write(method: 'POST' | 'PATCH', body: object): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  };
}

export const tasksApi = {
  list(signal: AbortSignal) {
    return json<Task[]>('', { signal, cache: 'no-store' });
  },
  create(title: string) {
    return json<Task>('', write('POST', { title }));
  },
  update(id: string, changes: TaskUpdate) {
    return json<Task>(`/${id}`, write('PATCH', changes));
  },
  async delete(id: string) {
    await request(`/${id}`, { method: 'DELETE' });
  },
};

export function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error && !(error instanceof TypeError) ? error.message : fallback;
}
