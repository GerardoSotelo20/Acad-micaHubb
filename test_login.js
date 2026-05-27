const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage();
  const errors = [];
  p.on('pageerror', e => errors.push('PAGE: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push('CON: ' + m.text()); });

  const url = 'file:///' + path.resolve(__dirname, 'index.html').split('\\').join('/');
  // Start fresh (no session)
  await p.goto(url, { waitUntil: 'networkidle0' });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));

  await p.screenshot({ path: 'ss_step1_authgate.png' });

  // Click "Crear cuenta gratis"
  await p.click('.auth-gate-btns button:first-child');
  await new Promise(r => setTimeout(r, 400));
  await p.screenshot({ path: 'ss_step2_register_modal.png' });

  // Fill and submit registration
  await p.type('#regName', 'Gerardo');
  await p.type('#regEmail', 'gerardosotelo280@gmail.com');
  await p.type('#regPassword', 'test1234');
  await p.type('#regPasswordConfirm', 'test1234');
  await p.screenshot({ path: 'ss_step3_filled.png' });

  await p.click('#btnRegister');
  await new Promise(r => setTimeout(r, 1500));
  await p.screenshot({ path: 'ss_step4_after_register.png' });

  const session = await p.evaluate(() => localStorage.getItem('academicahub_session'));
  const parsed  = session ? JSON.parse(session) : null;

  console.log('JS errors:', errors.length ? errors : 'none');
  console.log('Session:', parsed || 'NONE — FAILED');

  if (parsed) {
    // Now test logout and re-login
    await p.evaluate(() => logoutUser());
    await new Promise(r => setTimeout(r, 400));
    await p.screenshot({ path: 'ss_step5_after_logout.png' });

    // Click "Ya tengo cuenta" and login
    await p.click('.auth-gate-btns button:last-child');
    await new Promise(r => setTimeout(r, 300));
    await p.type('#loginEmail', 'gerardosotelo280@gmail.com');
    await p.type('#loginPassword', 'test1234');
    await p.click('#btnLogin');
    await new Promise(r => setTimeout(r, 1500));
    await p.screenshot({ path: 'ss_step6_after_login.png' });

    const session2 = await p.evaluate(() => localStorage.getItem('academicahub_session'));
    console.log('Re-login session:', session2 ? JSON.parse(session2) : 'FAILED');
  }

  await b.close();
})().catch(e => { console.error(String(e)); process.exit(1); });
