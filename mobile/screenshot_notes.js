const { spawn } = require('child_process');
const http = require('http');

const CHROME = '/Users/darrenjung/Documents/0 Guideone/chrome/mac_arm-148.0.7778.97/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function wsRequest(ws, method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = Math.random();
    const msg = JSON.stringify({ id, method, params });
    ws.send(msg);
    const handler = (data) => {
      const d = JSON.parse(data);
      if (d.id === id) {
        ws.off('message', handler);
        if (d.error) reject(new Error(d.error.message));
        else resolve(d.result);
      }
    };
    ws.on('message', handler);
  });
}

const WebSocket = require('ws');

(async () => {
  // Launch Chrome with remote debugging
  const chrome = spawn(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-gpu',
    '--remote-debugging-port=9222',
    '--window-size=390,844',
  ]);
  
  await sleep(2000);
  
  // Get WS endpoint
  const wsUrl = await new Promise((resolve, reject) => {
    http.get('http://localhost:9222/json', (res) => {
      let data = '';
      res.on('data', d => data += d);
      res.on('end', () => {
        const tabs = JSON.parse(data);
        resolve(tabs[0].webSocketDebuggerUrl);
      });
    }).on('error', reject);
  });
  
  const ws = new WebSocket(wsUrl);
  await new Promise(r => ws.once('open', r));
  
  // Navigate to app
  await wsRequest(ws, 'Page.navigate', { url: 'http://localhost:8081' });
  await sleep(4000);
  
  // Inject a note into zustand/localStorage
  await wsRequest(ws, 'Runtime.evaluate', {
    expression: `
      localStorage.setItem('case-notes-store', JSON.stringify({
        state: {
          byId: {
            'note-demo-1': {
              id: 'note-demo-1',
              title: 'BSA 테스트 메모',
              body: '',
              caseAlias: 'M/61, 흉통',
              specialty: '순환기',
              links: [],
              createdAt: Date.now(),
              updatedAt: Date.now()
            }
          },
          ordered: ['note-demo-1']
        },
        version: 0
      }));
    `,
    returnByValue: true
  });
  
  // Navigate to note editor
  await wsRequest(ws, 'Page.navigate', { url: 'http://localhost:8081/(tabs)/notes/note-demo-1' });
  await sleep(3500);
  
  // Screenshot
  const { data } = await wsRequest(ws, 'Page.captureScreenshot', { format: 'png' });
  require('fs').writeFileSync('/tmp/note-editor-loaded.png', Buffer.from(data, 'base64'));
  console.log('editor screenshot done');
  
  ws.close();
  chrome.kill();
})().catch(e => { console.error(e.message); process.exit(1); });
