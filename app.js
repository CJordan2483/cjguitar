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
if($("#photos")) photos.forEach(([file,alt],i)=>{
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
  if(!preview) return
  preview.hidden=!active
  for(const card of cards) card.setAttribute('aria-expanded',String(card===active))
  if(active){
    const goals={
      beginner:'Choose your first riff and the part you want to play.',
      intermediate:'Find the transition that stops you playing straight through.',
      advanced:'Pick a solo and pinpoint the phrase you want to nail.',
      shows:'Choose the songs you want to play in a live set.'
    }
    preview.querySelector('h3').nextElementSibling.querySelector('p').textContent=goals[active.hash.slice(1)]
    preview.querySelector('h3').textContent=active.querySelector('.name').textContent
    preview.focus({preventScroll:true})
    preview.scrollIntoView({block:'nearest'})
  } else if(location.hash){
    document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }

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
if(inquiry){
const message = inquiry.elements.message
message.oninput=()=>message.setCustomValidity(message.value.trim() ? '' : 'Please enter a message.')
connectForm(inquiry, 'Thanks! Your message was submitted.',
  'Couldn’t confirm delivery. Your message is still here. Try again or email CJ directly.')
connectForm($('#newsletter'), 'Thanks for joining the CJ Guitar mailing list!',
  'Couldn’t confirm signup. Please try again.')

}
function connectForm(form, success, failure) {
  const send = form.querySelector('button')
  const statusLine = form.querySelector('[role=status]')
  form.onsubmit=async event=>{
    event.preventDefault()
    if(send.disabled) return
    send.disabled=true
    statusLine.textContent='Sending…'
    try {
      const response=await fetch(form.action,{
        method:'POST', body:new FormData(form),
        headers:{Accept:'application/json'}, signal:AbortSignal.timeout(15000)
      })
      const result=await response.json()
      if(!response.ok || result.ok===false || result.errors?.length) throw Error()
      form.reset()
      statusLine.textContent=success
    } catch {
      statusLine.textContent=failure
    } finally {
      send.disabled=false
    }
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
if($("#clips")) for(const [slug,title,detail,time] of clips){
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

$('[data-practice]')?.addEventListener('click',()=>$('.metro').click())
const filters=document.querySelectorAll('.filters button')
filters.forEach((button,choice)=>{
  button.onclick=()=>{
    filters.forEach(item=>item.setAttribute('aria-pressed',String(item===button)))
    document.querySelectorAll('.clip').forEach((card,i)=>{
      const solo=/solo/i.test(clips[i][1]+' '+clips[i][2])
      card.hidden=choice===1 ? solo : choice===2 && !solo
    })
  }
})

// Keep the independent Formspree signup available if the widget is blocked.
const widget = $('.ml-embedded')
if (widget) {
  const fallback = $('#newsletter')
  const observer = new MutationObserver(() => {
    if (!widget.querySelector('form input[type=email]') || fallback.contains(document.activeElement) ||
        fallback.elements.email.value || fallback.elements.firstName.value ||
        fallback.querySelector('[role=status]').textContent) return
    const email = widget.querySelector('input[type=email]')
    email.setAttribute('aria-label','Email')
    email.required = true
    const firstName = widget.querySelector('[name="fields[name]"]')
    if (firstName) {
      firstName.placeholder = 'First name (optional)'
      firstName.setAttribute('aria-label',firstName.placeholder)
    }
    const submit = widget.querySelector('button.primary')
    if (submit) submit.textContent = 'Join the list →'
    fallback.hidden = true
    widget.hidden = false
    observer.disconnect()
  })
  widget.hidden = true
  observer.observe(widget, {subtree:true, childList:true})
  window.ml = window.ml || function(){(window.ml.q = window.ml.q || []).push(arguments)}
  window.ml('account', '2890978')
  const script = document.createElement('script')
  script.src = 'https://assets.mailerlite.com/js/universal.js'
  script.async = true
  document.head.append(script)
}
