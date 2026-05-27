const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });

  // --- AUTH GATE (desktop) ---
  const pageD = await browser.newPage();
  await pageD.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
  const fileUrl = 'file:///' + path.resolve(__dirname, 'index.html').split('\\').join('/');
  await pageD.goto(fileUrl, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));
  await pageD.screenshot({ path: 'ss_authgate_desktop.png' });

  // --- AUTH GATE (mobile) ---
  const pageM = await browser.newPage();
  await pageM.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await pageM.goto(fileUrl, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));
  await pageM.screenshot({ path: 'ss_authgate_mobile.png' });

  // --- LOGGED IN: inject session then reload ---
  await pageD.evaluate(() => {
    localStorage.setItem('academicahub_session', JSON.stringify({ id:'u_test', name:'Estudiante Demo', email:'demo@test.com' }));
  });
  await pageD.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));
  await pageD.screenshot({ path: 'ss_folders_desktop.png' });

  // Mobile logged in
  await pageM.evaluate(() => {
    localStorage.setItem('academicahub_session', JSON.stringify({ id:'u_test', name:'Estudiante Demo', email:'demo@test.com' }));
  });
  await pageM.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));
  await pageM.screenshot({ path: 'ss_folders_mobile.png' });

  // Click first folder (career)
  await pageM.evaluate(() => document.querySelectorAll('.folder-card')[0].click());
  await new Promise(r => setTimeout(r, 400));
  await pageM.screenshot({ path: 'ss_semesters_mobile.png' });

  // Click first semester
  await pageM.evaluate(() => document.querySelectorAll('.folder-card')[0].click());
  await new Promise(r => setTimeout(r, 400));
  await pageM.screenshot({ path: 'ss_subjects_mobile.png' });

  // Click first subject
  await pageM.evaluate(() => document.querySelectorAll('.folder-card')[0].click());
  await new Promise(r => setTimeout(r, 400));
  await pageM.screenshot({ path: 'ss_docs_mobile.png' });

  await browser.close();
  console.log('done');
})().catch(e => { console.error(e); process.exit(1); });
