const $ = selector => document.querySelector(selector)
const practice = $('#practice'), slider = $('#practice input')
let timer, audio, beat
$('.metro').onclick=()=>{
  slider.oninput()
  practice.showModal()
}
slider.oninput=()=>$('output').value=slider.value+' BPM'
$('.tempo button').onclick=()=>{slider.stepDown();slider.oninput()}
$('.tempo button:last-child').onclick=()=>{slider.stepUp();slider.oninput()}
function tick(){
  const osc=audio.createOscillator(), gain=audio.createGain(), now=audio.currentTime
  osc.frequency.value=beat===0?1150:780
  gain.gain.setValueAtTime(.18,now)
  gain.gain.exponentialRampToValueAtTime(.001,now+.05)
  osc.connect(gain).connect(audio.destination)
  osc.start(now)
  osc.stop(now+.055)
  $('#beats').innerHTML=[0,1,2,3].map(i=>i===beat?'<b>●</b>':'●').join(' ')
  beat=(beat+1)%4
  timer=setTimeout(tick,60000/slider.value)
}
function stop(){
  clearTimeout(timer)
  timer=null
  $('#beats').textContent='● ● ● ●'
  $('#play').textContent='Start click'
}
$('#play').onclick=()=>{
  if(timer) return stop()
  audio ||= new AudioContext()
  audio.resume()
  beat=0
  tick()
  $('#play').textContent='Stop click'
}
practice.onclose=stop
document.onvisibilitychange=()=>{if(document.hidden) stop()}
const viewer=$('#viewer')
const photos=[
  ['live','CJ playing his sunburst guitar under red lights'],
  ['horns','CJ throwing horns on stage'],
  ['funhouse','CJ with the band on stage'],
  ['pirate','Outdoor gig in pirate gear'],
  ['black','CJ down on one knee with a black guitar'],
  ['salute','CJ giving the camera the finger']
]
let index=0
function show(i){
  index=(i+photos.length)%photos.length
  $('#viewer img').src='photos/'+photos[index][0]+'.jpg'
  $('#viewer img').alt=photos[index][1]
  $('#viewer span').textContent=(index+1)+' / '+photos.length
  if(!viewer.open) viewer.showModal()
}
photos.forEach(([file,alt],i)=>{
  const button=document.createElement('button')
  button.innerHTML='<img loading="lazy" src="photos/'+file+'.jpg" alt="'+alt+'">'
  button.onclick=()=>show(i)
  $('#photos').append(button)
})
$('#viewer .row button').onclick=()=>show(index-1)
$('#viewer .row button:last-child').onclick=()=>show(index+1)
viewer.onkeydown=e=>{
  if(e.key==='ArrowLeft') show(index-1)
  if(e.key==='ArrowRight') show(index+1)
}
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.parentElement.close())
function navigate(){
  const cards=[...document.querySelectorAll('#cards a')]
  const active=cards.find(a=>a.hash===location.hash)
  const preview=$('#preview')
  preview.hidden=!active
  for(const card of cards) card.setAttribute('aria-expanded',String(card===active))
  if(active){
    preview.querySelector('h3').textContent=active.querySelector('.name').textContent
    preview.focus({preventScroll:true})
    preview.scrollIntoView({block:'nearest'})
  } else if(location.hash){
    document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash===(active?'#lessons':location.hash)))
}
window.onhashchange=navigate
navigate()

const access = $('#access')
function openAccess(join){
  $('#accessTitle').textContent=join?'Sign up':'Sign in'
  $('#switchMode').textContent=join?'Already a member? Sign in':'New here? Sign up'
  if(!access.open) access.showModal()
  $('#nickname').select()
}
$('#signup').onclick=()=>openAccess(true)
$('#signin').onclick=()=>openAccess(false)
$('#switchMode').onclick=()=>openAccess($('#accessTitle').textContent==='Sign in')
$('#demo').onsubmit=e=>{
  e.preventDefault()
  try { sessionStorage.setItem('cj-preview-name',$('#nickname').value.trim()) } catch {}
  access.close()
  location.assign('member.html')
}
access.onclose=()=>$('#demo').reset()

const inquiry = $('#inquiry')
const send = inquiry.querySelector('button')
const statusLine = inquiry.querySelector('[role=status]')
const message = inquiry.elements.message
message.oninput=()=>message.setCustomValidity(message.value.trim() ? '' : 'Please enter a message.')
const automaticDelivery=inquiry.hasAttribute('action') && location.protocol==='https:'
send.disabled=false
if(automaticDelivery){
  send.textContent='Send to CJ →'
  statusLine.textContent=''
}
inquiry.onsubmit=async event=>{
  event.preventDefault()
  if(send.disabled) return
  if(!automaticDelivery){
    const fields=new FormData(inquiry)
    const body=[fields.get('message').trim(),'',fields.get('name').trim(),fields.get('email')].join('\n').replace(/\r?\n/g,'\r\n')
    const recipient=$('#contactEmail')
    statusLine.textContent='Press Send in your email app. If it didn’t open, copy your message to '+recipient.textContent+'.'
    location.href=recipient.href+'?subject=CJ%20Guitar%20inquiry&body='+encodeURIComponent(body)
    return
  }
  send.disabled=true
  statusLine.textContent='Sending…'
  try {
    const response=await fetch(inquiry.action,{
      method:'POST', body:new FormData(inquiry),
      headers:{Accept:'application/json'}, signal:AbortSignal.timeout(15000)
    })
    if(!response.ok || !(await response.json()).ok) throw Error()
    inquiry.reset()
    statusLine.textContent='Thanks! Your message was submitted.'
  } catch {
    statusLine.textContent='Couldn’t confirm delivery. Your message is still here. Please try again.'
  } finally {
    send.disabled=false
  }
}
