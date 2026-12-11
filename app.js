const $ = id => document.getElementById(id);
const modes = {character:'Lore Master',unit:'Unit of the Day',weapon:'Weaponsmith',faction:'Faction Finder'};
const day = new Date().toISOString().slice(0,10);
const dayNumber = Math.floor(Date.parse(day)/86400000);
const storageKey = 'grimdaily-v1';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey)||'{}') || {}; } catch {}
let bank = [], mode = 'character', practice = false, practiceRound = 0, practiceState = {guesses:[],won:false};
const normalize = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g,'');

// Restricted Damerau-Levenshtein distance: insertion, deletion, substitution or adjacent swap.
function distance(a,b){
  const d=Array.from({length:a.length+1},(_,i)=>[i]);
  for(let j=0;j<=b.length;j++)d[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
    d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
  }
  return d[a.length][b.length];
}
function resolveGuess(raw, candidates){
  const g=normalize(raw);
  if(!g)return null;
  const scored=candidates.map(q=>({q,score:Math.min(...[q.answer,...q.aliases].map(a=>{
    const n=normalize(a),limit=n.length>=9?2:n.length>=5?1:0;
    const diff=distance(g,n);
    return diff<=limit?diff:Infinity;
  }))})).sort((a,b)=>a.score-b.score);
  return scored[0]&&Number.isFinite(scored[0].score)&&(!scored[1]||scored[1].score>scored[0].score)?scored[0].q:null;
}
function suggest(){
  const g=normalize($('guess').value);
  const list=$('suggestions');
  list.replaceChildren();
  if(g.length<2)return;
  const ranked=bank.filter(q=>q.mode===mode).map(q=>({q,score:Math.min(...[q.answer,...q.aliases].map(a=>{
    const n=normalize(a);
    return n.includes(g)?0:distance(g,n.slice(0,g.length));
  }))})).filter(x=>x.score<= (g.length>=4?2:0)).sort((a,b)=>a.score-b.score||a.q.answer.localeCompare(b.q.answer)).slice(0,8);
  for(const {q} of ranked){const option=document.createElement('option');option.value=q.answer;list.append(option);}
}

function persist(){try{localStorage.setItem(storageKey,JSON.stringify(saved));}catch{$('result').textContent='Progress could not be saved on this device.';}}
function question(){const list=bank.filter(q=>q.mode===mode);return list[(dayNumber+(practice?practiceRound+1:0))%list.length];}
function state(){if(practice)return practiceState;const key=day+':'+mode;return saved[key] ||= {guesses:[],won:false};}
function stats(){const records=Object.entries(saved).filter(([,s])=>s.won||s.guesses?.length>=5);const wins=records.filter(([,s])=>s.won);const days=new Set(wins.map(([k])=>k.slice(0,10)));let streak=0;let n=dayNumber;if(!days.has(day))n--;while(days.has(new Date(n*86400000).toISOString().slice(0,10))){streak++;n--;}const values=[[Object.keys(modes).filter(m=>saved[day+':'+m]?.won||saved[day+':'+m]?.guesses?.length>=5).length+'/4','Today'],[wins.length,'Wins'],[records.length,'Played'],[streak,'Day streak']];$('stats').replaceChildren(...values.map(([v,l])=>{const el=document.createElement('div');el.className='stat';const strong=document.createElement('strong');strong.textContent=v;const small=document.createElement('small');small.textContent=l;el.append(strong,small);return el;}));}
function render(){$('suggestions').replaceChildren();const q=question(),s=state(),done=s.won||s.guesses.length>=5;stats();$('date').textContent=day;$('mode-label').textContent=practice?'UNLIMITED PRACTICE':'DAILY PUZZLE';$('heading').textContent=modes[mode];$('toggle').textContent=practice?'Daily mode':'Practice mode';$('progress').textContent=s.guesses.length+'/5 attempts · '+(done?'Finished':Math.min(s.guesses.length+1,5)+' clues available');$('clues').replaceChildren(...q.clues.slice(0,Math.min(s.guesses.length+1,5)).map((c,i)=>{const div=document.createElement('div');div.className='clue';const small=document.createElement('small');small.textContent='CLUE '+(i+1);div.append(small,document.createTextNode(c));return div;}));$('form').hidden=done;$('share').hidden=practice||!done;$('share').textContent='Copy result';$('next').hidden=!practice;$('result').textContent=done?(s.won?'Correct! '+q.answer:'The answer was '+q.answer+'.'):'';$('attempts').replaceChildren(...s.guesses.map((g,i)=>{const li=document.createElement('li');li.textContent=(s.won&&i===s.guesses.length-1?'✓ ':'✗ ')+g;return li;}));for(const b of $('modes').children){b.classList.toggle('active',b.dataset.mode===mode);b.setAttribute('aria-pressed',String(b.dataset.mode===mode));}}
function resetPractice(){practiceState={guesses:[],won:false};}
async function init(){const response=await fetch('./questions.json');if(!response.ok)throw Error('Question bank unavailable');bank=await response.json();$('guess').addEventListener('input',suggest);for(const [id,name] of Object.entries(modes)){const b=document.createElement('button');b.dataset.mode=id;b.textContent=name;b.onclick=()=>{mode=id;resetPractice();$('guess').value='';render();};$('modes').append(b);}$('toggle').onclick=()=>{practice=!practice;resetPractice();$('guess').value='';render();};$('next').onclick=()=>{practiceRound++;resetPractice();$('guess').value='';render();};$('form').onsubmit=e=>{e.preventDefault();const g=$('guess').value.trim(),s=state(),q=question();if(!normalize(g)||s.won||s.guesses.length>=5)return;s.guesses.push(g);s.won=resolveGuess(g,bank.filter(item=>item.mode===mode))?.id===q.id;if(!practice)persist();$('guess').value='';render();};$('share').onclick=async()=>{const s=state();const msg='GrimDaily '+day+' · '+modes[mode]+'\n'+(s.won?s.guesses.length:'X')+'/5 '+'🟥'.repeat(s.guesses.length-(s.won?1:0))+(s.won?'🟩':'')+'\n'+location.origin+location.pathname;try{await navigator.clipboard.writeText(msg);$('share').textContent='Copied!';}catch{window.prompt('Copy your result',msg);}};render();}
init().catch(()=>{$('heading').textContent='Could not load puzzles';$('result').textContent='Try refreshing the page.';$('form').hidden=true;$('toggle').disabled=true;});