import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

const require = createRequire(import.meta.url)
const fonts = [
  {
    family: 'Noto Sans Meetei Mayek',
    package: 'noto-sans-meetei-mayek',
    subset: 'meetei-mayek',
    range: 'U+AAE0-AAFF,U+ABC0-ABFF',
  },
  {
    family: 'Noto Sans Bengali',
    package: 'noto-sans-bengali',
    subset: 'bengali',
    range: 'U+0980-09FF,U+1CD0-1CFF',
  },
].map((font) => {
  const directory = dirname(
    require.resolve('@fontsource/' + font.package + '/package.json'),
  )
  const file = font.package + '-' + font.subset + '-400-normal.woff2'
  return {
    ...font,
    file,
    bytes: readFileSync(join(directory, 'files', file)),
    license: readFileSync(join(directory, 'LICENSE'), 'utf8'),
  }
})

export const indicFamilies = "'Noto Sans Meetei Mayek','Noto Sans Bengali'"
export function indicFontCss(prefix = null) {
  return fonts
    .map((font) => {
      const url =
        prefix === null
          ? 'data:font/woff2;base64,' + font.bytes.toString('base64')
          : prefix + font.file
      return `@font-face{font-family:'${font.family}';src:url('${url}') format('woff2');font-weight:400;font-display:swap;unicode-range:${font.range}}`
    })
    .join('')
}
export function addIndicFonts(zip, prefix, manifest) {
  for (const font of fonts) {
    zip.file(prefix + font.file, font.bytes)
    if (manifest)
      manifest.push(
        `<item id="${font.package}" href="fonts/${font.file}" media-type="font/woff2"/>`,
      )
    else zip.file(prefix + font.package + '-OFL.txt', font.license)
  }
  if (manifest) {
    const notices = fonts
      .map((font) =>
        font.license.replace(
          /[&<>]/g,
          (character) =>
            ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[character],
        ),
      )
      .join('\n\n')
    zip.file(
      prefix + 'licenses.xhtml',
      `<?xml version="1.0" encoding="UTF-8"?><html xmlns="http://www.w3.org/1999/xhtml" xml:lang="en"><head><title>Font licenses</title></head><body><h1>Font licenses</h1><pre>${notices}</pre></body></html>`,
    )
    manifest.push(
      '<item id="font-licenses" href="fonts/licenses.xhtml" media-type="application/xhtml+xml"/>',
    )
  }
}
