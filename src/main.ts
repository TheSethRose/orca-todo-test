import "./style.css";
import {
	addTodo,
	deleteTodo,
	loadTodos,
	openStorage,
	saveTodos,
	type Todo,
	toggleTodo,
} from "./todos";

function getElement<T extends HTMLElement>(selector: string): T {
	const el = document.querySelector<T>(selector);
	if (!el) throw new Error(`Missing element: ${selector}`);
	return el;
}

const form = getElement<HTMLFormElement>('[data-testid="todo-form"]');
const input = getElement<HTMLInputElement>('[data-testid="todo-input"]');
const list = getElement<HTMLUListElement>('[data-testid="todo-list"]');

const storage = openStorage(() => window.localStorage);
let todos: Todo[] = loadTodos(storage);

function update(next: Todo[]): void {
	todos = next;
	render();
	try {
		saveTodos(storage, todos);
	} catch (error) {
		console.warn("Could not save todos", error);
	}
}

function newId(): string {
	// randomUUID only exists in secure contexts (HTTPS or localhost).
	return typeof crypto.randomUUID === "function"
		? crypto.randomUUID()
		: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function renderItem(todo: Todo): HTMLLIElement {
	const item = document.createElement("li");
	item.className = todo.done ? "todo-item done" : "todo-item";
	item.dataset.testid = "todo-item";
	item.dataset.id = todo.id;

	const checkbox = document.createElement("input");
	checkbox.type = "checkbox";
	checkbox.checked = todo.done;
	checkbox.id = `todo-${todo.id}`;
	checkbox.dataset.testid = "todo-checkbox";
	checkbox.addEventListener("change", () => update(toggleTodo(todos, todo.id)));

	const label = document.createElement("label");
	label.htmlFor = checkbox.id;
	label.textContent = todo.text;
	label.dataset.testid = "todo-text";

	const remove = document.createElement("button");
	remove.type = "button";
	remove.textContent = "Delete";
	remove.setAttribute("aria-label", `Delete "${todo.text}"`);
	remove.dataset.testid = "todo-delete";
	remove.addEventListener("click", () => update(deleteTodo(todos, todo.id)));

	item.append(checkbox, label, remove);
	return item;
}

function render(): void {
	list.replaceChildren(...todos.map(renderItem));
}

form.addEventListener("submit", (event) => {
	event.preventDefault();
	const next = addTodo(todos, input.value, newId());
	if (next !== todos) update(next);
	input.value = "";
	input.focus();
});

render();
