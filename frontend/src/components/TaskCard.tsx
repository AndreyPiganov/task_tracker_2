import { useId, useRef, useState, type FormEvent } from 'react';
import { errorMessage, TaskNotFoundError, tasksApi } from '../api/tasks';
import type { Task, TaskUpdate } from '../types/task';

type Props = {
  task: Task;
  onUpdated: (task: Task) => void;
  onDeleted: (task: Task) => void;
  onMissing: (task: Task) => void;
};

export function TaskCard({ task, onUpdated, onDeleted, onMissing }: Props) {
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [deleteError, setDeleteError] = useState('');

  function closeEditor() {
    setDraft(null);
    setError('');
    requestAnimationFrame(() => editButtonRef.current?.focus());
  }

  async function update(changes: TaskUpdate, onSuccess?: () => void) {
    if (pending) return;
    setPending(true);
    setError('');

    try {
      const updatedTask = await tasksApi.update(task.id, changes);
      onSuccess?.();
      onUpdated(updatedTask);
    } catch (error) {
      if (error instanceof TaskNotFoundError) onMissing(task);
      else setError(errorMessage(error, 'Не удалось сохранить задачу.'));
    } finally {
      setPending(false);
    }
  }

  function saveTitle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = draft?.trim();
    if (!title || pending) return;
    if (title === task.title) {
      closeEditor();
      return;
    }

    void update({ title }, closeEditor);
  }

  function confirmDelete() {
    setDeleteError('');
    dialogRef.current?.showModal();
  }

  async function remove() {
    if (pending) return;
    setPending(true);
    setDeleteError('');

    try {
      await tasksApi.delete(task.id);
      dialogRef.current?.close();
      onDeleted(task);
    } catch (error) {
      if (error instanceof TaskNotFoundError) {
        dialogRef.current?.close();
        onMissing(task);
      } else {
        setDeleteError(errorMessage(error, 'Не удалось удалить задачу.'));
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <li className={task.completed ? 'task-card is-completed' : 'task-card'} aria-busy={pending}>
      {draft === null ? (
        <div className="task-row">
          <label className="task-label">
            <input
              className="task-check"
              type="checkbox"
              checked={task.completed}
              disabled={pending}
              onChange={(event) => void update({ completed: event.target.checked })}
            />
            <span className="task-title">{task.title}</span>
          </label>
          <div className="task-actions">
            <button type="button" className="button text-button" ref={editButtonRef} disabled={pending}
              aria-label={`Изменить ${task.title}`} onClick={() => {
                setError('');
                setDraft(task.title);
              }}>
              Изменить
            </button>
            <button type="button" className="button text-button danger-text" disabled={pending}
              aria-label={`Удалить ${task.title}`} onClick={confirmDelete}>
              Удалить
            </button>
          </div>
        </div>
      ) : (
        <form className="edit-form" onSubmit={saveTitle} onKeyDown={(event) => {
          if (event.key === 'Escape' && !pending) closeEditor();
        }}>
          <label className="sr-only" htmlFor={`${id}-title`}>Название задачи</label>
          <input id={`${id}-title`} value={draft} onChange={(event) => setDraft(event.target.value)}
            maxLength={200} required readOnly={pending} autoFocus />
          <div className="task-actions">
            <button className="button primary-button" type="submit" disabled={pending || !draft.trim()}>
              {pending ? 'Сохраняем…' : 'Сохранить'}
            </button>
            <button className="button secondary-button" type="button" disabled={pending} onClick={closeEditor}>
              Отмена
            </button>
          </div>
        </form>
      )}
      {error && <p className="error" role="alert">{error}</p>}

      <dialog ref={dialogRef} aria-labelledby={`${id}-delete`} aria-describedby={`${id}-description`}
        onCancel={(event) => { if (pending) event.preventDefault(); }}>
        <h2 id={`${id}-delete`}>Удалить задачу?</h2>
        <p id={`${id}-description`} className="dialog-task-title">{task.title}</p>
        {deleteError && <p className="error" role="alert">{deleteError}</p>}
        <div className="dialog-actions">
          <button type="button" className="button secondary-button" disabled={pending} autoFocus
            onClick={() => dialogRef.current?.close()}>
            Отмена
          </button>
          <button type="button" className="button danger-button" disabled={pending} onClick={() => void remove()}>
            {pending ? 'Удаляем…' : 'Удалить'}
          </button>
        </div>
      </dialog>
    </li>
  );
}
