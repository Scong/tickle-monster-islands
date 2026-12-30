// A small driver for real Chrome pages, with nothing to install. Set CHROME to use another path.
const { spawn } = require('child_process'),
  fs = require('fs'),
  os = require('os'),
  path = require('path');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function launch() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'word-hop-')),
    port = 9300 + (process.pid % 600);
  const flags = [
    '--headless=new',
    '--mute-audio',
    '--no-first-run',
    '--disable-renderer-backgrounding',
    '--disable-background-timer-throttling',
    '--disable-backgrounding-occluded-windows',
    // A pretend microphone makes Chrome offer every network address, so tests work with a VPN on.
    '--use-fake-device-for-media-stream',
    '--use-fake-ui-for-media-stream',
    '--disable-features=WebRtcHideLocalIpsWithMdns',
  ];
  const chrome = spawn(CHROME, [...flags, `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, 'about:blank'], { stdio: 'ignore' });
  let info;
  for (let i = 0; i < 60 && !info; i++)
    info = await fetch(`http://127.0.0.1:${port}/json/version`)
      .then(r => r.json())
      .catch(() => sleep(250));
  const connect = async url => {
    const ws = new WebSocket(url),
      waiting = new Map(),
      errors = [];
    let id = 0;
    await new Promise(r => (ws.onopen = r));
    ws.onmessage = ({ data }) => {
      const m = JSON.parse(data);
      if (m.id) waiting.get(m.id)?.(m.result ?? m);
      if (m.method === 'Runtime.exceptionThrown')
        errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    };
    const send = (method, params = {}) =>
      new Promise((done, fail) => {
        const timer = setTimeout(() => fail(Error(`${method} took too long`)), 25000);
        waiting.set(++id, r => (clearTimeout(timer), done(r)));
        ws.send(JSON.stringify({ id, method, params }));
      });
    return { send, errors };
  };
  const browser = await connect(info.webSocketDebuggerUrl);
  return {
    async page(url, width = 1100, height = 760) {
      const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', newWindow: true });
      const { send, errors } = await connect(`ws://127.0.0.1:${port}/devtools/page/${targetId}`);
      await send('Runtime.enable');
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 500 });
      await send('Page.navigate', { url });
      const run = async code => {
        const r = await send('Runtime.evaluate', { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true });
        if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description);
        return r.result.value;
      };
      for (let i = 0; i < 60 && !(await run("return document.querySelector('#parts')?.children.length > 0")); i++) await sleep(100);
      return { run, errors };
    },
    close() {
      chrome.kill();
    },
  };
}
module.exports = { launch, sleep };
