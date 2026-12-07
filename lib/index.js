require('./patch');
const path = require('path');
const cp = require('child_process');
const {
  app, BrowserWindow, Menu, shell, systemPreferences,
} = require('electron');
const setFindBar = require('find-bar');
const { writeLogSync } = require('whistle/lib/util/common');
const {
  noop, DOCK_ICON, showWin, getErrorStack, getErrorMsg, isMac, getDataUrl,
  getPage,
} = require('./util');
const { setWhistleOptions, execJsSafe, getOptions } = require('./context');
const { showMessageBox } = require('./dialog');
const { createWindow, restart, showWindow } = require('./window');
const forkWhistle = require('./fork');
const { version } = require('../package.json');

process.env.PFORK_EXEC_PATH = process.execPath;

const quitApp = () => app.quit();

const handleSquirrel = (uninstall) => {
  const updateDotExe = path.resolve(path.dirname(process.execPath), '..', 'update.exe');
  const target = path.basename(process.execPath);
  const name = uninstall ? '--removeShortcut' : '--createShortcut';
  const child = cp.spawn(updateDotExe, [name, target], { detached: true });
  child.on('error', noop);
  child.on('close', quitApp);
};

const handleStartupEvent = () => {
  if (process.platform !== 'win32') {
    return false;
  }
  /* eslint-disable default-case */
  switch (process.argv[1]) {
    case '--squirrel-install':
    case '--squirrel-updated':
      handleSquirrel();
      return true;
    case '--squirrel-uninstall':
      handleSquirrel(true);
      return true;
    case '--squirrel-obsolete':
      quitApp();
      return true;
  }
};

let allWinList = [];
let allWinTitle = [];
const setAllWinList = (list) => {
  allWinList = list;
  allWinTitle = list.map(w => w.title);
  return false;
};
const compareWinList = (list) => {
  const len = list.length;
  if (list.length !== allWinList.length) {
    return setAllWinList(list);
  }
  for (let i = 0; i < len; i++) {
    const win = list[i];
    if (allWinList[i] !== win || allWinTitle[i] !== win.title) {
      return setAllWinList(list);
    }
  }
  return true;
};

const filterWin = win => !win._isFindBar && (!win.isSettingsWin || win.isVisible()); // eslint-disable-line
const updateDock = () => {
  const list = BrowserWindow.getAllWindows().filter(filterWin);
  if (compareWinList(list)) {
    return;
  }
  let focusedWin = BrowserWindow.getFocusedWindow();
  const menus = Menu.buildFromTemplate(allWinList.map((win) => ({
    label: win.title,
    type: 'checkbox',
    checked: focusedWin === win,
    click() {
      showWin(win);
      setImmediate(() => {
        focusedWin = BrowserWindow.getFocusedWindow();
        allWinList.forEach((w, i) => {
          menus.items[i].checked = w === focusedWin;
        });
      });
    },
  })));
  app.dock.setMenu(menus);
};

(() => {
  if (isMac) {
    app.dock.setIcon(DOCK_ICON);
    systemPreferences.setUserDefault('NSDisabledDictationMenuItem', 'boolean', true);
    systemPreferences.setUserDefault('NSDisabledCharacterPaletteMenuItem', 'boolean', true);
  }
  if (!app.requestSingleInstanceLock()) {
    // Windows 里面通过伪协议重新唤起客户端会触发 will-quit 事件
    return isMac ? quitApp() : null;
  }

  const extractHarPathFromArgv = (argv, baseDir) => {
    if (!Array.isArray(argv)) {
      return;
    }
    argv = argv.slice(1);
    for (let i = 0, len = argv.length; i < len; i++) {
      let arg = argv[i];
      arg = typeof arg === 'string' && arg.replace(/^"(.*)"$/, '$1');
      if (arg && arg[0] !== '-' && /\.har$/i.test(arg)) {
        return path.isAbsolute(arg)
          ? path.normalize(arg)
          : path.resolve(baseDir || process.cwd(), arg);
      }
    }
  };

  const parseArgv = (argv, workDir) => {
    let url = getDataUrl(argv);
    if (!url) {
      const baseDir = workDir || path.dirname(process.execPath);
      url = extractHarPathFromArgv(argv, baseDir);
    }
    setWhistleOptions(url, getPage(argv));
  };

  parseArgv(process.argv);
  app.on('second-instance', (_, argv, workDir) => {
    showWindow();
    parseArgv(argv, workDir);
  });

  if (handleStartupEvent()) {
    return;
  }
  if (isMac) {
    const restoreWin = (e) => {
      e.preventDefault();
      showWindow();
    };
    app.on('open-url', (e, url) => {
      restoreWin(e);
      setWhistleOptions(getDataUrl(url), getPage(url));
    });
    app.on('open-file', (e, file) => {
      restoreWin(e);
      setWhistleOptions(file);
    });
    app.on('web-contents-created', (_, win) => {
      win.on('page-title-updated', updateDock);
      win.once('close', updateDock);
      win.on('ready-to-show', updateDock);
    });
    setInterval(updateDock, 160);
  }
  app.on('browser-window-created', (_, win) => {
    process.nextTick(() => setFindBar(win));
  });
  app.whenReady().then(() => {
    app.userAgentFallback = `${app.userAgentFallback} WhistleClient/${version}`;
    createWindow();
    forkWhistle();
    app.on('whistleSettingsChanged', forkWhistle);
  });
})();

const handleGlobalException = async (err) => {
  const stack = getErrorStack(err);
  console.error(stack); // eslint-disable-line
  writeLogSync(`\r\n${stack}\r\n`);
  let msg = getErrorMsg(err || 'An error occurred');
  const code = err && err.code;
  if (getOptions() || /^ERR_NETWORK/.test(code) || /^net::/.test(msg)) {
    if (/^UND_ERR_/.test(code)) {
      execJsSafe(`window.showWhistleMessage(${JSON.stringify({ level: 'error', msg })});`);
    }
    return;
  }
  const handleCancel = () => app.exit();
  app.waitForExiting = showMessageBox(msg, {
    buttons: ['Feedback', 'Restart', 'Quit'],
    callback() {
      msg = encodeURIComponent(`[Bug]: ${msg}`);
      shell.openExternal(`https://github.com/avwo/whistle-client/issues/new?title=${msg}`);
      handleCancel();
    },
    handleAction: restart,
    handleCancel,
  }).then(res => {
    app.waitForExiting = null;
    return res === 1;
  });
};

process.on('unhandledRejection', handleGlobalException);
process.on('uncaughtException', handleGlobalException);
