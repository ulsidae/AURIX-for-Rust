import "./style.css";
import { invoke } from "@tauri-apps/api/core";

let tasks = [];
let currentView = "dashboard";

// ============================================================
// Database
// ============================================================

async function loadTasks() {
    tasks = await invoke("list_tasks");
}

async function loadStats() {
    return await invoke("task_stats");
}

async function addTask(title) {
    await invoke("add_task", {
        title,
    });

    await refresh();
}

async function completeTask(id) {
    await invoke("complete_task", {
        id,
    });

    await refresh();
}

async function deleteTask(id) {
    await invoke("delete_task", {
        id,
    });

    await refresh();
}

async function refresh() {
    await loadTasks();
    await render();
}

// ============================================================
// Actions
// ============================================================

async function handleAddTask() {
    const title = prompt("Task name");

    if (!title || !title.trim()) {
        return;
    }

    try {
        await addTask(title.trim());
    } catch (error) {
        console.error("Failed to add task:", error);

        alert(
            `Failed to add task:\n${formatError(error)}`
        );
    }
}

async function handleCompleteTask(id) {
    try {
        await completeTask(id);
    } catch (error) {
        console.error(
            "Failed to complete task:",
            error
        );

        alert(
            `Failed to complete task:\n${formatError(error)}`
        );
    }
}

async function handleDeleteTask(id, title) {
    const confirmed = confirm(
        `Delete "${title}"?\n\nThis cannot be undone.`
    );

    if (!confirmed) {
        return;
    }

    try {
        await deleteTask(id);
    } catch (error) {
        console.error(
            "Failed to delete task:",
            error
        );

        alert(
            `Failed to delete task:\n${formatError(error)}`
        );
    }
}

// ============================================================
// Navigation
// ============================================================

function navigate(view) {
    currentView = view;
    render();
}

// ============================================================
// Main Rendering
// ============================================================

async function render() {
    const app = document.querySelector("#app");

    if (!app) {
        return;
    }

    let total = 0;
    let completed = 0;

    try {
        const stats = await loadStats();

        if (Array.isArray(stats)) {
            [total, completed] = stats;
        }
    } catch (error) {
        console.error(
            "Failed to load statistics:",
            error
        );
    }

    total = Number(total) || 0;
    completed = Number(completed) || 0;

    const remaining = Math.max(
        0,
        total - completed
    );

    const completionRate =
        total === 0
            ? 0
            : Number(
                  (
                      (completed / total) *
                      100
                  ).toFixed(1)
              );

    app.innerHTML = `
        <div class="app">

            ${renderSidebar()}

            <main class="content">

                ${renderHeader()}

                ${renderView(
                    total,
                    completed,
                    remaining,
                    completionRate
                )}

            </main>

        </div>
    `;

    bindEvents();
}

// ============================================================
// Sidebar
// ============================================================

function renderSidebar() {
    return `
        <aside class="sidebar">

            <div class="brand">
                <div class="logo">A</div>
                <span>AURIX</span>
            </div>

            <nav>

                ${navButton(
                    "dashboard",
                    "⌂",
                    "Dashboard"
                )}

                ${navButton(
                    "tasks",
                    "✓",
                    "Tasks"
                )}

                ${navButton(
                    "goals",
                    "◎",
                    "Goals"
                )}

                ${navButton(
                    "insights",
                    "◈",
                    "Insights"
                )}

                ${navButton(
                    "memory",
                    "◇",
                    "Memory"
                )}

            </nav>

            <div class="sidebar-bottom">

                <div class="local-status">
                    <span class="status-dot"></span>
                    Local AI
                </div>

                ${navButton(
                    "settings",
                    "⚙",
                    "Settings",
                    "settings"
                )}

            </div>

        </aside>
    `;
}

function navButton(
    view,
    icon,
    label,
    extraClass = ""
) {
    return `
        <button
            class="nav-item ${
                currentView === view
                    ? "active"
                    : ""
            } ${extraClass}"
            data-view="${view}"
            type="button"
        >
            <span>${icon}</span>
            <span>${label}</span>
        </button>
    `;
}

// ============================================================
// Header
// ============================================================

function renderHeader() {
    const headers = {
        dashboard: {
            eyebrow: "PERSONAL INTELLIGENCE",
            title: "Good morning.",
            subtitle:
                "Here's what your behavior looks like today.",
        },

        tasks: {
            eyebrow: "TASK MANAGEMENT",
            title: "Your tasks.",
            subtitle:
                "Capture, complete, and manage your work.",
        },

        goals: {
            eyebrow: "LONG-TERM DIRECTION",
            title: "Your goals.",
            subtitle:
                "Keep the bigger picture in sight.",
        },

        insights: {
            eyebrow: "BEHAVIORAL INTELLIGENCE",
            title: "Your insights.",
            subtitle:
                "Understand how you work from your local activity.",
        },

        memory: {
            eyebrow: "PERSONAL MEMORY",
            title: "Your memory.",
            subtitle:
                "A timeline of activity collected by AURIX.",
        },

        settings: {
            eyebrow: "SYSTEM",
            title: "Settings.",
            subtitle:
                "Configure your local AURIX environment.",
        },
    };

    const header =
        headers[currentView] ||
        headers.dashboard;

    return `
        <header class="header">

            <div>

                <p class="eyebrow">
                    ${header.eyebrow}
                </p>

                <h1>
                    ${header.title}
                </h1>

                <p class="subtitle">
                    ${header.subtitle}
                </p>

            </div>

            ${
                currentView === "dashboard" ||
                currentView === "tasks"
                    ? `
                        <button
                            class="add-task"
                            id="add-task"
                            type="button"
                        >
                            + Add task
                        </button>
                    `
                    : ""
            }

        </header>
    `;
}

// ============================================================
// View Router
// ============================================================

function renderView(
    total,
    completed,
    remaining,
    completionRate
) {
    switch (currentView) {
        case "tasks":
            return renderTasksPage();

        case "goals":
            return renderGoalsPage();

        case "insights":
            return renderInsightsPage(
                total,
                completed,
                remaining,
                completionRate
            );

        case "memory":
            return renderMemoryPage();

        case "settings":
            return renderSettingsPage();

        case "dashboard":
        default:
            return renderDashboard(
                total,
                completed,
                remaining,
                completionRate
            );
    }
}

// ============================================================
// Dashboard
// ============================================================

function renderDashboard(
    total,
    completed,
    remaining,
    completionRate
) {
    return `
        <section class="grid">

            <div
                class="card tasks-card"
                id="tasks-section"
            >

                <div class="card-header">

                    <div>

                        <p class="card-label">
                            TODAY
                        </p>

                        <h2>
                            Tasks
                        </h2>

                    </div>

                    <button
                        class="text-button"
                        data-view="tasks"
                        type="button"
                    >
                        View all
                    </button>

                </div>

                <div class="task-list">

                    ${renderTaskList(
                        tasks.slice(0, 5)
                    )}

                </div>

            </div>

            <div class="card productivity-card">

                <p class="card-label">
                    PRODUCTIVITY
                </p>

                <div class="score">
                    ${completionRate}<span>%</span>
                </div>

                <p class="score-description">
                    Current task completion rate
                    based on your local activity.
                </p>

                <div class="progress">

                    <div
                        class="progress-value"
                        style="width: ${completionRate}%"
                    ></div>

                </div>

            </div>

            <div class="card insight-card">

                <div class="card-header">

                    <div>

                        <p class="card-label">
                            AI INSIGHT
                        </p>

                        <h2>
                            Behavior pattern
                        </h2>

                    </div>

                    <span class="ai-badge">
                        LOCAL
                    </span>

                </div>

                <div class="insight">

                    <div class="insight-icon">
                        ✦
                    </div>

                    <p>
                        ${
                            total === 0
                                ? "AURIX is waiting for your first activity."
                                : completed === total
                                ? "You've completed everything currently stored. Nice."
                                : `You currently have ${remaining} unfinished task${
                                      remaining === 1
                                          ? ""
                                          : "s"
                                  }.`
                        }
                    </p>

                </div>

                <button
                    class="text-button"
                    data-view="insights"
                    type="button"
                >
                    Open insights →
                </button>

            </div>

            <div class="card goals-card">

                <p class="card-label">
                    ACTIVITY
                </p>

                <h2>
                    Your data
                </h2>

                <div class="goal-progress">
                    <span>Tasks stored</span>
                    <strong>${total}</strong>
                </div>

                <div class="goal-progress">
                    <span>Completed</span>
                    <strong>${completed}</strong>
                </div>

                <div class="goal-progress">
                    <span>Remaining</span>
                    <strong>${remaining}</strong>
                </div>

                <div class="progress">

                    <div
                        class="progress-value"
                        style="width: ${completionRate}%"
                    ></div>

                </div>

            </div>

        </section>
    `;
}

// ============================================================
// Tasks Page
// ============================================================

function renderTasksPage() {
    const completed =
        tasks.filter(
            (task) => task.completed
        ).length;

    const remaining =
        tasks.length - completed;

    return `
        <section class="page">

            <div class="page-toolbar">

                <div>
                    <p class="card-label">
                        ${tasks.length} TOTAL
                    </p>

                    <h2>
                        All tasks
                    </h2>
                </div>

                <span class="task-count">
                    ${remaining} remaining
                </span>

            </div>

            <div class="card">

                <div class="task-list">

                    ${renderTaskList(tasks)}

                </div>

            </div>

        </section>
    `;
}

// ============================================================
// Goals Page
// ============================================================

function renderGoalsPage() {
    return `
        <section class="page">

            <div class="card empty-page">

                <div class="page-icon">
                    ◎
                </div>

                <p class="card-label">
                    GOALS
                </p>

                <h2>
                    Goals are next.
                </h2>

                <p>
                    The navigation is now wired.
                    Goal persistence will be connected
                    to the Rust + SQLite backend next.
                </p>

                <div class="feature-status">
                    <span class="status-dot"></span>
                    Backend integration pending
                </div>

            </div>

        </section>
    `;
}

// ============================================================
// Insights Page
// ============================================================

function renderInsightsPage(
    total,
    completed,
    remaining,
    completionRate
) {
    const completionRatio =
        total === 0
            ? 0
            : completed / total;

    const completedToday =
        tasks.filter(
            (task) =>
                task.completed &&
                isToday(task.created_at)
        ).length;

    return `
        <section class="page">

            <div class="stats-grid">

                <div class="card stat-card">

                    <p class="card-label">
                        TOTAL TASKS
                    </p>

                    <div class="stat-value">
                        ${total}
                    </div>

                    <p>
                        Tasks currently stored locally.
                    </p>

                </div>

                <div class="card stat-card">

                    <p class="card-label">
                        COMPLETED
                    </p>

                    <div class="stat-value">
                        ${completed}
                    </div>

                    <p>
                        ${completionRate}% completion rate.
                    </p>

                </div>

                <div class="card stat-card">

                    <p class="card-label">
                        REMAINING
                    </p>

                    <div class="stat-value">
                        ${remaining}
                    </div>

                    <p>
                        Tasks still requiring attention.
                    </p>

                </div>

                <div class="card stat-card">

                    <p class="card-label">
                        CREATED TODAY
                    </p>

                    <div class="stat-value">
                        ${
                            tasks.filter(
                                (task) =>
                                    isToday(
                                        task.created_at
                                    )
                            ).length
                        }
                    </div>

                    <p>
                        New activity recorded today.
                    </p>

                </div>

            </div>

            <div class="card">

                <div class="card-header">

                    <div>
                        <p class="card-label">
                            ANALYSIS
                        </p>

                        <h2>
                            Current behavior
                        </h2>
                    </div>

                    <span class="ai-badge">
                        LOCAL
                    </span>

                </div>

                <div class="insight">

                    <div class="insight-icon">
                        ✦
                    </div>

                    <p>
                        ${
                            total === 0
                                ? "There isn't enough activity yet to identify a pattern."
                                : completionRatio >= 0.8
                                ? "Your current completion rate is strong. Keep maintaining the momentum."
                                : completionRatio >= 0.5
                                ? "You're completing a reasonable portion of your tasks. AURIX can identify stronger patterns as more activity accumulates."
                                : "A significant number of tasks remain unfinished. More activity will help AURIX understand whether this is a workload or planning pattern."
                        }
                    </p>

                </div>

                <p class="insight-meta">
                    Based on local task activity.
                </p>

            </div>

        </section>
    `;
}

// ============================================================
// Memory Page
// ============================================================

function renderMemoryPage() {
    const sortedTasks = [...tasks].sort(
        (a, b) =>
            new Date(b.created_at) -
            new Date(a.created_at)
    );

    return `
        <section class="page">

            <div class="card">

                <div class="card-header">

                    <div>

                        <p class="card-label">
                            ACTIVITY TIMELINE
                        </p>

                        <h2>
                            Memory
                        </h2>

                    </div>

                    <span class="ai-badge">
                        LOCAL
                    </span>

                </div>

                <div class="memory-list">

                    ${
                        sortedTasks.length === 0
                            ? `
                                <div class="empty">
                                    No activity recorded yet.
                                </div>
                            `
                            : sortedTasks
                                  .map(
                                      (task) => `
                                        <div class="memory-item">

                                            <div class="memory-marker">
                                                ${
                                                    task.completed
                                                        ? "✓"
                                                        : "•"
                                                }
                                            </div>

                                            <div class="memory-content">

                                                <strong>
                                                    ${
                                                        task.completed
                                                            ? "Completed task"
                                                            : "Created task"
                                                    }
                                                </strong>

                                                <span>
                                                    ${escapeHtml(
                                                        task.title
                                                    )}
                                                </span>

                                            </div>

                                            <time>
                                                ${formatDateTime(
                                                    task.created_at
                                                )}
                                            </time>

                                        </div>
                                    `
                                  )
                                  .join("")
                    }

                </div>

            </div>

            <div class="card empty-page compact">

                <p class="card-label">
                    MEMORY ENGINE
                </p>

                <h2>
                    Event memory is coming.
                </h2>

                <p>
                    The existing task_events table is already
                    collecting activity. The next backend step
                    will expose those events directly to this view.
                </p>

            </div>

        </section>
    `;
}

// ============================================================
// Settings Page
// ============================================================

function renderSettingsPage() {
    return `
        <section class="page">

            <div class="card settings-card">

                <p class="card-label">
                    AURIX RUNTIME
                </p>

                <h2>
                    Local environment
                </h2>

                <div class="settings-row">
                    <span>AI processing</span>
                    <strong>Local</strong>
                </div>

                <div class="settings-row">
                    <span>Database</span>
                    <strong>SQLite</strong>
                </div>

                <div class="settings-row">
                    <span>Application</span>
                    <strong>AURIX</strong>
                </div>

                <div class="settings-row">
                    <span>Privacy</span>
                    <strong>Local-first</strong>
                </div>

            </div>

        </section>
    `;
}

// ============================================================
// Task Rendering
// ============================================================

function renderTaskList(taskList) {
    if (taskList.length === 0) {
        return `
            <div class="empty">
                No tasks yet.
            </div>
        `;
    }

    return taskList
        .map(
            (task) => `
                <div
                    class="task"
                    data-task-id="${escapeHtml(
                        task.id
                    )}"
                >

                    <button
                        class="checkbox ${
                            task.completed
                                ? "completed"
                                : ""
                        }"
                        data-id="${escapeHtml(
                            task.id
                        )}"
                        type="button"
                        ${
                            task.completed
                                ? "disabled"
                                : ""
                        }
                        aria-label="${
                            task.completed
                                ? "Completed"
                                : "Complete task"
                        }"
                    >
                        ${
                            task.completed
                                ? "✓"
                                : ""
                        }
                    </button>

                    <div class="task-content">

                        <span
                            class="${
                                task.completed
                                    ? "task-completed"
                                    : ""
                            }"
                        >
                            ${escapeHtml(
                                task.title
                            )}
                        </span>

                        <span class="task-date">
                            ${formatDate(
                                task.created_at
                            )}
                        </span>

                    </div>

                    <button
                        class="delete-task"
                        data-id="${escapeHtml(
                            task.id
                        )}"
                        data-title="${escapeHtml(
                            task.title
                        )}"
                        type="button"
                        aria-label="Delete task"
                    >
                        ×
                    </button>

                </div>
            `
        )
        .join("");
}

// ============================================================
// Event Binding
// ============================================================

function bindEvents() {
    // --------------------------------------------------------
    // Navigation
    // --------------------------------------------------------

    document
        .querySelectorAll("[data-view]")
        .forEach((button) => {
            button.addEventListener(
                "click",
                () => {
                    const view =
                        button.dataset.view;

                    if (!view) {
                        return;
                    }

                    navigate(view);
                }
            );
        });

    // --------------------------------------------------------
    // Add Task
    // --------------------------------------------------------

    const addTaskButton =
        document.querySelector("#add-task");

    if (addTaskButton) {
        addTaskButton.addEventListener(
            "click",
            handleAddTask
        );
    }

    // --------------------------------------------------------
    // Complete Task
    // --------------------------------------------------------

    document
        .querySelectorAll(
            ".checkbox:not(:disabled)"
        )
        .forEach((button) => {
            button.addEventListener(
                "click",
                async () => {
                    const id =
                        button.dataset.id;

                    if (!id) {
                        return;
                    }

                    await handleCompleteTask(id);
                }
            );
        });

    // --------------------------------------------------------
    // Delete Task
    // --------------------------------------------------------

    document
        .querySelectorAll(".delete-task")
        .forEach((button) => {
            button.addEventListener(
                "click",
                async () => {
                    const id =
                        button.dataset.id;

                    const title =
                        button.dataset.title ||
                        "this task";

                    if (!id) {
                        return;
                    }

                    await handleDeleteTask(
                        id,
                        title
                    );
                }
            );
        });
}

// ============================================================
// Helpers
// ============================================================

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function formatDate(value) {
    if (!value) {
        return "";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    return date.toLocaleDateString(
        undefined,
        {
            month: "short",
            day: "numeric",
        }
    );
}

function formatDateTime(value) {
    if (!value) {
        return "";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    return date.toLocaleString(
        undefined,
        {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
        }
    );
}

function isToday(value) {
    if (!value) {
        return false;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return false;
    }

    const now = new Date();

    return (
        date.getFullYear() === now.getFullYear() &&
        date.getMonth() === now.getMonth() &&
        date.getDate() === now.getDate()
    );
}

function formatError(error) {
    if (error instanceof Error) {
        return error.message;
    }

    if (typeof error === "string") {
        return error;
    }

    try {
        return JSON.stringify(error);
    } catch {
        return String(error);
    }
}

// ============================================================
// Application Startup
// ============================================================

async function start() {
    const app =
        document.querySelector("#app");

    if (!app) {
        console.error(
            "AURIX: #app element not found."
        );

        return;
    }

    try {
        await loadTasks();
        await render();

        console.log(
            "AURIX started successfully."
        );
    } catch (error) {
        console.error(
            "Failed to start AURIX:",
            error
        );

        app.innerHTML = `
            <div
                style="
                    padding: 40px;
                    font-family: system-ui, sans-serif;
                    color: #ddd;
                "
            >
                <h1>
                    AURIX failed to start
                </h1>

                <p>
                    ${escapeHtml(
                        formatError(error)
                    )}
                </p>

                <p>
                    Check the Rust backend and
                    SQLite database connection.
                </p>
            </div>
        `;
    }
}

start();
