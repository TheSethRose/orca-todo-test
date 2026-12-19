import { describe, expect, test } from "bun:test";
import {
	addTodo,
	deleteTodo,
	loadTodos,
	openStorage,
	saveTodos,
	type TodoStorage,
	toggleTodo,
} from "./todos";

describe("addTodo", () => {
	test("appends a new open todo with trimmed text", () => {
		const todos = addTodo([], "  Buy milk  ", "id-1");
		expect(todos).toEqual([{ id: "id-1", text: "Buy milk", done: false }]);
	});

	test("ignores empty or whitespace-only text", () => {
		const existing = [{ id: "a", text: "Keep", done: false }];
		expect(addTodo(existing, "", "id-2")).toBe(existing);
		expect(addTodo(existing, "   \t ", "id-3")).toBe(existing);
	});
});

describe("toggleTodo", () => {
	test("flips done for the matching todo only", () => {
		const todos = [
			{ id: "a", text: "One", done: false },
			{ id: "b", text: "Two", done: true },
		];
		expect(toggleTodo(todos, "a")).toEqual([
			{ id: "a", text: "One", done: true },
			{ id: "b", text: "Two", done: true },
		]);
		expect(toggleTodo(todos, "b")).toEqual([
			{ id: "a", text: "One", done: false },
			{ id: "b", text: "Two", done: false },
		]);
	});
});

describe("deleteTodo", () => {
	test("removes the matching todo and keeps the rest in order", () => {
		const todos = [
			{ id: "a", text: "One", done: false },
			{ id: "b", text: "Two", done: false },
			{ id: "c", text: "Three", done: true },
		];
		expect(deleteTodo(todos, "b")).toEqual([
			{ id: "a", text: "One", done: false },
			{ id: "c", text: "Three", done: true },
		]);
	});
});

function memoryStorage(initial: Record<string, string> = {}): TodoStorage {
	const data = { ...initial };
	return {
		getItem: (key) => data[key] ?? null,
		setItem: (key, value) => {
			data[key] = value;
		},
	};
}

describe("saveTodos / loadTodos", () => {
	test("round-trips todos through storage", () => {
		const storage = memoryStorage();
		const todos = [
			{ id: "a", text: "One", done: false },
			{ id: "b", text: "Two", done: true },
		];
		saveTodos(storage, todos);
		expect(loadTodos(storage)).toEqual(todos);
	});

	test("returns an empty list when nothing is stored", () => {
		expect(loadTodos(memoryStorage())).toEqual([]);
	});

	test("returns an empty list when stored data is not valid JSON", () => {
		expect(loadTodos(memoryStorage({ todos: "{not json" }))).toEqual([]);
	});

	test("returns an empty list when stored data is not an array", () => {
		expect(loadTodos(memoryStorage({ todos: '{"id":"a"}' }))).toEqual([]);
		expect(loadTodos(memoryStorage({ todos: "null" }))).toEqual([]);
	});

	test("drops stored items that are not valid todos", () => {
		const stored = JSON.stringify([
			{ id: "a", text: "Good", done: false },
			{ id: "b", text: 42, done: false },
			{ id: "c", text: "No done flag" },
			null,
			"string",
			{ id: "d", text: "Also good", done: true },
		]);
		expect(loadTodos(memoryStorage({ todos: stored }))).toEqual([
			{ id: "a", text: "Good", done: false },
			{ id: "d", text: "Also good", done: true },
		]);
	});

	test("keeps only the first stored todo for each id", () => {
		const stored = JSON.stringify([
			{ id: "a", text: "First", done: false },
			{ id: "b", text: "Other", done: false },
			{ id: "a", text: "Duplicate", done: true },
		]);
		const todos = loadTodos(memoryStorage({ todos: stored }));
		expect(todos).toEqual([
			{ id: "a", text: "First", done: false },
			{ id: "b", text: "Other", done: false },
		]);
		expect(toggleTodo(todos, "a")).toEqual([
			{ id: "a", text: "First", done: true },
			{ id: "b", text: "Other", done: false },
		]);
		expect(deleteTodo(todos, "a")).toEqual([
			{ id: "b", text: "Other", done: false },
		]);
	});

	test("returns an empty list when storage access throws", () => {
		const blocked: TodoStorage = {
			getItem: () => {
				throw new Error("SecurityError");
			},
			setItem: () => {},
		};
		expect(loadTodos(blocked)).toEqual([]);
	});
});

describe("openStorage", () => {
	test("returns the real storage when the getter works", () => {
		const storage = memoryStorage();
		expect(openStorage(() => storage)).toBe(storage);
	});

	test("falls back to working in-memory storage when the getter throws", () => {
		const storage = openStorage(() => {
			throw new Error("SecurityError");
		});
		expect(loadTodos(storage)).toEqual([]);
		const todos = [{ id: "a", text: "One", done: false }];
		saveTodos(storage, todos);
		expect(loadTodos(storage)).toEqual(todos);
	});
});
