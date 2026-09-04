use anyhow::Result;
use clap::{Parser, Subcommand};
use uuid::Uuid;

use aurix::{
    analytics::ProductivityStats,
    core::{Goal, Task},
    db::Database,
};

#[derive(Parser)]
#[command(
    name = "aurix",
    version,
    about = "Privacy-first personal intelligence system"
)]
struct Cli {
    #[command(subcommand)]
    command: Command,
}

#[derive(Subcommand)]
enum Command {
    Task {
        #[command(subcommand)]
        command: TaskCommand,
    },

    Goal {
        #[command(subcommand)]
        command: GoalCommand,
    },

    Stats,
}

#[derive(Subcommand)]
enum TaskCommand {
    Add {
        title: String,
    },

    List,

    Complete {
        id: String,
    },
}

#[derive(Subcommand)]
enum GoalCommand {
    Add {
        title: String,
    },
}

#[tokio::main]
async fn main() -> Result<()> {
    let cli = Cli::parse();
    let db = Database::connect().await?;

    match cli.command {
        Command::Task { command } => match command {
            TaskCommand::Add { title } => {
                let task = Task::new(title, None);

                db.create_task(&task).await?;

                println!("Created task:");
                println!("  {}", task.title);
                println!("  {}", task.id);
            }

            TaskCommand::List => {
                let tasks = db.list_tasks().await?;

                println!();
                println!("AURIX TASKS");
                println!("────────────────────────────────────────");

                if tasks.is_empty() {
                    println!("No tasks.");
                } else {
                    for task in tasks {
                        let status = if task.completed_at.is_some() {
                            "✓"
                        } else {
                            "○"
                        };

                        println!("{status} {}", task.title);
                        println!("  {}", task.id);
                        println!();
                    }
                }

                println!("────────────────────────────────────────");
            }

            TaskCommand::Complete { id } => {
                let id = Uuid::parse_str(&id)?;

                db.complete_task(id).await?;

                println!("Task completed: {id}");
            }
        },

        Command::Goal { command } => match command {
            GoalCommand::Add { title } => {
                let goal = Goal::new(title);

                db.create_goal(&goal).await?;

                println!("Created goal:");
                println!("  {}", goal.title);
                println!("  {}", goal.id);
            }
        },

        Command::Stats => {
            let total = db.task_count().await?;
            let completed = db.completed_task_count().await?;

            let stats = ProductivityStats::calculate(total, completed);

            println!();
            println!("AURIX");
            println!("────────────────────────");
            println!("Tasks completed     {}/{}", completed, total);
            println!("Completion rate     {:.1}%", stats.completion_rate);
            println!("────────────────────────");
        }
    }

    Ok(())
}
