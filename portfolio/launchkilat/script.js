// Contoh hitung mundur (demo): 3 jam dari saat halaman dibuka
const end=Date.now()+3*3600*1000-1000,p=n=>String(n).padStart(2,'0');
const h=document.getElementById('h'),m=document.getElementById('m'),s=document.getElementById('s');
function tick(){const d=Math.max(0,Math.floor((end-Date.now())/1000));h.textContent=p(Math.floor(d/3600));m.textContent=p(Math.floor(d%3600/60));s.textContent=p(d%60)}
tick();setInterval(tick,1000);
