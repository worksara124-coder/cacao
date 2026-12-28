// Fabrique CACAO-apercu.html : tout le site dans un fichier, à ouvrir d'un double-clic.
import { build } from 'vite'
import { readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs'
await build({ logLevel: 'warn', build: { outDir: '.apercu', assetsInlineLimit: 1e8, cssCodeSplit: false, copyPublicDir: false, rollupOptions: { output: { codeSplitting: false } } } })
const imgs = {}
for (const d of readdirSync('public/images')) for (const f of readdirSync(`public/images/${d}`)) if (f.endsWith('.webp') || (d === 'relief' && f.endsWith('.png'))) imgs[`${d}/${f}`] = `data:image/${f.endsWith('png') ? 'png' : 'webp'};base64,${readFileSync(`public/images/${d}/${f}`).toString('base64')}`
const files = readdirSync('.apercu/assets'), get = (e) => files.filter((f) => f.endsWith(e)).map((f) => readFileSync(`.apercu/assets/${f}`, 'utf8'))
const js = get('.js'); if (js.length !== 1) throw new Error('Un seul fichier JS attendu : ' + js.length)
const html = readFileSync('.apercu/index.html', 'utf8')
  .replace(/<script type="module"[^>]*><\/script>/, '').replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${get('.css').join('')}</style>`)
  .replace('</body>', () => `<script>window.__IMG=${JSON.stringify(imgs)}</script><script type="module">${js[0].replaceAll('</script', '<\\/script')}</script></body>`)
writeFileSync('CACAO-apercu.html', html); rmSync('.apercu', { recursive: true })
console.log('CACAO-apercu.html', (html.length / 1e6).toFixed(1), 'Mo')
