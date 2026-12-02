export const MAX_HISTORY = 50;

export function createStore() {
  let tasks = [];
  const history = [];
  const future = [];

  return {
    getTasks: () => tasks,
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

    add(text) {
      const trimmed = String(text ?? "").trim();
      if (!trimmed) return false;
      this.pushHistory();
      tasks.push({ id: crypto.randomUUID(), text: trimmed, done: false });
      return true;
    },

    toggle(id) {
      const task = tasks.find((t) => t.id === id);
      if (!task) return false;
      this.pushHistory();
      task.done = !task.done;
      return true;
    },

    updateText(id, newText) {
      const task = tasks.find((t) => t.id === id);
      const trimmed = String(newText ?? "").trim();
      if (!task || !trimmed || task.text === trimmed) return false;
      this.pushHistory();
      task.text = trimmed;
      return true;
    },

    reorder(sourceId, targetId) {
      const sourceIndex = tasks.findIndex((t) => t.id === sourceId);
      const targetIndex = tasks.findIndex((t) => t.id === targetId);
      if (
        sourceIndex === -1 ||
        targetIndex === -1 ||
        sourceIndex === targetIndex
      )
        return false;

      this.pushHistory();
      const [movedTask] = tasks.splice(sourceIndex, 1);
      tasks.splice(targetIndex, 0, movedTask);
      return true;
    },

    remove(id) {
      const index = tasks.findIndex((t) => t.id === id);
      if (index === -1) return null;
      this.pushHistory();
      const [removed] = tasks.splice(index, 1);
      return { task: removed, index };
    },

    insert(task, index) {
      this.pushHistory();
      tasks.splice(index, 0, task);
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
