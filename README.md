![Todo app screenshot](docs/screenshot.png)

# orca-todo-test

A one-page todo app. Add todos, mark them done, and delete them. The list is saved in the browser's `localStorage`, so it survives a page reload.

Built with Bun, TypeScript and Vite, using plain DOM code. There is no backend.

This is a throwaway repo for testing the Orca Eng-Lead/QA pipeline. Safe to delete.

## Install

```sh
bun install
```

## Develop

```sh
bun run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

## Test

```sh
bun test
```

The tests cover the todo logic in `src/todos.ts`: add, toggle, delete, and saving and loading through a storage interface.

## Lint

```sh
bun run lint
```

Runs Biome. Use `bunx biome check --write .` to fix formatting.

## Build

```sh
bun run build
```

Type-checks with `tsc`, then builds to `dist/`.
