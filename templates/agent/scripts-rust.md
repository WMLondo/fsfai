## Creating or using scripts

- Always use Rust to create or run scripts. Never use Python, not even for quick or temporary tasks.
- Before starting, check that Rust is installed with `rustc --version` and `cargo --version`.
- If it is not installed, stop and tell the user how to install it. Do not fall back to Python.

  **Linux / macOS / WSL**

  ```bash
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
  . "$HOME/.cargo/env"
  ```

  **Windows**

  ```powershell
  winget install Rustlang.Rustup
  ```

  Windows also requires the Visual Studio Build Tools with the "Desktop development with C++" workload.

- After installation, ask the user to open a new terminal, then verify again with `cargo --version` before continuing.
- If a task can only be done with Python, explain why and ask for permission before using it.
- If the project already contains Python code, do not rewrite it in Rust unless the user asks.
