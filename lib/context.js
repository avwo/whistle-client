let win;
let child;
let options;
let dataUrl;
let setFilterImport;
let pageName;
let timer;
let isRunning = false;

const execJsSafe = async (code) => {
  try {
    return await win.webContents.executeJavaScript(code);
  } catch (e) {}
};

exports.execJsSafe = execJsSafe;

const setWhistleOptions = async (delay) => {
  if (delay !== true && win && isRunning && win.webContents) {
    if (dataUrl) {
      const result = await execJsSafe(`window.setWhistleDataUrl("${dataUrl}", ${setFilterImport})`);
      if (result != null) {
        dataUrl = null;
      }
    } else if (pageName) {
      await execJsSafe(`window.showWhistleWebUI("${pageName}")`);
    }
    pageName = null;
  }
  timer = (dataUrl || pageName) && setTimeout(setWhistleOptions, isRunning ? 100 : 300);
};

const updateWhistleOptions = function () {
  clearTimeout(timer);
  if (dataUrl || pageName) {
    setWhistleOptions(true);
  }
};

exports.setChild = (c) => {
  child = c;
};

exports.getChild = () => child;

exports.setWin = (w) => {
  win = w;
  updateWhistleOptions();
};

exports.getWin = () => win;

exports.setOptions = (o) => {
  options = o;
};

exports.getOptions = () => options;

const sendMsg = (data) => {
  if (child) {
    child.postMessage(data);
  }
};

exports.sendMsg = sendMsg;

exports.setWhistleOptions = (url, page, filterImport) => {
  setFilterImport = filterImport === true;
  try {
    dataUrl = url && encodeURIComponent(url);
  } catch (e) {
    dataUrl = null;
  }
  pageName = page;
  updateWhistleOptions();
};

exports.isRunning = () => isRunning;
exports.setRunning = (running) => {
  isRunning = running;
};
