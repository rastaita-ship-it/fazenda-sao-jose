const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.setViewportSize({ width: 1080, height: 1920 });
  
  const pages = [
    { url: 'http://localhost:3000', name: 'login' },
    { url: 'http://localhost:3000/ponto', name: 'ponto' },
    { url: 'http://localhost:3000/manejos', name: 'manejos' },
    { url: 'http://localhost:3000/animais', name: 'animais' },
    { url: 'http://localhost:3000/clima', name: 'clima' },
  ];
  
  for (const p of pages) {
    try {
      await page.goto(p.url, { waitUntil: 'networkidle' });
      await page.screenshot({ path: `/tmp/${p.name}.png` });
      console.log(`✓ ${p.name}`);
    } catch (e) {
      console.log(`✗ ${p.name}: ${e.message}`);
    }
  }
  
  await browser.close();
})();
