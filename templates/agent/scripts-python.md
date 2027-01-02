## Creating or using scripts

- Always use Python 3 to create or run scripts, including quick or temporary tasks.
- Before starting, check that Python is installed with `python3 --version` (`py --version` on Windows).
- If it is not installed, stop and tell the user how to install it. Do not fall back to another language.

  **macOS**

  ```bash
  brew install python
  ```

  **Linux (Debian, Ubuntu) / WSL**

  ```bash
  sudo apt install python3 python3-venv
  ```

  **Windows**

  ```powershell
  winget install 9NQ7512CXL7T
  ```

- After installation, ask the user to open a new terminal, then verify the version again before continuing.
- Prefer the standard library. If a script needs packages, install them in a virtual environment (`python3 -m venv .venv`), never globally, and keep `.venv/` out of git.
- If a task can only be done with another language, explain why and ask for permission before using it.
- If the project already contains scripts in another language, do not rewrite them in Python unless the user asks.
