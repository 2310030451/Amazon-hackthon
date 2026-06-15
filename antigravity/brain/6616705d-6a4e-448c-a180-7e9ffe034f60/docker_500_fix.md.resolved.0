# 🔧 Fix: Docker 500 Internal Server Error

## What This Means
The error `500 Internal Server Error` means Docker Desktop is **starting but not fully ready yet**.

## ✅ Solution: Just Wait!

**Wait 2-3 minutes** after running `wsl --shutdown`, then try again:

```powershell
# Wait a bit
Start-Sleep -Seconds 120

# Try again
docker ps
```

Docker Desktop takes time to fully initialize after WSL restart.

---

## If Still Getting Error After 5 Minutes

### Option 1: Restart Docker Desktop Completely

1. **Close Docker Desktop** (right-click system tray icon → Quit)
2. **Wait 30 seconds**
3. **Open Docker Desktop** again
4. **Wait 2-3 minutes** for full startup
5. Try `docker ps` again

### Option 2: Restart Computer

Sometimes the cleanest fix:
1. **Restart Windows**
2. **Open Docker Desktop** after restart
3. **Wait for it to fully start**
4. Try `docker ps`

### Option 3: Switch to Windows Containers

If Linux containers keep failing:

1. **Right-click** Docker Desktop icon in system tray
2. Select **"Switch to Windows containers..."**
3. **Confirm** the switch
4. **Wait** for Docker to restart
5. Try `docker ps`

---

## Alternative: Run Without Docker

If Docker continues to have problems, run the services directly:

### 1. Install Dependencies

```powershell
cd d:\project\crypto-bot
pip install -r requirements.txt
```

### 2. Create a Simple Launcher Script

Save this as `run-local.ps1`:

```powershell
# run-local.ps1
$env:PYTHONPATH = "d:\project\crypto-bot"

# Start orchestrator only (simplified version)
Write-Host "Starting Orchestrator on http://localhost:8000" -ForegroundColor Green
uvicorn orchestrator.main:app --host 0.0.0.0 --port 8000 --reload
```

### 3. Run It

```powershell
.\run-local.ps1
```

**Note**: This runs only the orchestrator. The agents won't work without their services, but you can test the UI.

---

## Check Docker Status

```powershell
# Check if Docker engine is running
docker info

# Should show detailed info, not errors
```

---

## Recommended Steps (In Order)

1. **Wait 3 minutes** after `wsl --shutdown`
2. **Try** `docker ps` again
3. **If fails**: Restart Docker Desktop completely
4. **If fails**: Restart your computer
5. **If fails**: Switch to Windows containers
6. **If fails**: Run services with Python directly

---

## Quick Test When Docker Works

```powershell
# This should work without errors
docker ps

# Then build the crypto bot
cd d:\project\crypto-bot
docker-compose up -d --build
```

**Bottom line**: The 500 error usually means "Docker is starting, please wait". Give it 2-3 minutes!
