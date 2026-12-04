#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use serde_json::{json, Value};
use std::{io::Write, process::{Command, Stdio}, time::Duration};
use tauri::Manager;
use tauri_plugin_autostart::ManagerExt;

fn bridge(operation: &str, args: Value) -> Result<Value, String> {
    let exe = std::env::current_exe().map_err(|_| "Cannot find collector directory.")?;
    let filename = if cfg!(windows) { "radar-collector.exe" } else { "radar-collector" };
    let mut command = Command::new(exe.with_file_name(filename));
    #[cfg(windows)] {
        use std::os::windows::process::CommandExt;
        command.creation_flags(0x08000000);
    }
    let mut child = command.arg(operation).stdin(Stdio::piped()).stdout(Stdio::piped())
        .stderr(Stdio::null()).spawn().map_err(|_| "Bundled collector could not start.")?;
    if let Some(mut input) = child.stdin.take() {
        input.write_all(args.to_string().as_bytes()).map_err(|_| "Collector input failed.")?;
    }
    let output = child.wait_with_output().map_err(|_| "Collector failed.")?;
    let reply: Value = serde_json::from_slice(&output.stdout).map_err(|_| "Invalid collector response.")?;
    if output.status.success() && reply["ok"] == true { Ok(reply["result"].clone()) }
    else { Err(reply["error"].as_str().unwrap_or("Collector failed.").to_string()) }
}
async fn execute(op: &'static str, args: Value) -> Result<Value, String> {
    tauri::async_runtime::spawn_blocking(move || bridge(op,args)).await.map_err(|_| "Collector interrupted.")?
}
macro_rules! local_read {
    ($name:ident) => {
        #[tauri::command]
        async fn $name() -> Result<Value,String> { execute(stringify!($name),json!({})).await }
    };
}
local_read!(network_neighbors);
local_read!(bluetooth_devices);
local_read!(adapter_counters);
local_read!(capture_interfaces);
#[tauri::command]
async fn capture_sample(interface:String) -> Result<Value,String> {execute("capture_sample",json!({"interface":interface})).await}
local_read!(posture_report);
local_read!(sync_inventory);
local_read!(collector_status);
#[tauri::command]
async fn router_clients(host: String, username: String, password: String) -> Result<Value,String> {
    execute("router_clients",json!({"host":host,"username":username,"password":password})).await
}
#[tauri::command]
async fn pair_collector(code: String) -> Result<Value,String> {
    execute("pair_collector",json!({"code":code})).await
}
#[tauri::command]
fn launch_at_login(app: tauri::AppHandle, enabled: bool) -> Result<(),String> {
    let manager=app.autolaunch();
    if enabled {manager.enable()} else {manager.disable()}.map_err(|_| "Could not update OS login settings.".to_string())
}
#[tauri::command]
async fn unpair_collector(app: tauri::AppHandle) -> Result<Value,String> {
    let status=execute("unpair_collector",json!({})).await?;
    let _=app.autolaunch().disable();
    Ok(status)
}
#[tauri::command]
async fn save_json(name: String, data: String) -> Result<(),String> {
    if !["endpointradar-summary.json","endpointradar-posture.json"].contains(&name.as_str()) || data.len()>16_000_000 {
        return Err("Unsupported export.".into());
    }
    let path=rfd::AsyncFileDialog::new().set_file_name(name).add_filter("JSON",&["json"]).save_file().await;
    if let Some(file)=path { file.write(data.as_bytes()).await.map_err(|_| "Could not save report.")?; }
    Ok(())
}
fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app,_,_| { if let Some(w)=app.get_webview_window("main") {let _=w.set_focus();} }))
        .plugin(tauri_plugin_autostart::Builder::new().build())
        .setup(|_| {
            std::thread::spawn(|| loop {
                let _=bridge("sync_inventory",json!({}));
                std::thread::sleep(Duration::from_secs(900));
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![network_neighbors,bluetooth_devices,adapter_counters,posture_report,
            capture_sample,capture_interfaces,router_clients,pair_collector,unpair_collector,sync_inventory,collector_status,launch_at_login,save_json])
        .run(tauri::generate_context!()).expect("EndpointRadar failed to start");
}

