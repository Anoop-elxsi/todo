# TodoAppSPA — React Single Page Application

A lightweight, responsive, and accessible to-do list built with React. All data is persisted in the browser using Local Storage, so it works entirely offline without any backend.

## Features

- Create, read, update, and delete tasks
- Toggle task completion
- Filter by All / Active / Completed
- Clear completed tasks
- Local Storage persistence
- Accessible and keyboard-friendly
- Responsive, modern UI with light/dark theme toggle

## Getting Started

In the project directory:

- npm start — start the dev server at http://localhost:3000
- npm test — run tests
- npm run build — production build

No environment variables or backend services are required.

## Usage

- Add a task with the input and “Add” button.
- Click a checkbox to toggle completion.
- Double-click a task title or press Enter while focused to edit inline.
- Use filter chips to view All, Active, or Completed tasks.
- Use the Clear Completed button to remove completed tasks.
- Toggle theme (☀️/🌙) from the top-right.

## Accessibility

- Proper roles and labels
- Keyboard and screen reader friendly controls
- Skip to content link for navigation
- High-contrast theme and focus states

## Tech

- React (functional components + hooks)
- Vanilla CSS (no external UI frameworks)
- Create React App tooling
