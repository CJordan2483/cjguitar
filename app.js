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
  ['salute','CJ giving the camera the finger'],
  ['duet','CJ and the bassist side by side under blue stage lights'],
  ['spotlight','CJ playing under red and blue spotlights'],
  ['flag','The band playing on stage in front of an American flag'],
  ['jerseys','Two guitarists in football jerseys'],
  ['jersey-solo','CJ leaning toward the audience with his guitar'],
  ['marshall','CJ playing beside a Marshall amp'],
  ['wave','CJ raising a hand beside the drum kit'],
  ['fastlane','CJ playing at Fastlane · Jessica Eve Photography'],
  ['fastlane-lead','CJ looking down the fretboard at Fastlane · Jessica Eve Photography'],
  ['bass','Black and white close-up of CJ and the bassist'],
  ['blue','CJ smiling under blue and red lights'],
  ['red','CJ playing in profile under red lights']
]
let index=0
function show(i){
  index=(i+photos.length)%photos.length
  $('#frame').classList.toggle('phone',photos[index][0].startsWith('fastlane'))
  $('#viewer img').src='photos/'+photos[index][0]+'.jpg'
  $('#viewer img').alt=photos[index][1]
  $('#viewer span').textContent=(index+1)+' / '+photos.length
  if(!viewer.open) viewer.showModal()
}
photos.forEach(([file,alt],i)=>{
  const button=document.createElement('button')
  if(file.startsWith('fastlane')) button.className='phone'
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

// A poster is the only media fetched until someone selects a recording.
const clips=[
  ['trooper','The Trooper','Iron Maiden · Live','4:16'],
  ['sweet-child','Sweet Child O’ Mine','Guns N’ Roses · Live solo','1:00'],
  ['beast','The Number of the Beast','Iron Maiden · Live','4:45'],
  ['aces-high','Aces High','Iron Maiden · Live','4:50'],
  ['powerslave-boston','Powerslave solos','Hard Rock Boston · Live','1:14'],
  ['hallowed','Hallowed Be Thy Name','Iron Maiden · Live','7:32'],
  ['shook-me','You Shook Me All Night Long','AC/DC · Live','2:30'],
  ['clairvoyant','The Clairvoyant','Iron Maiden · Live solo','0:31'],
  ['powerslave-episode','Powerslave solo','CJ Covers All the Maiden · Ep. 1','3:19']
]
const cinema=$('#cinema')
const player=$('#cinema video')
const playbackError=$('#cinema p')
player.onerror=()=>{if(cinema.open) playbackError.hidden=false}
cinema.onclose=()=>{
  player.pause()
  player.removeAttribute('src')
  player.load()
}
for(const [slug,title,detail,time] of clips){
  const card=document.createElement('button')
  card.className='clip'
  card.setAttribute('aria-haspopup','dialog')
  card.innerHTML=`<span class="still"><img loading="lazy" src="posters/${slug}.jpg" alt=""><span>${time}</span></span><span class="name">${title}</span><small>${detail}</small>`
  card.onclick=()=>{
    stop()
    playbackError.hidden=true
    $('#clipTitle').textContent=title
    player.poster='posters/'+slug+'.jpg'
    player.src='videos/'+slug+'.mp4'
    cinema.showModal()
    player.play().catch(error=>{
      if(cinema.open && error.name==='NotSupportedError') playbackError.hidden=false
    })
  }
  $('#clips').append(card)
}
