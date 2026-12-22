const canvas = document.getElementById("portrait");
const ctx = canvas.getContext("2d", { alpha: false });
const img = new Image();
img.src = "assets/her-photo.jpg";

const words = [
  "I love you", "Madam Garuu", "nee navvu", "always", "నువ్వే", "ప్రేమ",
  "my favourite", "చిన్న నవ్వు", "forever", "నీతోనే", "beautiful soul",
  "నువ్వు", "♡", "one in a million", "మధుర జ్ఞాపకం", "my happiness"
];
let w = 0, h = 0, frame = 0, pixels = null, imageCanvas = null, imageCtx = null;

function resize() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  w = Math.max(1, Math.floor(rect.width * dpr));
  h = Math.max(1, Math.floor(rect.height * dpr));
  canvas.width = w; canvas.height = h;
  if (img.complete && img.naturalWidth) prepare();
}
function prepare() {
  imageCanvas = document.createElement("canvas");
  imageCanvas.width = w; imageCanvas.height = h;
  imageCtx = imageCanvas.getContext("2d", { willReadFrequently: true });
  const scale = Math.min(w / img.width, h / img.height);
  const dw = img.width * scale, dh = img.height * scale;
  imageCtx.fillStyle = "#07070a";
  imageCtx.fillRect(0,0,w,h);
  imageCtx.filter = "grayscale(1) contrast(1.18) brightness(.92)";
  imageCtx.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh);
  imageCtx.filter = "none";
  pixels = imageCtx.getImageData(0,0,w,h).data;
}
function draw() {
  if (!pixels) { requestAnimationFrame(draw); return; }
  ctx.fillStyle = "#050509"; ctx.fillRect(0,0,w,h);
  const cell = Math.max(8, Math.floor(w/47));
  const fontSize = Math.max(7, Math.floor(cell*.72));
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  let idx = 0;
  for (let y = cell/2; y < h; y += cell) {
    for (let x = cell/2; x < w; x += cell*.9) {
      const p = (Math.floor(y)*w + Math.floor(x))*4;
      const lum = (pixels[p]*.24 + pixels[p+1]*.66 + pixels[p+2]*.1)/255;
      const word = words[(idx + Math.floor(frame/24)) % words.length];
      const wave = .75 + .25*Math.sin(frame*.035 + x*.012 + y*.009);
      const alpha = Math.max(.12, Math.min(.95, (1-lum)*.92 + .12))*wave;
      const tint = Math.round(175 + lum*70);
      ctx.fillStyle = `rgba(${tint},${Math.round(145+lum*35)},${Math.round(190+lum*55)},${alpha})`;
      ctx.font = `${fontSize}px Georgia`;
      if (lum < .88) ctx.fillText(word, x, y);
      idx++;
    }
  }
  // Soft moving scan band, like the reference reel.
  const bandY = (frame*1.5)%(h+90)-45;
  const grad = ctx.createLinearGradient(0,bandY-35,0,bandY+35);
  grad.addColorStop(0,"rgba(255,255,255,0)");
  grad.addColorStop(.5,"rgba(255,220,245,.10)");
  grad.addColorStop(1,"rgba(255,255,255,0)");
  ctx.fillStyle=grad;ctx.fillRect(0,bandY-35,w,70);
  frame++; requestAnimationFrame(draw);
}
img.onload = () => { resize(); draw(); };
window.addEventListener("resize", resize);

const audio = document.getElementById("song");
const fileInput = document.getElementById("songFile");
const soundBtn = document.getElementById("soundBtn");
fileInput.addEventListener("change", () => {
  const file = fileInput.files && fileInput.files[0];
  if (!file) return;
  audio.src = URL.createObjectURL(file);
  audio.play().then(()=>soundBtn.textContent="♫ Song playing · loop on")
    .catch(()=>soundBtn.textContent="Tap to play song");
});
soundBtn.addEventListener("click", async () => {
  if (!audio.src) { fileInput.click(); return; }
  if (audio.paused) {
    try { await audio.play(); soundBtn.textContent="♫ Song playing · loop on"; }
    catch { soundBtn.textContent="Tap again to play"; }
  } else { audio.pause(); soundBtn.textContent="♫ Play our song"; }
});
