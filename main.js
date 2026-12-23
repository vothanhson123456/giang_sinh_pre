/* ================= CHỈNH NỘI DUNG Ở ĐÂY ================= */
const CONFIG = {
  password: "2512",
  // Đặt 2 file nhạc cùng thư mục. Nếu thiếu file sẽ tự phát giai điệu Silent Night.
  musicTree: "cho_anh_chut.mp3",
  musicLetter: "p1.mp3",
  cardTitle: "Chào idol tỉ phú tương lai",
  wish: "Chúc idol luôn vui vẻ, mạnh khỏe và gặp thật nhiều may mắn.\nMong mọi dự định đều thuận lợi, thành công đến thật gần và mỗi ngày đều có thêm lý do để mỉm cười.\nGiữ mãi năng lượng tích cực và tỏa sáng theo cách riêng nhé! ✨",
  letter: [
    "Hi bà,",
    "Đầu tiên, cảm ơn bà rất nhiều vì đã đọc lá thư này.",
    "Tui có một điều muốn nói, nhưng không biết bắt đầu từ đâu.",
    "Bà đồng ý..."
  ],
  question: "Bà đồng ý làm người yêu tui nhaaaa 💕",
  noReplies: [
    "Bà vừa bảo gì cơ? 😳",
    "Bà suy nghĩ lại một chút nha 🥺",
    "Tui vẫn muốn nói điều chân thành này với bà.",
    "Cảm ơn bà đã đọc hết lá thư của tui 💗"
  ],
  gif: "https://i.pinimg.com/originals/dc/b9/6f/dcb96f174bb3e9615a4f7d5e9e161f14.gif",
  mainPhoto: "https://gpvinh.org/wp-content/uploads/2026/10/hinh-anh-cute-1.png",
  caption: "Đỉnh chưa m💚",
  photos: [
    ...[1,9,3,20,16,18,11,12,38,35,24].map(n => `https://cdn-media.sforum.vn/storage/app/media/ve-capybara-${n}.jpg`),
    "https://img.magnific.com/vector-mien-phi/minh-hoa-vector-phim-hoat-hinh-ma-ca-rong-dino-de-thuong-bieu-tuong-ky-nghi-dong-vat-bieu-tuong-vector-phang-biet-lap_138676-11365.jpg?semt=ais_hybrid&w=740&q=80",
    "https://media-public.canva.com/6LEAM/MAG8_W6LEAM/1/tl.png",
    "https://img.magnific.com/vector-cao-cap/hinh-minh-hoa-phim-hoat-hinh-vector-ve-bo-nhan-dan-rong-khung-long-dino-khai-niem-phang-biet-lap_917697-1452.jpg?semt=ais_hybrid&w=740&q=80",
    "https://cdnv2.tgdd.vn/mwg-static/common/News/1576535/31%20%281%29.jpg",
    "https://gpvinh.org/wp-content/uploads/2026/10/hinh-anh-cute-6.png",
    "https://i.pinimg.com/originals/37/fc/83/37fc831ba4b6ef503e84a0f643dcc51c.jpg",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRt0RLpsA5rAfAX5HjoR3s4kJp-q2RalM8gBjV2gUvzDEAc-kaOvR2jRgo&s=10",
    "https://4gvietnamobile.net/wp-content/uploads/2022/03/anh-avatar-cute-7.jpeg",
    "https://gpvinh.org/wp-content/uploads/2026/10/hinh-anh-cute-5.png"
  ]
};
/* ======================================================== */

const $ = id => document.getElementById(id);
const rnd = Math.random, TAU = Math.PI * 2;
const clamp = (v,a=0,b=1) => Math.max(a, Math.min(b, v));
let scene = "lock";

/* ---------- Hẹn giờ: tự huỷ khi đổi màn ---------- */
let timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

function show(name) {
  clearTimers();
  scene = name;
  for (const id of ["lock","tree","story","memory"]) $(id).hidden = id !== name;
  $("code").hidden = name !== "tree";
  if (name !== "tree") stopCamera();
  if (name !== "memory") $("memory").innerHTML = "";
  setTrack(name === "story" || name === "memory" ? CONFIG.musicLetter : CONFIG.musicTree);
  wake();
}

/* ---------- Nhận diện máy yếu ---------- */
let lite = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 ||
           navigator.connection?.saveData || matchMedia("(prefers-reduced-motion: reduce)").matches;
function applyLite(value) {
  lite = !!value;
  document.documentElement.classList.toggle("lite", lite);
  $("liteBtn").textContent = lite ? "⚡ Nhẹ" : "✨ Đẹp";
  resize();
}
$("liteBtn").onclick = () => { manual = true; applyLite(!lite); };
let manual = false, slow = 0;

/* ---------- Canvas: tuyết + cây thông, chung 1 vòng lặp ---------- */
const cv = $("cv"), c = cv.getContext("2d");
let W = 0, H = 0, flakes = [], raf = 0, last = 0, t0 = 0;
let rotY = 0, rotX = .22, vel = 0, zoom = 1;

const COLORS = ["#19e879","#0fae5c","#8bffc0","#fff2a6","#ff8fc8"];
const TH = 3.2, TR = 1.25;
function makeTree(count) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const garland = i % 5 === 0;
    const u = Math.pow(rnd(), .85);
    const a = garland ? u * TAU * 4.5 + (i % 3) * TAU / 3 : rnd() * TAU;
    const tier = .84 + .16 * Math.abs(Math.sin(u * Math.PI * 7.5));
    const r = (1-u) * TR * (garland ? 1.08 : tier * (.55 + .45 * Math.sqrt(rnd())));
    const k = rnd();
    list.push({
      x: Math.cos(a)*r, y: u*TH, z: Math.sin(a)*r,
      ci: garland ? 3 : k < .5 ? 0 : k < .8 ? 1 : k < .96 ? 2 : 4,
      s: 1 + rnd()*1.7, ph: rnd()*TAU,
      // vị trí bay tới lúc mở màn
      ox: (rnd()-.5)*7, oy: rnd()*5 - 1, oz: (rnd()-.5)*7
    });
  }
  return list.sort((p,q) => p.ci - q.ci); // cùng màu vẽ liền nhau cho nhanh
}
let tree = [];

/* Vẽ sẵn quầng sáng 1 lần, không dùng shadowBlur */
function glow(color) {
  const s = document.createElement("canvas"); s.width = s.height = 64;
  const g = s.getContext("2d"), gr = g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0, "#fff"); gr.addColorStop(.2, color); gr.addColorStop(1, "transparent");
  g.fillStyle = gr; g.fillRect(0,0,64,64);
  return s;
}
const gold = glow("rgba(255,215,90,.8)"), violet = glow("rgba(175,70,255,.35)");

function resize() {
  const dpr = lite ? 1 : Math.min(devicePixelRatio || 1, 1.5);
  W = innerWidth; H = innerHeight;
  cv.width = W*dpr; cv.height = H*dpr;
  c.setTransform(dpr,0,0,dpr,0,0);
  flakes = Array.from({length: Math.min(lite ? 55 : 160, W*H/7000 | 0)}, () =>
    ({x: rnd()*W, y: rnd()*H, r: rnd()*2+.6, v: rnd()*35+18, p: rnd()*TAU}));
  tree = makeTree(lite ? 1800 : 4500);
  wake();
}
addEventListener("resize", resize);

let fireworks = [], nextFw = 0;
function burst() {
  const x = W*(.1 + rnd()*.8), y = H*(.12 + rnd()*.35), n = lite ? 22 : 48;
  const color = COLORS[rnd()*COLORS.length | 0];
  for (let i = 0; i < n; i++) {
    const a = i/n*TAU, v = 50 + rnd()*110;
    fireworks.push({x, y, vx: Math.cos(a)*v, vy: Math.sin(a)*v, life: 1.4, color});
  }
}

let cy = 1, sy = 0, cx = 1, sx = 0, focal = 1;
function project(x, y, z) {
  const x1 = x*cy + z*sy, z1 = -x*sy + z*cy, y1 = y - TH/2;
  const y2 = y1*cx - z1*sx, z2 = y1*sx + z1*cx;
  const p = focal / (6 + z2);
  return [W/2 + x1*p, H*.52 - y2*p, p];
}

function drawTree(now, dt) {
  const t = now/1000, age = (now - t0)/1000;
  const intro = clamp(age/3.5), ease = 1 - Math.pow(1-intro, 3);
  rotY += vel + (pointers.size ? 0 : dt*.18); vel *= .92;
  cy = Math.cos(rotY); sy = Math.sin(rotY); cx = Math.cos(rotX); sx = Math.sin(rotX);
  focal = Math.min(H*1.3, W*2) * zoom;

  c.globalCompositeOperation = "lighter";
  const mid = project(0, TH*.4, 0), gs = mid[2]*3.8;
  c.globalAlpha = .55*ease;
  c.drawImage(violet, mid[0]-gs/2, mid[1]-gs/2, gs, gs);

  // vòng tròn dưới gốc
  c.lineWidth = 1.2; c.strokeStyle = "#c9a0ff";
  for (const r of [1.7, 2.2]) {
    c.globalAlpha = .55*ease; c.beginPath();
    for (let i = 0; i <= 48; i++) {
      const [px,py] = project(Math.cos(i/48*TAU)*r*ease, 0, Math.sin(i/48*TAU)*r*ease);
      i ? c.lineTo(px,py) : c.moveTo(px,py);
    }
    c.stroke();
  }

  let color = -1;
  const size = clamp(H/700, .7, 1.3) * Math.sqrt(zoom) * (lite ? 1.35 : 1);
  for (let i = 0; i < tree.length; i++) {
    const q = tree[i], e = ease, k = 1-e;
    if (q.ci !== color) { color = q.ci; c.fillStyle = COLORS[color]; }
    const [px,py] = project(q.ox*k + q.x*e, q.oy*k + q.y*e, q.oz*k + q.z*e);
    c.globalAlpha = .6 + .4*Math.sin(t*3 + q.ph);
    const s = q.s*size;
    c.fillRect(px - s/2, py - s/2, s, s);
  }

  // đèn vàng trang trí
  const lamps = lite ? 24 : 60;
  for (let i = 0; i < lamps; i++) {
    const u = i/lamps, a = u*TAU*6, r = (1-u)*TR*1.08;
    const [px,py] = project(Math.cos(a)*r, u*TH*.93 + .08, Math.sin(a)*r);
    const s = 13 + 6*Math.sin(t*3 + i);
    c.globalAlpha = ease*.9;
    c.drawImage(gold, px - s/2, py - s/2, s, s);
  }

  // ngôi sao trên đỉnh
  const top = project(0, TH+.1, 0), ss = top[2]*.8*(1 + .08*Math.sin(t*3));
  c.globalAlpha = ease;
  c.drawImage(gold, top[0]-ss/2, top[1]-ss/2, ss, ss);

  // hộp quà
  c.globalCompositeOperation = "source-over";
  c.font = `${Math.round(clamp(H/28, 18, 32)*zoom)}px sans-serif`;
  c.textAlign = "center"; c.fillText("🎁 🎁 🎁", W/2, project(0, -.12, 0)[1]);

  if (age > 2.5 && now > nextFw) { burst(); nextFw = now + (lite ? 2600 : 1300); }
}

function frame(now) {
  raf = 0;
  if (document.hidden) return;
  // Giới hạn 30 khung hình/giây khi ở chế độ nhẹ hoặc không xem cây
  const gap = lite || scene !== "tree" ? 33 : 16;
  if (now - last < gap - 3) { wake(); return; }
  const dt = Math.min(.05, (now - last)/1000);
  // Máy đuối (dưới ~38 fps kéo dài) thì tự chuyển sang chế độ nhẹ
  if (!lite && !manual && scene === "tree" && last) {
    slow = now - last > 26 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 60) applyLite(true);
  }
  last = now;
  c.globalCompositeOperation = "source-over";
  c.globalAlpha = 1;
  c.clearRect(0,0,W,H);
  c.fillStyle = "#e8f4ff"; c.beginPath();
  for (const f of flakes) {
    f.y += f.v*dt; f.p += dt; f.x += Math.sin(f.p)*.3;
    if (f.y > H) { f.y = -4; f.x = rnd()*W; }
    c.moveTo(f.x + f.r, f.y); c.arc(f.x, f.y, f.r, 0, TAU);
  }
  c.fill();
  if (scene === "tree") drawTree(now, dt);
  fireworks = fireworks.filter(p => (p.life -= dt) > 0);
  for (const p of fireworks) {
    p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 60*dt;
    c.globalAlpha = Math.min(1, p.life); c.fillStyle = p.color;
    c.fillRect(p.x, p.y, 2.5, 2.5);
  }
  wake();
}
function wake() { if (!raf) raf = requestAnimationFrame(frame); }
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { stopCamera(); audio.pause(); synthStop(); }
  else { last = 0; wake(); if (musicOn) playMusic(); }
});

/* ---------- Xoay / zoom bằng tay, chuột ---------- */
const pointers = new Map();
let pinch = 0;
cv.onpointerdown = e => { pointers.set(e.pointerId, e); cv.setPointerCapture(e.pointerId); };
cv.onpointermove = e => {
  const prev = pointers.get(e.pointerId);
  if (!prev || scene !== "tree") return;
  pointers.set(e.pointerId, e);
  if (pointers.size === 2) {
    const [a,b] = [...pointers.values()], d = Math.hypot(a.clientX-b.clientX, a.clientY-b.clientY);
    if (pinch) zoom = clamp(zoom*d/pinch, .6, 2.2);
    pinch = d;
  } else {
    vel = (e.clientX - prev.clientX)*.004;
    rotX = clamp(rotX + (e.clientY - prev.clientY)*.005, -.35, 1);
  }
};
cv.onpointerup = cv.onpointercancel = e => { pointers.delete(e.pointerId); pinch = 0; };
cv.addEventListener("wheel", e => { zoom = clamp(zoom*(e.deltaY < 0 ? 1.08 : .92), .6, 2.2); }, {passive:true});
const replay = () => { t0 = performance.now(); fireworks = []; zoom = 1; };
cv.ondblclick = $("replay").onclick = replay;

/* ---------- Nhạc ---------- */
const audio = $("audio");
let musicOn = false, userOff = false, track = CONFIG.musicTree, actx = null, synthTimer = 0;
const broken = new Set();

const NOTES = "G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:3";
function synthStart() {
  if (actx) return;
  actx = new (window.AudioContext || window.webkitAudioContext)();
  const loop = () => {
    let t = actx.currentTime + .05;
    for (const note of NOTES.split(" ")) {
      const [name, beats] = note.split(":");
      const midi = 12*(+name[1] + 1) + {C:0,D:2,E:4,F:5,G:7,A:9,B:11}[name[0]];
      const d = beats*60/70, o = actx.createOscillator(), g = actx.createGain();
      o.type = "triangle"; o.frequency.value = 440*2**((midi-69)/12);
      g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(.12, t+.03);
      g.gain.exponentialRampToValueAtTime(.0001, t+d*.95);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t+d);
      t += d;
    }
    synthTimer = setTimeout(loop, (t - actx.currentTime)*1000 + 800);
  };
  loop();
}
function synthStop() { clearTimeout(synthTimer); actx?.close(); actx = null; }

function playMusic() {
  if (broken.has(track)) return synthStart();
  synthStop();
  if (audio.getAttribute("src") !== track) audio.src = track;
  audio.play().catch(err => {
    if (err.name === "NotSupportedError") { broken.add(track); if (musicOn) synthStart(); }
  });
}
function setTrack(src) { if (src !== track) { track = src; if (musicOn) playMusic(); } }
function setMusic(on) {
  musicOn = on;
  $("musicBtn").textContent = on ? "❚❚ Nhạc" : "▶ Nhạc";
  if (on) playMusic(); else { audio.pause(); synthStop(); }
}
$("musicBtn").onclick = () => { userOff = musicOn; setMusic(!musicOn); };

/* ---------- Màn khoá ---------- */
let input = "";
$("pad").innerHTML = [1,2,3,4,5,6,7,8,9,0,"⌫"].map(k => `<button data-k="${k}">${k}</button>`).join("");
const renderDots = () => [...$("dots").children].forEach((d,i) => d.classList.toggle("on", i < input.length));
function press(k) {
  if (scene !== "lock") return;
  if (!musicOn && !userOff) setMusic(true); // trình duyệt chỉ cho phát nhạc sau khi chạm
  if (k === "⌫") input = input.slice(0,-1);
  else if (input.length < CONFIG.password.length) input += k;
  else return;
  renderDots();
  if (input.length < CONFIG.password.length) return;
  later(() => {
    if (input === CONFIG.password) { show("tree"); replay(); }
    else {
      $("lockBox").classList.add("wrong");
      later(() => { $("lockBox").classList.remove("wrong"); input = ""; renderDots(); }, 500);
    }
  }, 180);
}
$("pad").onclick = e => e.target.dataset.k && press(e.target.dataset.k);
addEventListener("keydown", e => {
  if (/^\d$/.test(e.key)) press(e.key); else if (e.key === "Backspace") press("⌫");
});
$("relock").onclick = () => { input = ""; renderDots(); show("lock"); };

/* ---------- Thiệp chúc -> lá thư -> câu hỏi ---------- */
function card(theme, html) {
  $("story").innerHTML = `<div class="card ${theme}">${html}</div>`;
  return $("story").firstChild;
}

function wishScene() {
  show("story");
  const el = card("green", `<h2></h2><p></p><div class="row"><button>Còn một lá thư nữa 💌</button></div>`);
  el.querySelector("h2").textContent = CONFIG.cardTitle;
  const p = el.querySelector("p"), chars = [...CONFIG.wish];
  let i = 0;
  const type = () => { p.textContent = chars.slice(0, ++i).join(""); if (i < chars.length) later(type, 35); };
  type();
  p.onclick = () => { i = chars.length; p.textContent = CONFIG.wish; };
  el.querySelector("button").onclick = envelopeScene;
}

function envelopeScene() {
  clearTimers();
  const el = card("pink", `<h2>Gửi cậu</h2><p>Bạn có một tin nhắn quan trọng đang chờ được mở.</p><button class="envelope" aria-label="Mở thư">💌</button><p class="note">Chạm vào phong thư để xem</p>`);
  el.querySelector("button").onclick = () => letterLine(0);
}

function letterLine(i) {
  clearTimers();
  if (i >= CONFIG.letter.length) return questionScene();
  const el = card("pink", `<p></p><p class="note">Chạm để đọc tiếp</p>`);
  el.querySelector("p").textContent = CONFIG.letter[i];
  el.onclick = () => letterLine(i+1);
  later(() => letterLine(i+1), 3000);
}

function questionScene() {
  const el = card("pink", `<img alt=""><h2>Bà đồng ý...</h2><p></p><div class="row"><button id="yes">Đồng ý 💗</button><button id="no">Không 🙈</button></div>`);
  const img = el.querySelector("img"), p = el.querySelector("p");
  img.onerror = () => img.remove(); img.src = CONFIG.gif;
  p.textContent = CONFIG.question;
  $("yes").onclick = () => replyScene(true);
  $("no").onclick = () => {
    $("no").disabled = true;
    let i = 0;
    const next = () => {
      if (i < CONFIG.noReplies.length) { p.textContent = CONFIG.noReplies[i++]; later(next, 3000); }
      else replyScene(false);
    };
    next();
  };
}

function replyScene(yes) {
  clearTimers(); if (yes) { burst(); burst(); }
  const el = card("pink", `<p>${yes ? "Tui biết mà! Viết lời nhắn của bà vào đây:" : "Dù câu trả lời thế nào, cảm ơn bà đã đọc nhé. Muốn nhắn gì thì viết vào đây:"}</p>
    <textarea rows="4" maxlength="500" placeholder="Nhập lời nhắn của bạn..."></textarea>
    <div class="row"><button id="send">Gửi cậu</button><button id="skip">Xem quà 🎁</button></div>
    <p class="note" role="status"></p>`);
  const box = el.querySelector("textarea"), status = el.querySelector("[role=status]");
  // Trang không có máy chủ: mở bảng chia sẻ (Zalo, Messenger...) để lời nhắn đến được tay người gửi
  $("send").onclick = async () => {
    const text = box.value.trim();
    if (!text) { status.textContent = "Vui lòng nhập lời nhắn của bạn!"; return; }
    try {
      if (navigator.share) {
        await navigator.share({text});
        status.textContent = "Nhớ bấm gửi trong app vừa chọn nha 💕";
      } else {
        await navigator.clipboard.writeText(text);
        status.textContent = "Đã chép lời nhắn. Dán vào Zalo/Messenger gửi cho tui nha 💕";
      }
    } catch (err) {
      if (err.name !== "AbortError") { box.select(); status.textContent = "Bà sao chép lời nhắn rồi gửi cho tui nha."; }
    }
  };
  $("skip").onclick = heartScene;
}
$("next").onclick = wishScene;

/* ---------- Trái tim ảnh ---------- */
function photo(src, size) {
  const img = new Image();
  img.className = "tile"; img.alt = ""; img.decoding = "async";
  img.style.width = img.style.height = size + "px";
  img.onerror = () => img.style.visibility = "hidden";
  img.src = src;
  return img;
}
function heartPoints(n) { // chia đều theo chiều dài đường cong
  const pts = []; let total = 0, prev;
  for (let i = 0; i <= 600; i++) {
    const t = i/600*TAU;
    const x = 16*Math.sin(t)**3/17;
    const y = -(13*Math.cos(t) - 5*Math.cos(2*t) - 2*Math.cos(3*t) - Math.cos(4*t))/17;
    if (prev) total += Math.hypot(x-prev.x, y-prev.y);
    prev = {x, y, len: total}; pts.push(prev);
  }
  return Array.from({length:n}, (_,i) => pts.find(p => p.len >= total*i/n));
}
function heartScene() {
  show("memory");
  const box = $("memory");
  const list = CONFIG.photos.slice(0, lite ? 14 : CONFIG.photos.length);
  const R = Math.min(innerWidth*.43, innerHeight*.36);
  const size = Math.round(Math.min(92, R*6/list.length*.95));
  const points = heartPoints(list.length);
  const tiles = list.map(src => {
    const img = photo(src, size);
    img.style.transform = `translate(-50%,-50%) translate(${(rnd()-.5)*innerWidth}px,${(rnd()-.5)*innerHeight}px) scale(.3)`;
    box.append(img); return img;
  });
  const center = photo(CONFIG.mainPhoto, Math.round(R*.68));
  box.append(center);
  later(() => {
    tiles.forEach((img,i) => {
      img.style.opacity = 1;
      img.style.transform = `translate(-50%,-50%) translate(${points[i].x*R}px,${points[i].y*R}px)`;
    });
    center.style.opacity = 1; center.style.transform = "translate(-50%,-50%)";
  }, 80);
  later(() => {
    const hero = document.createElement("div");
    hero.id = "hero";
    hero.innerHTML = `<img alt="Ảnh chính"><p></p><div style="display:flex;gap:10px"><button>Xem lại thư</button><button>Về cây thông 🎄</button></div>`;
    const img = hero.querySelector("img");
    img.onerror = () => img.remove(); img.src = CONFIG.mainPhoto;
    hero.querySelector("p").textContent = CONFIG.caption;
    const [again, home] = hero.querySelectorAll("button");
    again.onclick = () => { show("story"); envelopeScene(); };
    home.onclick = () => { show("tree"); replay(); };
    box.append(hero); burst();
  }, 4200);
}

/* ---------- Camera điều khiển bằng tay (chỉ tải thư viện khi bấm) ---------- */
let stream = null, hands = null, camTimer = 0, camRun = 0, lastPalm = null;
const MP = "https://cdn.jsdelivr.net/npm/@mediapipe/hands/";
function loadHands() {
  if (window.Hands) return Promise.resolve();
  return new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = MP + "hands.js"; s.crossOrigin = "anonymous";
    s.onload = ok; s.onerror = () => { s.remove(); fail(new Error("Không tải được thư viện, kiểm tra mạng.")); };
    document.head.append(s);
  });
}
function onHand(res) {
  const m = res.multiHandLandmarks?.[0];
  if (!m || !stream) { lastPalm = null; return; }
  const dist = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
  const open = [[8,5],[12,9],[16,13],[20,17]].filter(([tip,base]) => dist(m[tip],m[0]) > dist(m[base],m[0])*1.18).length;
  const palm = m[9];
  if (open <= 1) { vel = 0; lastPalm = null; return; } // nắm tay: dừng
  if (lastPalm) vel = -(palm.x - lastPalm.x)*.6;
  zoom += (clamp(dist(m[5],m[17])/.22, .72, 1.8) - zoom)*.2;
  lastPalm = {x: palm.x};
}
function stopCamera() {
  camRun++; clearTimeout(camTimer);
  stream?.getTracks().forEach(t => t.stop()); stream = null;
  try { hands?.close(); } catch {}
  hands = null; lastPalm = null;
  $("video").srcObject = null; $("video").hidden = true;
  $("camStatus").textContent = ""; $("camBtn").textContent = "📷 Bật camera";
}
async function startCamera() {
  stopCamera();
  const run = camRun, status = $("camStatus");
  status.textContent = "Đang mở camera…";
  try {
    const s = await navigator.mediaDevices.getUserMedia({video:{facingMode:"user", width:{ideal:320}, height:{ideal:240}}});
    if (run !== camRun) return s.getTracks().forEach(t => t.stop());
    stream = s;
    $("camBtn").textContent = "Tắt camera";
    const v = $("video"); v.srcObject = s; v.hidden = false; await v.play();
    await loadHands();
    if (run !== camRun) return;
    hands = new Hands({locateFile: f => MP + f});
    hands.setOptions({maxNumHands:1, modelComplexity:0, minDetectionConfidence:.6, minTrackingConfidence:.6});
    hands.onResults(onHand);
    status.textContent = "Di chuyển tay để xoay";
    const tick = async () => {
      if (run !== camRun) return;
      try { await hands.send({image: v}); } catch {}
      if (run === camRun) camTimer = setTimeout(tick, lite ? 140 : 70);
    };
    tick();
  } catch (err) {
    if (run !== camRun) return;
    stopCamera();
    status.textContent = err.name === "NotAllowedError" ? "Bạn chưa cấp quyền camera." : "Không bật được camera.";
  }
}
$("camBtn").onclick = () => stream ? stopCamera() : startCamera();

/* ---------- Khởi động ---------- */
const snippet = ["const tree = new Tree();","for (let i = 0; i < n; i++) spark(i);","love.send('Gửi cậu');","requestAnimationFrame(frame);","if (answer === 'yes') smile++;","snow.fall(speed);"];
document.querySelectorAll("#code pre").forEach(pre => {
  const text = Array.from({length:60}, () => snippet[rnd()*snippet.length | 0]).join("\n") + "\n";
  pre.textContent = text + text;
});
$("lockPhoto").onerror = e => e.target.style.visibility = "hidden";
$("lockPhoto").src = CONFIG.mainPhoto;
applyLite(lite);
