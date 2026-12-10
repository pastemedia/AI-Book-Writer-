import { readFileSync } from 'node:fs'
import { isAbsolute } from 'node:path'
import { pramukhLanguages } from '../shared/indic-languages.js'
import { escape, need } from './books.js'
import { indicFontCss } from './indic-fonts.js'

const files = (process.env.PRAMUKH_IME_FILES || '')
  .split(',')
  .map((path) => path.trim())
  .filter(Boolean)
let scripts = []
let status = 'missing'
if (files.length) {
  try {
    if (files.some((path) => !isAbsolute(path) || !path.endsWith('.js')))
      throw new Error('Expected absolute JavaScript file paths')
    const loaded = files.map((path) => readFileSync(path, 'utf8'))
    if (
      loaded.join('').length > 6_000_000 ||
      loaded.some((text) => !text.trim())
    )
      throw new Error('Invalid SDK bundle size')
    scripts = loaded
    status = 'configured'
  } catch {
    status = 'invalid'
    console.warn(
      'Pramukh IME SDK could not be loaded. Check PRAMUKH_IME_FILES.',
    )
  }
}

export const pramukhStatus = status

export function pramukhPad(mode, channel) {
  need(status === 'configured', 'Pramukh IME is not configured.', 404)
  need(
    Object.hasOwn(pramukhLanguages, mode) &&
      /^[a-f0-9-]{36}$/.test(channel || ''),
    'Invalid typing session.',
  )
  const code = scripts
    .map(
      (text) =>
        '<script src="data:application/javascript;charset=utf-8;base64,' +
        Buffer.from(text, 'utf8').toString('base64') +
        '"></script>',
    )
    .join('')
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Pramukh IME · ${escape(pramukhLanguages[mode])}</title>
  <style>${indicFontCss()}body{margin:0;background:#f8f7f3;color:#292a25;font:15px/1.5 system-ui}main{max-width:700px;margin:40px auto;padding:0 16px}h1{font:32px Georgia,serif}label{display:block;margin-bottom:5px}textarea{box-sizing:border-box;width:100%;font:20px/1.6 'Noto Sans Meetei Mayek','Noto Sans Bengali',sans-serif;border:1px solid #deddd3;border-radius:6px;padding:10px}button{margin-top:10px;border:0;border-radius:6px;padding:9px 12px;background:#435440;color:#fff;cursor:pointer}</style>
  </head><body><main><h1>${escape(pramukhLanguages[mode])}</h1><label for="typing">Pramukh typing pad</label>
  <textarea id="typing" name="typing" rows="8" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off"></textarea>
  <button type="button" id="insert" disabled>Insert into chapter</button>
  <p id="status" role="status">Loading Pramukh IME…</p></main>
  ${code}
  <script>
  const field=document.getElementById('typing');
  const insert=document.getElementById('insert');
  const message=document.getElementById('status');
  try {
    const channel=new BroadcastChannel(${JSON.stringify('book-ime:' + channel)});
    insert.addEventListener('click',()=>{
      if(!field.value.trim() || field.value.length>50000) return;
      channel.postMessage(field.value);
      message.textContent='Text sent to AI Book Writer.';
    });
    window.addEventListener('load',()=>{
      try {
        field.focus();
        pramukhIME.enable();
        pramukhIME.setLanguage(${JSON.stringify(mode)},'pramukhindic');
        insert.disabled=false;
        message.textContent='Type using Pramukh, then insert the result into your chapter.';
      } catch(error) { message.textContent='Pramukh IME could not start. You can still type or paste Unicode.'; insert.disabled=false; }
    });
  } catch { message.textContent='Copy the typed text back to your chapter.'; }
  </script></body></html>`
}
