use anyhow::Result;
use chrono::{DateTime, Utc};
use sqlx::{
    sqlite::{SqliteConnectOptions, SqlitePoolOptions},
    SqlitePool,
};
use uuid::Uuid;

use crate::core::{EventType, Goal, Task, TaskEvent};

pub struct Database {
    pool: SqlitePool,
}

impl Database {
    // ============================================================
    // Connection
    // ============================================================

    pub async fn connect() -> Result<Self> {
        let base = dirs::data_local_dir()
            .or_else(|| dirs::home_dir())
            .ok_or_else(|| anyhow::anyhow!("Could not determine data directory"))?;

        let aurix_dir = base.join("aurix");

        std::fs::create_dir_all(&aurix_dir)?;

        let db_path = aurix_dir.join("aurix.db");

        println!("AURIX database: {}", db_path.display());

        let options = SqliteConnectOptions::new()
            .filename(&db_path)
            .create_if_missing(true);

        let pool = SqlitePoolOptions::new()
            .max_connections(5)
            .connect_with(options)
            .await?;

        let db = Self { pool };

        db.initialize().await?;

        Ok(db)
    }

    // ============================================================
    // Database Initialization
    // ============================================================

    async fn initialize(&self) -> Result<()> {
        sqlx::query(
            r#"
            CREATE TABLE IF NOT EXISTS goals (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                created_at TEXT NOT NULL,
                deadline TEXT
            );

            CREATE TABLE IF NOT EXISTS tasks (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                goal_id TEXT,
                created_at TEXT NOT NULL,
                deadline TEXT,
                completed_at TEXT,
                FOREIGN KEY (goal_id) REFERENCES goals(id)
            );

            CREATE TABLE IF NOT EXISTS task_events (
                id TEXT PRIMARY KEY,
                task_id TEXT NOT NULL,
                event_type TEXT NOT NULL,
                timestamp TEXT NOT NULL,
                FOREIGN KEY (task_id) REFERENCES tasks(id)
            );
            "#,
        )
        .execute(&self.pool)
        .await?;

        Ok(())
    }

    // ============================================================
    // Goals
    // ============================================================

    pub async fn create_goal(&self, goal: &Goal) -> Result<()> {
        sqlx::query(
            r#"
            INSERT INTO goals (
                id,
                title,
                created_at,
                deadline
            )
            VALUES (?, ?, ?, ?)
            "#,
        )
        .bind(goal.id.to_string())
        .bind(&goal.title)
        .bind(goal.created_at.to_rfc3339())
        .bind(goal.deadline.map(|d| d.to_rfc3339()))
        .execute(&self.pool)
        .await?;

        Ok(())
    }

    // ============================================================
    // Tasks
    // ============================================================

    pub async fn create_task(&self, task: &Task) -> Result<()> {
        sqlx::query(
            r#"
            INSERT INTO tasks (
                id,
                title,
                goal_id,
                created_at,
                deadline,
                completed_at
            )
            VALUES (?, ?, ?, ?, ?, ?)
            "#,
        )
        .bind(task.id.to_string())
        .bind(&task.title)
        .bind(task.goal_id.map(|id| id.to_string()))
        .bind(task.created_at.to_rfc3339())
        .bind(task.deadline.map(|d| d.to_rfc3339()))
        .bind(task.completed_at.map(|d| d.to_rfc3339()))
        .execute(&self.pool)
        .await?;

        let event = TaskEvent::new(task.id, EventType::Created);

        self.add_event(&event).await?;

        Ok(())
    }

    pub async fn list_tasks(&self) -> Result<Vec<Task>> {
        let rows = sqlx::query_as::<
            _,
            (
                String,
                String,
                Option<String>,
                String,
                Option<String>,
                Option<String>,
            ),
        >(
            r#"
            SELECT
                id,
                title,
                goal_id,
                created_at,
                deadline,
                completed_at
            FROM tasks
            ORDER BY created_at DESC
            "#,
        )
        .fetch_all(&self.pool)
        .await?;

        let mut tasks = Vec::with_capacity(rows.len());

        for (
            id,
            title,
            goal_id,
            created_at,
            deadline,
            completed_at,
        ) in rows
        {
            let id = Uuid::parse_str(&id)?;

            let goal_id = goal_id
                .map(|value| Uuid::parse_str(&value))
                .transpose()?;

            let created_at = DateTime::parse_from_rfc3339(&created_at)?
                .with_timezone(&Utc);

            let deadline = deadline
                .map(|value| {
                    DateTime::parse_from_rfc3339(&value)
                        .map(|dt| dt.with_timezone(&Utc))
                })
                .transpose()?;

            let completed_at = completed_at
                .map(|value| {
                    DateTime::parse_from_rfc3339(&value)
                        .map(|dt| dt.with_timezone(&Utc))
                })
                .transpose()?;

            tasks.push(Task {
                id,
                title,
                goal_id,
                created_at,
                deadline,
                completed_at,
            });
        }

        Ok(tasks)
    }

    pub async fn complete_task(&self, id: Uuid) -> Result<()> {
        let now = Utc::now();

        let result = sqlx::query(
            r#"
            UPDATE tasks
            SET completed_at = ?
            WHERE id = ?
            "#,
        )
        .bind(now.to_rfc3339())
        .bind(id.to_string())
        .execute(&self.pool)
        .await?;

        if result.rows_affected() == 0 {
            anyhow::bail!("Task not found: {id}");
        }

        let event = TaskEvent {
            id: Uuid::new_v4(),
            task_id: id,
            event_type: EventType::Completed,
            timestamp: now,
        };

        self.add_event(&event).await?;

        Ok(())
    }

    pub async fn delete_task(&self, id: Uuid) -> Result<()> {
        // Remove task events first.
        sqlx::query(
            r#"
            DELETE FROM task_events
            WHERE task_id = ?
            "#,
        )
        .bind(id.to_string())
        .execute(&self.pool)
        .await?;

        // Remove the task.
        let result = sqlx::query(
            r#"
            DELETE FROM tasks
            WHERE id = ?
            "#,
        )
        .bind(id.to_string())
        .execute(&self.pool)
        .await?;

        if result.rows_affected() == 0 {
            anyhow::bail!("Task not found: {id}");
        }

        Ok(())
    }

    // ============================================================
    // Events
    // ============================================================

    pub async fn add_event(&self, event: &TaskEvent) -> Result<()> {
        sqlx::query(
            r#"
            INSERT INTO task_events (
                id,
                task_id,
                event_type,
                timestamp
            )
            VALUES (?, ?, ?, ?)
            "#,
        )
        .bind(event.id.to_string())
        .bind(event.task_id.to_string())
        .bind(event.event_type.as_str())
        .bind(event.timestamp.to_rfc3339())
        .execute(&self.pool)
        .await?;

        Ok(())
    }

    // ============================================================
    // Statistics
    // ============================================================

    pub async fn task_count(&self) -> Result<i64> {
        let count = sqlx::query_scalar::<_, i64>(
            r#"
            SELECT COUNT(*)
            FROM tasks
            "#,
        )
        .fetch_one(&self.pool)
        .await?;

        Ok(count)
    }

    pub async fn completed_task_count(&self) -> Result<i64> {
        let count = sqlx::query_scalar::<_, i64>(
            r#"
            SELECT COUNT(*)
            FROM tasks
            WHERE completed_at IS NOT NULL
            "#,
        )
        .fetch_one(&self.pool)
        .await?;

        Ok(count)
    }

    pub async fn tasks_created_at(&self) -> Result<Vec<DateTime<Utc>>> {
        let rows = sqlx::query_as::<_, (String,)>(
            r#"
            SELECT created_at
            FROM tasks
            "#,
        )
        .fetch_all(&self.pool)
        .await?;

        rows.into_iter()
            .map(|(value,)| {
                DateTime::parse_from_rfc3339(&value)
                    .map(|dt| dt.with_timezone(&Utc))
                    .map_err(Into::into)
            })
            .collect()
    }
}
