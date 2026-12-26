const panels = [...document.querySelectorAll('#dashboard,.detail')]
function renderMember(){
  const current = panels.find(panel=>'#'+panel.id===location.hash) || panels[0]
  for(const panel of panels) panel.hidden=panel!==current
  document.querySelector('#back').hidden=current===panels[0]
  for(const link of document.querySelectorAll('nav a')){
    const active=link.hash==='#'+current.id
    link.classList.toggle('active',active)
    if(active) link.setAttribute('aria-current','page')
    else link.removeAttribute('aria-current')
  }
  const name=document.querySelector('h1 span')
  name.textContent='RiffRider'
  try { name.textContent=sessionStorage.getItem('cj-preview-name')||name.textContent } catch {}
  window.scrollTo(0,0)
}
window.addEventListener('pageshow',renderMember)
window.addEventListener('hashchange',renderMember)
document.querySelector('#leave').onclick=()=>{
  try { sessionStorage.removeItem('cj-preview-name') } catch {}
}
renderMember()
