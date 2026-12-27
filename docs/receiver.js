'use strict';

const {stars, chapters, endings} = Signals;
const catalogue = Sky.catalogue(stars,chapters);
const lookup = new Map(catalogue.map(star => [star.p,star]));
const get = id => document.getElementById(id);
const sky = get('sky');
const targets = get('targets');
const storageKey = 'signal137-v1';
const last = chapters.length*2;
let stage = 0, browsing = false, selected = stars.indexOf(137), audio;
try {
  const saved = Number(localStorage.getItem(storageKey));
  if (Number.isInteger(saved) && saved >= 0 && saved <= last+1) stage = saved;
} catch { /* Storage can be disabled. This session still works. */ }

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function action(text, handler, style) {
  const button = element('button',text,style);
  button.onclick = handler;
  return button;
}

// Short bursts of filtered radio noise. The last burst becomes rainfall.
function noise(duration = .12, frequency = 1200) {
  if (!audio) return;
  const buffer = audio.createBuffer(1,Math.ceil(audio.sampleRate*duration),audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i=0;i<data.length;i++) data[i] = Math.random()*2-1;
  const source = audio.createBufferSource(), filter = audio.createBiquadFilter();
  const gain = audio.createGain(), now = audio.currentTime;
  source.buffer = buffer;
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  filter.Q.value = .65;
  gain.gain.setValueAtTime(0,now);
  gain.gain.linearRampToValueAtTime(.105,now+duration*.15);
  gain.gain.linearRampToValueAtTime(0,now+duration);
  source.connect(filter).connect(gain).connect(audio.destination);
  source.start();
}
get('audio').onclick = async () => {
  if (audio) {
    audio.close();
    audio = null;
  } else {
    try {
      audio = new AudioContext();
      await audio.resume();
      noise(.3);
    } catch {
      audio = null;
      get('audio').disabled = true;
      get('audio').title = 'Sound unavailable';
    }
  }
  get('audio').setAttribute('aria-pressed',!!audio);
};

function position(node, point) {
  node.style.left = point.x*100+'%';
  node.style.top = point.y*100+'%';
}
function pointAt(star) {
  const pointer = get('pointer');
  pointer.hidden = !star;
  if (star) position(pointer,star);
}
function progress() {
  const total = Math.min(chapters.length,Math.ceil(stage/2));
  get('count').textContent = total+' / 5 recovered';
  get('meter').replaceChildren(...chapters.map((_,i) => element('i','',i<total?'lit':'')));
  return total;
}
function move(next) {
  stage = next;
  try { localStorage.setItem(storageKey, String(stage)); } catch {}
  render(true);
}
function showHint(visible) {
  get('clue').hidden = !visible;
  get('hint').setAttribute('aria-expanded',visible);
  get('hint').querySelector('span').textContent = visible?'Hide hint':'Show hint';
}
get('hint').onclick = () => showHint(get('clue').hidden);

function puzzle(chapter) {
  showHint(false);
  get('strip').replaceChildren(...chapter.strip.split(/ +/).map(value =>
    element('span',value,value === '?'?'blank':value.startsWith('#')?'index':'')));
  get('ask').textContent = chapter.ask;
  get('clue').textContent = chapter.hint;
  get('feedback').textContent = '';
  const options = chapter.options.map(p => lookup.get(p)).sort((a,b)=>a.y-b.y);
  options.forEach((star,i) => {
    const node = action('',() => {
      if (star.p === chapter.answer) {
        noise(.55,1650);
        move(stage+1);
        return;
      }
      noise(.14,380);
      node.disabled = true;
      get('feedback').textContent = star.p+' is quiet. Try again.';
      if (targets.querySelectorAll(':disabled').length >= 2) showHint(true);
      if (node.matches(':focus-visible')) targets.querySelector('button:enabled')?.focus();
    },'star');
    node.setAttribute('aria-label','Star '+star.p);
    node.setAttribute('aria-keyshortcuts',String(i+1));
    node.append(element('span',String(star.p)));
    position(node,star);
    targets.append(node);
  });
}
function render(focus = false) {
  progress();
  const finished = stage >= last;
  const found = !finished && stage%2 === 1;
  const index = Math.floor(stage/2);
  const item = finished ? (stage === last ? endings.send : endings.listen) : chapters[index];
  get('story').className = finished ? 'final' : found ? 'found' : '';
  get('channel').textContent = finished ? 'Epilogue' : found ? 'Received  /  Star '+item.answer : 'Transmission 0'+(index+1)+' / 05';
  get('title').textContent = item.title;
  get('body').textContent = found ? item.received : item.story;
  get('puzzle').hidden = found || finished;
  get('response').hidden = !get('puzzle').hidden;
  get('note').textContent = finished ? item.received+' '+item.note : item.note;
  targets.replaceChildren();
  pointAt(found ? lookup.get(item.answer) : null);
  const actions = get('actions');
  actions.replaceChildren();
  if (finished) {
    actions.append(action('Open logbook',openLog,'primary'),
      action('Revisit the choice',() => move(last-1),'text'));
  } else if (found && stage === last-1) {
    const decide = n => { noise(4.8,1900); move(n); };
    actions.append(action('Send the recording',() => decide(last),'primary'),
      action('Keep listening',() => decide(last+1),'text'));
  } else if (found) {
    actions.append(action('Next transmission  →',() => move(stage+1),'primary'));
  } else puzzle(item);
  if (focus) {
    get('title').focus({preventScroll:true});
    window.scrollTo(0,0);
  }
}

function openLog() {
  const entries = get('entries');
  entries.replaceChildren();
  const count = progress();
  if (!count) entries.append(element('p','No messages yet. Select one of the four numbered stars to answer the first clue.'));
  chapters.slice(0,count).forEach((item,i) => {
    const entry = element('details');
    entry.open = i === count-1;
    entry.append(element('summary','0'+(i+1)+'   ·   '+item.title),element('p',item.received),element('p',item.note),element('strong',item.why));
    entries.append(entry);
  });
  if (stage >= last) {
    const ending = stage === last ? endings.send : endings.listen;
    entries.append(element('h3',ending.title),element('p',ending.story+' '+ending.received+' '+ending.note));
  }
  get('restart').hidden = stage === 0;
  get('confirm').hidden = true;
  get('log').showModal();
}
get('journal').onclick = openLog;
get('help').onclick = () => get('about').showModal();
get('restart').onclick = () => { get('confirm').hidden = false; get('restart').hidden = true; };
get('cancel').onclick = () => { get('confirm').hidden = true; get('restart').hidden = false; };
get('reset').onclick = () => {
  get('log').close();
  if (browsing) toggleAtlas();
  move(0);
};

function locate(index) {
  selected = Math.max(0, Math.min(index, catalogue.length-1));
  const star = catalogue[selected];
  get('index').value = selected+1;
  get('number').textContent = star.p.toLocaleString('en-US');
  get('gap').textContent = 'Prime #'+(selected+1)+' = '+star.p;
  get('previous').disabled = selected === 0;
  get('next').disabled = selected === catalogue.length-1;
  pointAt(star);
}
function toggleAtlas() {
  browsing = !browsing;
  sky.classList.toggle('scanning',browsing);
  get('story').hidden = targets.hidden = browsing;
  get('explore').hidden = !browsing;
  get('atlas').querySelector('span').textContent = browsing ? 'Return to story' : 'Star atlas';
  if (browsing) locate(selected);
  else pointAt(stage < last && stage%2 ? lookup.get(chapters[Math.floor(stage/2)].answer) : null);
  get(browsing?'number':'title').focus({preventScroll:true});
  window.scrollTo(0,0);
}
get('atlas').onclick = get('back').onclick = toggleAtlas;
get('previous').onclick = () => locate(selected-1);
get('next').onclick = () => locate(selected+1);
get('search').onsubmit = event => {
  event.preventDefault();
  locate(get('index').valueAsNumber-1);
};
sky.onclick = event => {
  if (!browsing) return;
  const box = sky.getBoundingClientRect();
  const x = (event.clientX-box.left)/box.width, y = (event.clientY-box.top)/box.height;
  let distance = Infinity, nearest = 0;
  catalogue.forEach((star,i) => {
    const d = (star.x-x)**2 + (star.y-y)**2;
    if (d < distance) { distance = d; nearest = i; }
  });
  locate(nearest);
};
document.addEventListener('keydown',event => {
  if (event.altKey || event.metaKey || event.ctrlKey || event.repeat || document.querySelector('dialog[open]')) return;
  if (browsing) {
    if (event.key === 'Escape') toggleAtlas();
  } else if (/^[1-4]$/.test(event.key)) targets.children[Number(event.key)-1]?.click();
});

[5,13,8,20,28,10,17,7,4].forEach((height,i) => {
  const bar = element('i');
  bar.style.height = height+'px';
  bar.style.animationDelay = (-.22*i)+'s';
  get('pulse').append(bar);
});
render();
const canvas = get('galaxy');
const size = Math.max(680,Math.min(1440, Math.round(sky.clientWidth*(window.devicePixelRatio||1)*1.2)));
canvas.width = canvas.height = size;
Sky.draw(canvas.getContext('2d'),size,catalogue);
