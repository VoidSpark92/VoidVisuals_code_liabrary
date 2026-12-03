const GH_OWNER = "VoidSpark92";
const GH_REPO = "VoidVisuals_code_liabrary";
const GH_FILE_PATH = "snippets.json";

let globalSnippets = [];

function initUI() {
  const root = document.getElementById('app');
  root.innerHTML = `
    <header>
      <div class="brand">
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="36" height="36" rx="9" fill="url(#vv_grad)" fill-opacity="0.16" stroke="url(#vv_grad)" stroke-width="1.6"/>
          <path d="M10.5 11.5L18 24.5L25.5 11.5" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M14.5 11.5L18 18L21.5 11.5" stroke="#f8fafc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <defs>
            <linearGradient id="vv_grad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
              <stop stop-color="#38bdf8"/>
              <stop offset="1" stop-color="#818cf8"/>
            </linearGradient>
          </defs>
        </svg>
        &lt;/VoidVisuals&gt; <span>Engine v2.4</span>
      </div>
      <button class="btn-primary" id="openAdminBtn">+ Add Snippet (Admin)</button>
    </header>
    <main>
      <input type="text" id="snippetSearch" class="search-input" placeholder="Search C++ algorithms, STL, keywords...">
      <div id="snippetsContainer" class="cards-grid">
        <p style="color:#64748b;">Loading snippets...</p>
      </div>
    </main>

    <div id="sandboxModal" class="modal-overlay">
      <div class="modal-box" style="max-width: 720px;">
        <div class="modal-header">
          <h3 id="sandboxTitle" style="color:#38bdf8;">⚡ Live Sandbox Preview</h3>
          <button class="modal-close" id="closeSandboxBtn">&times;</button>
        </div>
        <div id="terminalScreen" class="terminal-window"></div>
        <iframe id="visualCanvasFrame" style="display:none; width:100%; height:400px; border:1px solid #1e293b; border-radius:10px; background:#050811;"></iframe>
      </div>
    </div>

    <div id="adminModal" class="modal-overlay">
      <div class="modal-box">
        <div class="modal-header">
          <h3>Add Snippet to VoidVisuals</h3>
          <button class="modal-close" id="closeAdminBtn">&times;</button>
        </div>
        <form id="adminForm">
          <div class="form-group">
            <label>GitHub Token (Saved locally on your device)</label>
            <input type="password" id="ghTokenInput" placeholder="ghp_xxxxxxxxxxxx..." required>
          </div>
          <div class="form-group">
            <label>Title</label>
            <input type="text" id="snippetTitle" placeholder="e.g. Cursor Following Snake" required>
          </div>
          <div class="form-group">
            <label>Category</label>
            <select id="snippetCategory">
              <option value="Algorithms">Algorithms</option>
              <option value="STL">STL</option>
              <option value="Data Structures">Data Structures</option>
              <option value="OOP">OOP</option>
              <option value="Modern C++">Modern C++</option>
              <option value="Core">Core</option>
              <option value="Memory Management">Memory Management</option>
            </select>
          </div>
          <div class="form-group">
            <label>Short Description</label>
            <input type="text" id="snippetDesc" placeholder="Brief explanation..." required>
          </div>
          <div class="form-group">
            <label>C++ Source Code</label>
            <textarea id="snippetCode" placeholder="#include <iostream>..." required></textarea>
          </div>
          <div class="form-group">
            <label>Live Visual Demo HTML/JS (Optional - For Interactive Canvas)</label>
            <textarea id="snippetDemoHtml" placeholder="Paste <canvas> + <script> here if it has visual animation..."></textarea>
          </div>
          <div class="form-group">
            <label>Text Console Output (If no visual demo)</label>
            <input type="text" id="snippetOutput" placeholder="Process finished with exit code 0.">
          </div>
          <button type="submit" id="publishSubmitBtn" class="btn-primary" style="width:100%;margin-top:8px;">Publish Live to Everyone</button>
        </form>
      </div>
    </div>

    <div id="vvToast">✓ Copied!</div>
  `;

  document.getElementById('snippetSearch').addEventListener('input', filterCards);
  document.getElementById('openAdminBtn').addEventListener('click', openAdminModal);
  document.getElementById('closeAdminBtn').addEventListener('click', () => document.getElementById('adminModal').style.display = 'none');
  document.getElementById('closeSandboxBtn').addEventListener('click', closeSandbox);
  document.getElementById('adminForm').addEventListener('submit', handleAdminSubmit);

  loadSnippets();
}

async function loadSnippets() {
  const container = document.getElementById('snippetsContainer');
  try {
    const res = await fetch('snippets.json?t=' + Date.now());
    if (!res.ok) throw new Error("snippets.json not found");
    globalSnippets = await res.json();
    renderCards(globalSnippets);
  } catch (err) {
    container.innerHTML = `<p style="color:#ef4444;">Error loading snippets: ${err.message}</p>`;
  }
}

function renderCards(list) {
  const container = document.getElementById('snippetsContainer');
  container.innerHTML = "";
  if (list.length === 0) {
    container.innerHTML = `<p style="color:#64748b;">No matching snippets found.</p>`;
    return;
  }

  list.forEach(item => {
    const card = document.createElement('div');
    card.className = 'code-card';
    card.innerHTML = `
      <div>
        <span class="card-tag">${escapeHtml(item.category)}</span>
        <h4 class="card-title">${escapeHtml(item.title)}</h4>
        <p class="card-desc">${escapeHtml(item.desc)}</p>
        <pre><code>${escapeHtml(item.code)}</code></pre>
      </div>
      <div class="card-actions">
        <button onclick="copySnippet('${item.id}')">Copy</button>
        <button class="btn-run" onclick="runSnippet('${item.id}')">Run Engine ⚡</button>
      </div>
    `;
    container.appendChild(card);
  });
}

function filterCards() {
  const q = document.getElementById('snippetSearch').value.toLowerCase().trim();
  const filtered = globalSnippets.filter(item =>
    item.title.toLowerCase().includes(q) ||
    item.desc.toLowerCase().includes(q) ||
    item.category.toLowerCase().includes(q)
  );
  renderCards(filtered);
}

window.copySnippet = function(id) {
  const item = globalSnippets.find(x => x.id === id);
  if (!item) return;
  navigator.clipboard.writeText(item.code).then(() => showToast("✓ C++ Code Copied!"));
};

window.runSnippet = function(id) {
  const item = globalSnippets.find(x => x.id === id);
  if (!item) return;

  const modal = document.getElementById('sandboxModal');
  const term = document.getElementById('terminalScreen');
  const frame = document.getElementById('visualCanvasFrame');

  document.getElementById('sandboxTitle').innerText = `⚡ Live Engine: ${item.title}`;
  modal.style.display = 'flex';

  if (item.demoHtml && item.demoHtml.trim() !== "") {
    term.style.display = 'none';
    frame.style.display = 'block';
    frame.srcdoc = item.demoHtml;
  } else {
    frame.style.display = 'none';
    frame.srcdoc = "";
    term.style.display = 'block';
    term.innerText = "[Compiling & Executing C++ Engine...]\n\n";
    setTimeout(() => {
      term.innerText += (item.output || "Process finished with exit code 0.");
    }, 300);
  }
};

function closeSandbox() {
  document.getElementById('sandboxModal').style.display = 'none';
  document.getElementById('visualCanvasFrame').srcdoc = "";
}

function openAdminModal() {
  const saved = localStorage.getItem('vv_admin_token');
  if (saved) document.getElementById('ghTokenInput').value = saved;
  document.getElementById('adminModal').style.display = 'flex';
}

async function handleAdminSubmit(e) {
  e.preventDefault();
  const token = document.getElementById('ghTokenInput').value.trim();
  const btn = document.getElementById('publishSubmitBtn');
  if (!token) return alert("GitHub Token daalein!");

  localStorage.setItem('vv_admin_token', token);
  btn.disabled = true;
  btn.innerText = "Publishing...";

  const newObj = {
    id: "CPP_" + Date.now(),
    title: document.getElementById('snippetTitle').value.trim(),
    category: document.getElementById('snippetCategory').value,
    desc: document.getElementById('snippetDesc').value.trim(),
    code: document.getElementById('snippetCode').value,
    demoHtml: document.getElementById('snippetDemoHtml').value,
    output: document.getElementById('snippetOutput').value.trim() || "Process finished with exit code 0."
  };

  try {
    const url = `https://api.github.com/repos/${GH_OWNER}/${GH_REPO}/contents/${GH_FILE_PATH}`;
    const getRes = await fetch(url, {
      headers: { "Authorization": `token ${token}`, "Accept": "application/vnd.github.v3+json" }
    });
    if (!getRes.ok) throw new Error("Token ya Repo check karein (" + getRes.status + ")");

    const fileData = await getRes.json();
    const decoded = decodeURIComponent(escape(atob(fileData.content.replace(/\s/g, ''))));
    const list = JSON.parse(decoded || "[]");
    list.unshift(newObj);

    const updatedBase64 = btoa(unescape(encodeURIComponent(JSON.stringify(list, null, 2))));
    const putRes = await fetch(url, {
      method: "PUT",
      headers: {
        "Authorization": `token ${token}`,
        "Content-Type": "application/json",
        "Accept": "application/vnd.github.v3+json"
      },
      body: JSON.stringify({
        message: `Add snippet: ${newObj.title}`,
        content: updatedBase64,
        sha: fileData.sha
      })
    });

    if (!putRes.ok) throw new Error("Commit failed");

    globalSnippets.unshift(newObj);
    filterCards();
    showToast("✓ Published Live to Everyone!");
    document.getElementById('adminForm').reset();
    document.getElementById('adminModal').style.display = 'none';
  } catch (err) {
    alert("Error: " + err.message);
  } finally {
    btn.disabled = false;
    btn.innerText = "Publish Live to Everyone";
  }
}

function showToast(msg) {
  const t = document.getElementById('vvToast');
  t.innerText = msg;
  t.style.opacity = '1';
  setTimeout(() => t.style.opacity = '0', 2000);
}

function escapeHtml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

document.addEventListener('DOMContentLoaded', initUI);
