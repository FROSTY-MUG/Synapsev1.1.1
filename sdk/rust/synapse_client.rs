// Synapse OS Rust Client Example (reqwest / tokio)
// Cargo.toml: reqwest = { version = "0.12", features = ["json"] }, tokio = { version = "1", features = ["full"] }
use std::env;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let base_url = env::var("SYNAPSE_URL").unwrap_or_else(|_| "http://localhost:3000".to_string());
    let body = reqwest::get(format!("{}/api/market/quote?symbol=AAPL", base_url))
        .await?
        .text()
        .await?;
    println!("{}", body);
    Ok(())
}
