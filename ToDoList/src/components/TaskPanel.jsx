import { Check, Circle } from 'lucide-react';

const previewTasks = [
  { title: 'Review the week and reset priorities', detail: 'Personal', color: 'lilac' },
  { title: 'Pick up a few groceries', detail: 'Family', color: 'peach' },
  { title: 'Send the project notes to the team', detail: 'Work', color: 'mint' },
  { title: 'Take a proper lunch break', detail: 'Personal', color: 'lilac', done: true },
];

export function TaskPanel() {
  return (
    <div className="task-list">
      {previewTasks.map((task) => (
        <div className={`task-row ${task.done ? 'task-done' : ''}`} key={task.title}>
          <span className={`task-check ${task.done ? 'task-check-done' : ''}`}>
            {task.done ? <Check size={12} strokeWidth={2.5} /> : <Circle size={17} strokeWidth={1.6} />}
          </span>
          <span className="task-copy"><span>{task.title}</span><small><i className={`calendar-dot dot-${task.color}`} />{task.detail}</small></span>
          <span className="task-time">{task.done ? 'Done' : 'Today'}</span>
        </div>
      ))}
    </div>
  );
}
