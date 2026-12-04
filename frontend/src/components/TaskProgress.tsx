export function TaskProgress({ total, completed }: { total: number; completed: number }) {
  const percent = total === 0 ? 0 : Math.round(completed / total * 100);

  return (
    <aside className="progress-card" aria-labelledby="progress-title">
      <h2 id="progress-title">Прогресс</h2>
      <div
        className="progress-ring"
        role="progressbar"
        aria-labelledby="progress-title"
        aria-valuenow={percent}
        aria-valuetext={`Выполнено ${completed} из ${total}`}
        style={{ backgroundImage: `conic-gradient(var(--progress-fill) ${percent}%, var(--progress-track) 0)` }}
      >
        <span aria-hidden="true">{percent}%</span>
      </div>
      <dl className="progress-counts">
        <div><dt>Всего задач</dt><dd>{total}</dd></div>
        <div><dt>Осталось</dt><dd>{total - completed}</dd></div>
        <div><dt>Выполнено</dt><dd>{completed}</dd></div>
      </dl>
    </aside>
  );
}
