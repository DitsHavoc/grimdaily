// Read-only projection of existing daily saves. Dates stay aligned with the open game.
const el=id=>document.getElementById(id);
const motion=el('motion');
function read(key){
  try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}
}
let paused=read('grimdaily-motion')===false;
function applyMotion(){
  document.documentElement.classList.toggle('paused',paused);
  motion.textContent=paused?'Resume motion':'Pause motion';
}
applyMotion();
motion.hidden=matchMedia('(prefers-reduced-motion: reduce)').matches;
motion.onclick=()=>{
  paused=!paused;
  applyMotion();
  try{localStorage.setItem('grimdaily-motion',JSON.stringify(!paused));}catch{}
};
const now=new Date();
const today=(now.getUTCDay()+6)%7;
const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const sectors=['Ember','Cinder','Dusk','Hollow','Vesper','Pyre','Crown'];
let selected=today;
const nodes=days.map((label,i)=>{
  const button=document.createElement('button');
  button.innerHTML='<span></span>'+label;
  if(i===today)button.setAttribute('aria-current','date');
  button.onclick=()=>{selected=i;update();};
  el('route').append(button);
  return button;
});
function update(){
  const quiz=read('grimdaily-v1')||{};
  let secured=0;
  nodes.forEach((button,i)=>{
    const date=new Date(+now+(i-today)*86400000).toISOString().slice(0,10);
    const wins=['character','unit','weapon','faction'].filter(m=>quiz[date+':'+m]?.won).length;
    const victory=read('grimdaily-conquest-v1:'+date)?.outcome==='victory';
    const won=i<=today&&(wins>0||victory);
    if(won)secured++;
    const status=i>today?'Opens '+date.slice(5):won?wins+'/4 puzzles won'+(victory?' · Conquest won':''):i===today?'Awaiting first win':'Missed';
    if(i===selected)el('intel').textContent=sectors[i]+' · '+status;
    if(i===today)el('objective').textContent=won?'Sector secured. Win on another day to advance your weekly medal.':'Win a daily puzzle or Sector Conquest to secure today’s sector.';
    button.setAttribute('aria-pressed',String(i===selected));
    button.setAttribute('aria-label',days[i]+' '+sectors[i]+', '+status);
    button.classList.toggle('secured',won);
    button.firstChild.textContent=won?'✓':i===today?'◆':i<today?'×':'·';
  });
  const medal=secured===7?'Gold':secured>=5?'Silver':secured>=3?'Bronze':'Campaign';
  el('medal').textContent=medal+' · '+secured+'/7';
  el('campaign').hidden=false;
}
update();
window.addEventListener('daily-progress',update);
window.addEventListener('storage',update);
