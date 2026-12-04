import { useRef, useState, type FormEvent } from 'react';
import { errorMessage, tasksApi } from '../api/tasks';
import type { Task } from '../types/task';

type Props = {
  disabled: boolean;
  onCreated: (task: Task) => void;
};

export function CreateTaskForm({ disabled, onCreated }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (pending || disabled || !trimmedTitle) return;

    setPending(true);
    setError('');

    try {
      const task = await tasksApi.create(trimmedTitle);
      setTitle('');
      onCreated(task);
      inputRef.current?.focus();
    } catch (error) {
      setError(errorMessage(error, 'Не удалось добавить задачу.'));
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="create-form" onSubmit={submit} aria-busy={pending}>
      <label htmlFor="new-task">Новая задача</label>
      <div className="create-controls">
        <input
          ref={inputRef}
          id="new-task"
          placeholder="Что нужно сделать?"
          autoComplete="off"
          maxLength={200}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          readOnly={pending}
          disabled={disabled}
          required
        />
        <button className="button primary-button" type="submit" disabled={disabled || pending || !title.trim()}>
          <span className="plus" aria-hidden="true">+</span>
          {pending ? 'Добавляем…' : 'Добавить'}
        </button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}
