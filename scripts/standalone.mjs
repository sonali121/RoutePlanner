// Bundle the production app as one document for offline, file:// viewing.
import { readFileSync, writeFileSync } from 'node:fs'

const read = file => readFileSync('dist/' + file, 'utf8')
const inline = (file, type) => 'data:' + type + ';base64,' + readFileSync('dist/' + file).toString('base64')

const document = read('index.html')
  .replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, (_, file) => {
    const css = read(file).replace(/url\(["']?([^"')]+\.woff2)["']?\)/g,
      (_, font) => 'url(' + inline(font, 'font/woff2') + ')')
    return '<style>' + css + '</style>'
  })
  .replace(/<script type="module"[^>]*src="([^"]+)"><\/script>/, (_, file) =>
    '<script type="module">' + read(file).replaceAll('</script', '<\\/script') + '</script>')
  .replaceAll('/metro.svg', inline('metro.svg', 'image/svg+xml'))
  .replaceAll('/skyline.svg', inline('skyline.svg', 'image/svg+xml'))

writeFileSync('Metro.html', document)
