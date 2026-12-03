const $ = id => document.getElementById(id);
const defaults = {url:"http://127.0.0.1:3001/v1", key:"", model:"auto"};
let cfg = {...defaults, ...JSON.parse(localStorage.getItem("lava_cfg")||"{}")};
let chats = JSON.parse(localStorage.getItem("lava_chats")||"[]");
let active = chats[0]?.id || makeChat();
function saveCfg(){localStorage.setItem("lava_cfg",JSON.stringify(cfg));$("modelLabel").textContent="Model: "+cfg.model;}
function saveChats(){localStorage.setItem("lava_chats",JSON.stringify(chats));renderChatList();}
function makeChat(){let c={id:Date.now().toString(),title:"Cuộc trò chuyện mới",messages:[]};chats.unshift(c);saveChats();return c.id;}
function current(){return chats.find(c=>c.id===active)||chats[0];}
function renderChatList(){ $("chatList").innerHTML=""; chats.forEach(c=>{let b=document.createElement("button");b.className="chatitem";b.textContent=(c.id===active?"● ":"")+c.title;b.onclick=()=>{active=c.id;$("sidebar").classList.add("hidden");renderMessages();};$("chatList").appendChild(b);});}
function renderMessages(){let root=$("messages");root.innerHTML="";let c=current();if(!c.messages.length){root.innerHTML=document.querySelector(".welcome")?.outerHTML||`<section class="welcome"><h1>Xin chào, mình là <span class="lava">Lava AI</span></h1><p>Hỏi đáp cùng AI</p></section>`;root.querySelectorAll("[data-prompt]").forEach(b=>b.onclick=()=>{$("prompt").value=b.dataset.prompt;send();});return;}c.messages.forEach(m=>addMessage(m.role,m.content));}
function addMessage(role,text){let root=$("messages"),wrap=document.createElement("div");wrap.className="msg "+role;let b=document.createElement("div");b.className="bubble";b.textContent=text;wrap.appendChild(b);root.appendChild(wrap);root.scrollTop=root.scrollHeight;return b;}
async function send(){let q=$("prompt").value.trim();if(!q)return;if(!cfg.key){$("settings").showModal();return;} $("prompt").value="";let c=current();if(!c.messages.length)c.title=q.slice(0,38);c.messages.push({role:"user",content:q});addMessage("user",q);saveChats();let bubble=addMessage("assistant","Đang kết nối Lava AI…");try{let res=await fetch(cfg.url.replace(/\/$/,"")+"/chat/completions",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+cfg.key},body:JSON.stringify({model:cfg.model,messages:c.messages,stream:false})});let data=await res.json();if(!res.ok)throw Error(data.error?.message||("HTTP "+res.status));let ans=data.choices?.[0]?.message?.content;if(typeof ans!=="string")throw Error("API trả về định dạng không nhận diện được");bubble.textContent=ans;c.messages.push({role:"assistant",content:ans});saveChats();}catch(e){bubble.textContent="Lỗi kết nối: "+e.message+"\nKiểm tra API URL, key và server.";bubble.classList.add("error");}}
$("sendBtn").onclick=send;$("prompt").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}});
$("menuBtn").onclick=()=>$("sidebar").classList.toggle("hidden");$("newChat").onclick=()=>{active=makeChat();$("sidebar").classList.add("hidden");renderMessages();};
$("settingsBtn").onclick=()=>{$("apiUrl").value=cfg.url;$("apiKey").value=cfg.key;$("model").value=cfg.model;$("settings").showModal();};
$("settingsForm").addEventListener("submit",e=>{if(e.submitter?.value==="save"){cfg.url=$("apiUrl").value.trim()||defaults.url;cfg.key=$("apiKey").value.trim();cfg.model=$("model").value.trim()||"auto";saveCfg();}});
document.querySelectorAll("[data-prompt]").forEach(b=>b.onclick=()=>{$("prompt").value=b.dataset.prompt;send();});
saveCfg();renderChatList();renderMessages();
