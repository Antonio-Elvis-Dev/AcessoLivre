const { chromium } = require('playwright')
const fs = require('fs'),
  path = require('path')
;(async () => {
  const out = JSON.parse(fs.readFileSync('out.json')),
    b = await chromium.launch(),
    p = await b.newPage()
  for (const [name, [w, h, svg]] of Object.entries(out)) {
    await p.setViewportSize({ width: w, height: h })
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`)
    const f = path.join('png', name)
    fs.mkdirSync(path.dirname(f), { recursive: true })
    await p.locator('svg').screenshot({ path: f, omitBackground: true })
  }
  await b.close()
})()
