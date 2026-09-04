#[derive(Debug)]
pub struct ProductivityStats {
    pub total_tasks: i64,
    pub completed_tasks: i64,
    pub completion_rate: f64,
}

impl ProductivityStats {
    pub fn calculate(total_tasks: i64, completed_tasks: i64) -> Self {
        let completion_rate = if total_tasks == 0 {
            0.0
        } else {
            completed_tasks as f64 / total_tasks as f64 * 100.0
        };

        Self {
            total_tasks,
            completed_tasks,
            completion_rate,
        }
    }
}
