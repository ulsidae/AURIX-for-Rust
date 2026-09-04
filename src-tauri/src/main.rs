#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::sync::Arc;

use aurix::db::Database;
use reqwest::Client;
use serde::{Deserialize, Serialize};
use tauri::State;
use uuid::Uuid;

// ============================================================
// App State
// ============================================================

struct AppState {
    db: Arc<Database>,
    http: Client,
}

// ============================================================
// DTO
// ============================================================

#[derive(Debug, Serialize)]
struct TaskDto {
    id: String,
    title: String,
    completed: bool,
    created_at: String,
    deadline: Option<String>,
}

// ============================================================
// AI DTO
// ============================================================

#[derive(Debug, Serialize)]
struct InsightDto {
    insight: String,
}

#[derive(Debug, Serialize)]
struct OllamaRequest {
    model: String,
    prompt: String,
    stream: bool,
}

#[derive(Debug, Deserialize)]
struct OllamaResponse {
    response: String,
}

// ============================================================
// Task Commands
// ============================================================

#[tauri::command]
async fn list_tasks(
    state: State<'_, AppState>,
) -> Result<Vec<TaskDto>, String> {
    let tasks = state
        .db
        .list_tasks()
        .await
        .map_err(|e| e.to_string())?;

    Ok(tasks
        .into_iter()
        .map(|task| TaskDto {
            id: task.id.to_string(),
            title: task.title,
            completed: task.completed_at.is_some(),
            created_at: task.created_at.to_rfc3339(),
            deadline: task.deadline.map(|d| d.to_rfc3339()),
        })
        .collect())
}

#[tauri::command]
async fn add_task(
    state: State<'_, AppState>,
    title: String,
) -> Result<TaskDto, String> {
    let title = title.trim();

    if title.is_empty() {
        return Err("Task title cannot be empty.".to_string());
    }

    let task = aurix::core::Task::new(
        title.to_string(),
        None,
    );

    state
        .db
        .create_task(&task)
        .await
        .map_err(|e| e.to_string())?;

    Ok(TaskDto {
        id: task.id.to_string(),
        title: task.title,
        completed: false,
        created_at: task.created_at.to_rfc3339(),
        deadline: task.deadline.map(|d| d.to_rfc3339()),
    })
}

#[tauri::command]
async fn complete_task(
    state: State<'_, AppState>,
    id: String,
) -> Result<(), String> {
    let id = Uuid::parse_str(&id)
        .map_err(|e| format!("Invalid task ID: {e}"))?;

    state
        .db
        .complete_task(id)
        .await
        .map_err(|e| e.to_string())?;

    Ok(())
}

#[tauri::command]
async fn delete_task(
    state: State<'_, AppState>,
    id: String,
) -> Result<(), String> {
    let id = Uuid::parse_str(&id)
        .map_err(|e| format!("Invalid task ID: {e}"))?;

    state
        .db
        .delete_task(id)
        .await
        .map_err(|e| e.to_string())?;

    Ok(())
}

// ============================================================
// Statistics
// ============================================================

#[tauri::command]
async fn task_stats(
    state: State<'_, AppState>,
) -> Result<(i64, i64), String> {
    let total = state
        .db
        .task_count()
        .await
        .map_err(|e| e.to_string())?;

    let completed = state
        .db
        .completed_task_count()
        .await
        .map_err(|e| e.to_string())?;

    Ok((total, completed))
}

// ============================================================
// Local AI
// ============================================================

#[tauri::command]
async fn generate_insight(
    state: State<'_, AppState>,
) -> Result<InsightDto, String> {
    let tasks = state
        .db
        .list_tasks()
        .await
        .map_err(|e| e.to_string())?;

    if tasks.is_empty() {
        return Ok(InsightDto {
            insight:
                "There is not enough activity yet. Create a few tasks and AURIX will start analyzing your behavior."
                    .to_string(),
        });
    }

    let total = tasks.len();

    let completed = tasks
        .iter()
        .filter(|task| task.completed_at.is_some())
        .count();

    let remaining = total - completed;

    let task_summary = tasks
        .iter()
        .map(|task| {
            let status = if task.completed_at.is_some() {
                "completed"
            } else {
                "pending"
            };

            format!("- [{}] {}", status, task.title)
        })
        .collect::<Vec<_>>()
        .join("\n");

    let prompt = format!(
        r#"
You are AURIX, a private local productivity intelligence assistant.

Analyze the user's current task activity.

Task statistics:
- Total tasks: {}
- Completed: {}
- Remaining: {}

Tasks:
{}

Give ONE concise behavioral insight.

Rules:
- Maximum 3 sentences.
- Be practical.
- Do not invent information.
- Do not mention that you are an AI.
- Do not use markdown.
"#,
        total,
        completed,
        remaining,
        task_summary
    );

    let model = std::env::var("AURIX_MODEL")
        .unwrap_or_else(|_| "gemma2:2b".to_string());

    let request = OllamaRequest {
        model,
        prompt,
        stream: false,
    };

    let response = state
        .http
        .post("http://127.0.0.1:11434/api/generate")
        .json(&request)
        .send()
        .await
        .map_err(|e| {
            format!(
                "Could not connect to Ollama. \
                 Make sure Ollama is running.\n\n{}",
                e
            )
        })?;

    if !response.status().is_success() {
        let status = response.status();

        let body = response
            .text()
            .await
            .unwrap_or_default();

        return Err(format!(
            "Ollama returned HTTP {}.\n{}",
            status,
            body
        ));
    }

    let result = response
        .json::<OllamaResponse>()
        .await
        .map_err(|e| {
            format!(
                "Failed to parse Ollama response: {}",
                e
            )
        })?;

    let insight = result.response.trim().to_string();

    if insight.is_empty() {
        return Err(
            "Ollama returned an empty response.".to_string()
        );
    }

    Ok(InsightDto {
        insight,
    })
}

// ============================================================
// Application
// ============================================================

#[tokio::main]
async fn main() {
    let db = Database::connect()
        .await
        .expect(
            "Failed to initialize AURIX database"
        );

    let http = Client::new();

    tauri::Builder::default()
        .manage(AppState {
            db: Arc::new(db),
            http,
        })
        .invoke_handler(tauri::generate_handler![
            list_tasks,
            add_task,
            complete_task,
            delete_task,
            task_stats,
            generate_insight,
        ])
        .run(tauri::generate_context!())
        .expect(
            "error while running AURIX"
        );
}
