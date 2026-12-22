const canvas = document.getElementById("portrait");
const ctx = canvas.getContext("2d");
const img = new Image();
img.src = "assets/her-photo.jpg";

const words = [
  "I LOVE YOU", "MADAM GARUU", "FOREVER", "MY HAPPINESS", "♡",
  "BEAUTIFUL", "ALWAYS", "నువ్వే", "ప్రేమ", "నీతోనే", "MY FAVOURITE",
  "చిన్న నవ్వు", "YOU & ME", "SPECIAL", "MY WORLD", "LOVE"
];

let W=0,H=0,frame=0,photoCanvas,photoCtx,photoPixels,ready=false;

function resize(){
  const r=canvas.getBoundingClientRect();
  const dpr=Math.min(window.devicePixelRatio||1,2);
  W=Math.max(1,Math.round(r.width*dpr));
  H=Math.max(1,Math.round(r.height*dpr));
  canvas.width=W; canvas.height=H;
  if(img.complete && img.naturalWidth) preparePhoto();
}

function preparePhoto(){
  photoCanvas=document.createElement("canvas");
  photoCanvas.width=W; photoCanvas.height=H;
  photoCtx=photoCanvas.getContext("2d",{willReadFrequently:true});
  photoCtx.fillStyle="#08070b";
  photoCtx.fillRect(0,0,W,H);

  // Fill the portrait frame while preserving the whole photo as much as possible.
  const scale=Math.max(W/img.width,H/img.height);
  const dw=img.width*scale, dh=img.height*scale;
  photoCtx.filter="saturate(.88) contrast(1.12) brightness(1.04)";
  photoCtx.drawImage(img,(W-dw)/2,(H-dh)/2,dw,dh);
  photoCtx.filter="none";
  photoPixels=photoCtx.getImageData(0,0,W,H).data;
  ready=true;
}

function draw(){
  requestAnimationFrame(draw);
  if(!ready) return;

  // Keep the actual photograph clearly visible beneath the word mosaic.
  ctx.clearRect(0,0,W,H);
  ctx.globalAlpha=.82;
  ctx.drawImage(photoCanvas,0,0);
  ctx.globalAlpha=1;

  const cell=Math.max(13,Math.round(W/30));
  const fontSize=Math.max(10,Math.round(cell*.56));
  ctx.textAlign="center";
  ctx.textBaseline="middle";

  let n=0;
  for(let y=cell*.55;y<H;y+=cell){
    for(let x=cell*.55;x<W;x+=cell*.88){
      const k=(Math.min(H-1,Math.floor(y))*W+Math.min(W-1,Math.floor(x)))*4;
      const p=photoPixels;
      const lum=(p[k]*.25+p[k+1]*.62+p[k+2]*.13)/255;
      const word=words[(n+Math.floor(frame/34))%words.length];
      const bright=Math.max(.48,Math.min(.95,.66+(1-lum)*.25));
      const pink=(n%4===0);
      ctx.fillStyle=pink
        ? `rgba(255,142,202,${bright})`
        : `rgba(255,245,252,${bright})`;
      ctx.font=`${n%7===0?"bold ":""}${fontSize}px Georgia`;
      // More text in darker areas, fewer words over bright facial details.
      if(lum<.78 || n%4===0) ctx.fillText(word,x,y);
      n++;
    }
  }

  // Gentle highlight sweep, never dark enough to hide the face.
  const band=(frame*1.15)%(H+100)-50;
  const g=ctx.createLinearGradient(0,band-35,0,band+35);
  g.addColorStop(0,"rgba(255,190,225,0)");
  g.addColorStop(.5,"rgba(255,210,240,.10)");
  g.addColorStop(1,"rgba(255,190,225,0)");
  ctx.fillStyle=g;ctx.fillRect(0,band-35,W,70);
  frame++;
}

img.onload=()=>{resize();};
img.onerror=()=>{
  const message="Photo not found. Check that assets/her-photo.jpg exists in GitHub.";
  ctx.fillStyle="#fff";ctx.font="16px Arial";ctx.textAlign="center";
  ctx.fillText(message,20,canvas.height/2,canvas.width-40);
};
window.addEventListener("resize",resize);

const audio=document.getElementById("song");
const fileInput=document.getElementById("songFile");
const soundBtn=document.getElementById("soundBtn");
fileInput.addEventListener("change",()=>{
  const file=fileInput.files&&fileInput.files[0];
  if(!file)return;
  audio.src=URL.createObjectURL(file);
  audio.play().then(()=>soundBtn.textContent="♫ Song playing · loop on")
    .catch(()=>soundBtn.textContent="Tap to play song");
});
soundBtn.addEventListener("click",async()=>{
  if(!audio.src){fileInput.click();return;}
  if(audio.paused){
    try{await audio.play();soundBtn.textContent="♫ Song playing · loop on";}
    catch{soundBtn.textContent="Tap again to play";}
  }else{audio.pause();soundBtn.textContent="♫ Play our song";}
});
