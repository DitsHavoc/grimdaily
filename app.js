const $ = id => document.getElementById(id);
const modes = {character:'Lore Master',unit:'Unit of the Day',weapon:'Weaponsmith',faction:'Faction Finder'};
const day = new Date().toISOString().slice(0,10);
const dayNumber = Math.floor(Date.parse(day)/86400000);
const storageKey = 'grimdaily-v1';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey)||'{}') || {}; } catch {}
let bank = [], catalogue = [], mode = 'character', practice = false, practiceRound = 0, practiceState = {guesses:[],won:false};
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
  const ranked=catalogue.filter(q=>q.mode===mode).map(q=>({q,score:Math.min(...[q.answer,...q.aliases].map(a=>{
    const n=normalize(a);
    return n.includes(g)?0:distance(g,n.slice(0,g.length));
  }))})).filter(x=>x.score<= (g.length>=4?2:0)).sort((a,b)=>a.score-b.score||a.q.answer.localeCompare(b.q.answer)).slice(0,8);
  for(const {q} of ranked){const option=document.createElement('option');option.value=q.answer;list.append(option);}
}

let unsaved=false;
function syncQuiz(){
  try{
    const latest=JSON.parse(localStorage.getItem(storageKey)||'{}');
    for(const [key,record] of Object.entries(latest)){
      if(!Array.isArray(record?.guesses))continue;
      const local=saved[key];
      if(!local||(!local.won&&(record.won||record.guesses.length>=local.guesses.length)))saved[key]=record;
    }
  }catch{}
}
function persist(){
  try{localStorage.setItem(storageKey,JSON.stringify(saved));unsaved=false;}
  catch{unsaved=true;}
}
function checkDate(){
  const notice=$('new-day');
  if(notice)notice.hidden=new Date().toISOString().slice(0,10)===day;
}
// Legacy rotation is frozen through 11 December 2026; subsequent dates use an append-only schedule.
const scheduleStart = 20799;
const scheduleIds = {"character":["character-13","character-14","character-15","character-16","character-17","character-18","character-19","character-20","character-21","character-22","character-23","character-24","character-25","character-26","character-27","character-28","character-29","character-30","character-1","character-2","character-3"],"unit":["unit-31","unit-32","unit-33","unit-34","unit-35","unit-36","unit-37","unit-38","unit-39","unit-40","unit-41","unit-42","unit-43","unit-44","unit-45","unit-46","unit-47","unit-48","unit-4","unit-5","unit-6"],"weapon":["weapon-49","weapon-50","weapon-51","weapon-52","weapon-53","weapon-54","weapon-55","weapon-56","weapon-57","weapon-58","weapon-59","weapon-60","weapon-61","weapon-62","weapon-63","weapon-64","weapon-65","weapon-66","weapon-7","weapon-8","weapon-9"],"faction":["faction-67","faction-68","faction-69","faction-70","faction-71","faction-72","faction-73","faction-74","faction-75","faction-76","faction-77","faction-78","faction-79","faction-80","faction-81","faction-82","faction-83","faction-84","faction-10","faction-11","faction-12"]};
function question(){
  const list=bank.filter(q=>q.mode===mode);
  const ids=scheduleIds[mode];
  const daily=dayNumber<scheduleStart?list[dayNumber%3]:list.find(q=>q.id===ids[(dayNumber-scheduleStart)%ids.length]);
  if(!practice)return daily;
  const practiceList=list.filter(q=>q.id!==daily.id);
  return practiceList[practiceRound%practiceList.length];
}
function state(){if(practice)return practiceState;const key=day+':'+mode;return saved[key] ||= {guesses:[],won:false};}
function stats(){const records=Object.entries(saved).filter(([,s])=>s.won||s.guesses?.length>=5);const wins=records.filter(([,s])=>s.won);const days=new Set(wins.map(([k])=>k.slice(0,10)));let streak=0;let n=dayNumber;if(!days.has(day))n--;while(days.has(new Date(n*86400000).toISOString().slice(0,10))){streak++;n--;}const values=[[Object.keys(modes).filter(m=>saved[day+':'+m]?.won||saved[day+':'+m]?.guesses?.length>=5).length+'/4','Today'],[wins.length,'Wins'],[records.length,'Played'],[streak,'Day streak']];$('stats').replaceChildren(...values.map(([v,l])=>{const el=document.createElement('div');el.className='stat';const strong=document.createElement('strong');strong.textContent=v;const small=document.createElement('small');small.textContent=l;el.append(strong,small);return el;}));}
function render(){$('suggestions').replaceChildren();const q=question(),s=state(),done=s.won||s.guesses.length>=5;stats();$('date').textContent=day;$('mode-label').textContent=practice?'UNLIMITED PRACTICE':'DAILY PUZZLE';$('heading').textContent=modes[mode];$('toggle').textContent=practice?'Daily mode':'Practice mode';$('progress').textContent=s.guesses.length+'/5 attempts · '+(done?'Finished':Math.min(s.guesses.length+1,5)+(s.guesses.length?' clues available':' clue available'));$('clues').replaceChildren(...q.clues.slice(0,Math.min(s.guesses.length+1,5)).map((c,i)=>{const div=document.createElement('div');div.className='clue';const small=document.createElement('small');small.textContent='CLUE '+(i+1);div.append(small,document.createTextNode(c));return div;}));$('form').hidden=done;$('share').hidden=practice||!done;$('share').textContent='Copy result';$('next').hidden=!practice;$('result').textContent=done?(s.won?'Correct! '+q.answer:'The answer was '+q.answer+'.'):'';if(unsaved)$('result').textContent+=' Progress could not be saved on this device.';$('attempts').replaceChildren(...s.guesses.map((g,i)=>{const li=document.createElement('li');li.textContent=(s.won&&i===s.guesses.length-1?'✓ ':'✗ ')+g;return li;}));for(const b of $('modes').children){b.classList.toggle('active',b.dataset.mode===mode);b.setAttribute('aria-pressed',String(b.dataset.mode===mode));}}
function resetPractice(){practiceState={guesses:[],won:false};}
async function init(){const response=await fetch('./questions.json');if(!response.ok)throw Error('Question bank unavailable');bank=await response.json();catalogue=bank.concat([{"id":"candidate-character-0","mode":"character","answer":"Sanguinius","aliases":[]},{"id":"candidate-character-1","mode":"character","answer":"Horus Lupercal","aliases":[]},{"id":"candidate-character-2","mode":"character","answer":"Rogal Dorn","aliases":[]},{"id":"candidate-character-3","mode":"character","answer":"Perturabo","aliases":[]},{"id":"candidate-character-4","mode":"character","answer":"Konrad Curze","aliases":[]},{"id":"candidate-character-5","mode":"character","answer":"Corvus Corax","aliases":[]},{"id":"candidate-character-6","mode":"character","answer":"Vulkan","aliases":[]},{"id":"candidate-character-7","mode":"character","answer":"Jaghatai Khan","aliases":[]},{"id":"candidate-character-8","mode":"character","answer":"Lorgar","aliases":[]},{"id":"candidate-character-9","mode":"character","answer":"Ferrus Manus","aliases":[]},{"id":"candidate-character-10","mode":"character","answer":"Alpharius","aliases":[]},{"id":"candidate-character-11","mode":"character","answer":"Omegon","aliases":[]},{"id":"candidate-character-12","mode":"character","answer":"Asdrubael Vect","aliases":[]},{"id":"candidate-character-13","mode":"character","answer":"Drazhar","aliases":[]},{"id":"candidate-character-14","mode":"character","answer":"Lelith Hesperax","aliases":[]},{"id":"candidate-character-15","mode":"character","answer":"Kaldor Draigo","aliases":[]},{"id":"candidate-character-16","mode":"character","answer":"Saint Celestine","aliases":[]},{"id":"candidate-character-17","mode":"character","answer":"Eisenhorn","aliases":[]},{"id":"candidate-character-18","mode":"character","answer":"Ciaphas Cain","aliases":[]},{"id":"candidate-character-19","mode":"character","answer":"Commissar Yarrick","aliases":[]},{"id":"candidate-character-20","mode":"character","answer":"Typhus","aliases":[]},{"id":"candidate-character-21","mode":"character","answer":"Kharn the Betrayer","aliases":[]},{"id":"candidate-character-22","mode":"character","answer":"Ahriman","aliases":[]},{"id":"candidate-character-23","mode":"character","answer":"Lucius the Eternal","aliases":[]},{"id":"candidate-character-24","mode":"character","answer":"Ursula Creed","aliases":[]},{"id":"candidate-character-25","mode":"character","answer":"Morvenn Vahl","aliases":[]},{"id":"candidate-character-26","mode":"character","answer":"Logan Grimnar","aliases":[]},{"id":"candidate-character-27","mode":"character","answer":"Ragnar Blackmane","aliases":[]},{"id":"candidate-character-28","mode":"character","answer":"Mephiston","aliases":[]},{"id":"candidate-character-29","mode":"character","answer":"The Sanguinor","aliases":[]},{"id":"candidate-character-30","mode":"character","answer":"Nemesor Zahndrekh","aliases":[]},{"id":"candidate-character-31","mode":"character","answer":"Vargard Obyron","aliases":[]},{"id":"candidate-character-32","mode":"character","answer":"Anrakyr the Traveller","aliases":[]},{"id":"candidate-character-33","mode":"character","answer":"The Swarmlord","aliases":[]},{"id":"candidate-character-34","mode":"character","answer":"Old One Eye","aliases":[]},{"id":"candidate-unit-35","mode":"unit","answer":"Deathmarks","aliases":[]},{"id":"candidate-unit-36","mode":"unit","answer":"Flayed Ones","aliases":[]},{"id":"candidate-unit-37","mode":"unit","answer":"Tomb Blades","aliases":[]},{"id":"candidate-unit-38","mode":"unit","answer":"Canoptek Doomstalker","aliases":[]},{"id":"candidate-unit-39","mode":"unit","answer":"Canoptek Reanimator","aliases":[]},{"id":"candidate-unit-40","mode":"unit","answer":"Lokhust Destroyers","aliases":[]},{"id":"candidate-unit-41","mode":"unit","answer":"Lokhust Heavy Destroyers","aliases":[]},{"id":"candidate-unit-42","mode":"unit","answer":"Ophydian Destroyers","aliases":[]},{"id":"candidate-unit-43","mode":"unit","answer":"Triarch Praetorians","aliases":[]},{"id":"candidate-unit-44","mode":"unit","answer":"Triarch Stalker","aliases":[]},{"id":"candidate-unit-45","mode":"unit","answer":"Ghost Ark","aliases":[]},{"id":"candidate-unit-46","mode":"unit","answer":"Night Scythe","aliases":[]},{"id":"candidate-unit-47","mode":"unit","answer":"Doom Scythe","aliases":[]},{"id":"candidate-unit-48","mode":"unit","answer":"Land Raider","aliases":[]},{"id":"candidate-unit-49","mode":"unit","answer":"Rhino","aliases":[]},{"id":"candidate-unit-50","mode":"unit","answer":"Predator","aliases":[]},{"id":"candidate-unit-51","mode":"unit","answer":"Redemptor Dreadnought","aliases":[]},{"id":"candidate-unit-52","mode":"unit","answer":"Inceptors","aliases":[]},{"id":"candidate-unit-53","mode":"unit","answer":"Eradicators","aliases":[]},{"id":"candidate-unit-54","mode":"unit","answer":"Aggressors","aliases":[]},{"id":"candidate-unit-55","mode":"unit","answer":"Scouts","aliases":[]},{"id":"candidate-unit-56","mode":"unit","answer":"Assault Intercessors","aliases":[]},{"id":"candidate-unit-57","mode":"unit","answer":"Repulsor","aliases":[]},{"id":"candidate-unit-58","mode":"unit","answer":"Chimera","aliases":[]},{"id":"candidate-unit-59","mode":"unit","answer":"Sentinel","aliases":[]},{"id":"candidate-unit-60","mode":"unit","answer":"Kasrkin","aliases":[]},{"id":"candidate-unit-61","mode":"unit","answer":"Tempestus Scions","aliases":[]},{"id":"candidate-unit-62","mode":"unit","answer":"Termagants","aliases":[]},{"id":"candidate-unit-63","mode":"unit","answer":"Tyranid Warriors","aliases":[]},{"id":"candidate-unit-64","mode":"unit","answer":"Zoanthropes","aliases":[]},{"id":"candidate-unit-65","mode":"unit","answer":"Lictor","aliases":[]},{"id":"candidate-unit-66","mode":"unit","answer":"Ripper Swarms","aliases":[]},{"id":"candidate-unit-67","mode":"unit","answer":"Ravener","aliases":[]},{"id":"candidate-unit-68","mode":"unit","answer":"Hive Tyrant","aliases":[]},{"id":"candidate-unit-69","mode":"unit","answer":"Crisis Battlesuits","aliases":[]},{"id":"candidate-unit-70","mode":"unit","answer":"Broadside Battlesuits","aliases":[]},{"id":"candidate-unit-71","mode":"unit","answer":"Riptide Battlesuit","aliases":[]},{"id":"candidate-unit-72","mode":"unit","answer":"Stealth Battlesuits","aliases":[]},{"id":"candidate-unit-73","mode":"unit","answer":"Pathfinders","aliases":[]},{"id":"candidate-unit-74","mode":"unit","answer":"Hammerhead Gunship","aliases":[]},{"id":"candidate-unit-75","mode":"unit","answer":"Kabalite Warriors","aliases":[]},{"id":"candidate-unit-76","mode":"unit","answer":"Wyches","aliases":[]},{"id":"candidate-unit-77","mode":"unit","answer":"Incubi","aliases":[]},{"id":"candidate-unit-78","mode":"unit","answer":"Talos","aliases":[]},{"id":"candidate-unit-79","mode":"unit","answer":"Raider","aliases":[]},{"id":"candidate-unit-80","mode":"unit","answer":"Ravager","aliases":[]},{"id":"candidate-unit-81","mode":"unit","answer":"Dire Avengers","aliases":[]},{"id":"candidate-unit-82","mode":"unit","answer":"Howling Banshees","aliases":[]},{"id":"candidate-unit-83","mode":"unit","answer":"Striking Scorpions","aliases":[]},{"id":"candidate-unit-84","mode":"unit","answer":"Fire Dragons","aliases":[]},{"id":"candidate-unit-85","mode":"unit","answer":"Dark Reapers","aliases":[]},{"id":"candidate-unit-86","mode":"unit","answer":"Warp Spiders","aliases":[]},{"id":"candidate-unit-87","mode":"unit","answer":"Swooping Hawks","aliases":[]},{"id":"candidate-unit-88","mode":"unit","answer":"Falcon","aliases":[]},{"id":"candidate-unit-89","mode":"unit","answer":"Wave Serpent","aliases":[]},{"id":"candidate-unit-90","mode":"unit","answer":"War Walker","aliases":[]},{"id":"candidate-unit-91","mode":"unit","answer":"Wraithlord","aliases":[]},{"id":"candidate-unit-92","mode":"unit","answer":"Ork Nobz","aliases":[]},{"id":"candidate-unit-93","mode":"unit","answer":"Meganobz","aliases":[]},{"id":"candidate-unit-94","mode":"unit","answer":"Deff Dread","aliases":[]},{"id":"candidate-unit-95","mode":"unit","answer":"Killa Kans","aliases":[]},{"id":"candidate-unit-96","mode":"unit","answer":"Trukk","aliases":[]},{"id":"candidate-unit-97","mode":"unit","answer":"Battlewagon","aliases":[]},{"id":"candidate-unit-98","mode":"unit","answer":"Stormboyz","aliases":[]},{"id":"candidate-unit-99","mode":"unit","answer":"Lootas","aliases":[]},{"id":"candidate-unit-100","mode":"unit","answer":"Flash Gitz","aliases":[]},{"id":"candidate-weapon-101","mode":"weapon","answer":"Bolt Rifle","aliases":[]},{"id":"candidate-weapon-102","mode":"weapon","answer":"Heavy Bolt Rifle","aliases":[]},{"id":"candidate-weapon-103","mode":"weapon","answer":"Auto Bolt Rifle","aliases":[]},{"id":"candidate-weapon-104","mode":"weapon","answer":"Bolt Pistol","aliases":[]},{"id":"candidate-weapon-105","mode":"weapon","answer":"Heavy Bolt Pistol","aliases":[]},{"id":"candidate-weapon-106","mode":"weapon","answer":"Plasma Pistol","aliases":[]},{"id":"candidate-weapon-107","mode":"weapon","answer":"Plasma Cannon","aliases":[]},{"id":"candidate-weapon-108","mode":"weapon","answer":"Multi-Melta","aliases":[]},{"id":"candidate-weapon-109","mode":"weapon","answer":"Grav Gun","aliases":[]},{"id":"candidate-weapon-110","mode":"weapon","answer":"Grav Cannon","aliases":[]},{"id":"candidate-weapon-111","mode":"weapon","answer":"Autocannon","aliases":[]},{"id":"candidate-weapon-112","mode":"weapon","answer":"Assault Cannon","aliases":[]},{"id":"candidate-weapon-113","mode":"weapon","answer":"Missile Launcher","aliases":[]},{"id":"candidate-weapon-114","mode":"weapon","answer":"Frag Cannon","aliases":[]},{"id":"candidate-weapon-115","mode":"weapon","answer":"Inferno Pistol","aliases":[]},{"id":"candidate-weapon-116","mode":"weapon","answer":"Hand Flamer","aliases":[]},{"id":"candidate-weapon-117","mode":"weapon","answer":"Power Axe","aliases":[]},{"id":"candidate-weapon-118","mode":"weapon","answer":"Power Maul","aliases":[]},{"id":"candidate-weapon-119","mode":"weapon","answer":"Chainfist","aliases":[]},{"id":"candidate-weapon-120","mode":"weapon","answer":"Lightning Claw","aliases":[]},{"id":"candidate-weapon-121","mode":"weapon","answer":"Force Sword","aliases":[]},{"id":"candidate-weapon-122","mode":"weapon","answer":"Force Stave","aliases":[]},{"id":"candidate-weapon-123","mode":"weapon","answer":"Force Axe","aliases":[]},{"id":"candidate-weapon-124","mode":"weapon","answer":"Eviscerator","aliases":[]},{"id":"candidate-weapon-125","mode":"weapon","answer":"Chainaxe","aliases":[]},{"id":"candidate-weapon-126","mode":"weapon","answer":"Gauss Destructor","aliases":[]},{"id":"candidate-weapon-127","mode":"weapon","answer":"Enmitic Exterminator","aliases":[]},{"id":"candidate-weapon-128","mode":"weapon","answer":"Tesla Destructor","aliases":[]},{"id":"candidate-weapon-129","mode":"weapon","answer":"Staff of Light","aliases":[]},{"id":"candidate-weapon-130","mode":"weapon","answer":"Hyperphase Sword","aliases":[]},{"id":"candidate-weapon-131","mode":"weapon","answer":"Voidblade","aliases":[]},{"id":"candidate-weapon-132","mode":"weapon","answer":"Transdimensional Beamer","aliases":[]},{"id":"candidate-weapon-133","mode":"weapon","answer":"Pulse Carbine","aliases":[]},{"id":"candidate-weapon-134","mode":"weapon","answer":"Pulse Blaster","aliases":[]},{"id":"candidate-weapon-135","mode":"weapon","answer":"Railgun","aliases":[]},{"id":"candidate-weapon-136","mode":"weapon","answer":"Rail Rifle","aliases":[]},{"id":"candidate-weapon-137","mode":"weapon","answer":"Fusion Blaster","aliases":[]},{"id":"candidate-weapon-138","mode":"weapon","answer":"Burst Cannon","aliases":[]},{"id":"candidate-weapon-139","mode":"weapon","answer":"Cyclic Ion Blaster","aliases":[]},{"id":"candidate-weapon-140","mode":"weapon","answer":"Ion Accelerator","aliases":[]},{"id":"candidate-weapon-141","mode":"weapon","answer":"Shuriken Cannon","aliases":[]},{"id":"candidate-weapon-142","mode":"weapon","answer":"Bright Lance","aliases":[]},{"id":"candidate-weapon-143","mode":"weapon","answer":"Starcannon","aliases":[]},{"id":"candidate-weapon-144","mode":"weapon","answer":"Scatter Laser","aliases":[]},{"id":"candidate-weapon-145","mode":"weapon","answer":"D-cannon","aliases":[]},{"id":"candidate-weapon-146","mode":"weapon","answer":"Wraithcannon","aliases":[]},{"id":"candidate-weapon-147","mode":"weapon","answer":"D-scythe","aliases":[]},{"id":"candidate-weapon-148","mode":"weapon","answer":"Dark Lance","aliases":[]},{"id":"candidate-weapon-149","mode":"weapon","answer":"Disintegrator Cannon","aliases":[]},{"id":"candidate-weapon-150","mode":"weapon","answer":"Splinter Cannon","aliases":[]},{"id":"candidate-weapon-151","mode":"weapon","answer":"Blaster","aliases":[]},{"id":"candidate-weapon-152","mode":"weapon","answer":"Shredder","aliases":[]},{"id":"candidate-weapon-153","mode":"weapon","answer":"Big Shoota","aliases":[]},{"id":"candidate-weapon-154","mode":"weapon","answer":"Deffgun","aliases":[]},{"id":"candidate-weapon-155","mode":"weapon","answer":"Kustom Mega-blasta","aliases":[]},{"id":"candidate-weapon-156","mode":"weapon","answer":"Power Klaw","aliases":[]},{"id":"candidate-weapon-157","mode":"weapon","answer":"Choppa","aliases":[]},{"id":"candidate-weapon-158","mode":"weapon","answer":"Slugga","aliases":[]},{"id":"candidate-weapon-159","mode":"weapon","answer":"Shoota","aliases":[]},{"id":"candidate-faction-160","mode":"faction","answer":"Chaos Daemons","aliases":[]},{"id":"candidate-faction-161","mode":"faction","answer":"Imperial Agents","aliases":[]},{"id":"candidate-faction-162","mode":"faction","answer":"Dark Angels","aliases":[]},{"id":"candidate-faction-163","mode":"faction","answer":"Blood Angels","aliases":[]},{"id":"candidate-faction-164","mode":"faction","answer":"Space Wolves","aliases":[]},{"id":"candidate-faction-165","mode":"faction","answer":"Black Templars","aliases":[]},{"id":"candidate-faction-166","mode":"faction","answer":"Deathwatch","aliases":[]},{"id":"candidate-faction-167","mode":"faction","answer":"Ultramarines","aliases":[]},{"id":"candidate-faction-168","mode":"faction","answer":"Salamanders","aliases":[]},{"id":"candidate-faction-169","mode":"faction","answer":"Imperial Fists","aliases":[]},{"id":"candidate-faction-170","mode":"faction","answer":"Raven Guard","aliases":[]},{"id":"candidate-faction-171","mode":"faction","answer":"Iron Hands","aliases":[]},{"id":"candidate-faction-172","mode":"faction","answer":"White Scars","aliases":[]},{"id":"candidate-faction-173","mode":"faction","answer":"Crimson Fists","aliases":[]},{"id":"candidate-faction-174","mode":"faction","answer":"Black Legion","aliases":[]},{"id":"candidate-faction-175","mode":"faction","answer":"Iron Warriors","aliases":[]},{"id":"candidate-faction-176","mode":"faction","answer":"Night Lords","aliases":[]},{"id":"candidate-faction-177","mode":"faction","answer":"Word Bearers","aliases":[]},{"id":"candidate-faction-178","mode":"faction","answer":"Alpha Legion","aliases":[]},{"id":"candidate-faction-179","mode":"faction","answer":"Red Corsairs","aliases":[]},{"id":"candidate-faction-180","mode":"faction","answer":"Ynnari","aliases":[]},{"id":"candidate-faction-181","mode":"faction","answer":"Harlequins","aliases":[]},{"id":"candidate-faction-182","mode":"faction","answer":"Farsight Enclaves","aliases":[]},{"id":"candidate-faction-183","mode":"faction","answer":"Sautekh Dynasty","aliases":[]},{"id":"candidate-faction-184","mode":"faction","answer":"Nihilakh Dynasty","aliases":[]},{"id":"candidate-faction-185","mode":"faction","answer":"Mephrit Dynasty","aliases":[]},{"id":"candidate-faction-186","mode":"faction","answer":"Novokh Dynasty","aliases":[]},{"id":"candidate-faction-187","mode":"faction","answer":"Szarekhan Dynasty","aliases":[]},{"id":"candidate-faction-188","mode":"faction","answer":"Nephrekh Dynasty","aliases":[]},{"id":"candidate-faction-189","mode":"faction","answer":"Ulthwe","aliases":[]},{"id":"candidate-faction-190","mode":"faction","answer":"Biel-Tan","aliases":[]},{"id":"candidate-faction-191","mode":"faction","answer":"Iyanden","aliases":[]},{"id":"candidate-faction-192","mode":"faction","answer":"Saim-Hann","aliases":[]},{"id":"candidate-faction-193","mode":"faction","answer":"Alaitoc","aliases":[]},{"id":"candidate-faction-194","mode":"faction","answer":"Hive Fleet Leviathan","aliases":[]},{"id":"candidate-faction-195","mode":"faction","answer":"Hive Fleet Kraken","aliases":[]},{"id":"candidate-faction-196","mode":"faction","answer":"Hive Fleet Behemoth","aliases":[]}]);$('guess').addEventListener('input',suggest);for(const [id,name] of Object.entries(modes)){const b=document.createElement('button');b.dataset.mode=id;b.textContent=name;b.onclick=()=>{mode=id;resetPractice();$('guess').value='';render();};$('modes').append(b);}$('toggle').onclick=()=>{practice=!practice;resetPractice();$('guess').value='';render();};$('next').onclick=()=>{practiceRound++;resetPractice();$('guess').value='';render();};$('form').onsubmit=e=>{e.preventDefault();
if(!practice)syncQuiz();
const g=$('guess').value.trim(),s=state(),q=question();
if(s.won||s.guesses.length>=5){render();return;}
if(!normalize(g))return;s.guesses.push(g);s.won=resolveGuess(g,catalogue.filter(item=>item.mode===mode))?.id===q.id;if(!practice){persist();window.dispatchEvent(new Event('daily-progress'));}$('guess').value='';render();};$('share').onclick=async()=>{const s=state();const msg='GrimDaily '+day+' · '+modes[mode]+'\n'+(s.won?s.guesses.length:'X')+'/5 '+'🟥'.repeat(s.guesses.length-(s.won?1:0))+(s.won?'🟩':'')+'\n'+location.origin+location.pathname;try{await navigator.clipboard.writeText(msg);$('share').textContent='Copied!';}catch{window.prompt('Copy your result',msg);}};render();
  window.addEventListener('storage',event=>{
    if(event.key===storageKey){syncQuiz();render();}
  });
  window.addEventListener('focus',checkDate);
  document.addEventListener('visibilitychange',checkDate);
  setInterval(checkDate,30000);
  checkDate();
  initOptionalGame('Sector Conquest','show-conquest',initConquest);
  initOptionalGame('Model Detective','show-model',initModelDetective);}
function initOptionalGame(name,buttonId,initialize){
  try { initialize(); } catch(error) { console.error(name+' initialization failed',error); const button=$(buttonId); if(button){button.disabled=true;button.title=name+' temporarily unavailable';} }
}
init().catch(error=>{console.error('Daily puzzle initialization failed',error);$('heading').textContent='Could not load puzzles';$('result').textContent='Try refreshing the page.';$('form').hidden=true;$('toggle').disabled=true;});

// Sector Conquest: independent daily tactical board, without changing quiz saves.
function initConquest(){
  const size=5, count=25, startSupply=10;
  const key='grimdaily-conquest-v1:'+day;
  const panel=$('conquest'), board=$('sector-board');
  let training=false, round=0, selected=-1, run;
  function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
  function shuffle(items,rng){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  // Exclude all four daily answers so playing the board cannot spoil the quizzes.
  const pool=bank.filter(q=>{
    const ids=scheduleIds[q.mode];
    const dailyId=dayNumber<scheduleStart?bank.filter(x=>x.mode===q.mode)[dayNumber%3].id:ids[(dayNumber-scheduleStart)%ids.length];
    return q.id!==dailyId;
  });
  function fresh(){
    const rng=random(dayNumber*137+ (training?1009+round*7919:0));
    const picks=shuffle(pool,rng).slice(0,count);
    return {tiles:Array(count).fill(0),ids:picks.map(q=>q.id),supply:startSupply,outcome:'',moves:0};
  }
  function load(){try{const old=JSON.parse(localStorage.getItem(key)||'null');if(old&&old.tiles.length===count&&old.ids.length===count&&old.ids.every(id=>pool.some(q=>q.id===id)))return old;}catch{}return fresh();}
  let dailyRun,writeFailed=false;
  function save(){
    if(training)return;
    dailyRun=run;
    try{localStorage.setItem(key,JSON.stringify(run));writeFailed=false;}
    catch{writeFailed=true;}
  }
  function syncBoard(){
    if(training)return false;
    const latest=load();
    if(latest.moves<=run.moves)return false;
    run=dailyRun=latest;
    selected=-1;
    $('sector-feedback').textContent='Board updated from another tab. Select a sector to continue.';
    draw();
    return true;
  }
  function neighbours(i){
    const r=Math.floor(i/size),c=i%size;
    // Offset rows make a hex-style six-neighbour grid.
    const offsets=r%2?[[0,-1],[0,1],[-1,0],[-1,1],[1,0],[1,1]]:[[0,-1],[0,1],[-1,-1],[-1,0],[1,-1],[1,0]];
    return offsets.map(([dr,dc])=>[r+dr,c+dc]).filter(([y,x])=>y>=0&&y<size&&x>=0&&x<size).map(([y,x])=>y*size+x);
  }
  function reachable(allowNeutral){
    const permitted=i=>run.tiles[i]===1||(allowNeutral&&run.tiles[i]===0);
    const seen=new Set(), queue=[];
    for(let i=0;i<count;i+=size)if(permitted(i)){seen.add(i);queue.push(i);}
    while(queue.length){const i=queue.shift();for(const j of neighbours(i))if(permitted(j)&&!seen.has(j)){seen.add(j);queue.push(j);}}
    return seen;
  }
  function canAttack(i){return !run.outcome&&run.tiles[i]===0&&(i%size===0||neighbours(i).some(j=>run.tiles[j]===1));}
  function check(){
    if([...reachable(false)].some(i=>i%size===size-1))run.outcome='victory';
    else if(run.supply<=0||![...reachable(true)].some(i=>i%size===size-1))run.outcome='defeat';
  }
  // Board units use a 560 × 460 viewBox, shared by the tiles and supply overlay.
  function centre(i){
    const r=Math.floor(i/size);
    return [55+100*(i%size)+50*(r%2),62+84*r];
  }
  function supplyLines(){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 560 460');
    svg.setAttribute('aria-hidden','true');
    const links=[];
    for(let i=0;i<count;i++){
      if(run.tiles[i]!==1)continue;
      const [x,y]=centre(i);
      const ends=neighbours(i).filter(j=>j>i&&run.tiles[j]===1).map(centre);
      if(i%size===0)ends.push([0,y]);
      if(i%size===size-1)ends.push([560,y]);
      for(const [a,b] of ends)links.push('M'+x+' '+y+'L'+a+' '+b);
    }
    if(links.length){
      const path=document.createElementNS(svg.namespaceURI,'path');
      path.setAttribute('d',links.join(' '));
      svg.append(path);
      board.append(svg);
    }
  }
  function draw(){
    if($('save-warning'))$('save-warning').hidden=training||!writeFailed;
    panel.dataset.outcome=run.outcome;
    panel.classList.toggle('low',run.supply<=3&&!run.outcome);
    $('sector-mode').textContent=training?'TRAINING SIMULATION':'DAILY OPERATION';
    $('sector-toggle').textContent=training?'Return to daily':'Training mode';
    $('sector-supply').textContent=run.supply+' / '+startSupply;
    $('sector-captured').textContent=run.tiles.filter(t=>t===1).length;
    $('sector-meter').style.width=(run.supply/startSupply*100)+'%';
    board.replaceChildren();
    for(let r=0;r<size;r++){
      const row=document.createElement('div');row.className='sector-row';
      for(let c=0;c<size;c++){
        const i=r*size+c,q=pool.find(x=>x.id===run.ids[i]), t=run.tiles[i];
        const b=document.createElement('button');b.type='button';
        b.className='sector-tile '+(t===1?'captured':t===2?'lost':canAttack(i)?'available':'locked')+(selected===i?' selected':'');
        b.textContent=t===1?'✓':t===2?'×':({character:'♜',unit:'◆',weapon:'⚔',faction:'⬡'}[q.mode]||'?');
        b.setAttribute('aria-label','Sector '+(i+1)+', '+q.mode+', '+(t===1?'captured':t===2?'lost':canAttack(i)?'available':'locked'));
        const [x,y]=centre(i);
        b.style.left=x/560*100+'%';
        b.style.top=y/460*100+'%';
        b.dataset.coord=String.fromCharCode(65+r)+(c+1);
        b.disabled=!canAttack(i);
        b.onclick=()=>{selected=i;draw();showQuestion();
          $('sector-question').scrollIntoView({block:'nearest'});};row.append(b);
      }
      board.append(row);
    }
    supplyLines();
    $('sector-status').textContent=run.outcome==='victory'?'VICTORY — supply route secured!':run.outcome==='defeat'?(run.supply?'DEFEAT — route blocked':'DEFEAT — supply exhausted'):selected>=0?'Answer correctly to secure this sector.':'Select a highlighted sector to advance.';
    $('sector-share').hidden=training||!run.outcome;
    $('sector-restart').hidden=!training;
    if(selected<0||run.outcome)$('sector-question').hidden=true;
  }
  function showQuestion(){
    if(!canAttack(selected))return;
    const q=pool.find(x=>x.id===run.ids[selected]);
    const rng=random(dayNumber*53+selected*277+(training?round*7919+1009:0));
    const distractors=shuffle(pool.filter(x=>x.mode===q.mode&&x.id!==q.id),rng).slice(0,3);
    const options=shuffle([q,...distractors],rng);
    $('sector-question').hidden=false;
    $('sector-question').firstElementChild.textContent='INTERCEPT / '+String.fromCharCode(65+Math.floor(selected/5))+(selected%5+1)+' · '+q.mode.toUpperCase();
    $('sector-clue').textContent=q.clues[1]+' '+q.clues[2]+' '+q.clues[3];
    $('sector-options').replaceChildren();
    for(const choice of options){
      const b=document.createElement('button');b.type='button';b.textContent=choice.answer;
      b.onclick=()=>{
        if(syncBoard()||!canAttack(selected))return;
        const i=selected;run.moves++;run.supply--;
        run.tiles[i]=choice.id===q.id?1:2;
        $('sector-feedback').textContent=choice.id===q.id?'Sector captured.':'Sector lost. Correct answer: '+q.answer;
        selected=-1;check();save();draw();
        if(!training)window.dispatchEvent(new Event('daily-progress'));
        const tile=board.querySelectorAll('.sector-tile')[i];
        tile.classList.add('resolved');
        if(run.outcome)$('sector-status').scrollIntoView({block:'nearest'});
        else tile.scrollIntoView({block:'nearest'});
      };
      $('sector-options').append(b);
    }
  }
  function resetFeedback(){$('sector-feedback').textContent='';selected=-1;}
  run=dailyRun=load();
  window.addEventListener('storage',event=>{if(event.key===key)syncBoard();});
  $('sector-toggle').onclick=()=>{training=!training;resetFeedback();run=training?fresh():dailyRun;syncBoard();draw();};
  $('sector-restart').onclick=()=>{round++;resetFeedback();run=fresh();draw();};
  $('sector-share').onclick=async()=>{
    const rows=Array.from({length:size},(_,r)=>run.tiles.slice(r*size,r*size+size).map(t=>t===1?'🟩':t===2?'🟥':'⬛').join('')).join('\n');
    const msg='GrimDaily Sector Conquest '+day+'\n'+run.outcome.toUpperCase()+' • '+run.supply+' supply remaining\n'+rows+'\n'+location.origin+location.pathname;
    try{await navigator.clipboard.writeText(msg);$('sector-share').textContent='Copied!';}catch{window.prompt('Copy result',msg);}
  };
  function open(show){
    panel.hidden=!show;$('quiz-area').hidden=show;$('model-detective').hidden=true;$('show-model').classList.remove('active');$('show-model').setAttribute('aria-pressed','false');
    $('show-conquest').setAttribute('aria-pressed',String(show));
    $('show-quizzes').setAttribute('aria-pressed',String(!show));
    $('show-conquest').classList.toggle('active',show);$('show-quizzes').classList.toggle('active',!show);
    if(show)draw();
  }
  $('show-conquest').onclick=()=>open(true);$('show-quizzes').onclick=()=>open(false);
  draw();
}

// Model Detective: private local photo practice and approved catalogue support.
// No photo leaves this browser. Only entries with recorded public permission are used in daily mode.
function initModelDetective(){
  const approved=[]; // Add entries {id,answer,aliases,faction,src,source,credit,permission:'approved',cropX,cropY} only after rights review.
  let cards=[],current=null,attempts=[],won=false,practice=true,objectURL=null,round=0,loaded=false;
  const dailyKey='grimdaily-model-v1:'+day;
  const model=$('model-photo'),stage=$('model-stage'),form=$('model-form');
  const zoom=[4.2,3,2.1,1.45,1];
  function finished(){return won||attempts.length>=5;}
  function renderModel(){
    const done=finished(),n=done?4:Math.min(attempts.length,4);
    $('model-stage').hidden=!current||!loaded;
    $('model-empty').hidden=!!current&&loaded;
    $('model-empty').textContent=current?'Loading photo…':'No approved daily photographs yet. Add a photo for local practice.';
    $('model-step').textContent=current?'SCAN '+(n+1)+' / 5':'AWAITING INTELLIGENCE';
    model.style.transform='scale('+zoom[n]+')';
    model.style.transformOrigin=(current?.cropX??50)+'% '+(current?.cropY??50)+'%';
    model.style.filter=done?'none':'contrast('+(1.35-n*.0875)+') saturate('+(0.25+n*.1875)+') blur('+([3,1.5,.5,0,0][n])+'px)';
    stage.classList.toggle('decoded',done);
    $('model-progress').replaceChildren(...Array.from({length:5},(_,i)=>{const el=document.createElement('span');el.className=i<attempts.length?(won&&i===attempts.length-1?'correct':'wrong'):i===attempts.length?'current':'';return el;}));
    form.hidden=!current||!loaded||done;
    $('model-result').textContent=done&&current?(won?'Identified! ':'Identity revealed: ')+current.answer:'';
    $('model-credit').textContent=done&&current?current.credit||'Local practice photograph':'';
    $('model-source').hidden=!(done&&current?.source);
    if(current?.source)$('model-source').href=current.source;
    $('model-next').hidden=!practice||cards.length<2;
    $('model-share').hidden=practice||!done;
    $('model-attempts').replaceChildren(...attempts.map((a,i)=>{const li=document.createElement('li');li.textContent=(won&&i===attempts.length-1?'✓ ':'✗ ')+a;return li;}));
  }
  function choose(card){
    if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null;}
    current=card;attempts=[];won=false;loaded=false;
    if(!practice&&card)try{const s=JSON.parse(localStorage.getItem(dailyKey)||'null');if(s?.id===card.id){attempts=s.attempts;won=s.won;}}catch{}
    $('model-guess').value='';
    if(card){if(card.file)objectURL=URL.createObjectURL(card.file);model.src=objectURL||card.src;}else model.removeAttribute('src');
    renderModel();
  }
  model.onload=()=>{loaded=true;renderModel();};
  model.onerror=()=>{loaded=false;renderModel();$('model-empty').textContent='Photo unavailable. Choose another image.';};
  $('model-upload-form').onsubmit=e=>{
    e.preventDefault();
    const file=$('model-file').files[0],answer=$('model-name').value.trim();
    if(!file||!file.type.startsWith('image/')||file.size>20000000||!normalize(answer)){
      $('model-upload-status').textContent='Choose an image under 20 MB and enter its model name.';return;
    }
    cards.push({id:'local-'+cards.length,answer,aliases:$('model-aliases').value.split(',').map(s=>s.trim()).filter(Boolean),file,cropX:50,cropY:50});
    practice=true;round=cards.length-1;choose(cards[round]);
    $('model-upload-form').reset();$('model-upload-status').textContent=cards.length+' local photo(s) loaded. Files are never uploaded to GrimDaily.';
    $('model-setup').open=false;
  };
  $('model-next').onclick=()=>{round=(round+1)%cards.length;choose(cards[round]);};
  $('model-guess').addEventListener('input',()=>{
    const g=normalize($('model-guess').value),list=$('model-suggestions');list.replaceChildren();
    if(g.length<2)return;
    const options=catalogue.filter(q=>q.mode==='unit'||q.mode==='character').filter(q=>[q.answer,...q.aliases].some(a=>normalize(a).includes(g)||(g.length>=4&&distance(g,normalize(a).slice(0,g.length))<=1))).slice(0,10);
    for(const q of options){const el=document.createElement('option');el.value=q.answer;list.append(el);}
  });
  form.onsubmit=e=>{
    e.preventDefault();const g=$('model-guess').value.trim();
    if(!current||!loaded||finished()||!normalize(g))return;
    attempts.push(g);
    const candidates=[current,...catalogue.filter(q=>(q.mode==='unit'||q.mode==='character')&&normalize(q.answer)!==normalize(current.answer))];
    won=resolveGuess(g,candidates)?.id===current.id;
    if(!practice)try{localStorage.setItem(dailyKey,JSON.stringify({id:current.id,attempts,won}));}catch{}
    $('model-guess').value='';$('model-suggestions').replaceChildren();renderModel();
  };
  $('model-skip').onclick=()=>{if(!current||!loaded||finished())return;attempts.push('Scan requested');if(!practice)try{localStorage.setItem(dailyKey,JSON.stringify({id:current.id,attempts,won}));}catch{}renderModel();};
  $('model-share').onclick=async()=>{const message='GrimDaily Model Detective '+day+'\n'+(won?attempts.length:'X')+'/5 '+ '🟥'.repeat(attempts.length-(won?1:0))+(won?'🟩':'')+'\n'+location.origin+location.pathname;try{await navigator.clipboard.writeText(message);$('model-share').textContent='Copied!';}catch{window.prompt('Copy result',message);}};
  $('model-daily').disabled=!approved.length;
  $('model-daily').onclick=()=>{practice=false;choose(approved[dayNumber%approved.length]);};
  $('model-practice').onclick=()=>{practice=true;choose(cards[round]||null);};
  $('show-model').onclick=()=>{for(const id of ['quiz-area','conquest'])$(id).hidden=true;$('model-detective').hidden=false;for(const id of ['show-quizzes','show-conquest','show-model']){$(id).classList.toggle('active',id==='show-model');$(id).setAttribute('aria-pressed',String(id==='show-model'));}};
  renderModel();
}
