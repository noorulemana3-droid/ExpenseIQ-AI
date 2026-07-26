// Desktop entry point — delegates to the library crate.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    ai_expense_tracker_desktop_lib::run();
}
