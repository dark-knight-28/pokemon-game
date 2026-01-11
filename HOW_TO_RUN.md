# 🎮 How to Run Pokemon Game

## Quick Start

### Windows (Easy Way):
1. **Double-click `start_game.bat`**
2. Server starts and browser opens automatically!

### Windows (Command Line):
```bash
python start_game.py
```

### Mac/Linux:
```bash
chmod +x start_game.sh  # First time only
./start_game.sh
```

Or:
```bash
python3 start_game.py
```

---

## What Happens:

✅ Server starts on `http://localhost:8000`
✅ Browser opens automatically
✅ Game loads and ready to play!

---

## Stop Server:

Press `Ctrl + C` in the terminal window

---

## Troubleshooting:

**Port 8000 already in use?**
```bash
# Windows: Kill existing process
taskkill /F /IM python.exe

# Mac/Linux: Kill existing process
pkill -f "python.*8000"
```

**Python not found?**
- Install Python from https://www.python.org/downloads/
- Make sure to check "Add Python to PATH" during installation

---

## Mobile/Phone Testing:

1. Start server on your computer
2. Find your computer's IP address:
   - Windows: `ipconfig` (look for IPv4)
   - Mac/Linux: `ifconfig` or `ip addr`
3. On your phone, browse to: `http://YOUR_IP:8000`
   - Example: `http://192.168.1.100:8000`
4. Touch controls appear automatically on mobile!

---

## Features:

- 🎮 Desktop: Keyboard controls (Arrow keys + Space + Escape)
- 📱 Mobile: Touch D-Pad and action buttons
- 🔥 Type-specific attack animations with emojis
- ✨ Special effects (death, healing, evolution, catch)
- 💾 Auto-opens browser on start

**Enjoy the game!** 🎉
