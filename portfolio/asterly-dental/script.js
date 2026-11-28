const btn=document.querySelector('.menu-btn'),nav=document.getElementById('nav');
btn.addEventListener('click',()=>{const o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o)});
nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');btn.setAttribute('aria-expanded','false')}});
const f=document.getElementById('form'),m=document.getElementById('msg');
f.addEventListener('submit',e=>{e.preventDefault();let ok=true;
 f.querySelectorAll('[required]').forEach(i=>{const bad=!i.value.trim()||(i.type==='email'&&!/^\S+@\S+\.\S+$/.test(i.value));i.setAttribute('aria-invalid',bad);if(bad)ok=false});
 m.className='form-msg'+(ok?'':' err');
 m.textContent=ok?'Thanks! (Demo only — in a real site this would confirm your slot.)':'Please complete the highlighted fields.';
});
