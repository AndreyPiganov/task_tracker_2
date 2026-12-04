export type Task = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TaskUpdate = Partial<Pick<Task, 'title' | 'completed'>>;
