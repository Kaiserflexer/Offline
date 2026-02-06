type Task = {
  id: number;
  runAt: number;
  action: () => void;
};

export class Scheduler {
  private nowMs = 0;
  private counter = 0;
  private queue: Task[] = [];

  schedule(delayMs: number, action: () => void): number {
    const task: Task = {
      id: ++this.counter,
      runAt: this.nowMs + Math.max(0, delayMs),
      action,
    };
    this.queue.push(task);
    this.queue.sort((a, b) => a.runAt - b.runAt || a.id - b.id);
    return task.id;
  }

  cancel(taskId: number): void {
    this.queue = this.queue.filter((task) => task.id !== taskId);
  }

  tick(deltaMs: number): void {
    this.nowMs += Math.max(0, deltaMs);
    while (this.queue.length > 0 && this.queue[0].runAt <= this.nowMs) {
      const task = this.queue.shift();
      if (task) {
        task.action();
      }
    }
  }

  clear(): void {
    this.queue = [];
  }
}
