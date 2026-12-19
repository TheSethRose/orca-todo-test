export interface Todo {
	id: string;
	text: string;
	done: boolean;
}

export function addTodo(todos: Todo[], text: string, id: string): Todo[] {
	const trimmed = text.trim();
	if (trimmed === "") return todos;
	return [...todos, { id, text: trimmed, done: false }];
}

export function toggleTodo(todos: Todo[], id: string): Todo[] {
	return todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}

export function deleteTodo(todos: Todo[], id: string): Todo[] {
	return todos.filter((t) => t.id !== id);
}

export interface TodoStorage {
	getItem(key: string): string | null;
	setItem(key: string, value: string): void;
}

export const STORAGE_KEY = "todos";

function memoryStorage(): TodoStorage {
	const data = new Map<string, string>();
	return {
		getItem: (key) => data.get(key) ?? null,
		setItem: (key, value) => {
			data.set(key, value);
		},
	};
}

// Reading window.localStorage itself can throw when storage is blocked.
export function openStorage(getStorage: () => TodoStorage): TodoStorage {
	try {
		return getStorage();
	} catch {
		return memoryStorage();
	}
}

export function saveTodos(storage: TodoStorage, todos: Todo[]): void {
	storage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function isTodo(value: unknown): value is Todo {
	if (typeof value !== "object" || value === null) return false;
	const v = value as Record<string, unknown>;
	return (
		typeof v.id === "string" &&
		typeof v.text === "string" &&
		typeof v.done === "boolean"
	);
}

export function loadTodos(storage: TodoStorage): Todo[] {
	let parsed: unknown;
	try {
		const raw = storage.getItem(STORAGE_KEY);
		if (raw === null) return [];
		parsed = JSON.parse(raw);
	} catch {
		return [];
	}
	if (!Array.isArray(parsed)) return [];
	const seen = new Set<string>();
	return parsed.filter((item): item is Todo => {
		if (!isTodo(item) || seen.has(item.id)) return false;
		seen.add(item.id);
		return true;
	});
}
