const BASE = 'https://jsonplaceholder.typicode.com';
let method = 'GET';

const STATUS_MSG = {
  200: 'OK', 201: 'Created — Successfully Added',
  204: 'No Content', 404: 'Not Found', 500: 'Server Error'
};

const COLORS = { GET:'#16a34a', POST:'#2563eb', PUT:'#d97706', PATCH:'#7c3aed', DELETE:'#dc2626' };

const bodyFieldRows = ['idRow','nameRow','usernameRow','emailRow','addressRow'];

function updateUI() {
  const isGET = method === 'GET';
  const needsBody = !['GET','DELETE'].includes(method);
  const needsId = !['GET','POST'].includes(method) || method === 'DELETE';

  // Show/hide field rows
  document.getElementById('getNote').style.display = isGET ? 'block' : 'none';
  document.getElementById('idRow').style.display = isGET ? 'none' : 'flex';
  ['nameRow','usernameRow','emailRow','addressRow'].forEach(id => {
    document.getElementById(id).style.display = (isGET || method === 'DELETE') ? 'none' : 'flex';
  });
  if (method === 'DELETE') document.getElementById('idRow').style.display = 'flex';

  // Disable inputs for non-body methods
  ['fName','fUsername','fEmail','fAddress'].forEach(id => {
    document.getElementById(id).disabled = !needsBody;
  });

  // URL
  if (isGET) {
    document.getElementById('urlDisplay').textContent = 'jsonplaceholder.typicode.com/users';
  } else if (method === 'POST') {
    document.getElementById('urlDisplay').textContent = 'jsonplaceholder.typicode.com/users';
  } else {
    const id = document.getElementById('fId').value || '1';
    document.getElementById('urlDisplay').textContent = `jsonplaceholder.typicode.com/users/${id}`;
  }

  document.getElementById('sendBtn').style.background = COLORS[method];

  // Hide both response areas on method change
  document.getElementById('responseBody').style.display = 'none';
  document.getElementById('tableWrap').style.display = 'none';
}

document.querySelectorAll('.method-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.method-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    method = btn.dataset.method;
    updateUI();
  });
});

document.getElementById('fId').addEventListener('input', () => {
  if (!['GET','POST'].includes(method)) {
    document.getElementById('urlDisplay').textContent =
      `jsonplaceholder.typicode.com/users/${document.getElementById('fId').value || '1'}`;
  }
});

async function sendRequest() {
  const id = document.getElementById('fId').value || '1';
  let url;
  if (method === 'GET') url = `${BASE}/users`;
  else if (method === 'POST') url = `${BASE}/users`;
  else url = `${BASE}/users/${id}`;

  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (!['GET','DELETE'].includes(method)) {
    opts.body = JSON.stringify({
      id: +id,
      name: document.getElementById('fName').value,
      username: document.getElementById('fUsername').value,
      email: document.getElementById('fEmail').value,
      address: { city: document.getElementById('fAddress').value }
    });
  }

  const btn = document.getElementById('sendBtn');
  btn.disabled = true; btn.textContent = '...';

  let status, data;
  try {
    const res = await fetch(url, opts);
    status = res.status;
    try { data = await res.json(); } catch { data = null; }
  } catch { status = 0; data = null; }

  btn.disabled = false; btn.textContent = 'Send';

  // Status
  const badge = document.getElementById('statusBadge');
  badge.textContent = status || 'ERR';
  badge.className = 'status-badge ' + (status === 201 ? 'create' : status >= 200 && status < 300 ? 'ok' : 'err');
  document.getElementById('statusText').textContent = STATUS_MSG[status] || `HTTP ${status}`;

  if (method === 'GET' && Array.isArray(data)) {
    renderTable(data);
  } else {
    renderSingle(status, data, id);
  }
}

function renderTable(users) {
  document.getElementById('responseBody').style.display = 'none';
  const wrap = document.getElementById('tableWrap');
  const tbody = document.getElementById('userTableBody');
  tbody.innerHTML = '';

  users.forEach(u => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="id-cell">${u.id}</td>
      <td>${u.name}</td>
      <td>${u.username}</td>
      <td class="email-cell">${u.email}</td>
      <td>${u.address?.city ?? '—'}</td>
    `;
    tbody.appendChild(tr);
  });

  wrap.style.display = 'block';
}

function renderSingle(status, data, id) {
  document.getElementById('tableWrap').style.display = 'none';
  const body = document.getElementById('responseBody');
  body.style.display = 'block';
  body.innerHTML = '';

  if (method === 'DELETE' && status === 200) {
    body.innerHTML = `<div class="row"><span class="val">User ${id} deleted successfully.</span></div>`;
    return;
  }

  if (!data) {
    body.innerHTML = `<span class="placeholder">No body returned.</span>`;
    return;
  }

  const d = data;
  [
    ['ID', d.id ?? id],
    ['Name', d.name ?? document.getElementById('fName').value],
    ['Username', d.username ?? document.getElementById('fUsername').value],
    ['Email', d.email ?? document.getElementById('fEmail').value],
    ['Address', d.address?.city ?? document.getElementById('fAddress').value],
  ].forEach(([k, v]) => {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `<span class="key">${k}:</span><span class="val">${v ?? '—'}</span>`;
    body.appendChild(row);
  });
}

// Auto-fetch on load
updateUI();
sendRequest();