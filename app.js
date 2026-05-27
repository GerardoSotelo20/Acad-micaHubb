// ===== ADMIN CONFIG =====
const ADMIN_EMAILS = ['gerardosotelo280@gmail.com'];
function isAdminEmail(email) {
  return ADMIN_EMAILS.includes((email || '').trim().toLowerCase());
}

// ===== STORAGE KEYS =====
const STORAGE_KEY  = 'academicahub_docs';
const USERS_KEY    = 'academicahub_users';
const SESSION_KEY  = 'academicahub_session';
const COMMENTS_KEY = 'academicahub_comments';
const CAREERS_KEY  = 'academicahub_careers';

// ===== GENERIC STORAGE =====
function loadDocs()     { try { return JSON.parse(localStorage.getItem(STORAGE_KEY))  || []; } catch { return []; } }
function loadUsers()    { try { return JSON.parse(localStorage.getItem(USERS_KEY))    || []; } catch { return []; } }
function loadComments() { try { return JSON.parse(localStorage.getItem(COMMENTS_KEY)) || []; } catch { return []; } }
function loadCareers()  { try { return JSON.parse(localStorage.getItem(CAREERS_KEY))  || []; } catch { return []; } }
function saveDocs(d)     { localStorage.setItem(STORAGE_KEY,  JSON.stringify(d)); }
function saveUsers(u)    { localStorage.setItem(USERS_KEY,    JSON.stringify(u)); }
function saveComments(c) { localStorage.setItem(COMMENTS_KEY, JSON.stringify(c)); }
function saveCareers(c)  { localStorage.setItem(CAREERS_KEY,  JSON.stringify(c)); }

function getAllCareers() {
  const stored   = loadCareers();
  const fromDocs = [...new Set(loadDocs().map(d => d.career))];
  const seen     = new Set(stored.map(c => c.name));
  const extra    = fromDocs.filter(n => !seen.has(n)).map(n => ({ id: null, name: n, desc: '', createdAt: null }));
  return [...stored, ...extra].sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

// ===== SEED DATA =====
const SEED = [
  { id:'seed1', title:'Control 1 — Cálculo I (2024-S1)',         career:'Ingeniería Civil',       subject:'Cálculo I',         type:'control', year:2024, semester:'1', academicSemester:1, desc:'Control de derivadas e integrales básicas.',                                   fileData:null, fileName:'control1_calculo.pdf',  uploadedAt:'2024-03-15', uploadedBy:'Admin' },
  { id:'seed2', title:'Guía de Álgebra Lineal (2023-S2)',         career:'Ingeniería Informática', subject:'Álgebra Lineal',    type:'guia',    year:2023, semester:'2', academicSemester:3, desc:'Guía completa de matrices, determinantes y espacios vectoriales.',              fileData:null, fileName:'guia_algebra.pdf',      uploadedAt:'2023-10-20', uploadedBy:'Admin' },
  { id:'seed3', title:'Examen Final — Programación I (2023-S1)',  career:'Ingeniería Informática', subject:'Programación I',    type:'examen',  year:2023, semester:'1', academicSemester:1, desc:'Examen con ejercicios de listas enlazadas, recursión y árboles.',              fileData:null, fileName:'examen_prog1.pdf',       uploadedAt:'2023-07-10', uploadedBy:'Admin' },
  { id:'seed4', title:'Prueba 2 — Biología Celular (2024-S1)',    career:'Medicina',               subject:'Biología Celular',  type:'prueba',  year:2024, semester:'1', academicSemester:2, desc:'Prueba sobre ciclo celular, mitosis y meiosis.',                                fileData:null, fileName:'prueba2_biologia.pdf',   uploadedAt:'2024-05-02', uploadedBy:'Admin' },
  { id:'seed5', title:'Guía Termodinámica (2022-S2)',             career:'Ingeniería Mecánica',    subject:'Termodinámica',     type:'guia',    year:2022, semester:'2', academicSemester:5, desc:'Guía teórico-práctica de los tres primeros principios.',                         fileData:null, fileName:'guia_termo.pdf',         uploadedAt:'2022-11-05', uploadedBy:'Admin' },
  { id:'seed6', title:'Control Microeconomía (2024-S1)',          career:'Ingeniería Comercial',   subject:'Microeconomía',     type:'control', year:2024, semester:'1', academicSemester:3, desc:'Oferta, demanda y elasticidades.',                                               fileData:null, fileName:'control_micro.pdf',      uploadedAt:'2024-04-18', uploadedBy:'Admin' },
  { id:'seed7', title:'Guía de Anatomía I (2024-S1)',             career:'Medicina',               subject:'Anatomía I',        type:'guia',    year:2024, semester:'1', academicSemester:1, desc:'Guía de estructuras del aparato locomotor.',                                    fileData:null, fileName:'guia_anatomia.pdf',      uploadedAt:'2024-03-10', uploadedBy:'Admin' },
  { id:'seed8', title:'Control Estructuras de Datos (2023-S2)',   career:'Ingeniería Informática', subject:'Estructuras de Datos', type:'control', year:2023, semester:'2', academicSemester:3, desc:'Control sobre listas, pilas, colas y árboles binarios.',                   fileData:null, fileName:'control_edd.pdf',        uploadedAt:'2023-10-05', uploadedBy:'Admin' },
];

function initData() { if (loadDocs().length === 0) saveDocs(SEED); }

function migrateData() {
  const docs = loadDocs();
  let changed = false;
  docs.forEach(doc => {
    if (doc.academicSemester === undefined || doc.academicSemester === null) {
      doc.academicSemester = 1;
      changed = true;
    }
  });
  if (changed) saveDocs(docs);
}

// ===== APP STATE =====
let selectedFile       = null;
let panelOpen          = false;
let commentsPanelOpen  = false;
let commentsPanelDocId = null;
let selectedRating     = 0;
let allDocs            = [];

// ===== NAVIGATION STATE =====
let navCareer   = null;
let navSemester = null;   // null = not set, number = set
let navSubject  = null;

const SEMESTER_NAMES = {
  1:'1er Semestre', 2:'2do Semestre', 3:'3er Semestre', 4:'4to Semestre',
  5:'5to Semestre', 6:'6to Semestre', 7:'7mo Semestre', 8:'8vo Semestre',
  9:'9no Semestre', 10:'10mo Semestre', 11:'11vo Semestre', 12:'12vo Semestre'
};

// ===== THEME =====
function initTheme() {
  const saved      = localStorage.getItem('academicahub_theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved === 'light' || (!saved && !prefersDark) ? 'light' : 'dark', false);
}

function applyTheme(mode, save = true) {
  const isLight = mode === 'light';
  document.body.classList.toggle('light', isLight);
  const btn = document.getElementById('btnTheme');
  if (btn) btn.textContent = isLight ? '🌙' : '☀️';
  if (save) localStorage.setItem('academicahub_theme', mode);
}

function toggleTheme() {
  applyTheme(document.body.classList.contains('light') ? 'dark' : 'light');
}

// ===== AUTH GATE =====
function checkAuthGate() {
  const loggedIn = !!getSession();
  const gate = document.getElementById('authGate');
  const app  = document.getElementById('appContent');
  if (gate) gate.classList.toggle('hidden', loggedIn);
  if (app)  app.classList.toggle('hidden', !loggedIn);
  if (loggedIn) {
    navCareer = null; navSemester = null; navSubject = null;
    renderNav();
  }
}

// ===== FOLDER NAVIGATION =====
function navTo(career, semester, subject) {
  navCareer   = career   !== undefined ? career   : null;
  navSemester = semester !== undefined ? semester : null;
  navSubject  = subject  !== undefined ? subject  : null;
  document.getElementById('searchInput').value = '';
  renderNav();
}

function renderNav() {
  showFiltersSection(false);
  updateBreadcrumb();
  if (!navCareer) {
    renderCareerFolders();
  } else if (navSemester === null) {
    renderSemesterFolders();
  } else if (!navSubject) {
    renderSubjectFolders();
  } else {
    renderDocsInFolder();
  }
}

function updateBreadcrumb() {
  const bc = document.getElementById('breadcrumb');
  if (!bc) return;
  const parts = [];
  parts.push(`<span class="bc-item" onclick="navTo()">🏠 Inicio</span>`);
  if (navCareer) {
    parts.push(`<span class="bc-sep">›</span>`);
    if (navSemester === null && !navSubject) {
      parts.push(`<span class="bc-item bc-active">${escHtml(navCareer)}</span>`);
    } else {
      const c = navCareer;
      parts.push(`<span class="bc-item" onclick="navTo('${escHtml(c).replace(/'/g,"\\'")}'')">${escHtml(navCareer)}</span>`);
    }
  }
  if (navSemester !== null) {
    const semName = SEMESTER_NAMES[navSemester] || `Semestre ${navSemester}`;
    parts.push(`<span class="bc-sep">›</span>`);
    if (!navSubject) {
      parts.push(`<span class="bc-item bc-active">${escHtml(semName)}</span>`);
    } else {
      const c = navCareer, s = navSemester;
      parts.push(`<span class="bc-item" onclick="navTo('${escHtml(c).replace(/'/g,"\\'")}', ${s})">${escHtml(semName)}</span>`);
    }
  }
  if (navSubject) {
    parts.push(`<span class="bc-sep">›</span>`);
    parts.push(`<span class="bc-item bc-active">${escHtml(navSubject)}</span>`);
  }
  bc.innerHTML = parts.join('');
}

function renderCareerFolders() {
  const docs    = loadDocs();
  const careers = getAllCareers();
  const admin   = isAdmin();

  document.getElementById('sectionTitle').textContent = 'Carreras';
  document.getElementById('resultCount').textContent  = '';
  document.getElementById('emptyState').classList.toggle('hidden', careers.length > 0 || admin);

  const grid = document.getElementById('docsGrid');
  grid.innerHTML = '';

  const fg = document.createElement('div');
  fg.className = 'folder-grid';

  careers.forEach(career => {
    const cd       = docs.filter(d => d.career === career.name);
    const sem      = new Set(cd.map(d => d.academicSemester)).size;
    const isEmpty  = cd.length === 0;
    const isDeletable = admin && career.id !== null && isEmpty;

    const card = document.createElement('div');
    card.className = 'folder-card' + (isEmpty ? ' folder-card--empty' : '');
    card.innerHTML = `
      <div class="folder-card-top">
        <div class="folder-icon">🎓</div>
        ${isDeletable ? `<button class="folder-del-btn" title="Eliminar carpeta">🗑</button>` : ''}
      </div>
      <div class="folder-name">${escHtml(career.name)}</div>
      <div class="folder-meta">${isEmpty ? 'Sin documentos aún' : `${sem} semestre${sem !== 1 ? 's' : ''} · ${cd.length} documento${cd.length !== 1 ? 's' : ''}`}</div>
      ${career.desc ? `<div class="folder-desc">${escHtml(career.desc)}</div>` : ''}
    `;

    const delBtn = card.querySelector('.folder-del-btn');
    if (delBtn) {
      delBtn.addEventListener('click', e => { e.stopPropagation(); promptDeleteCareer(career.id, career.name, card); });
    }
    card.addEventListener('click', e => {
      if (e.target.closest('.folder-del-btn, .folder-confirm-yes, .folder-confirm-no')) return;
      navTo(career.name);
    });
    fg.appendChild(card);
  });

  // "+ Nueva Carrera" card — admin only
  if (admin) {
    const newCard = document.createElement('div');
    newCard.className = 'folder-card folder-card--new';
    newCard.innerHTML = `
      <div class="folder-icon">➕</div>
      <div class="folder-name">Nueva Carrera</div>
      <div class="folder-meta">Crear carpeta de carrera</div>
    `;
    newCard.addEventListener('click', openCareerModal);
    fg.appendChild(newCard);
  }

  grid.appendChild(fg);
}

function promptDeleteCareer(id, name, cardEl) {
  const original = cardEl.innerHTML;
  cardEl.innerHTML = `
    <div class="folder-del-confirm">
      <p>¿Eliminar <strong>${escHtml(name)}</strong>?</p>
      <div class="folder-confirm-btns">
        <button class="card-btn card-btn-confirm-yes folder-confirm-yes" onclick="executeDeleteCareer('${id}')">Confirmar</button>
        <button class="card-btn card-btn-confirm-no folder-confirm-no">Cancelar</button>
      </div>
    </div>
  `;
  cardEl.querySelector('.folder-confirm-no').addEventListener('click', e => {
    e.stopPropagation();
    cardEl.innerHTML = original;
    // re-bind delete button
    const delBtn = cardEl.querySelector('.folder-del-btn');
    if (delBtn) delBtn.addEventListener('click', ev => { ev.stopPropagation(); promptDeleteCareer(id, name, cardEl); });
  });
}

function executeDeleteCareer(id) {
  const career = loadCareers().find(c => c.id === id);
  if (career && loadDocs().some(d => d.career === career.name)) {
    showToast('No puedes eliminar una carrera que tiene documentos.', 'error');
    renderCareerFolders();
    return;
  }
  saveCareers(loadCareers().filter(c => c.id !== id));
  showToast('Carrera eliminada.', 'success');
  renderCareerFolders();
}

// ===== CAREER MODAL =====
function openCareerModal() {
  document.getElementById('careerModal').classList.remove('hidden');
  document.getElementById('careerNameInput').focus();
}

function closeCareerModal() {
  document.getElementById('careerModal').classList.add('hidden');
  document.getElementById('careerNameInput').value = '';
  document.getElementById('careerDescInput').value = '';
  const err = document.getElementById('careerError');
  err.classList.add('hidden'); err.textContent = '';
}

function handleCreateCareer() {
  const name = document.getElementById('careerNameInput').value.trim();
  const desc = document.getElementById('careerDescInput').value.trim();
  if (!name) {
    const err = document.getElementById('careerError');
    err.textContent = 'Ingresa el nombre de la carrera.';
    err.classList.remove('hidden');
    return;
  }
  const existing = getAllCareers().find(c => c.name.toLowerCase() === name.toLowerCase());
  if (existing) {
    const err = document.getElementById('careerError');
    err.textContent = 'Ya existe una carrera con ese nombre.';
    err.classList.remove('hidden');
    return;
  }
  const careers = loadCareers();
  careers.push({ id: 'car_' + Date.now(), name, desc, createdAt: new Date().toISOString() });
  saveCareers(careers);
  closeCareerModal();
  renderCareerFolders();
  showToast(`Carrera "${name}" creada.`, 'success');
}

function renderSemesterFolders() {
  const docs = loadDocs().filter(d => d.career === navCareer);
  const sems = [...new Set(docs.map(d => d.academicSemester))].sort((a, b) => a - b);

  document.getElementById('sectionTitle').textContent = navCareer;
  document.getElementById('resultCount').textContent  = '';
  document.getElementById('emptyState').classList.toggle('hidden', sems.length > 0);

  const grid = document.getElementById('docsGrid');
  grid.innerHTML = '';
  if (sems.length === 0) return;

  const fg = document.createElement('div');
  fg.className = 'folder-grid';
  sems.forEach(sem => {
    const sd   = docs.filter(d => d.academicSemester === sem);
    const subj = new Set(sd.map(d => d.subject)).size;
    const card = document.createElement('div');
    card.className = 'folder-card';
    card.innerHTML = `
      <div class="folder-icon">📅</div>
      <div class="folder-name">${escHtml(SEMESTER_NAMES[sem] || `Semestre ${sem}`)}</div>
      <div class="folder-meta">${subj} materia${subj !== 1 ? 's' : ''} · ${sd.length} documento${sd.length !== 1 ? 's' : ''}</div>
    `;
    card.addEventListener('click', () => navTo(navCareer, sem));
    fg.appendChild(card);
  });
  grid.appendChild(fg);
}

function renderSubjectFolders() {
  const docs     = loadDocs().filter(d => d.career === navCareer && d.academicSemester === navSemester);
  const subjects = [...new Set(docs.map(d => d.subject))].sort();

  document.getElementById('sectionTitle').textContent = SEMESTER_NAMES[navSemester] || `Semestre ${navSemester}`;
  document.getElementById('resultCount').textContent  = '';
  document.getElementById('emptyState').classList.toggle('hidden', subjects.length > 0);

  const grid = document.getElementById('docsGrid');
  grid.innerHTML = '';
  if (subjects.length === 0) return;

  const fg = document.createElement('div');
  fg.className = 'folder-grid';
  subjects.forEach(subject => {
    const sd   = docs.filter(d => d.subject === subject);
    const types = [...new Set(sd.map(d => d.type))].map(capitalize).join(', ');
    const card  = document.createElement('div');
    card.className = 'folder-card';
    card.innerHTML = `
      <div class="folder-icon">📚</div>
      <div class="folder-name">${escHtml(subject)}</div>
      <div class="folder-meta">${sd.length} documento${sd.length !== 1 ? 's' : ''}${types ? ' · ' + escHtml(types) : ''}</div>
    `;
    card.addEventListener('click', () => navTo(navCareer, navSemester, subject));
    fg.appendChild(card);
  });
  grid.appendChild(fg);
}

function renderDocsInFolder() {
  const docs = loadDocs().filter(d =>
    d.career === navCareer &&
    d.academicSemester === navSemester &&
    d.subject === navSubject
  );
  document.getElementById('sectionTitle').textContent = navSubject;
  renderDocs(docs);
}

function refreshCurrentView() {
  populateFilterOptions();
  updateStats();
  if (navSubject !== null) renderDocsInFolder();
  else renderNav();
}

function showFiltersSection(visible) {
  const el = document.getElementById('filtersSection');
  if (el) el.classList.toggle('hidden', !visible);
}

// ===== AUTH =====
function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}

function setSession(user) {
  if (user) localStorage.setItem(SESSION_KEY, JSON.stringify({ id: user.id, name: user.name, email: user.email, isAdmin: user.isAdmin || false }));
  else localStorage.removeItem(SESSION_KEY);
}

function isAdmin() { const s = getSession(); return !!(s && s.isAdmin); }

async function hashPassword(pw) {
  const input = pw + '_ahub_salt_2026';
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const data = new TextEncoder().encode(input);
      const buf  = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {}
  // Pure-JS fallback (FNV-1a extended) — used when crypto.subtle is unavailable
  return pureJsHash(input);
}

function pureJsHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  let out = '';
  for (let r = 0; r < 8; r++) {
    let v = h ^ (r * 0x9e3779b9);
    for (let i = 0; i < str.length; i++) {
      v ^= str.charCodeAt(i) + r + 1;
      v = Math.imul(v, 16777619) >>> 0;
    }
    out += v.toString(16).padStart(8, '0');
  }
  return out;
}

async function registerUser(name, email, password) {
  const users = loadUsers();
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase()))
    return { ok: false, error: 'Este correo ya está registrado.' };
  if (password.length < 6)
    return { ok: false, error: 'La contraseña debe tener al menos 6 caracteres.' };
  const user = { id: 'u_' + Date.now(), name: name.trim(), email: email.trim().toLowerCase(), passwordHash: await hashPassword(password), registeredAt: new Date().toISOString(), isAdmin: isAdminEmail(email) };
  users.push(user);
  saveUsers(users);
  setSession(user);
  return { ok: true, user };
}

async function loginUser(email, password) {
  const user = loadUsers().find(u => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user)                                  return { ok: false, error: 'Correo no registrado.' };
  if (await hashPassword(password) !== user.passwordHash) return { ok: false, error: 'Contraseña incorrecta.' };
  // Always derive admin status from email, not from stored flag
  const sessionUser = { ...user, isAdmin: isAdminEmail(user.email) };
  setSession(sessionUser);
  return { ok: true, user: sessionUser };
}

function logoutUser() {
  setSession(null);
  closeAll();
  updateNavbarAuth();
  checkAuthGate();
  showToast('Sesión cerrada.', 'success');
}

function updateNavbarAuth() {
  const session  = getSession();
  const actionsEl = document.getElementById('navActions');
  const themeIcon = document.body.classList.contains('light') ? '🌙' : '☀️';

  if (session) {
    const adminBadge = session.isAdmin ? `<span class="admin-badge">Admin</span>` : '';
    actionsEl.innerHTML = `
      <button class="btn-theme" id="btnTheme" title="Cambiar tema">${themeIcon}</button>
      <button class="btn-ghost" id="btnToggleUpload">+ Subir PDF</button>
      <div class="nav-user">
        <div class="nav-avatar">${escHtml(session.name.charAt(0).toUpperCase())}</div>
        <span class="nav-username">${escHtml(session.name.split(' ')[0])}</span>
        ${adminBadge}
        <button class="btn-logout" onclick="logoutUser()" title="Cerrar sesión">↩</button>
      </div>
    `;
  } else {
    actionsEl.innerHTML = `
      <button class="btn-theme" id="btnTheme" title="Cambiar tema">${themeIcon}</button>
      <button class="btn-ghost" id="btnToggleUpload">+ Subir PDF</button>
      <button class="btn-primary" id="btnOpenModal">Iniciar sesión</button>
    `;
    document.getElementById('btnOpenModal').addEventListener('click', () => openAuthModal('login'));
  }
  document.getElementById('btnTheme').addEventListener('click', toggleTheme);
  document.getElementById('btnToggleUpload').addEventListener('click', toggleUploadPanel);
}

// ----- Modal helpers -----
function openAuthModal(tab = 'login') {
  switchAuthTab(tab);
  document.getElementById('authModal').classList.remove('hidden');
}

function closeAuthModal() {
  document.getElementById('authModal').classList.add('hidden');
  ['loginError','regError'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.classList.add('hidden'); el.textContent = ''; }
  });
}

function switchAuthTab(tab) {
  document.getElementById('tabLogin').classList.toggle('active', tab === 'login');
  document.getElementById('tabRegister').classList.toggle('active', tab === 'register');
  document.getElementById('authPanelLogin').classList.toggle('hidden', tab !== 'login');
  document.getElementById('authPanelRegister').classList.toggle('hidden', tab !== 'register');
}

function showAuthError(panelId, msg) {
  const el = document.getElementById(panelId);
  el.textContent = msg;
  el.classList.remove('hidden');
}

function togglePwVis(inputId, btn) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') { input.type = 'text'; btn.textContent = '🙈'; }
  else                           { input.type = 'password'; btn.textContent = '👁'; }
}

async function handleLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const pw    = document.getElementById('loginPassword').value;
  if (!email || !pw) { showAuthError('loginError', 'Completa todos los campos.'); return; }

  const btn = document.getElementById('btnLogin');
  btn.disabled = true; btn.textContent = 'Ingresando…';

  try {
    const res = await loginUser(email, pw);
    btn.disabled = false; btn.textContent = 'Ingresar';
    if (!res.ok) { showAuthError('loginError', res.error); return; }
    closeAuthModal();
    updateNavbarAuth();
    checkAuthGate();
    showToast(`¡Bienvenido/a, ${res.user.name.split(' ')[0]}!`, 'success');
  } catch (err) {
    btn.disabled = false; btn.textContent = 'Ingresar';
    showAuthError('loginError', 'Error inesperado. Intenta de nuevo.');
    console.error('Login error:', err);
  }
}

async function handleRegister() {
  const name  = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const pw    = document.getElementById('regPassword').value;
  const pw2   = document.getElementById('regPasswordConfirm').value;

  if (!name || !email || !pw || !pw2) { showAuthError('regError', 'Completa todos los campos.'); return; }
  if (pw !== pw2)                      { showAuthError('regError', 'Las contraseñas no coinciden.'); return; }
  if (!/\S+@\S+\.\S+/.test(email))    { showAuthError('regError', 'Ingresa un correo válido.'); return; }

  const btn = document.getElementById('btnRegister');
  btn.disabled = true; btn.textContent = 'Creando cuenta…';

  try {
    const res = await registerUser(name, email, pw);
    btn.disabled = false; btn.textContent = 'Crear cuenta';
    if (!res.ok) { showAuthError('regError', res.error); return; }
    closeAuthModal();
    updateNavbarAuth();
    checkAuthGate();
    showToast(`¡Cuenta creada! Bienvenido/a, ${res.user.name.split(' ')[0]}.`, 'success');
  } catch (err) {
    btn.disabled = false; btn.textContent = 'Crear cuenta';
    showAuthError('regError', 'Error inesperado. Intenta de nuevo.');
    console.error('Register error:', err);
  }
}

// Enter key in auth inputs
function setupAuthEnterKeys() {
  document.getElementById('loginPassword').addEventListener('keydown', e => { if (e.key === 'Enter') handleLogin(); });
  document.getElementById('loginEmail').addEventListener('keydown',    e => { if (e.key === 'Enter') handleLogin(); });
  document.getElementById('regPasswordConfirm').addEventListener('keydown', e => { if (e.key === 'Enter') handleRegister(); });
  document.getElementById('careerNameInput').addEventListener('keydown', e => { if (e.key === 'Enter') handleCreateCareer(); });
  document.getElementById('careerDescInput').addEventListener('keydown', e => { if (e.key === 'Enter') handleCreateCareer(); });
}

// ===== STATS =====
function updateStats() {
  const docs = loadDocs();
  document.getElementById('totalDocs').textContent    = docs.length;
  document.getElementById('totalCareers').textContent = new Set(docs.map(d => d.career)).size;
  document.getElementById('totalYears').textContent   = new Set(docs.map(d => d.year)).size;
}

// ===== POPULATE FILTERS =====
function populateFilterOptions() {
  const docs    = loadDocs();
  const careers = [...new Set(docs.map(d => d.career))].sort();
  const years   = [...new Set(docs.map(d => d.year))].sort((a, b) => b - a);

  const careerSel = document.getElementById('filterCareer');
  const first0    = careerSel.options[0];
  careerSel.innerHTML = '';
  careerSel.appendChild(first0);
  careers.forEach(c => careerSel.appendChild(new Option(c, c)));

  const yearSel = document.getElementById('filterYear');
  const first1  = yearSel.options[0];
  yearSel.innerHTML = '';
  yearSel.appendChild(first1);
  years.forEach(y => yearSel.appendChild(new Option(y, y)));

  const dl = document.getElementById('careerList');
  dl.innerHTML = '';
  careers.forEach(c => { const o = document.createElement('option'); o.value = c; dl.appendChild(o); });
}

// ===== SEARCH / FILTER =====
function filterDocs() {
  const q = document.getElementById('searchInput').value.toLowerCase().trim();
  if (!q) { renderNav(); return; }

  showFiltersSection(false);
  document.getElementById('breadcrumb').innerHTML = '';
  const docs = loadDocs().filter(doc =>
    [doc.title, doc.career, doc.subject, doc.desc, String(doc.year)]
      .some(f => f && f.toLowerCase().includes(q))
  );
  document.getElementById('sectionTitle').textContent = `Resultados para "${q}"`;
  renderDocs(docs);
}

function clearFilters() {
  document.getElementById('searchInput').value = '';
  navTo();
}

function toggleFiltersPanel() {
  const row   = document.getElementById('filtersRow');
  const arrow = document.getElementById('filtersArrow');
  const isOpen = row.classList.toggle('filters-open');
  if (arrow) arrow.style.transform = isOpen ? 'rotate(180deg)' : '';
}

function updateActiveFiltersCount() {
  const active = ['filterCareer','filterType','filterYear','filterSemester']
    .filter(id => document.getElementById(id).value !== '').length;
  const badge = document.getElementById('activeFiltersBadge');
  if (!badge) return;
  badge.textContent = active;
  badge.classList.toggle('hidden', active === 0);
}

// ===== RENDER CARDS =====
function renderDocs(docs) {
  const grid  = document.getElementById('docsGrid');
  const empty = document.getElementById('emptyState');
  const count = document.getElementById('resultCount');

  grid.innerHTML  = '';
  count.textContent = docs.length ? `${docs.length} resultado${docs.length !== 1 ? 's' : ''}` : '';

  if (docs.length === 0) { empty.classList.remove('hidden'); return; }
  empty.classList.add('hidden');

  docs.forEach(doc => {
    const commentCount = getDocCommentCount(doc.id);
    const commentLabel = commentCount > 0 ? `💬 ${commentCount}` : '💬';

    const card = document.createElement('div');
    card.className = `doc-card doc-card--${doc.type}`;
    card.innerHTML = `
      <div class="card-top">
        <span class="doc-type-badge badge-${doc.type}">${capitalize(doc.type)}</span>
        <span class="doc-meta-year">📅 ${doc.year}${doc.semester ? ' · S' + doc.semester : ''}</span>
      </div>
      <div class="doc-title">${escHtml(doc.title)}</div>
      <div class="doc-career">🎓 ${escHtml(doc.career)} — ${escHtml(doc.subject)}</div>
      ${doc.desc ? `<div class="doc-desc">${escHtml(doc.desc)}</div>` : ''}
      ${doc.uploadedBy ? `<div class="doc-uploader">↑ ${escHtml(doc.uploadedBy)}</div>` : ''}
      <div class="card-actions">
        <button class="card-btn card-btn-view"    onclick="viewPdf('${doc.id}')">👁 Ver</button>
        <button class="card-btn card-btn-dl"      onclick="downloadPdf('${doc.id}')">⬇ Descargar</button>
        <button class="card-btn card-btn-comment" onclick="openCommentsPanel('${doc.id}')" title="Ver comentarios">${escHtml(commentLabel)}</button>
        <button class="card-btn card-btn-del"     onclick="promptDeleteDoc('${doc.id}', this.closest('.doc-card'))" title="Eliminar">🗑</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function escHtml(s) {
  if (!s) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function formatDate(iso) {
  return new Date(iso).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ===== DOWNLOAD =====
function getDoc(id) { return loadDocs().find(d => d.id === id); }

function downloadPdf(id) {
  const doc = getDoc(id);
  if (!doc) return;
  if (!doc.fileData) { showToast('Este es material de ejemplo sin archivo adjunto.', 'error'); return; }
  const a = document.createElement('a');
  a.href = doc.fileData; a.download = doc.fileName || 'documento.pdf'; a.click();
}

// ===== DELETE =====
function promptDeleteDoc(id, cardEl) {
  cardEl.querySelector('.card-actions').innerHTML = `
    <span class="del-confirm-text">¿Eliminar?</span>
    <button class="card-btn card-btn-confirm-yes" onclick="executeDeleteDoc('${id}')">Confirmar</button>
    <button class="card-btn card-btn-confirm-no"  onclick="cancelDeleteDoc('${id}',this)">Cancelar</button>
  `;
}

function cancelDeleteDoc(id, btn) {
  const commentCount = getDocCommentCount(id);
  btn.closest('.card-actions').innerHTML = `
    <button class="card-btn card-btn-view"    onclick="viewPdf('${id}')">👁 Ver</button>
    <button class="card-btn card-btn-dl"      onclick="downloadPdf('${id}')">⬇ Descargar</button>
    <button class="card-btn card-btn-comment" onclick="openCommentsPanel('${id}')" title="Ver comentarios">${commentCount > 0 ? `💬 ${commentCount}` : '💬'}</button>
    <button class="card-btn card-btn-del"     onclick="promptDeleteDoc('${id}',this.closest('.doc-card'))" title="Eliminar">🗑</button>
  `;
}

function executeDeleteDoc(id) {
  saveComments(loadComments().filter(c => c.docId !== id));
  saveDocs(loadDocs().filter(d => d.id !== id));
  refreshCurrentView();
  showToast('Documento eliminado.', 'success');
}

// ===== COMMENTS =====
function getDocComments(docId) {
  return loadComments()
    .filter(c => c.docId === docId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function getDocCommentCount(docId) {
  return loadComments().filter(c => c.docId === docId).length;
}

function openCommentsPanel(docId) {
  if (panelOpen) { panelOpen = false; document.getElementById('uploadPanel').classList.add('hidden'); }
  commentsPanelDocId = docId;
  commentsPanelOpen  = true;
  document.getElementById('commentsPanel').classList.remove('hidden');
  document.getElementById('overlay').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  renderCommentsPanel(docId);
}

function closeCommentsPanel() {
  commentsPanelOpen  = false;
  commentsPanelDocId = null;
  document.getElementById('commentsPanel').classList.add('hidden');
  document.getElementById('overlay').classList.add('hidden');
  document.body.style.overflow = '';
}

function renderCommentsPanel(docId) {
  const doc      = getDoc(docId);
  const session  = getSession();
  const comments = getDocComments(docId);

  document.getElementById('commentsPanelTitle').textContent = doc ? doc.title : '';

  // List
  const listEl = document.getElementById('commentsList');
  if (comments.length === 0) {
    listEl.innerHTML = '<div class="comments-empty"><p>Aún no hay comentarios.<br/>¡Sé el primero en dejar una reseña!</p></div>';
  } else {
    listEl.innerHTML = comments.map(c => {
      const stars    = c.rating ? `<span class="comment-stars">${'★'.repeat(c.rating)}${'☆'.repeat(5 - c.rating)}</span>` : '';
      const canDel   = session && session.id === c.userId;
      const delBtn   = canDel ? `<button class="comment-del" onclick="deleteComment('${c.id}','${docId}')" title="Eliminar comentario">✕</button>` : '';
      const initial  = escHtml(c.userName.charAt(0).toUpperCase());
      return `
        <div class="comment-item">
          <div class="comment-header">
            <div class="comment-avatar">${initial}</div>
            <div class="comment-meta">
              <span class="comment-name">${escHtml(c.userName)}</span>
              <span class="comment-date">${formatDate(c.createdAt)}</span>
            </div>
            ${stars}
            ${delBtn}
          </div>
          <p class="comment-text">${escHtml(c.text)}</p>
        </div>
      `;
    }).join('');
  }

  // Form
  const formEl = document.getElementById('commentsFormArea');
  if (session) {
    const initial = escHtml(session.name.charAt(0).toUpperCase());
    formEl.innerHTML = `
      <div class="comment-form">
        <div class="comment-form-user">
          <div class="comment-avatar">${initial}</div>
          <span>${escHtml(session.name)}</span>
        </div>
        <div class="star-picker" id="starPicker">
          ${[1,2,3,4,5].map(n => `<span class="star-pick" data-val="${n}">★</span>`).join('')}
          <span class="star-pick-label">Calificación opcional</span>
        </div>
        <textarea id="commentText" placeholder="Escribe tu comentario o reseña…" rows="3"></textarea>
        <button class="btn-primary full-width-btn" onclick="handleAddComment('${docId}')">Publicar comentario</button>
      </div>
    `;
    setupStarPicker();
  } else {
    formEl.innerHTML = `
      <div class="comments-login-prompt">
        <p>Inicia sesión para dejar un comentario.</p>
        <button class="btn-primary" onclick="closeCommentsPanel();openAuthModal('login')">Iniciar sesión</button>
      </div>
    `;
  }
}

function setupStarPicker() {
  selectedRating = 0;
  document.querySelectorAll('.star-pick').forEach(s => {
    s.addEventListener('mouseenter', () => highlightStars(parseInt(s.dataset.val)));
    s.addEventListener('mouseleave', () => highlightStars(selectedRating));
    s.addEventListener('click', () => {
      selectedRating = selectedRating === parseInt(s.dataset.val) ? 0 : parseInt(s.dataset.val);
      highlightStars(selectedRating);
    });
  });
}

function highlightStars(n) {
  document.querySelectorAll('.star-pick').forEach(s =>
    s.classList.toggle('active', parseInt(s.dataset.val) <= n)
  );
}

function handleAddComment(docId) {
  const text = document.getElementById('commentText').value.trim();
  if (!text) { showToast('Escribe un comentario antes de publicar.', 'error'); return; }
  const session = getSession();
  if (!session) { openAuthModal('login'); return; }

  const comment = {
    id: 'c_' + Date.now(),
    docId,
    userId:    session.id,
    userName:  session.name,
    userEmail: session.email,
    text,
    rating:    selectedRating || null,
    createdAt: new Date().toISOString()
  };
  const all = loadComments();
  all.unshift(comment);
  saveComments(all);

  renderCommentsPanel(docId);
  if (navSubject !== null) renderDocsInFolder();
  showToast('Comentario publicado.', 'success');
}

function deleteComment(commentId, docId) {
  const session = getSession();
  if (!session) return;
  saveComments(loadComments().filter(c => !(c.id === commentId && c.userId === session.id)));
  renderCommentsPanel(docId);
  if (navSubject !== null) renderDocsInFolder();
}

// ===== PDF VIEWER =====
let pdfDoc         = null;
let pdfDocId       = null;
let pdfScale       = 1.0;
let pdfFitWidth    = true;
let pdfTotalPages  = 0;
let pdfCurrentPage = 1;
let pdfObserver    = null;
let pdfZoomTimer   = null;
const ZOOM_STEPS   = [0.5, 0.6, 0.75, 0.9, 1.0, 1.25, 1.5, 1.75, 2.0, 2.5, 3.0];

async function viewPdf(id) {
  const doc = getDoc(id);
  if (!doc) return;
  if (!doc.fileData) { showToast('Este es material de ejemplo. Sube tu propio PDF para visualizarlo.', 'error'); return; }
  if (typeof pdfjsLib === 'undefined') { showToast('PDF.js no cargó. Verifica tu conexión.', 'error'); return; }

  pdfDocId = id; pdfFitWidth = true; pdfCurrentPage = 1;
  const viewer = document.getElementById('pdfViewer');
  viewer.classList.remove('hidden');
  document.body.style.overflow = 'hidden';

  document.getElementById('pvTitle').textContent      = doc.title;
  document.getElementById('pvTotalPages').textContent = '—';
  document.getElementById('pvPageInput').value        = 1;
  document.getElementById('pvFitWidth').classList.add('pv-active');
  showPvLoading();

  try {
    const base64 = doc.fileData.split(',')[1];
    const bin    = atob(base64);
    const bytes  = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);

    pdfDoc        = await pdfjsLib.getDocument({ data: bytes }).promise;
    pdfTotalPages = pdfDoc.numPages;
    document.getElementById('pvTotalPages').textContent = pdfTotalPages;
    document.getElementById('pvPageInput').max          = pdfTotalPages;
    document.getElementById('pvPageInput').value        = 1;
    await renderAllPages();
  } catch (err) {
    document.getElementById('pvPages').innerHTML =
      `<div class="pv-error"><p>No se pudo cargar el PDF.</p><small>${escHtml(err.message)}</small></div>`;
  }
}

function showPvLoading() {
  document.getElementById('pvPages').innerHTML =
    '<div class="pv-loading"><div class="pv-spinner"></div><p>Cargando PDF…</p></div>';
}

async function renderAllPages() {
  const pagesEl = document.getElementById('pvPages');
  const body    = document.getElementById('pvBody');
  pagesEl.innerHTML = '';
  if (pdfObserver) { pdfObserver.disconnect(); pdfObserver = null; }

  if (pdfFitWidth) {
    const p1 = await pdfDoc.getPage(1);
    pdfScale  = Math.max(0.5, (body.clientWidth - 48) / p1.getViewport({ scale: 1 }).width);
  }

  for (let i = 1; i <= pdfTotalPages; i++) {
    const page     = await pdfDoc.getPage(i);
    const viewport = page.getViewport({ scale: pdfScale });
    const wrapper  = document.createElement('div');
    wrapper.className       = 'pv-page-wrapper';
    wrapper.dataset.pageNum = String(i);

    const label       = document.createElement('div');
    label.className   = 'pv-page-num-label';
    label.textContent = `Página ${i} de ${pdfTotalPages}`;

    const canvas  = document.createElement('canvas');
    canvas.width  = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);

    wrapper.appendChild(label); wrapper.appendChild(canvas);
    pagesEl.appendChild(wrapper);
    await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
  }
  updateZoomDisplay();
  setupPageObserver();
}

function updateZoomDisplay() {
  document.getElementById('pvZoomLabel').textContent = Math.round(pdfScale * 100) + '%';
}

function setupPageObserver() {
  const body = document.getElementById('pvBody');
  pdfObserver = new IntersectionObserver(entries => {
    let best = null, bestR = 0;
    entries.forEach(e => { if (e.intersectionRatio > bestR) { bestR = e.intersectionRatio; best = e.target; } });
    if (best) { pdfCurrentPage = parseInt(best.dataset.pageNum, 10); document.getElementById('pvPageInput').value = pdfCurrentPage; }
  }, { root: body, threshold: Array.from({ length: 11 }, (_, i) => i / 10) });
  document.querySelectorAll('.pv-page-wrapper').forEach(w => pdfObserver.observe(w));
}

function closePdfViewer() {
  document.getElementById('pdfViewer').classList.add('hidden');
  document.body.style.overflow = '';
  if (pdfObserver) { pdfObserver.disconnect(); pdfObserver = null; }
  document.getElementById('pvPages').innerHTML = '';
  pdfDoc = null; pdfDocId = null;
}

function pvGoToPage(num) {
  const target = Math.max(1, Math.min(pdfTotalPages, num));
  document.querySelector(`.pv-page-wrapper[data-page-num="${target}"]`)
    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  pdfCurrentPage = target;
  document.getElementById('pvPageInput').value = target;
}

function pvZoomStep(dir) {
  pdfFitWidth = false;
  document.getElementById('pvFitWidth').classList.remove('pv-active');
  const cur = pdfScale;
  pdfScale = dir > 0
    ? (ZOOM_STEPS.find(s => s > cur + 0.01) ?? ZOOM_STEPS.at(-1))
    : ([...ZOOM_STEPS].reverse().find(s => s < cur - 0.01) ?? ZOOM_STEPS[0]);
  updateZoomDisplay();
  clearTimeout(pdfZoomTimer);
  pdfZoomTimer = setTimeout(renderAllPages, 180);
}

function pvToggleFitWidth() {
  pdfFitWidth = !pdfFitWidth;
  document.getElementById('pvFitWidth').classList.toggle('pv-active', pdfFitWidth);
  renderAllPages();
}

function setupPdfViewerControls() {
  document.getElementById('pvClose').addEventListener('click', closePdfViewer);
  document.getElementById('pvPrev').addEventListener('click', () => pvGoToPage(pdfCurrentPage - 1));
  document.getElementById('pvNext').addEventListener('click', () => pvGoToPage(pdfCurrentPage + 1));
  document.getElementById('pvPageInput').addEventListener('change', e => { const v = parseInt(e.target.value, 10); if (!isNaN(v)) pvGoToPage(v); });
  document.getElementById('pvZoomOut').addEventListener('click', () => pvZoomStep(-1));
  document.getElementById('pvZoomIn').addEventListener('click',  () => pvZoomStep(1));
  document.getElementById('pvFitWidth').addEventListener('click', pvToggleFitWidth);
  document.getElementById('pvDownload').addEventListener('click', () => { if (pdfDocId) downloadPdf(pdfDocId); });
}

function handleGlobalKeys(e) {
  const pdfOpen = !document.getElementById('pdfViewer').classList.contains('hidden');
  if (pdfOpen) {
    if (e.target.id === 'pvPageInput') return;
    if (e.key === 'Escape')    { closePdfViewer(); return; }
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); pvGoToPage(pdfCurrentPage + 1); }
    if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   { e.preventDefault(); pvGoToPage(pdfCurrentPage - 1); }
    if (e.key === '+' || e.key === '=') pvZoomStep(1);
    if (e.key === '-')                  pvZoomStep(-1);
    if (e.key === 'w' || e.key === 'W') pvToggleFitWidth();
    return;
  }
  const authOpen   = !document.getElementById('authModal').classList.contains('hidden');
  if (authOpen && e.key === 'Escape') { closeAuthModal(); return; }
  const careerOpen = !document.getElementById('careerModal').classList.contains('hidden');
  if (careerOpen && e.key === 'Escape') closeCareerModal();
}

// ===== UPLOAD PANEL =====
function toggleUploadPanel() {
  if (!getSession() && !panelOpen) {
    openAuthModal('login');
    showToast('Inicia sesión para subir documentos.', 'error');
    return;
  }
  if (commentsPanelOpen) closeCommentsPanel();
  panelOpen = !panelOpen;
  document.getElementById('uploadPanel').classList.toggle('hidden', !panelOpen);
  document.getElementById('overlay').classList.toggle('hidden', !panelOpen);
  document.body.style.overflow = panelOpen ? 'hidden' : '';
}

function closeAll() {
  if (panelOpen)       { panelOpen = false; document.getElementById('uploadPanel').classList.add('hidden'); }
  if (commentsPanelOpen) closeCommentsPanel();
  else { document.getElementById('overlay').classList.add('hidden'); document.body.style.overflow = ''; }
}

function setupDragDrop() {
  const zone = document.getElementById('dropZone');
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag-over'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
  zone.addEventListener('drop', e => {
    e.preventDefault(); zone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file && file.type === 'application/pdf') setSelectedFile(file);
    else showToast('Solo se aceptan archivos PDF.', 'error');
  });
}

function handleFileSelect(e) { if (e.target.files[0]) setSelectedFile(e.target.files[0]); }

function setSelectedFile(file) {
  selectedFile = file;
  document.getElementById('selectedFile').textContent = `✔ ${file.name} (${(file.size / 1024).toFixed(0)} KB)`;
}

function handleUpload(e) {
  e.preventDefault();
  if (!selectedFile) { showToast('Debes seleccionar un archivo PDF.', 'error'); return; }
  const session          = getSession();
  const career           = document.getElementById('formCareer').value.trim();
  const subject          = document.getElementById('formSubject').value.trim();
  const academicSemester = parseInt(document.getElementById('formAcademicSemester').value, 10);
  const type             = document.getElementById('formType').value;
  const year             = parseInt(document.getElementById('formYear').value, 10);
  const semester         = document.getElementById('formSemester').value;
  const desc             = document.getElementById('formDesc').value.trim();
  if (!academicSemester) { showToast('Selecciona el semestre académico.', 'error'); return; }

  const reader = new FileReader();
  reader.onload = ev => {
    const newDoc = {
      id: 'doc_' + Date.now(),
      title: `${capitalize(type)} — ${subject} (${year}${semester ? '-S' + semester : ''})`,
      career, subject, academicSemester, type, year, semester, desc,
      fileData:    ev.target.result,
      fileName:    selectedFile.name,
      uploadedAt:  new Date().toISOString().split('T')[0],
      uploadedBy:  session ? session.name : 'Anónimo',
      uploadedByEmail: session ? session.email : null,
    };
    const docs = loadDocs();
    docs.unshift(newDoc);
    saveDocs(docs);
    allDocs = docs;
    refreshCurrentView();
    document.getElementById('uploadForm').reset();
    document.getElementById('selectedFile').textContent = '';
    selectedFile = null;
    toggleUploadPanel();
    showToast('Documento subido exitosamente.', 'success');
  };
  reader.readAsDataURL(selectedFile);
}

// ===== SEARCH =====
function setupSearch() {
  document.getElementById('searchInput').addEventListener('input', filterDocs);
}

// ===== TOAST =====
function showToast(msg, type = '') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className   = 'toast' + (type ? ' ' + type : '');
  t.classList.remove('hidden');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.add('hidden'), 3200);
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  if (typeof pdfjsLib !== 'undefined')
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  initTheme();
  initData();
  migrateData();
  updateNavbarAuth();
  allDocs = loadDocs();
  populateFilterOptions();
  updateStats();
  checkAuthGate();
  setupDragDrop();
  setupSearch();
  setupPdfViewerControls();
  setupAuthEnterKeys();
  document.addEventListener('keydown', handleGlobalKeys);

  const fab = document.getElementById('fabUpload');
  if (fab) fab.addEventListener('click', toggleUploadPanel);
});
