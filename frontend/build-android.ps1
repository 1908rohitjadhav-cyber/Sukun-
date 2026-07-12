# Purple Harmony - Android Build Script
# This script builds the Android APK for your phone

Write-Host "🎵 Purple Harmony - Android Build Script" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Check if we're in the right directory
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Error: Please run this script from the frontend directory" -ForegroundColor Red
    Write-Host "   cd d:\music\frontend" -ForegroundColor Yellow
    exit 1
}

Write-Host "Select build method:" -ForegroundColor Yellow
Write-Host "1. EAS Cloud Build (Recommended - Easiest)" -ForegroundColor Green
Write-Host "2. Local Build (Direct install to connected phone)" -ForegroundColor Green
Write-Host "3. Check phone connection" -ForegroundColor Green
Write-Host ""

$choice = Read-Host "Enter choice (1-3)"

switch ($choice) {
    "1" {
        Write-Host ""
        Write-Host "🌐 Starting EAS Cloud Build..." -ForegroundColor Cyan
        Write-Host ""
        
        # Check if EAS is installed
        Write-Host "Checking EAS CLI..." -ForegroundColor Yellow
        $easInstalled = Get-Command eas -ErrorAction SilentlyContinue
        
        if (-not $easInstalled) {
            Write-Host "Installing EAS CLI..." -ForegroundColor Yellow
            npm install -g eas-cli
        }
        
        Write-Host ""
        Write-Host "Logging in to Expo..." -ForegroundColor Yellow
        eas login
        
        Write-Host ""
        Write-Host "Configuring project..." -ForegroundColor Yellow
        eas build:configure
        
        Write-Host ""
        Write-Host "Starting cloud build..." -ForegroundColor Yellow
        Write-Host "This will take 10-15 minutes..." -ForegroundColor Yellow
        eas build --platform android --profile development
        
        Write-Host ""
        Write-Host "✅ Build complete! Check the link above to download APK" -ForegroundColor Green
    }
    
    "2" {
        Write-Host ""
        Write-Host "🔨 Starting Local Build..." -ForegroundColor Cyan
        Write-Host ""
        
        # Check if phone is connected
        Write-Host "Checking for connected devices..." -ForegroundColor Yellow
        $devices = adb devices 2>$null
        
        if ($LASTEXITCODE -ne 0) {
            Write-Host "⚠️  ADB not found. Installing Android platform tools..." -ForegroundColor Yellow
            npm install -g adb
        }
        
        Write-Host ""
        Write-Host "Connected devices:" -ForegroundColor Yellow
        adb devices
        
        Write-Host ""
        $continue = Read-Host "Is your phone listed above? (y/n)"
        
        if ($continue -eq "y") {
            Write-Host ""
            Write-Host "Generating native code..." -ForegroundColor Yellow
            Write-Host "This may take 5-10 minutes on first run..." -ForegroundColor Yellow
            npx expo prebuild --clean
            
            Write-Host ""
            Write-Host "Building and installing on phone..." -ForegroundColor Yellow
            Write-Host "This may take 10-15 minutes on first run..." -ForegroundColor Yellow
            npx expo run:android
            
            Write-Host ""
            Write-Host "✅ Build complete! App should be running on your phone" -ForegroundColor Green
        } else {
            Write-Host ""
            Write-Host "Please:" -ForegroundColor Yellow
            Write-Host "1. Enable USB debugging on your phone" -ForegroundColor Yellow
            Write-Host "2. Connect phone via USB" -ForegroundColor Yellow
            Write-Host "3. Accept USB debugging prompt on phone" -ForegroundColor Yellow
            Write-Host "4. Run this script again" -ForegroundColor Yellow
        }
    }
    
    "3" {
        Write-Host ""
        Write-Host "📱 Checking Phone Connection..." -ForegroundColor Cyan
        Write-Host ""
        
        $adbInstalled = Get-Command adb -ErrorAction SilentlyContinue
        
        if (-not $adbInstalled) {
            Write-Host "❌ ADB not installed" -ForegroundColor Red
            Write-Host "Installing..." -ForegroundColor Yellow
            npm install -g adb
        } else {
            Write-Host "✅ ADB is installed" -ForegroundColor Green
        }
        
        Write-Host ""
        Write-Host "Connected devices:" -ForegroundColor Yellow
        adb devices
        
        Write-Host ""
        Write-Host "If no devices are listed:" -ForegroundColor Yellow
        Write-Host "1. Enable Developer Options on phone (tap Build Number 7 times)" -ForegroundColor Yellow
        Write-Host "2. Enable USB Debugging in Developer Options" -ForegroundColor Yellow
        Write-Host "3. Connect phone via USB" -ForegroundColor Yellow
        Write-Host "4. Accept the debugging prompt on your phone" -ForegroundColor Yellow
    }
    
    default {
        Write-Host ""
        Write-Host "❌ Invalid choice" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
