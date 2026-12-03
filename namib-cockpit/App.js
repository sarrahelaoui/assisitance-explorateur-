const $=id=>document.getElementById(id);
function toggleCopilot(){$("copilot").classList.toggle("open");}
function toggleSide(){$("side").classList.toggle("-translate-x-full");$("veil").classList.toggle("hidden");}
function toggleTheme(){const d=document.documentElement.classList.toggle("dark");try{localStorage.setItem("theme",d?"dark":"light")}catch(e){}}
try{const t=localStorage.getItem("theme");if(t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches)document.documentElement.classList.add("dark")}catch(e){}

const S={tAir:38,tGr:66,hum:14,wind:22,hr:84,water:78,bat:92,lat:-24.7261,lon:15.3321,dist:3.2};
const hist=Array.from({length:30},()=>38);
const r=(v,a,b,s)=>Math.min(b,Math.max(a,v+(Math.random()-.5)*s));
function risk(){let s=0;s+=Math.max(0,S.tAir-35)*6;s+=Math.max(0,S.hr-90)*1.2;s+=Math.max(0,20-S.hum)*1.5;s+=Math.max(0,50-S.water)*.5;return Math.min(100,Math.round(s));}
function riskLbl(x){return x<35?"Faible":x<65?"Modéré – hydratez-vous":"ÉLEVÉ – reportez la sortie"}
function addAlert(t,hi){const li=document.createElement("li");li.className="rounded-lg border-l-4 bg-gray-50 px-3.5 py-2.5 text-sm dark:bg-white/5 "+(hi?"border-red-500":"border-orange-400");
  li.textContent=new Date().toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})+" · "+t;$("alerts").prepend(li);}
function snake(){addAlert("🐍 Serpent détecté par CH2019 à ~120 m, secteur nord-est. Restez à distance.",true);}

function drawChart(){
  const W=600,H=190,mn=28,mx=48,n=hist.length;
  const pts=hist.map((v,i)=>[i*W/(n-1),H-10-((v-mn)/(mx-mn))*(H-30)]);
  let d="M"+pts[0][0]+","+pts[0][1];
  for(let i=1;i<n;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i],cx=(x0+x1)/2;d+=` C${cx},${y0} ${cx},${y1} ${x1},${y1}`;}
  $("line").setAttribute("d",d);
  $("area").setAttribute("d",d+` L${W},${H} L0,${H} Z`);
}

function tick(){
  S.tAir=r(S.tAir,30,47,1.2);S.tGr=S.tAir+r(28,20,32,3);S.hum=r(S.hum,6,30,2);S.wind=r(S.wind,5,60,5);
  S.hr=r(S.hr,65,130,6);S.water=Math.max(0,S.water-.05);S.bat=Math.max(0,S.bat-.02);
  hist.push(S.tAir);hist.shift();drawChart();
  $("tAir").textContent=Math.round(S.tAir)+" °C";$("tGr").textContent=Math.round(S.tGr)+" °C";
  $("hum").textContent=Math.round(S.hum)+" %";$("wind").textContent=Math.round(S.wind)+" km/h";
  $("hr").textContent=Math.round(S.hr)+" bpm";$("water").textContent=S.water.toFixed(0)+" %";$("bat").textContent=S.bat.toFixed(0)+" %";
  const k=risk();$("riskNum").textContent=k+"/100";$("riskTxt").textContent=riskLbl(k);
  $("riskPin").style.left="calc("+k+"% - 3px)";
  $("gps").textContent=S.lat.toFixed(4)+"° S, "+S.lon.toFixed(4)+"° E";
  $("heli").textContent=S.dist.toFixed(1)+" km (cap 045°)";$("camp").textContent=(S.dist+1.4).toFixed(1)+" km (cap 210°)";
  if(k>=65&&!tick.w){tick.w=1;addAlert("🔥 Risque élevé de coup de chaleur détecté.",true);}
  if(k<50)tick.w=0;
  if(S.wind>50&&!tick.s){tick.s=1;addAlert("⛈️ Vent fort : risque d’orage ou de tempête de sable.",true);}
  if(S.wind<40)tick.s=0;
}

/* Check-list */
const items=["Radio chargée et testée","Téléphone chargé + batterie externe","Eau : 4 jours (≥ 24 L)","Vivres 4 jours","Balise de détresse / GPS","Trousse de secours + sérum anti-venin","Connectique et câbles adaptés","Panneau solaire portable","QrX16 : batterie > 80 %","Crème solaire, chapeau, lunettes"];
$("cl").innerHTML=items.map((t,i)=>`<label class="flex cursor-pointer items-center gap-3 border-b border-gray-100 px-1 py-3 text-sm last:border-0 dark:border-gray-800"><input type="checkbox" data-i="${i}" class="size-5 rounded-md border-gray-300 text-brand-500 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900">${t}</label>`).join("");
function upd(){const c=[...document.querySelectorAll("#cl input")],n=c.filter(x=>x.checked).length;
  $("prog").style.width=(n/c.length*100)+"%";$("progTxt").textContent=n+" / "+c.length+" vérifiés";}
$("cl").addEventListener("change",upd);upd();

/* Appel sécurité */
let ct=null;
function callSec(){
  if(ct)return;
  $("copilot").classList.add("open");
  let n=5;
  $("callBtn").textContent="ANNULER L’APPEL";$("callBtn").onclick=cancelCall;
  const tk=()=>{
    if(n>0){$("callState").innerHTML=`<p><b>Appel dans ${n} s…</b></p>`;n--;}
    else{clearInterval(ct);
      $("callState").innerHTML=`<p><b>📡 Appel en cours – Star Command</b><br>Position envoyée : ${S.lat.toFixed(4)}° S, ${S.lon.toFixed(4)}° E<br>Pouls ${Math.round(S.hr)} bpm · Air ${Math.round(S.tAir)} °C · Eau ${S.water.toFixed(0)} %<br>Hélisurface : ${S.dist.toFixed(1)} km. QrX16 prêt au retour automatique.</p>`;
      addAlert("📞 Centre de Sécurité contacté, position transmise.",true);}
  };
  tk();ct=setInterval(tk,1000);
}
function cancelCall(){
  clearInterval(ct);ct=null;
  $("callBtn").textContent="APPELER LE CENTRE DE SÉCURITÉ";$("callBtn").onclick=callSec;
  $("callState").innerHTML="<p>Appel annulé. En cas de danger, appuyez à nouveau.</p>";
}

/* Copilote : règles + mots-clés, 100 % local */
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const KB=[
 {k:["chaleur","insolation","malaise","risque"],a:()=>`Risque de coup de chaleur : ${risk()}/100 (${riskLbl(risk())}).\nConseils : ombre, boire par petites gorgées, mouiller nuque et poignets, repos. Si confusion ou nausées : appelez la sécurité.`},
 {k:["serpent","cobra","vipere","morsure"],a:()=>"Serpent : restez immobile puis reculez lentement. Ne courez pas. En cas de morsure : immobilisez le membre, pas de garrot, appelez le Centre de Sécurité immédiatement."},
 {k:["meteo","temps","orage","vent","tempete","temperature"],a:()=>`Maintenant : air ${Math.round(S.tAir)} °C, sol ${Math.round(S.tGr)} °C, humidité ${Math.round(S.hum)} %, vent ${Math.round(S.wind)} km/h.\n${S.wind>50?"⚠️ Vent fort, évitez les dunes exposées.":"Pas d’orage imminent détecté."}`},
 {k:["eau","boire","hydrat","soif"],a:()=>`Réserve d’eau : ${S.water.toFixed(0)} %. Prévoyez au moins 6 L/jour par forte chaleur. ${S.water<40?"⚠️ Niveau bas : rationnez et rentrez.":""}`},
 {k:["robot","qrx","mule","batterie"],a:()=>`QrX16 : batterie ${S.bat.toFixed(0)} %. En cas de souci vital, montez dessus : retour automatique vers le camp ou l’hélisurface.`},
 {k:["heli","atterrissage","camp","retour","itineraire"],a:()=>`Hélisurface à ${S.dist.toFixed(1)} km (cap 045°), camp à ${(S.dist+1.4).toFixed(1)} km (cap 210°).`},
 {k:["position","gps","ou suis"],a:()=>`Position : ${S.lat.toFixed(4)}° S, ${S.lon.toFixed(4)}° E.`},
 {k:["check","liste","sortie","materiel","paquetage","verifier"],a:()=>{const c=[...document.querySelectorAll("#cl input")];const m=items.filter((_,i)=>!c[i].checked);return m.length?"Il reste à vérifier :\n• "+m.join("\n• "):"✅ Check-list complète, bonne sortie !"}},
 {k:["sos","danger","urgence","secours","aide","appel"],a:()=>"En danger : appuyez sur le bouton rouge « Appeler le Centre de Sécurité ». Votre position et vos constantes sont envoyées automatiquement."},
 {k:["bonjour","salut","salam","hello"],a:()=>"Bonjour explorateur ! Je peux vous renseigner sur la météo, l’eau, le risque de chaleur, QrX16, la check-list ou la sécurité."}
];
const Q=["Risque de chaleur ?","Météo maintenant","Où est l’hélisurface ?","État de QrX16","Que me reste-t-il à vérifier ?","Que faire face à un serpent ?","Niveau d’eau"];
function say(t,c){const d=document.createElement("div");d.className="max-w-[90%] rounded-2xl px-3.5 py-2 text-sm whitespace-pre-line "+(c==="u"?"self-end rounded-br-sm bg-brand-500 text-white":"self-start rounded-bl-sm bg-gray-100 text-gray-800 dark:bg-white/5 dark:text-white/90");d.textContent=t;$("msgs").appendChild(d);$("msgs").scrollTop=1e9;}
function ask(t){say(t,"u");const n=norm(t);const h=KB.find(e=>e.k.some(w=>n.includes(w)));
  say(h?h.a():"Je n’ai pas de réponse fiable à cette question hors ligne. Essayez un des sujets proposés ou appelez le Centre de Sécurité si c’est urgent.","b");}
function send(){const v=$("q").value.trim();if(v){$("q").value="";ask(v);}}
$("q").addEventListener("keydown",e=>{if(e.key==="Enter")send();});
$("chips").innerHTML=Q.map((t,i)=>`<button data-i="${i}" class="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs text-brand-500 hover:bg-brand-500 hover:text-white dark:border-gray-700 dark:bg-white/5">${t}</button>`).join("");
$("chips").addEventListener("click",e=>{if(e.target.dataset.i)ask(Q[e.target.dataset.i]);});
say("Bonjour, je suis votre copilote. Posez-moi une question ou choisissez un sujet ci-dessous.","b");

/* Réseau */
function net(){const o=navigator.onLine;$("net").textContent=o?"En ligne":"Hors ligne";$("net").className="rounded-full px-3 py-1 text-xs font-medium text-white "+(o?"bg-green-500":"bg-gray-400");}
addEventListener("online",net);addEventListener("offline",net);net();

addAlert("🐍 Serpent détecté par CH2019 près du camp (secteur sud).",true);
addAlert("☀️ Température au sol élevée : limitez les efforts de 12 h à 16 h.");
if("serviceWorker" in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
tick();setInterval(tick,2000);
