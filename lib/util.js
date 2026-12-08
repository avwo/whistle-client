const fs = require('fs');
const path = require('path');
const { homedir } = require('os');
const http = require('http');
const { parse } = require('url');
const sudoPrompt = require('@vscode/sudo-prompt');
const requireW2 = require('whistle/require');
const WHISTLE_PATH = require('whistle').getWhistlePath();
const { getChild, sendMsg, getOptions } = require('./context');
const config = require('../package.json');

const fse = requireW2('fs-extra');
const noop = () => {};
const USERNAME = config.name;
const PROC_PATH = path.join(homedir(), '.whistle_client.pid');
const HTTPS_RE = /^https:\/\//;
const LOCALHOST = '127.0.0.1';
const isMac = process.platform === 'darwin';
const isWin = process.platform === 'win32';
const IMPORT_URL_RE = /[?&#]data(?:_url|Url)=([^&#]+)(?:&|#|$)/;
const PAGE_RE = /[?&#]page=(network|rules|values|plugins)(?:&|#|$)/;
const SUDO_OPTIONS = { name: 'Whistle' };

const getParam = (url, re) => {
  const result = re.exec(url);
  if (!result) {
    return;
  }
  let [, param] = result;
  try {
    param = decodeURIComponent(param).trim();
  } catch (e) {}
  return param.substring(0, 2560);
};

exports.getDataUrl = (url) => getParam(url, IMPORT_URL_RE);
exports.getPage = (url) => getParam(url, PAGE_RE);
exports.isMac = isMac;
exports.isWin = isWin;
exports.canHideToTray = isMac || isWin;
exports.LOCALHOST = LOCALHOST;
exports.VERSION = config.version;
exports.BASE_DIR = path.join(WHISTLE_PATH, '.whistle_client');
exports.CLIENT_PLUGINS_PATH = path.join(WHISTLE_PATH, '.whistle_client_plugins');
exports.CUSTOM_PLUGINS_PATH = path.join(WHISTLE_PATH, 'custom_plugins');
exports.ICON = path.join(__dirname, '../public/icons/1024x1024.png');
exports.DOCK_ICON = path.join(__dirname, '../public/icons/1024x1024.png');
exports.TRAY_ICON = isMac ? path.join(__dirname, '../public/tray.png') : exports.ICON;
exports.noop = noop;
exports.USERNAME = USERNAME;
exports.requireW2 = requireW2;
exports.PROC_PATH = PROC_PATH;

exports.sudoPrompt = (command, callback) => {
  sudoPrompt.exec(command, SUDO_OPTIONS, callback);
};

exports.readJson = (file) => new Promise((resolve) => {
  fse.readJson(file, (err, data) => {
    if (err) {
      return fse.readJson(file, (_, data2) => {
        resolve(data2 || {});
      });
    }
    resolve(data || {});
  });
});

const killProcess = (pid) => {
  if (pid) {
    try {
      process.kill(pid);
    } catch (e) {}
  }
};

exports.closeWhistle = () => {
  const child = getChild();
  const curPid = child && child.pid;
  if (child) {
    child.removeAllListeners();
    child.on('error', noop);
  }
  if (curPid) {
    sendMsg({ type: 'exitWhistle' });
    killProcess(curPid);
  }
  try {
    const pid = +fs.readFileSync(PROC_PATH, { encoding: 'utf-8' }).split(',', 1)[0];
    if (pid !== curPid) {
      killProcess(pid);
    }
  } catch (e) {} finally {
    try {
      fs.unlinkSync(PROC_PATH);
    } catch (e) {}
  }
};

exports.showWin = (win) => {
  if (!win) {
    return;
  }
  if (win.isMinimized()) {
    win.restore();
  }
  win.show();
  win.focus();
};

exports.getErrorMsg = (err) => {
  try {
    return err.message || err.stack || `${err}`;
  } catch (e) {}
  return 'Unknown Error';
};

exports.getErrorStack = (err) => {
  if (!err) {
    return '';
  }

  let stack;
  try {
    stack = err.stack;
  } catch (e) {}
  stack = stack || err.message || err;
  const result = [
    `From: ${USERNAME}@${config.version}`,
    `Node: ${process.version}`,
    `Date: ${new Date().toLocaleString()}`,
    stack,
  ];
  return result.join('\r\n');
};

const parseJson = (str) => {
  try {
    return str && JSON.parse(str);
  } catch (e) {}
};

const getString = (str, len) => {
  if (typeof str !== 'string') {
    return '';
  }
  str = str.trim();
  return len ? str.substring(0, len) : str;
};

exports.getString = getString;

exports.getJson = (url) => {
  const options = getOptions();
  if (!options) {
    return;
  }
  const isHttps = HTTPS_RE.test(url);
  url = parse(url.replace(HTTPS_RE, 'http://'));
  const headers = { host: url.host };
  if (isHttps) {
    headers['x-whistle-https-request'] = '1';
  }
  url.headers = headers;
  delete url.hostname;
  url.host = options.host || LOCALHOST;
  url.port = options.port;
  return new Promise((resolve, reject) => {
    const handleError = (err) => {
      clearTimeout(timer);  // eslint-disable-line
      reject(err || new Error('Timeout'));
      client.destroy(); // eslint-disable-line
    };
    const timer = setTimeout(handleError, 16000);
    const client = http.get(url, (res) => {
      res.on('error', handleError);
      if (res.statusCode !== 200) {
        return handleError(new Error(`Response code ${res.statusCode}`));
      }
      let body;
      res.on('data', (chunk) => {
        body = body ? Buffer.concat([body, chunk]) : chunk;
      });
      res.once('end', () => {
        clearTimeout(timer);
        resolve(parseJson(body && body.toString()));
      });
    });
    client.on('error', handleError);
  });
};

const isUserInstaller = false;
const isArm = () => /^arm/i.test(process.arch);

exports.getArtifactName = (version) => {
  const name = `${config.name}-${isUserInstaller ? 'user-installer-' : ''}v${version}-`;
  switch (process.platform) {
    case 'win32':
      return `${name}win-x64.exe`;
    case 'darwin':
      return `${name}mac-${isArm() ? 'arm64' : 'x64'}.dmg`;
    default:
      return `${name}linux-${isArm() ? 'arm64' : 'x86_64'}.AppImage`;
  }
};
