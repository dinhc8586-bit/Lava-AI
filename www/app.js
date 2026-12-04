window.addEventListener("error", function(ev) {
  const box = document.getElementById("lavaErrBox") || (() => {
    const d = document.createElement("div");
    d.id = "lavaErrBox";
    d.style.cssText = "position:fixed;left:8px;right:8px;bottom:8px;z-index:9999;background:#3b1111;color:#ffd6d6;border:1px solid #ff6b6b;padding:8px 10px;border-radius:8px;font-size:12px;white-space:pre-wrap;";
    document.body.appendChild(d);
    return d;
  })();
  box.textContent = "JS Error: " + (ev.message || "") + " @ " + (ev.filename || "") + ":" + (ev.lineno || "");
});
window.addEventListener("unhandledrejection", function(ev) {
  const box = document.getElementById("lavaErrBox") || (() => {
    const d = document.createElement("div");
    d.id = "lavaErrBox";
    d.style.cssText = "position:fixed;left:8px;right:8px;bottom:8px;z-index:9999;background:#3b1111;color:#ffd6d6;border:1px solid #ff6b6b;padding:8px 10px;border-radius:8px;font-size:12px;white-space:pre-wrap;";
    document.body.appendChild(d);
    return d;
  })();
  box.textContent = "Promise Error: " + (ev.reason && ev.reason.message ? ev.reason.message : String(ev.reason));
});
const $ = id => document.getElementById(id);
const defaults = { url: "http://127.0.0.1:3001/v1", key: "", model: "auto" };

let cfg = { ...defaults, ...JSON.parse(localStorage.getItem("lava_cfg") || "{}") };
let chats = JSON.parse(localStorage.getItem("lava_chats") || "[]");
let active = chats[0]?.id || null;
if (!Array.isArray(chats)) chats = [];

function makeChat() {
  const c = { id: Date.now().toString(), title: "Cuộc trò chuyện mới", messages: [] };
  chats.unshift(c);
  saveChats();
  return c.id;
}


function current() {
  let c = chats.find(item => item.id === active);
  if (!c) {
    c = chats[0] || { id: makeChat(), title: "Cuộc trò chuyện mới", messages: [] };
    if (!chats.includes(c)) chats.unshift(c);
    active = c.id;
  }
  return c;
}

function saveCfg() {
  localStorage.setItem("lava_cfg", JSON.stringify(cfg));
  const label = $("modelLabel");
  if (label) label.textContent = "Model: " + cfg.model;
}

function saveChats() {
  localStorage.setItem("lava_chats", JSON.stringify(chats));
  renderChatList();
}

function renderChatList() {
  const list = $("chatList");
  if (!list) return;
  list.innerHTML = "";
  chats.forEach(c => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chatItem";
    b.textContent = (c.id === active ? "• " : "") + c.title;
    b.onclick = () => {
      active = c.id;
      const sb = $("sidebar");
      if (sb) sb.classList.add("hidden");
      renderChatList();
      renderMessages();
    };
    list.appendChild(b);
  });
}

function addMessage(role, text) {
  const root = $("messages");
  if (!root) return null;
  const wrap = document.createElement("div");
  wrap.className = "msg " + role;
  const b = document.createElement("div");
  b.className = "bubble";
  b.textContent = text;
  wrap.appendChild(b);
  root.appendChild(wrap);
  root.scrollTop = root.scrollHeight;
  return b;
}

function bindSuggestions() {
  document.querySelectorAll("[data-prompt]").forEach(b => {
    b.onclick = () => {
      const promptEl = $("prompt");
      if (!promptEl) return;
      promptEl.value = b.dataset.prompt || "";
      send();
    };
  });
}

function renderMessages() {
  const root = $("messages");
  if (!root) return;
  root.innerHTML = "";
  const c = current();
  if (!c.messages || !c.messages.length) {
    root.innerHTML = `<section class="welcome"><div class="lavaOrb">L</div><h1>Xin chào, mình là <span class="lava">Lava AI</span></h1><p>Hỏi đáp, lập trình và khám phá ý tưởng cùng AI.</p><div class="suggestions"><button type="button" data-prompt="Giúp mình viết code Python">Viết code Python</button><button type="button" data-prompt="Giải thích một chủ đề khó hiểu thật đơn giản">Giải thích dễ hiểu</button><button type="button" data-prompt="Gợi ý ý tưởng project Android">Ý tưởng project</button></div></section>`;
    bindSuggestions();
    return;
  }
  c.messages.forEach(m => addMessage(m.role, m.content));
}

async function send() {
  const promptEl = $("prompt");
  if (!promptEl) return;
  const q = promptEl.value.trim();
  if (!q) return;

  const dlg = $("settings");
  if (!cfg.key) {
    if (dlg && typeof dlg.showModal === "function") {
      $("apiUrl").value = cfg.url;
      $("apiKey").value = cfg.key;
      $("model").value = cfg.model;
      dlg.showModal();
    }
    return;
  }

  promptEl.value = "";
  const c = current();
  if (!c.messages.length) {
    c.title = q.slice(0, 38);
  }
  c.messages.push({ role: "user", content: q });
  addMessage("user", q);
  saveChats();

  const bubble = addMessage("assistant", "Đang kết nối Lava AI...");
  try {
    const endpoint = cfg.url.replace(/\/$/, "") + "/chat/completions";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + cfg.key
      },
      body: JSON.stringify({
        model: cfg.model,
        messages: c.messages,
        stream: false
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || ("HTTP " + res.status));
    const ans = data.choices?.[0]?.message?.content;
    if (typeof ans !== "string") throw new Error("API trả về định dạng không nhận diện được");
    if (bubble) bubble.textContent = ans;
    c.messages.push({ role: "assistant", content: ans });
    saveChats();
  } catch (e) {
    if (bubble) {
      bubble.textContent = "Lỗi kết nối: " + e.message + "\nKiểm tra API URL, key và server.";
      bubble.classList.add("error");
    }
  }
}

function initEvents() {
  const sendBtn = $("sendBtn");
  if (sendBtn) sendBtn.onclick = () => send();

  const promptEl = $("prompt");
  if (promptEl) {
    promptEl.addEventListener("keydown", e => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        send();
      }
    });
  }

  const menuBtn = $("menuBtn");
  if (menuBtn) {
    menuBtn.onclick = () => {
      const sb = $("sidebar");
      if (sb) sb.classList.toggle("hidden");
    };
  }

  const newChatBtn = $("newChat");
  if (newChatBtn) {
    newChatBtn.onclick = () => {
      active = makeChat();
      const sb = $("sidebar");
      if (sb) sb.classList.add("hidden");
      renderMessages();
    };
  }

  const settingsBtn = $("settingsBtn");
  async function loadModels() {
    const dl = $("modelList"), inp = $("model");
    if (!dl) return;
    try {
      let base = cfg.url || defaults.url;
      if (base.endsWith("/")) base = base.slice(0, -1);
      const r = await fetch(base + "/models", { headers: { Authorization: "Bearer " + cfg.key } });
      if (!r.ok) { if (inp) inp.placeholder = "auto (lỗi tải danh sách: " + r.status + ")"; return; }
      const j = await r.json();
      dl.innerHTML = "";
      (j.data || []).forEach(m => { const o = document.createElement("option"); o.value = m.id; dl.appendChild(o); });
    } catch (e) { if (inp) inp.placeholder = "auto (lỗi tải danh sách)"; }
  }

  if (settingsBtn) {
    settingsBtn.onclick = () => {
      const dlg = $("settings");
      if ($("apiUrl")) $("apiUrl").value = cfg.url;
      if ($("apiKey")) $("apiKey").value = cfg.key;
      if ($("model")) $("model").value = cfg.model;
      loadModels(); if (dlg && typeof dlg.showModal === "function") dlg.showModal();
    };
  }

  const settingsForm = $("settingsForm");
  if (settingsForm) {
    settingsForm.addEventListener("submit", e => {
      const submitter = e.submitter;
      if (!submitter || submitter.value === "save") {
        cfg.url = ($("apiUrl")?.value || "").trim() || defaults.url;
        cfg.key = ($("apiKey")?.value || "").trim();
        cfg.model = ($("model")?.value || "").trim() || "auto";
        saveCfg();
      }
    });
  }

  bindSuggestions();
}

saveCfg();
initEvents();
renderChatList();
renderMessages();

(function () {
  const btn = document.getElementById("testZipBtn");
  const out = document.getElementById("testZipMsg");
  if (!btn) return;
  btn.onclick = async () => {
    const say = t => { if (out) out.textContent = t; };
    try {
      const FS = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem;
      if (!FS) { say("Khong thay plugin Filesystem"); return; }
      if (typeof JSZip === "undefined") { say("Khong thay JSZip"); return; }
      const zip = new JSZip();
      zip.file("shaders/test.txt", "hello");
      const b64 = await zip.generateAsync({ type: "base64" });
      const r = await FS.writeFile({ path: "lava-test.zip", data: b64, directory: "DOCUMENTS" });
      say("OK: " + r.uri);
    } catch (e) { say("Loi: " + (e && e.message ? e.message : e)); }
  };
})();
