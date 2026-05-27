const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const fileUrl = 'file:///' + path.resolve(__dirname, 'index.html').split('\\').join('/');

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });

  // Inject admin session + a manually created career
  await page.goto(fileUrl, { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    localStorage.setItem('academicahub_session', JSON.stringify({
      id: 'u_admin', name: 'Admin User', email: 'admin@test.com', isAdmin: true
    }));
    // Add a manually created (empty) career
    localStorage.setItem('academicahub_careers', JSON.stringify([
      { id: 'car_001', name: 'Derecho', desc: 'Carrera de Derecho y Ciencias Jurídicas', createdAt: '2026-01-01' },
      { id: 'car_002', name: 'Psicología', desc: 'Carrera de Psicología', createdAt: '2026-01-02' }
    ]));
  });
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: 'ss_admin_careers.png' });

  // Open career modal
  const newCard = await page.$('.folder-card--new');
  if (newCard) await newCard.click();
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: 'ss_admin_modal.png' });

  // Mobile view
  const mob = await browser.newPage();
  await mob.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await mob.goto(fileUrl, { waitUntil: 'networkidle0' });
  await mob.evaluate(() => {
    localStorage.setItem('academicahub_session', JSON.stringify({ id:'u_admin', name:'Admin User', email:'admin@test.com', isAdmin: true }));
    localStorage.setItem('academicahub_careers', JSON.stringify([
      { id: 'car_001', name: 'Derecho', desc: 'Carrera de Derecho', createdAt: '2026-01-01' }
    ]));
  });
  await mob.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));
  await mob.screenshot({ path: 'ss_admin_mobile.png' });

  await browser.close();
  console.log('done');
})().catch(e => { console.error(String(e)); process.exit(1); });
