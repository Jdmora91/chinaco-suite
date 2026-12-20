import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'

await mkdir('tmp/ui', { recursive: true })
const browser = await chromium.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: true,
})
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 })
await page.goto('http://127.0.0.1:5173', { waitUntil: 'networkidle' })
await page.screenshot({ path: 'tmp/ui/01-login.png', fullPage: true })
await page.getByRole('button', { name: /Administrador/ }).click()
await page.screenshot({ path: 'tmp/ui/02-admin.png', fullPage: true })
await page.getByRole('button', { name: /Cambiar perfil/ }).click()
await page.getByRole('button', { name: /Ventas/ }).click()
await page.screenshot({ path: 'tmp/ui/03-pos.png', fullPage: true })
await page.getByRole('button', { name: /Arroz Especial Chinaco/ }).click()
await page.getByRole('button', { name: /Cobrar/ }).click()
await page.screenshot({ path: 'tmp/ui/04-payment.png', fullPage: true })
await page.setViewportSize({ width: 820, height: 1080 })
await page.getByRole('button', { name: /Cerrar cobro/ }).click()
await page.waitForTimeout(400)
console.log('Tablet layout:', await page.locator('.sidebar').evaluate((el) => ({ transform: getComputedStyle(el).transform, width: getComputedStyle(el).width, left: el.getBoundingClientRect().left, right: el.getBoundingClientRect().right })))
await page.screenshot({ path: 'tmp/ui/05-tablet.png', fullPage: true })
console.log('UI QA complete:', await page.title())
await browser.close()
