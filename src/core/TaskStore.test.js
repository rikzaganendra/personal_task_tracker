import { describe, it, expect, beforeEach } from "vitest";
import { createStore, MAX_HISTORY, MAX_TODAY_TASKS } from "./TaskStore.js";

describe("store", () => {
  let store;
  beforeEach(() => {
    store = createStore();
  });

  describe("add", () => {
    it("adds a task to today by default", () => {
      store.add("Learn Git");
      const tasks = store.getTasks();
      expect(tasks).toHaveLength(1);
      expect(tasks[0].text).toBe("Learn Git");
      expect(tasks[0].list).toBe("today");
      expect(tasks[0].done).toBe(false);
    });

    it("limits today tasks to MAX_TODAY_TASKS", () => {
      store.add("Task 1", "today");
      store.add("Task 2", "today");
      store.add("Task 3", "today");

      // Task ke-4 harus ditolak
      const result = store.add("Task 4", "today");
      expect(result).toBe(false);
      expect(store.getTodayTasks()).toHaveLength(MAX_TODAY_TASKS);
    });

    it("allows adding to backlog without limit", () => {
      for (let i = 0; i < 10; i++) {
        store.add(`Backlog Task ${i}`, "backlog");
      }
      expect(store.getBacklogTasks()).toHaveLength(10);
    });
  });

  describe("toggle", () => {
    it("flips the done state", () => {
      store.add("Test");
      const id = store.getTasks()[0].id;
      expect(store.toggle(id)).toBe(true);
      expect(store.getTasks()[0].done).toBe(true);
    });
  });

  describe("remove", () => {
    it("removes a task and returns its position", () => {
      store.add("A");
      store.add("B");
      const idB = store.getTasks()[1].id;
      const result = store.remove(idB);
      expect(result.task.text).toBe("B");
      expect(store.getTasks().map((t) => t.text)).toEqual(["A"]);
    });
  });

  describe("updateText", () => {
    it("updates the text of a task", () => {
      store.add("Old text");
      const id = store.getTasks()[0].id;
      store.updateText(id, "New text");
      expect(store.getTasks()[0].text).toBe("New text");
    });
  });

  describe("moveTask", () => {
    it("moves task from backlog to today", () => {
      store.add("Backlog Task", "backlog");
      const id = store.getTasks()[0].id;
      store.moveTask(id, "today");
      expect(store.getTodayTasks()).toHaveLength(1);
      expect(store.getBacklogTasks()).toHaveLength(0);
    });

    it("rejects moving to today if limit is reached", () => {
      store.add("Task 1", "today");
      store.add("Task 2", "today");
      store.add("Task 3", "today");
      store.add("Backlog Task", "backlog");

      const backlogId = store.getBacklogTasks()[0].id;
      const result = store.moveTask(backlogId, "today");

      expect(result).toBe(false); // Harus ditolak
      expect(store.getBacklogTasks()).toHaveLength(1); // Tetap di backlog
    });
  });

  describe("resetDay", () => {
    it("moves unfinished today tasks to backlog, keeps finished ones in today", () => {
      store.add("Task 1", "today");
      store.add("Task 2", "today");
      const id2 = store.getTodayTasks()[1].id;
      store.toggle(id2); // Task 2 selesai (done: true)

      store.resetDay();

      // Task 2 (yang selesai) harus tetap ada di Today
      expect(store.getTodayTasks()).toHaveLength(1);
      expect(store.getTodayTasks()[0].id).toBe(id2);

      // Task 1 (yang belum selesai) harus pindah ke Backlog
      expect(store.getBacklogTasks()).toHaveLength(1);
      expect(store.getBacklogTasks()[0].text).toBe("Task 1");
    });
  });

  describe("undo / redo", () => {
    it("undoes the last action", () => {
      store.add("A", "backlog");
      expect(store.getTasks()).toHaveLength(1);
      store.undo();
      expect(store.getTasks()).toHaveLength(0);
    });

    it("caps history at MAX_HISTORY", () => {
      // Tambah ke backlog agar tidak kena limit 3
      for (let i = 0; i < MAX_HISTORY + 10; i++) {
        store.add(`Task ${i}`, "backlog");
      }
      expect(store.getHistoryCount()).toBe(MAX_HISTORY);
    });
  });
});
