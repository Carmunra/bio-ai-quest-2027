const { app, BrowserWindow, ipcMain, shell, dialog, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

const APP_ROOT = __dirname;
const DATA_DIR = path.join(APP_ROOT, 'data');
const PROGRESS_FILE = path.join(DATA_DIR, 'progress.json');
const BACKUP_FILE = path.join(DATA_DIR, 'progress.backup.json');
const WINDOW_STATE_FILE = path.join(DATA_DIR, 'window-state.json');

let mainWindow = null;

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonSafe(filePath, fallback = null) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    return fallback;
  }
}

function writeJsonAtomic(filePath, data) {
  ensureDataDir();
  const tmpFile = `${filePath}.tmp`;
  const serialized = JSON.stringify(data, null, 2);
  fs.writeFileSync(tmpFile, serialized, 'utf8');
  fs.renameSync(tmpFile, filePath);
}

function loadWindowState() {
  const defaults = { width: 1380, height: 880, isMaximized: false };
  const saved = readJsonSafe(WINDOW_STATE_FILE, defaults);
  if (!saved || typeof saved !== 'object') return defaults;
  return {
    width: Number.isInteger(saved.width) && saved.width >= 800 ? saved.width : defaults.width,
    height: Number.isInteger(saved.height) && saved.height >= 600 ? saved.height : defaults.height,
    x: Number.isInteger(saved.x) ? saved.x : undefined,
    y: Number.isInteger(saved.y) ? saved.y : undefined,
    isMaximized: Boolean(saved.isMaximized),
  };
}

function saveWindowState(win) {
  if (!win || win.isDestroyed()) return;
  try {
    const isMaximized = win.isMaximized();
    const bounds = isMaximized ? win.getNormalBounds() : win.getBounds();
    writeJsonAtomic(WINDOW_STATE_FILE, {
      width: bounds.width,
      height: bounds.height,
      x: bounds.x,
      y: bounds.y,
      isMaximized,
    });
  } catch (err) {
    // Ignore non-critical window state save error
  }
}

function createWindow() {
  const winState = loadWindowState();
  const iconPath = path.join(APP_ROOT, 'assets', 'icon.ico');

  mainWindow = new BrowserWindow({
    width: winState.width,
    height: winState.height,
    x: winState.x,
    y: winState.y,
    minWidth: 860,
    minHeight: 620,
    title: 'Jonathan Dantas | Roadmap IA & Biotecnologia 2027',
    backgroundColor: '#0b2036',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(APP_ROOT, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  if (winState.isMaximized) {
    mainWindow.maximize();
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Open all external links in the user's default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (/^https?:\/\//i.test(url)) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  mainWindow.on('close', () => {
    saveWindowState(mainWindow);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.loadFile(path.join(APP_ROOT, 'renderer', 'index.html'));
}

function buildMenu() {
  const template = [
    {
      label: 'Aplicativo',
      submenu: [
        {
          label: 'Abrir pasta de dados',
          click: () => {
            ensureDataDir();
            shell.openPath(DATA_DIR);
          },
        },
        { type: 'separator' },
        { label: 'Recarregar', accelerator: 'CmdOrCtrl+R', role: 'reload' },
        { label: 'Ferramentas de desenvolvedor', accelerator: 'F12', role: 'toggleDevTools' },
        { type: 'separator' },
        { label: 'Sair', accelerator: 'Alt+F4', role: 'quit' },
      ],
    },
    {
      label: 'Editar',
      submenu: [
        { label: 'Desfazer', role: 'undo' },
        { label: 'Refazer', role: 'redo' },
        { type: 'separator' },
        { label: 'Recortar', role: 'cut' },
        { label: 'Copiar', role: 'copy' },
        { label: 'Colar', role: 'paste' },
        { label: 'Selecionar tudo', role: 'selectAll' },
      ],
    },
    {
      label: 'Visualizar',
      submenu: [
        { label: 'Aumentar zoom', role: 'zoomIn' },
        { label: 'Diminuir zoom', role: 'zoomOut' },
        { label: 'Zoom padrão', role: 'resetZoom' },
        { type: 'separator' },
        { label: 'Tela cheia', role: 'togglefullscreen' },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// IPC handlers for local file persistence
ipcMain.handle('roadmap:load-state', () => {
  ensureDataDir();
  const primary = readJsonSafe(PROGRESS_FILE, null);
  if (primary && typeof primary === 'object') {
    return { ok: true, data: primary.progress || primary, source: PROGRESS_FILE };
  }
  const backup = readJsonSafe(BACKUP_FILE, null);
  if (backup && typeof backup === 'object') {
    return { ok: true, data: backup.progress || backup, source: BACKUP_FILE };
  }
  return { ok: true, data: null, source: PROGRESS_FILE };
});

ipcMain.handle('roadmap:save-state', (_event, state) => {
  try {
    ensureDataDir();
    if (fs.existsSync(PROGRESS_FILE)) {
      try {
        fs.copyFileSync(PROGRESS_FILE, BACKUP_FILE);
      } catch (_err) {
        // Non-fatal backup copy failure
      }
    }
    const payload = {
      version: 1,
      updatedAt: new Date().toISOString(),
      progress: state,
    };
    writeJsonAtomic(PROGRESS_FILE, payload);
    return { ok: true, updatedAt: payload.updatedAt, path: PROGRESS_FILE };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('roadmap:export-backup', async (_event, payload) => {
  const dateTag = new Date().toISOString().slice(0, 10);
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Exportar backup do Roadmap 2027',
    defaultPath: path.join(DATA_DIR, `progresso-roadmap-bio-ai-2027-${dateTag}.json`),
    filters: [{ name: 'Arquivo JSON', extensions: ['json'] }],
  });
  if (result.canceled || !result.filePath) {
    return { ok: false, canceled: true };
  }
  try {
    fs.writeFileSync(result.filePath, JSON.stringify(payload, null, 2), 'utf8');
    return { ok: true, filePath: result.filePath };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('roadmap:import-backup', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Importar backup do Roadmap 2027',
    defaultPath: DATA_DIR,
    filters: [{ name: 'Arquivo JSON', extensions: ['json'] }],
    properties: ['openFile'],
  });
  if (result.canceled || !result.filePaths || !result.filePaths[0]) {
    return { ok: false, canceled: true };
  }
  try {
    const raw = fs.readFileSync(result.filePaths[0], 'utf8');
    return { ok: true, data: JSON.parse(raw), filePath: result.filePaths[0] };
  } catch (err) {
    return { ok: false, error: err.message };
  }
});

ipcMain.handle('roadmap:open-data-folder', () => {
  ensureDataDir();
  if (fs.existsSync(PROGRESS_FILE)) {
    shell.showItemInFolder(PROGRESS_FILE);
  } else {
    shell.openPath(DATA_DIR);
  }
  return { ok: true, path: DATA_DIR };
});

ipcMain.handle('roadmap:get-info', () => ({
  dataDir: DATA_DIR,
  progressFile: PROGRESS_FILE,
  appVersion: app.getVersion(),
}));

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    ensureDataDir();
    buildMenu();
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
