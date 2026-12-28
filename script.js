(() => {
const html=document.documentElement;
const btn=document.getElementById('themeToggle');
function setTheme(theme){html.dataset.theme=theme;btn.setAttribute('aria-label',theme==='dark'?'Switch to light theme':'Switch to dark theme');}
try{setTheme(localStorage.getItem('qi-theme-v2')||'light')}catch{setTheme('light')}
btn.addEventListener('click',()=>{const theme=html.dataset.theme==='dark'?'light':'dark';setTheme(theme);try{localStorage.setItem('qi-theme-v2',theme)}catch{}});
const tabs=[...document.querySelectorAll('.terminal-tab')];
function active(id){tabs.forEach(t=>{const match=t.dataset.section===id;t.classList.toggle('active',match);if(match)t.setAttribute('aria-current','location');else t.removeAttribute('aria-current')})}
tabs.forEach(tab=>tab.addEventListener('click',()=>active(tab.dataset.section)));
const sections=[...document.querySelectorAll('.terminal-section')];
let pending=false;
function updateNav(){pending=false;let current=sections[0];for(const s of sections){if(s.getBoundingClientRect().top<150)current=s}if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-16&&window.scrollY>0)current=sections.at(-1);active(current.id)}
window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(updateNav)}},{passive:true});
const email=window.USER_CONFIG?.email;
if(email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){const output=document.getElementById('email-output');const link=document.createElement('a');link.href='mailto:'+email;link.textContent='"'+email+'"';output.replaceChildren(link)}
updateNav();
})();
