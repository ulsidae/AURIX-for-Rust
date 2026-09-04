use chrono::{DateTime, Utc};
use uuid::Uuid;

#[derive(Debug, Clone, Copy)]
pub enum EventType {
    Created,
    Started,
    Paused,
    Resumed,
    Completed,
    Cancelled,
}

impl EventType {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Created => "created",
            Self::Started => "started",
            Self::Paused => "paused",
            Self::Resumed => "resumed",
            Self::Completed => "completed",
            Self::Cancelled => "cancelled",
        }
    }
}

#[derive(Debug, Clone)]
pub struct TaskEvent {
    pub id: Uuid,
    pub task_id: Uuid,
    pub event_type: EventType,
    pub timestamp: DateTime<Utc>,
}

impl TaskEvent {
    pub fn new(task_id: Uuid, event_type: EventType) -> Self {
        Self {
            id: Uuid::new_v4(),
            task_id,
            event_type,
            timestamp: Utc::now(),
        }
    }
}
