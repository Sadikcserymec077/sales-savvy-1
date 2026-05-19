# ============================================================
#  Sales Savvy - One-Click Start Script
#  Kills any stale processes on ports 8081 and 3001,
#  then starts the Spring Boot backend and Vite frontend.
# ============================================================

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Sales Savvy - Starting Application   " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# --- Kill stale processes on backend port 8081 ---
Write-Host "[1/4] Checking port 8081 (Backend)..." -ForegroundColor Yellow
$backendProc = netstat -ano | findstr ":8081" | Select-String "LISTENING"
if ($backendProc) {
    $pid8081 = ($backendProc -split "\s+")[-1]
    Write-Host "      Found stale process (PID: $pid8081). Killing it..." -ForegroundColor Red
    taskkill /PID $pid8081 /F | Out-Null
    Start-Sleep -Seconds 1
    Write-Host "      Port 8081 is now free." -ForegroundColor Green
} else {
    Write-Host "      Port 8081 is already free." -ForegroundColor Green
}

# --- Kill stale processes on frontend port 3001 ---
Write-Host "[2/4] Checking port 3001 (Frontend)..." -ForegroundColor Yellow
$frontendProc = netstat -ano | findstr ":3001" | Select-String "LISTENING"
if ($frontendProc) {
    $pid3001 = ($frontendProc -split "\s+")[-1]
    Write-Host "      Found stale process (PID: $pid3001). Killing it..." -ForegroundColor Red
    taskkill /PID $pid3001 /F | Out-Null
    Start-Sleep -Seconds 1
    Write-Host "      Port 3001 is now free." -ForegroundColor Green
} else {
    Write-Host "      Port 3001 is already free." -ForegroundColor Green
}

# --- Start Spring Boot Backend ---
Write-Host ""
Write-Host "[3/4] Starting Spring Boot Backend on port 8081..." -ForegroundColor Yellow
$backendPath = Join-Path $PSScriptRoot "backend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendPath'; Write-Host 'Backend Server Starting...' -ForegroundColor Cyan; mvn spring-boot:run" -WindowStyle Normal

Write-Host "      Backend is starting in a new window." -ForegroundColor Green
Write-Host "      Waiting 10 seconds for backend to initialize..." -ForegroundColor DarkGray
Start-Sleep -Seconds 10

# --- Start Vite Frontend ---
Write-Host ""
Write-Host "[4/4] Starting React Frontend on port 3001..." -ForegroundColor Yellow
$frontendPath = Join-Path $PSScriptRoot "sales-savvy-frontend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontendPath'; Write-Host 'Frontend Server Starting...' -ForegroundColor Cyan; npm run dev" -WindowStyle Normal

Write-Host "      Frontend is starting in a new window." -ForegroundColor Green
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Both servers are launching!"           -ForegroundColor Green
Write-Host ""
Write-Host "  Storefront: http://localhost:3001"     -ForegroundColor White
Write-Host "  Admin Panel: http://localhost:3001/admin/login" -ForegroundColor White
Write-Host "  Backend API: http://localhost:8081/api" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
