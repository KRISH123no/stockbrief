const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { exec, execFile } = require('child_process');
const chokidar = require('chokidar');
const os = require('os');

// ─── Paths ───────────────────────────────────────────
const BRIEFING_PATH = path.join(__dirname, 'briefing.json');
const TRIGGER_PATH = path.join(__dirname, 'trigger.sh');

let mainWindow = null;
let watcher = null;
let pollTimer = null;

// ─── Create Window ───────────────────────────────────
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    frame: false,
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 16, y: 18 },
    backgroundColor: '#0d0e13',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  mainWindow.loadFile('index.html');

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// ─── AppleScript helper ──────────────────────────────
function runAppleScript(script) {
  return new Promise((resolve, reject) => {
    execFile('osascript', ['-e', script], (err, stdout, stderr) => {
      if (err) reject(err);
      else resolve(stdout.trim());
    });
  });
}

// ─── Push briefing to renderer ───────────────────────
function pushBriefing(raw) {
  try {
    const data = JSON.parse(raw);
    if (mainWindow && !mainWindow.isDestroyed()) {
      // Stop polling — chokidar or poll already found the file
      if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
      mainWindow.webContents.send('briefing-updated', data);
    }
  } catch (err) {
    console.error('Error parsing briefing.json:', err);
  }
}

// ─── IPC: Run Analysis ──────────────────────────────
ipcMain.handle('run-analysis', () => {
  // Run trigger.sh which opens Claude Desktop → StockBrief project → sends prompt
  exec(`bash "${TRIGGER_PATH}"`, (err, stdout, stderr) => {
    if (err) console.error('Trigger script error:', err);
    else console.log('Trigger output:', stdout);
  });

  // Show loading overlay in renderer
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('show-manual-prompt');
  }

  // ── Fallback poll: every 4s check if briefing.json changed ──
  // This catches cases where chokidar misses the write event
  let lastMtime = fs.existsSync(BRIEFING_PATH)
    ? fs.statSync(BRIEFING_PATH).mtimeMs
    : 0;

  if (pollTimer) clearInterval(pollTimer);
  pollTimer = setInterval(() => {
    try {
      if (!fs.existsSync(BRIEFING_PATH)) return;
      const mtime = fs.statSync(BRIEFING_PATH).mtimeMs;
      if (mtime !== lastMtime) {
        lastMtime = mtime;
        console.log('[poll] briefing.json changed — pushing to renderer');
        const raw = fs.readFileSync(BRIEFING_PATH, 'utf-8');
        pushBriefing(raw);
      }
    } catch (e) {
      console.error('[poll] error:', e);
    }
  }, 4000);

  return { success: true };
});

// ─── IPC: Send Chat ──────────────────────────────────
ipcMain.handle('send-chat', async (_, question) => {
  try {
    await runAppleScript('tell application "Claude" to activate');
    await new Promise(r => setTimeout(r, 500));
    const safeQ = question.replace(/"/g, '\\"').replace(/\n/g, ' ');
    await runAppleScript(`tell application "System Events" to keystroke "Regarding my NSE stocks: ${safeQ}"`);
    await new Promise(r => setTimeout(r, 200));
    await runAppleScript('tell application "System Events" to key code 36');
    return { success: true };
  } catch (err) {
    console.error('Chat AppleScript error:', err);
    return { success: false, error: err.message };
  }
});

// ─── IPC: Load Briefing ──────────────────────────────
ipcMain.handle('load-briefing', async () => {
  try {
    if (!fs.existsSync(BRIEFING_PATH)) return null;
    const raw = fs.readFileSync(BRIEFING_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading briefing.json:', err);
    return null;
  }
});

// ─── Chokidar File Watcher ───────────────────────────
function startWatcher() {
  if (watcher) watcher.close();

  watcher = chokidar.watch(BRIEFING_PATH, {
    persistent: true,
    ignoreInitial: true,
    usePolling: true,          // force polling — more reliable on macOS
    interval: 1000,
    awaitWriteFinish: {
      stabilityThreshold: 1500,
      pollInterval: 300
    }
  });

  watcher.on('change', () => {
    console.log('[chokidar] briefing.json changed');
    try {
      const raw = fs.readFileSync(BRIEFING_PATH, 'utf-8');
      pushBriefing(raw);
    } catch (err) {
      console.error('Error reading changed briefing.json:', err);
    }
  });

  watcher.on('add', () => {
    console.log('[chokidar] briefing.json created');
    try {
      const raw = fs.readFileSync(BRIEFING_PATH, 'utf-8');
      pushBriefing(raw);
    } catch (err) {
      console.error('Error reading new briefing.json:', err);
    }
  });

  console.log(`[chokidar] Watching: ${BRIEFING_PATH}`);
}

// ─── App Lifecycle ───────────────────────────────────
app.whenReady().then(() => {
  createWindow();
  startWatcher();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (watcher) watcher.close();
  if (pollTimer) clearInterval(pollTimer);
  if (process.platform !== 'darwin') app.quit();
});