const $ = s => document.querySelector(s)
const dates = [
  ['Bowling','🎳'],['Prova de vinhos','🍷'],['Surf','🏄'],
  ['Teatro','🎭'],['Ópera','🎼'],['Fado','🎸'],['Stand-up comedy','🎤'],
  ['Trampolins','🤸'],['Bicicleta à beira-mar','🚲'],['Acampar','⛺'],
  ['Canoagem','🛶'],['Padel','🎾'],['Spa','🪷'],['Cinema ao ar livre','🍿'],
  ['Circo','🎪'],['Concerto Candlelight','🕯️'],['Piquenique','🧺']
]
const pin = '<path fill="white" d="M-9 0Q-16 -12 -7 -32C1 -49 -12 -51 -7 -63Q0 -72 7 -63C12 -51 -1 -49 7 -32Q16 -12 9 0Z"/><path stroke="#f14148" stroke-width="4" d="M-4 -46h8M-5 -39h10"/>'
const glass = '<path fill="#fffdf8" d="M-17 0H17L20 21C24 53 -24 53 -20 21Z"/><path fill="#c32349" d="M-20 21Q-9 14 0 20T20 21C24 53 -24 53 -20 21Z"/><path d="M0 45V67M-13 68H13"/><path stroke="white" stroke-width="4" d="M-13 25q0 6 5 9"/>'
const art = [
  '<g transform="translate(38 80) rotate(-23)">'+pin+'</g><g transform="translate(50 75) rotate(12)">'+pin+'</g><circle fill="#8969d3" cx="66" cy="65" r="26"/><path fill="#bba4ff" stroke="none" d="M44 69Q46 45 70 43Q47 39 44 69"/><g fill="#402039" stroke="none"><circle cx="60" cy="56" r="3.6"/><circle cx="71" cy="54" r="3.6"/><circle cx="67" cy="65" r="3.6"/></g>',
  '<g transform="translate(29 17) rotate(-17 0 12)">'+glass+'</g><g transform="translate(71 17) rotate(17 0 12)">'+glass+'</g><path d="M50 11V3M41 12l-4 -6M59 12l4 -6"/>',
  '<circle cx="29" cy="33" r="18" fill="#ffcc47"/><g transform="rotate(27 60 50)"><path fill="#ff805f" d="M49 85Q38 27 60 5Q82 27 71 85Z"/><path d="M60 7V84M48 34H72M47 42H73" stroke-width="2"/></g><path fill="#56cace" d="M5 74C27 78 30 48 53 49Q41 58 57 65C69 68 78 45 95 59Q76 64 91 78Q48 98 5 74Z"/><path stroke="#fffcdf" d="M26 76q9 -1 14 -8M61 75q8 -1 14 -8"/>'
]
const reels = [...document.querySelectorAll('.slots>div')]
function show(reel,i){
  const [name,emoji] = dates[i]
  const picture = art[i] ? `<svg viewBox="0 0 100 100" fill="none" stroke="#43212a" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">${art[i]}</svg>` : emoji
  reel.innerHTML = `<span aria-hidden="true" class="art">${picture}</span>${name}`
}
reels.forEach(show)
const days = [...document.querySelectorAll('#days button')]
const selected = () => days.filter(b => b.ariaPressed === 'true').map(b => Number(b.dataset.day))
days.forEach(b => {
  b.ariaPressed = 'true'
  b.onclick = () => {
    if(b.ariaPressed === 'false' || selected().length > 1) b.ariaPressed = b.ariaPressed !== 'true'
  }
})
let favorites = []
try { favorites = JSON.parse(localStorage.getItem('dates') || '[]') } catch {}
function toggle(i){
  favorites = favorites.includes(i) ? favorites.filter(n => n !== i) : [...favorites,i]
  try { localStorage.setItem('dates',JSON.stringify(favorites)) } catch {}
  if($('#fav')) $('#fav').textContent = favoriteText(previous)
}
const favoriteText = i => favorites.includes(i) ? '♥ Guardado' : '♡ Guardar'
function openList(onlySaved){
  $('dialog h2').textContent = onlySaved ? 'Favoritos' : 'Ideias de dates'
  $('#list').innerHTML = dates.map(([name,icon],i) => {
    const saved = favorites.includes(i)
    if(onlySaved && !saved) return ''
    return `<div>${icon} ${name}${i===14?' (dezembro)':''}<button data-id="${i}" aria-label="Favorito · ${name}" aria-pressed="${saved}">${saved?'♥':'♡'}</button></div>`
  }).join('') || 'Toca no coração de uma ideia para a guardares aqui.'
  $('#list').onclick = e => {
    if(e.target.matches('button')){
      toggle(Number(e.target.dataset.id))
      openList(onlySaved)
    }
  }
  $('dialog').showModal()
}
$('#ideas').onclick = () => openList(false)
$('#saved').onclick = () => openList(true)
$('#close').onclick = () => $('dialog').close()
let previous = -1
const pick = arr => arr[Math.floor(Math.random()*arr.length)]
function available(now,allowed){
  return Array.from({length:14},(_,i) => new Date(now.getFullYear(),now.getMonth(),now.getDate()+i+1,12)).filter(d => allowed.includes(d.getDay()))
}
function spin(){
  const date = pick(available(new Date(),selected()))
  const winner = pick(dates.map((_,i)=>i).filter(i=>i!==previous && (i!==14 || date.getMonth()===11)))
  previous = winner
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  $('#result').replaceChildren()
  $('#spin span').textContent = 'A sortear…'
  const controls = [...days,$('#spin'),$('#lever')]
  controls.forEach(b => b.disabled=true)
  reels.forEach((reel,index) => {
    reel.classList.add('rolling')
    const timer = reduced ? null : setInterval(()=>show(reel,Math.floor(Math.random()*dates.length)),100)
    setTimeout(()=>{
      clearInterval(timer)
      reel.classList.remove('rolling')
      show(reel,winner)
      if(index===2){
        controls.forEach(b => b.disabled=false)
        $('#spin span').textContent = 'Sortear outra vez'
        reveal(winner,date)
      }
    },reduced ? 0 : 800+index*400)
  })
}
function reveal(i,date){
  const when = date.toLocaleDateString('pt-PT',{weekday:'long',day:'numeric',month:'long'})
  const name = dates[i][0]
  $('#result').innerHTML = `<h2>${name}</h2><p>${when[0].toUpperCase()+when.slice(1)}</p><div><button id="fav">${favoriteText(i)}</button><button id="share">Partilhar</button></div>`
  $('#fav').onclick = () => toggle(i)
  $('#share').onclick = async e => {
    const text = `O nosso próximo date ❤️ ${name} — ${when}. Alinhas?`
    const button = e.currentTarget
    try {
      if(navigator.share) await navigator.share({text})
      else {
        await navigator.clipboard.writeText(text)
        button.textContent = 'Copiado!'
      }
    } catch(error){ if(error.name!=='AbortError') prompt('Copia o convite',text) }
  }
  $('#result').scrollIntoView({block:'nearest'})
}
$('#spin').onclick = $('#lever').onclick = spin
