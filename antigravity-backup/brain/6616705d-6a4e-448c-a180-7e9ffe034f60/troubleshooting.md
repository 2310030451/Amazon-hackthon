# 🔧 Quick Fix: ERR_CONNECTION_REFUSED

## Problem
You're getting `ERR_CONNECTION_REFUSED` because **Docker Desktop is not running**.

## Solution (3 Steps)

### Step 1: Start Docker Desktop

1. **Open Docker Desktop** application from Windows Start menu
2. **Wait** for it to fully start (you'll see a whale icon in system tray)
3. This may take 1-2 minutes

### Step 2: Verify Docker is Running

Open PowerShell and run:
```powershell
docker ps
```

✅ **If working**: You'll see a table (may be empty, that's OK)
❌ **If not working**: You'll see an error about "cannot connect"

### Step 3: Start the Containers

Once Docker Desktop is running:

```powershell
cd d:\project\crypto-bot
docker-compose up -d --build
```

**Wait 10-20 minutes** for first build (downloads LLM models).

Watch the progress:
```powershell
docker-compose logs -f
```

### Step 4: Check Services are Running

```powershell
docker-compose ps
```

You should see 7 services with "Up" status.

### Step 5: Access Dashboard

Now open browser to: **http://localhost:8000**

---

## Still Not Working?

### Check if Docker Desktop is actually running:
```powershell
docker info
```

Should show Docker version info, not an error.

### Check if containers are running:
```powershell
docker ps
```

Should show running containers.

### Check specific service logs:
```powershell
docker-compose logs orchestrator
```

Look for "Application startup complete" message.

---

## Common Issues

**Issue**: Docker Desktop won't start
- **Fix**: Restart your computer
- **Fix**: Reinstall Docker Desktop

**Issue**: "Port already in use"
- **Fix**: Stop other services using port 8000
- **Fix**: Change port in `docker-compose.yml`

**Issue**: Build fails
- **Fix**: Make sure you have internet connection
- **Fix**: Try: `docker-compose down -v` then rebuild

---

## Quick Test (After Docker is Running)

```powershell
# 1. Start Docker Desktop (wait for it to fully start)

# 2. Build and start
cd d:\project\crypto-bot
docker-compose up -d --build

# 3. Wait for services (check logs)
docker-compose logs -f orchestrator

# 4. When you see "Application startup complete", open browser:
# http://localhost:8000
```

---

**Bottom line**: You MUST start Docker Desktop first before anything will work!
