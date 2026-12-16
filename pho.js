(()=>{
const menu=document.querySelector('#menu'),links=document.querySelector('#links'),zoom=document.querySelector('#zoom')
function toggle(open){links.hidden=!open;menu.ariaExpanded=String(open);menu.textContent=open?'Đóng ×':'Menu ☰'}
menu.onclick=()=>toggle(links.hidden)
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
document.querySelectorAll('.photo').forEach(b=>b.onclick=()=>{zoom.querySelector('img').src=b.querySelector('img').src;zoom.querySelector('img').alt=b.querySelector('img').alt;zoom.showModal()})
zoom.onclick=()=>zoom.close()
const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('shown')}))
document.querySelectorAll('.scene,.gate').forEach(x=>{x.classList.add('reveal');io.observe(x)})
const m=document.querySelector('[data-mark]')
if(m)m.onclick=()=>{const marks=new Set(JSON.parse(sessionStorage.getItem('stamps')||'[]'));marks.add(+m.dataset.mark);sessionStorage.setItem('stamps',JSON.stringify([...marks]))}
if(document.querySelector('main'))addEventListener('scroll',()=>{document.querySelector('nav').classList.toggle('tight',scrollY>40);document.querySelector('.lead').style.setProperty('--move',Math.min(scrollY*.09,65)+'px')})
})()
