use chrono::{DateTime, Utc};
use uuid::Uuid;

#[derive(Debug, Clone)]
pub struct Task {
    pub id: Uuid,
    pub title: String,
    pub goal_id: Option<Uuid>,
    pub created_at: DateTime<Utc>,
    pub deadline: Option<DateTime<Utc>>,
    pub completed_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum TaskStatus {
    Pending,
    Completed,
}

impl Task {
    pub fn new(title: String, goal_id: Option<Uuid>) -> Self {
        Self {
            id: Uuid::new_v4(),
            title,
            goal_id,
            created_at: Utc::now(),
            deadline: None,
            completed_at: None,
        }
    }

    pub fn status(&self) -> TaskStatus {
        if self.completed_at.is_some() {
            TaskStatus::Completed
        } else {
            TaskStatus::Pending
        }
    }

    pub fn complete(&mut self) {
        self.completed_at = Some(Utc::now());
    }
}
