import { describe, it, expect, beforeEach } from "vitest";
import { createStore, MAX_HISTORY } from "./TaskStore.js";

describe("store", () => {
  let store;
  beforeEach(() => {
    store = createStore();
  });

  describe("add", () => {
    it("adds a task with correct shape", () => {
      store.add("Learn Git");
      const tasks = store.getTasks();
      expect(tasks).toHaveLength(1);
      expect(tasks[0].text).toBe("Learn Git");
      expect(tasks[0].done).toBe(false);
      expect(typeof tasks[0].id).toBe("string");
    });

    it("trims whitespace", () => {
      store.add("   padded   ");
      expect(store.getTasks()[0].text).toBe("padded");
    });

    it("rejects empty or whitespace-only input", () => {
      expect(store.add("")).toBe(false);
      expect(store.add("   ")).toBe(false);
      expect(store.add(null)).toBe(false);
      expect(store.getTasks()).toHaveLength(0);
    });
  });

  describe("toggle", () => {
    it("flips the done state", () => {
      store.add("Test");
      const id = store.getTasks()[0].id;
      expect(store.toggle(id)).toBe(true);
      expect(store.getTasks()[0].done).toBe(true);
      store.toggle(id);
      expect(store.getTasks()[0].done).toBe(false);
    });

    it("returns false for unknown id", () => {
      expect(store.toggle("does-not-exist")).toBe(false);
    });
  });

  describe("remove", () => {
    it("removes a task and returns its position", () => {
      store.add("A");
      store.add("B");
      store.add("C");
      const idB = store.getTasks()[1].id;
      const result = store.remove(idB);
      expect(result.task.text).toBe("B");
      expect(result.index).toBe(1);
      expect(store.getTasks().map((t) => t.text)).toEqual(["A", "C"]);
    });

    it("returns null for unknown id", () => {
      expect(store.remove("nope")).toBeNull();
    });
  });

  describe("insert", () => {
    it("restores a task at original position", () => {
      store.add("A");
      store.add("B");
      store.add("C");
      const result = store.remove(store.getTasks()[1].id);
      store.insert(result.task, result.index);
      expect(store.getTasks().map((t) => t.text)).toEqual(["A", "B", "C"]);
    });
  });

  describe("undo / redo", () => {
    it("undoes the last action", () => {
      store.add("A");
      store.add("B");
      expect(store.getTasks()).toHaveLength(2);
      expect(store.undo()).toBe(true);
      expect(store.getTasks()).toHaveLength(1);
      expect(store.undo()).toBe(true);
      expect(store.getTasks()).toHaveLength(0);
    });

    it("returns false when nothing to undo", () => {
      expect(store.undo()).toBe(false);
    });

    it("redoes an undone action", () => {
      store.add("A");
      store.undo();
      expect(store.getTasks()).toHaveLength(0);
      expect(store.redo()).toBe(true);
      expect(store.getTasks()).toHaveLength(1);
    });

    it("returns false when nothing to redo", () => {
      expect(store.redo()).toBe(false);
    });

    it("clears redo stack after a new action", () => {
      store.add("A");
      store.undo();
      expect(store.getFutureCount()).toBe(1);
      store.add("B");
      expect(store.getFutureCount()).toBe(0);
    });

    it("caps history at MAX_HISTORY", () => {
      for (let i = 0; i < MAX_HISTORY + 20; i++) {
        store.add(`Task ${i}`);
      }
      expect(store.getHistoryCount()).toBe(MAX_HISTORY);
    });
  });

  describe("serialization", () => {
    it("round-trips through serialize/load", () => {
      store.add("A");
      store.add("B");
      const snapshot = store.serialize();

      const fresh = createStore();
      fresh.load(snapshot);
      expect(fresh.getTasks().map((t) => t.text)).toEqual(["A", "B"]);
    });

    it("loads null as empty", () => {
      store.load(null);
      expect(store.getTasks()).toHaveLength(0);
    });
  });
});
