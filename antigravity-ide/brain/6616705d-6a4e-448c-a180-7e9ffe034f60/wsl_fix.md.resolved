# 🔧 Fix: WSL Error with Docker Desktop

## The Problem
Docker Desktop is having trouble with WSL (Windows Subsystem for Linux). This is a common issue on Windows.

## Quick Fixes (Try in Order)

### ✅ Solution 1: Restart WSL (Easiest)

Open PowerShell **as Administrator** and run:

```powershell
# Stop all WSL instances
wsl --shutdown

# Wait 10 seconds
Start-Sleep -Seconds 10

# Start Docker Desktop again
```

Then try starting Docker Desktop.

---

### ✅ Solution 2: Update WSL

Open PowerShell **as Administrator**:

```powershell
# Update WSL to latest version
wsl --update

# Set WSL 2 as default
wsl --set-default-version 2

# Restart
wsl --shutdown
```

Then try starting Docker Desktop.

---

### ✅ Solution 3: Reset Docker Desktop

1. **Close Docker Desktop** completely
2. Open PowerShell **as Administrator**:
   ```powershell
   wsl --shutdown
   wsl --unregister docker-desktop
   wsl --unregister docker-desktop-data
   ```
3. **Restart Docker Desktop**
4. Wait for it to reinstall WSL distributions

---

### ✅ Solution 4: Switch to Windows Containers (Alternative)

If WSL keeps failing, use Windows containers instead:

1. **Right-click** Docker Desktop icon in system tray
2. Select **"Switch to Windows containers..."**
3. Confirm the switch

**Note**: This changes how Docker works but will let you run containers without WSL.

---

### ✅ Solution 5: Reinstall Docker Desktop (Last Resort)

1. **Uninstall** Docker Desktop from Windows Settings
2. **Download** latest version from https://www.docker.com/products/docker-desktop
3. **Install** with default settings
4. **Restart** your computer

---

## Alternative: Run Without Docker

If Docker continues to have issues, you can run the services directly with Python:

### Install Python Dependencies

```powershell
cd d:\project\crypto-bot
pip install -r requirements.txt
```

### Run Services Manually

```powershell
# Terminal 1 - Orchestrator
cd d:\project\crypto-bot
$env:PYTHONPATH="d:\project\crypto-bot"
uvicorn orchestrator.main:app --host 0.0.0.0 --port 8000

# Terminal 2 - News Agent
$env:PYTHONPATH="d:\project\crypto-bot"
uvicorn agents.news_agent.main:app --host 0.0.0.0 --port 8001

# Terminal 3 - Order Book Agent
$env:PYTHONPATH="d:\project\crypto-bot"
uvicorn agents.orderbook_agent.main:app --host 0.0.0.0 --port 8002

# ... and so on for other services
```

**Downside**: You need to run each service in a separate terminal window.

---

## Recommended Approach

**Try Solution 1 first** (restart WSL) - it works 80% of the time.

If that doesn't work, **try Solution 2** (update WSL).

If still having issues, **try Solution 4** (switch to Windows containers) - this is easier than reinstalling.

---

## After Fixing WSL

Once Docker Desktop starts successfully:

```powershell
# Verify Docker is working
docker ps

# Build and start the crypto bot
cd d:\project\crypto-bot
docker-compose up -d --build

# Wait 10-20 minutes for first build
docker-compose logs -f

# Open dashboard
# http://localhost:8000
```

---

## Check if WSL is Working

```powershell
# Check WSL status
wsl --status

# List WSL distributions
wsl --list --verbose

# Should show docker-desktop and docker-desktop-data as "Running"
```

---

## Still Not Working?

### Check Windows Version
WSL 2 requires:
- Windows 10 version 1903 or higher
- Windows 11 (any version)

Check your version:
```powershell
winver
```

### Enable WSL Feature
If WSL isn't enabled:

```powershell
# Run as Administrator
dism.exe /online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart
dism.exe /online /enable-feature /featurename:VirtualMachinePlatform /all /norestart

# Restart computer
```

---

## Quick Summary

1. **Try**: `wsl --shutdown` then restart Docker Desktop
2. **If fails**: `wsl --update` then restart
3. **If fails**: Switch to Windows containers
4. **If fails**: Reinstall Docker Desktop
5. **Alternative**: Run services with Python directly (no Docker)

**Most likely fix**: Just restart WSL with `wsl --shutdown` and try Docker Desktop again!
