export const MAX_HISTORY = 50;
export const MAX_TODAY_TASKS = 3;

export function createStore() {
  let tasks = [];
  const history = [];
  const future = [];

  return {
    getTasks: () => tasks,
    getTodayTasks: () => tasks.filter((t) => t.list === "today"),
    getBacklogTasks: () => tasks.filter((t) => t.list === "backlog"),
    getHistoryCount: () => history.length,
    getFutureCount: () => future.length,

    load(raw) {
      tasks = raw ? JSON.parse(raw) : [];
    },
    serialize() {
      return JSON.stringify(tasks);
    },

    pushHistory() {
      history.push(JSON.stringify(tasks));
      if (history.length > MAX_HISTORY) history.shift();
      future.length = 0;
    },

    add(text, list = "today") {
      const trimmed = String(text ?? "").trim();
      if (!trimmed) return false;

      // Cek limit 3 khusus untuk list today
      if (list === "today" && this.getTodayTasks().length >= MAX_TODAY_TASKS) {
        return false;
      }

      this.pushHistory();
      tasks.push({ id: crypto.randomUUID(), text: trimmed, done: false, list });
      return true;
    },

    toggle(id) {
      const task = tasks.find((t) => t.id === id);
      if (!task) return false;
      this.pushHistory();
      task.done = !task.done;
      return true;
    },

    remove(id) {
      const index = tasks.findIndex((t) => t.id === id);
      if (index === -1) return null;
      this.pushHistory();
      const [removed] = tasks.splice(index, 1);
      return { task: removed, index };
    },

    updateText(id, newText) {
      const task = tasks.find((t) => t.id === id);
      const trimmed = String(newText ?? "").trim();
      if (!task || !trimmed || task.text === trimmed) return false;
      this.pushHistory();
      task.text = trimmed;
      return true;
    },

    moveTask(id, newList) {
      const task = tasks.find((t) => t.id === id);
      if (!task) return false;

      // Cek limit kalau mau pindah ke today
      if (
        newList === "today" &&
        task.list !== "today" &&
        this.getTodayTasks().length >= MAX_TODAY_TASKS
      ) {
        return false;
      }

      this.pushHistory();
      task.list = newList;
      return true;
    },

    resetDay() {
      this.pushHistory();
      // Pindahkan semua tugas yang BELUM selesai di 'today' ke 'backlog'
      tasks = tasks.map((t) => {
        if (t.list === "today" && !t.done) {
          return { ...t, list: "backlog" };
        }
        return t;
      });
      return true;
    },

    undo() {
      if (!history.length) return false;
      future.push(JSON.stringify(tasks));
      tasks = JSON.parse(history.pop());
      return true;
    },

    redo() {
      if (!future.length) return false;
      history.push(JSON.stringify(tasks));
      tasks = JSON.parse(future.pop());
      return true;
    },
  };
}
