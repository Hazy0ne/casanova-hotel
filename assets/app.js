(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const LS={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const LG=['it','de','en'];let li=LG.indexOf(LS.get('hc-lang','it'));if(li<0)li=0;
const T=(...a)=>a[li];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const loc=()=>['it-IT','de-DE','en-GB'][li];
const eur=n=>new Intl.NumberFormat(loc(),{style:'currency',currency:'EUR',minimumFractionDigits:Number.isInteger(n)?0:2}).format(n);
/* dates are ISO strings, handled in UTC */
const D=s=>new Date(s+'T00:00:00Z'),iso=d=>d.toISOString().slice(0,10),add=(s,n)=>{const d=D(s);d.setUTCDate(d.getUTCDate()+n);return iso(d)};
const fmt=(s,o={day:'numeric',month:'long'})=>D(s).toLocaleDateString(loc(),{...o,timeZone:'UTC'});
const now=new Date(),today=iso(new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())));
let Y=now.getFullYear();if(today>=`${Y}-09-30`)Y++;
const OPEN=`${Y}-05-15`,LAST=`${Y}-09-30`,FIRST=today>OPEN?today:OPEN;
const rate=(s,b)=>{const m=+s.slice(5,7)*100+ +s.slice(8);const r=RATES.find(r=>m>=r[0]&&m<=r[1]);return r?(b==='fb'?r[2]:r[3]):null};
const kidF=a=>KIDS.find(k=>a>=k[0]&&a<=k[1])[2];
const S0={from:null,to:null,ad:2,ch:[],board:'hb',room:null,opt:{}};
let S={...S0,...LS.get('hc-book',{})};
if(S.from&&(S.from<FIRST||!S.to||S.to>add(LAST,1)))S.from=S.to=null;
const save=()=>LS.set('hc-book',S);
const nights=()=>S.from&&S.to?Math.round((D(S.to)-D(S.from))/864e5):0;
const people=()=>S.ad+S.ch.filter(a=>a==null||a>2).length;
function fits(id){const n=people();
 if(id==='singola')return n===1?'':T('Per una sola persona','Nur für eine Person','For one person only');
 if(id==='famiglia')return n>=4?'':T('Da 4 persone in su','Ab 4 Personen','For 4 people or more');
 return n<=3?'':T('Per 4 o più persone servono due camere','Ab 4 Personen sind zwei Zimmer nötig','4 or more people need two rooms')}
function quote(){ // null if dates, ages or price are missing
 const n=nights();if(!n||S.board==='bb'||S.ch.some(a=>a==null))return null;
 let ad=0;const kids=S.ch.map(()=>0),per={};
 for(let i=0;i<n;i++){const r=rate(add(S.from,i),S.board);per[r]=(per[r]||0)+1;ad+=r*S.ad;S.ch.forEach((a,j)=>kids[j]+=r*kidF(a))}
 const single=people()===1?SINGLE*n:0;
 return{n,ad,kids,single,per,tot:ad+kids.reduce((a,b)=>a+b,0)+single}}
const board=b=>({hb:T('Mezza pensione','Halbpension','Half board'),fb:T('Pensione completa','Vollpension','Full board'),bb:T('Camera e colazione','Zimmer mit Frühstück','Bed and breakfast')})[b];
const guests=()=>{const a=S.ad+' '+(S.ad===1?T('adulto','Erwachsener','adult'):T('adulti','Erwachsene','adults'));const c=S.ch.length;return c?a+', '+c+' '+(c===1?T('bambino','Kind','child'):T('bambini','Kinder','children')):a};
const cap=k=>PH[k][4+li],src=k=>`assets/img/${k}.jpg`;
const img=(k,lazy=1)=>`<img src="${src(k)}" width="${PH[k][1]}" height="${PH[k][2]}" alt="${esc(cap(k))}"${lazy?' loading="lazy"':''}>`;
const exTag=k=>PH[k][3]?`<span class="tag">${T('Immagine di esempio','Beispielbild','Sample image')}</span>`:'';
const ph=(k,set,lazy=1)=>`<button type="button" class="ph" data-lb="${k}" data-set="${set.join()}" aria-label="${T('Ingrandite','Vergrößern','Enlarge')}: ${esc(cap(k))}">${img(k,lazy)}${exTag(k)}</button>`;
const pic=k=>`<div class="ph">${img(k)}${exTag(k)}</div>`;
const li_=(a,b)=>`<li><span>${a}</span><b>${b}</b></li>`;
const NAV=()=>[['camere',T('Camere','Zimmer','Rooms')],['foto',T('Foto','Fotos','Photos')],['prezzi',T('Prezzi','Preise','Prices')],['cesenatico',T('Mare e dintorni','Strand und Umgebung','Beach and area')],['arrivare',T('Come arrivare','Anreise','Getting here')]];
const book=()=>T('Prenotate','Buchen','Book');

function shell(cur){
 document.documentElement.lang=LG[li];
 $('#skip').textContent=T('Vai al contenuto','Zum Inhalt','Skip to content');
 $('#draft').textContent=T("Bozza di design: non è il sito ufficiale dell'hotel.",'Gestaltungsentwurf: nicht die offizielle Website des Hotels.',"Design draft: not the hotel's official website.");
 $('#top').innerHTML=`<div class="wrap"><a class="mark" href="#/" aria-label="Hotel Casanova, Home">H. Casanova</a>
 <nav class="menu" id="menu">${NAV().map(([h,n])=>`<a href="#/${h}"${cur===h?' aria-current="page"':''}>${n}</a>`).join('')}</nav>
 <div class="lang" role="group" aria-label="${T('Lingua','Sprache','Language')}">${LG.map((l,i)=>`<button data-lang="${i}" aria-pressed="${i===li}" aria-label="${['Italiano','Deutsch','English'][i]}">${l.toUpperCase()}</button>`).join('')}</div>
 <a class="btn" href="#/prenota">${book()}</a><button class="burger" aria-expanded="false" aria-controls="menu">Menu</button></div>`;
 $('#foot').innerHTML=`<div class="wrap"><div class="stack"><div class="mark">H. Casanova</div><p>Hotel Casanova **<br>Via Enrico Fermi 15, Villamarina<br>47042 Cesenatico (FC)</p><p>CIN ${HOTEL.cin}</p></div>
 <nav aria-label="Footer">${NAV().map(([h,n])=>`<a href="#/${h}">${n}</a>`).join('')}<a href="#/prenota">${book()}</a></nav>
 <div class="stack"><p><a href="tel:${HOTEL.telh}">${HOTEL.tel}</a><br><a href="mailto:${HOTEL.mail}">${HOTEL.mail}</a></p><p>${T('Aperto in estate, dal 15 maggio a settembre.','Im Sommer geöffnet, vom 15. Mai bis September.','Open in summer, from 15 May to September.')}</p></div></div>`;
 $('#dock').hidden=cur==='prenota';$('#dock').style.display=cur==='prenota'?'none':'';
 $('#dock').innerHTML=`<a class="btn alt" href="tel:${HOTEL.telh}">${T('Chiamate','Anrufen','Call')}</a><a class="btn" href="#/prenota">${T('Calcolate e prenotate','Preis und Buchung','Price and booking')}</a>`}

const boardSel=()=>`<select class="inp" data-s="board">${['hb','fb','bb'].map(b=>`<option value="${b}"${S.board===b?' selected':''}>${board(b)}</option>`).join('')}</select>`;
const datesTxt=()=>nights()?`${fmt(S.from,{day:'numeric',month:'short'})} – ${fmt(S.to,{day:'numeric',month:'short'})}`:T('Scegliete le date','Daten wählen','Choose dates');
const roomCard=r=>`<a class="room" href="#/camera/${r.id}">${pic(r.ph[0])}<div class="row"><h3>${r.n[li]}</h3><span class="price">${T('da','ab','from')} ${eur(57+(r.id==='singola'?SINGLE:0))} ${T('a persona','pro Person','per person')}</span></div><p>${r.d[li]}</p></a>`;
const priceNote=()=>T(`Prezzi al giorno dal listino 2026${Y>2026?`. Quelli per il ${Y} li conferma l'hotel`:''}.`,`Tagespreise laut Preisliste 2026${Y>2026?`. Die Preise für ${Y} bestätigt das Hotel`:''}.`,`Daily prices from the 2026 price list${Y>2026?`. The hotel confirms prices for ${Y}`:''}.`);
let sb='hb';
const span=r=>{const f=x=>`${x%100}.${Math.floor(x/100)}`;return`${f(r[0])} – ${f(r[1])}`};
const season=()=>`<div class="season">${RATES.map(r=>{const p=sb==='fb'?r[2]:r[3];return`<div class="c"><div class="bar${r[0]===808?' hi':''}" style="height:${(p-40)*4.2}px;--p:${p}%">${p} €</div><small>${span(r)}</small></div>`}).join('')}</div>`;
const segB=()=>`<div class="seg" role="group" aria-label="${T('Trattamento','Verpflegung','Board')}">${['hb','fb'].map(b=>`<button data-sb="${b}" aria-pressed="${sb===b}">${board(b)}</button>`).join('')}</div>`;

const V={};
V.home=()=>{const hs=['veranda','bar','sala'];return`
<section class="hero"><img src="assets/img/palme.jpg" alt="${esc(cap('palme'))}" fetchpriority="high"><div class="wrap">
<h1>${T('Al mare a Cesenatico, dal 1955','Am Meer in Cesenatico, seit 1955','By the sea in Cesenatico, since 1955')}</h1>
<p>${T('La spiaggia è a 300 metri. La famiglia Minotti vi accoglie e cucina per voi.','Der Strand ist 300 Meter entfernt. Familie Minotti empfängt Sie und kocht für Sie.','The beach is 300 metres away. The Minotti family welcomes you and cooks for you.')}</p>
<div class="quick"><i class="awn" aria-hidden="true"></i>
<div class="fld"><span id="qd">${T('Arrivo e partenza','An- und Abreise','Arrival and departure')}</span><a class="inp" style="display:flex;align-items:center;text-decoration:none;color:inherit" href="#/prenota" aria-describedby="qd">${datesTxt()}</a></div>
<label class="fld"><span>${T('Adulti','Erwachsene','Adults')}</span><select class="inp" data-s="ad">${[1,2,3,4,5,6].map(n=>`<option${n===S.ad?' selected':''}>${n}</option>`).join('')}</select></label>
<label class="fld w2"><span>${T('Trattamento','Verpflegung','Board')}</span>${boardSel()}</label>
<a class="btn" href="#/prenota">${T('Calcolate il prezzo','Preis berechnen','Get a price')}</a></div></div></section>
<section class="sec"><div class="wrap"><div class="head"><div class="stack"><h2>${T('Scegliete la camera','Wählen Sie Ihr Zimmer','Choose your room')}</h2><p class="lead">${T('Tutte hanno balcone, bagno privato con doccia, cassaforte e asciugacapelli.','Alle mit Balkon, eigenem Duschbad, Safe und Haartrockner.','All have a balcony, private shower room, safe and hairdryer.')}</p></div></div>
<div class="rooms">${ROOMS.map(roomCard).join('')}</div><p class="small" style="margin-top:1.75rem">${priceNote()}</p></div></section>
<section class="sec mist"><div class="wrap split w"><div class="mosaic">${hs.map(k=>ph(k,hs)).join('')}</div>
<div><h2>${T('Le giornate passano in veranda','Das Leben spielt auf der Terrasse','Life happens on the terrace')}</h2><p style="margin-top:1rem">${T('Tavoli all\'ombra, bar, salotto con TV e giochi, ping pong nel portico. L\'ascensore porta ai piani.','Schattige Tische, Bar, Aufenthaltsraum mit TV und Spielen, Tischtennis in der Loggia. Ein Aufzug führt in die Etagen.','Shaded tables, a bar, a lounge with TV and games, table tennis in the portico. A lift serves the upper floors.')}</p>
<ul class="list">${li_(T('Parcheggio in hotel','Parkplatz am Hotel','Hotel parking'),T('gratis','kostenlos','free'))}${li_(T('Area Wi-Fi','WLAN-Bereich','Wi-Fi area'),T('gratis','kostenlos','free'))}${li_(T('Aria condizionata, in alcune camere','Klimaanlage, in einigen Zimmern','Air conditioning, in some rooms'),T('gratis','kostenlos','free'))}${li_(T('Culla e seggiolone','Babybett und Hochstuhl','Cot and high chair'),T('a disposizione','vorhanden','available'))}</ul>
<p style="margin-top:1.5rem"><a href="#/foto">${T("Guardate tutte le foto",'Alle Fotos ansehen','See all photos')}</a></p></div></div></section>
<section class="sec"><div class="wrap split"><div><h2>${T('Cucinano i proprietari','Die Inhaber kochen selbst','The owners do the cooking')}</h2><p style="margin-top:1rem">${T('A pranzo e a cena scegliete dal menù, con piatti di pesce della tradizione di Cesenatico. Per i bambini, o per esigenze particolari, il menù si adatta.','Mittags und abends wählen Sie aus dem Menü, auch Fischgerichte nach Art von Cesenatico. Für Kinder und besondere Wünsche wird das Menü angepasst.','At lunch and dinner you choose from the menu, including fish dishes from the Cesenatico tradition. Menus can be adapted for children and special needs.')}</p>
<ul class="list">${li_(board('hb'),T('colazione + pranzo o cena','Frühstück + Mittag- oder Abendessen','breakfast + lunch or dinner'))}${li_(board('fb'),T('tutti e tre i pasti','alle drei Mahlzeiten','all three meals'))}${li_(T('Bevande','Getränke','Drinks'),T('escluse','nicht inbegriffen','not included'))}</ul></div><div style="height:25rem;display:grid">${pic('ch_pesce')}</div></div></section>
<section class="sec mist"><div class="wrap"><div class="head" style="margin:0"><div class="stack"><h2>${T('Quanto costa, periodo per periodo','Was es kostet, Zeitraum für Zeitraum','What it costs, period by period')}</h2><p>${T('Euro al giorno, a persona. Bambini fino a 2 anni gratis, poi sconti fino ai 17.','Euro pro Tag und Person. Kinder bis 2 Jahre frei, danach Ermäßigung bis 17.','Euros per day, per person. Children up to 2 stay free, with discounts up to 17.')}</p></div>${segB()}</div><div id="season">${season()}</div><p class="small" style="margin-top:1.25rem">${priceNote()} <a href="#/prezzi">${T('Listino completo','Vollständige Preisliste','Full price list')}</a></p></div></section>
<section class="sec"><div class="wrap split w"><div><h2>${T('A piedi, dal treno al mare','Zu Fuß vom Zug ans Meer','On foot from train to sea')}</h2>${walk()}<ul class="list">${dist()}</ul><p style="margin-top:1.5rem"><a href="#/cesenatico">${T('Spiagge, porto e gite','Strände, Hafen und Ausflüge','Beaches, harbour and day trips')}</a></p></div><div style="height:27rem;display:grid">${pic('vele')}</div></div></section>
<section class="sec mist"><div class="wrap split"><div class="old"><div class="ph"><img src="assets/img/storia.jpg" width="430" height="526" loading="lazy" alt="${T("Una coppia davanti all'hotel, foto degli anni Cinquanta",'Ein Paar vor dem Hotel, Foto aus den Fünfzigerjahren','A couple in front of the hotel, 1950s photo')}"></div></div><div><h2>${T('La stessa famiglia, da oltre 70 estati','Dieselbe Familie, seit über 70 Sommern','The same family for over 70 summers')}</h2><p style="margin-top:1rem">${T("I Minotti gestiscono l'hotel dal 1955. Otto ospiti su dieci sono clienti abituali.",'Familie Minotti führt das Hotel seit 1955. Acht von zehn Gästen sind Stammgäste.','The Minotti family has run the hotel since 1955. Eight in ten guests are regulars.')}</p><div class="btns" style="margin-top:1.75rem"><a class="btn" href="#/prenota">${T('Prenotate la vostra estate','Sommer buchen','Book your summer')}</a><a class="btn alt" href="tel:${HOTEL.telh}">${HOTEL.tel}</a></div></div></div></section>`};
const walk=()=>`<div class="walk"><div><span>400 m</span>${T('Stazione Gatteo a Mare','Bahnhof Gatteo a Mare','Gatteo a Mare station')}</div><div><span>300 m</span><b>Hotel</b><div class="end">${T('Spiaggia','Strand','Beach')}</div></div></div>`;
const dist=()=>li_(T('Spiaggia libera, zona Cesarini','Freier Strand, Zona Cesarini','Free beach, Zona Cesarini'),'600 m')+li_(T('Spiaggia delle Tamerici, libera ed ecologica','Spiaggia delle Tamerici, frei und naturnah','Spiaggia delle Tamerici, free eco-beach'),'800 m');

V.camere=()=>`<section class="sec"><div class="wrap"><div class="head"><div class="stack"><h1>${T('Le camere','Die Zimmer','The rooms')}</h1><p class="lead">${T('Aprite una camera per vedere le foto e calcolare il prezzo del soggiorno.','Öffnen Sie ein Zimmer, um Fotos zu sehen und den Preis zu berechnen.','Open a room to see its photos and work out the price of your stay.')}</p></div></div><div class="rooms">${ROOMS.map(roomCard).join('')}</div><p class="small" style="margin-top:1.75rem">${priceNote()}</p></div></section>`;
V.camera=id=>{const r=ROOMS.find(r=>r.id===id);if(!r)return V.camere();return`<section class="sec" style="padding-top:2.5rem"><div class="wrap"><a class="crumb" href="#/camere">${T('Tutte le camere','Alle Zimmer','All rooms')}</a><h1 style="margin-bottom:1.75rem">${r.n[li]}</h1><div class="det"><div><div class="shots">${r.ph.map((k,i)=>ph(k,r.ph,i)).join('')}</div>
<h2 style="margin-top:2.5rem">${T('In camera','Im Zimmer','In the room')}</h2><p style="margin-top:.75rem">${r.d[li]}</p><ul class="ticks">${[T('Balcone','Balkon','Balcony'),T('Bagno privato con doccia','Eigenes Bad mit Dusche','Private bathroom with shower'),T('Cassaforte','Safe','Safe'),T('Asciugacapelli','Haartrockner','Hairdryer'),T('Aria condizionata su richiesta, gratis, in alcune camere','Klimaanlage auf Anfrage, kostenlos, in einigen Zimmern','Air conditioning on request, free, in some rooms'),T('Culla per i più piccoli','Babybett für die Kleinsten','Cot for the little ones')].map(x=>`<li>${x}</li>`).join('')}</ul></div>
<aside class="card stick"><h3>${T('A persona, al giorno','Pro Person und Tag','Per person, per day')}</h3><ul class="list">${li_(board('hb'),`${eur(57)} – ${eur(79)}`)}${li_(board('fb'),`${eur(62)} – ${eur(84)}`)}${id==='singola'?li_(T('Supplemento singola','Einzelzimmerzuschlag','Single supplement'),'+ '+eur(SINGLE)):''}</ul><a class="btn" style="width:100%;margin:1.25rem 0 .9rem" href="#/prenota" data-pick="${id}">${T('Scegliete questa camera','Dieses Zimmer wählen','Choose this room')}</a><p class="small">${T('Arrivo dalle 12:00, partenza entro le 10:00.','Anreise ab 12:00, Abreise bis 10:00 Uhr.','Check-in from 12:00, check-out by 10:00.')} ${priceNote()}</p></aside></div></div></section>`};
let gf='all';
const gal=()=>{const ks=Object.keys(PH).filter(k=>gf==='all'||PH[k][0]===gf);return ks.map(k=>ph(k,ks)).join('')};
V.foto=()=>`<section class="sec"><div class="wrap"><h1>${T('Le foto','Fotos','Photos')}</h1><div class="chips">${[['all',T('Tutte','Alle','All')],['hotel','Hotel'],['camere',T('Camere','Zimmer','Rooms')],['tavola',T('A tavola','Küche','Food')],['mare',T('Spiaggia','Strand','Beach')],['citta','Cesenatico']].map(([k,n])=>`<button data-gf="${k}" aria-pressed="${gf===k}">${n}</button>`).join('')}</div><div class="gal" id="gal">${gal()}</div></div></section>`;
V.prezzi=()=>`<section class="sec"><div class="wrap"><h1>${T('Prezzi','Preise','Prices')}</h1><p class="lead" style="margin-top:1rem">${T('Euro al giorno, a persona.','Euro pro Tag und Person.','Euros per day, per person.')} ${priceNote()}</p>
<div class="split w" style="margin-top:2.5rem;align-items:start"><table class="tbl"><thead><tr><th>${T('Periodo','Zeitraum','Period')}</th><th>${board('hb')}</th><th>${board('fb')}</th></tr></thead><tbody>${RATES.map(r=>`<tr><td>${span(r)}</td><td>${r[3]} €</td><td>${r[2]} €</td></tr>`).join('')}</tbody></table>
<div><h2>${T('Bambini e ragazzi','Kinder und Jugendliche','Children')}</h2><ul class="list">${KIDS.map(k=>li_(`${k[0]}–${k[1]} ${T('anni','Jahre','years')}`,k[2]?`− ${Math.round((1-k[2])*100)} %`:T('gratis','frei','free'))).join('')}</ul></div></div>
<div class="split" style="margin-top:3.5rem;align-items:start"><div><h2>${T('Compreso','Inbegriffen','Included')}</h2><ul class="ticks" style="grid-template-columns:1fr">${[T('Parcheggio auto in hotel','Parkplatz am Hotel','Hotel parking'),T('Area Wi-Fi','WLAN-Bereich','Wi-Fi area'),T('Aria condizionata, nelle camere che ce l\'hanno','Klimaanlage, wo vorhanden','Air conditioning, in rooms that have it'),T('Culla, vaschetta e seggiolone','Babybett, Babywanne und Hochstuhl','Cot, baby bath and high chair')].map(x=>`<li>${x}</li>`).join('')}</ul></div>
<div><h2>${T('Da aggiungere','Nicht inbegriffen','Not included')}</h2><ul class="list" style="margin-top:1rem">${li_(T('Camera singola','Einzelzimmer','Single room'),`+ ${eur(SINGLE)} ${T('al giorno','pro Tag','per day')}`)}${li_(T('Bevande e bar','Getränke und Bar','Drinks and bar'),T('a consumo','nach Verbrauch','as consumed'))}${li_(T('Tassa di soggiorno','Kurtaxe','Tourist tax'),T('del Comune','der Gemeinde','set by the town'))}</ul></div></div>
<div class="btns" style="margin-top:3rem"><a class="btn" href="#/prenota">${T('Calcolate il vostro soggiorno','Aufenthalt berechnen','Price your stay')}</a></div></div></section>`;
V.cesenatico=()=>{const s=['ch_ombrelloni','palme','barche'];const tp=[
[T('Spiaggia','Strand','Beach'),T('Sabbia fine senza rocce e acqua bassa per un buon tratto: adatta anche ai piccoli. Stabilimenti attrezzati a 300 metri, spiagge libere a 600 e 800.','Feiner Sand ohne Felsen und weit hinaus flaches Wasser, auch für kleine Kinder. Strandbäder in 300 Metern, freie Strände in 600 und 800.','Fine sand, no rocks and shallow water a long way out, good for small children. Beach clubs 300 metres away, free beaches at 600 and 800.')],
[T('Porto canale','Kanalhafen','Canal harbour'),T('Il porto ridisegnato da Leonardo da Vinci, con le barche storiche, il Museo della Marineria e i ristoranti di pesce lungo il canale.','Der von Leonardo da Vinci umgestaltete Hafen mit historischen Booten, Schiffsmuseum und Fischrestaurants am Kanal.','The harbour redesigned by Leonardo da Vinci, with historic boats, the Maritime Museum and fish restaurants along the canal.')],
[T('Parchi','Freizeitparks','Theme parks'),'Mirabilandia, Aquafan, Atlantica, Oltremare, Italia in Miniatura, Fiabilandia, Safari Ravenna.'],
[T('Gite in giornata','Tagesausflüge','Day trips'),T('Ravenna, San Marino, San Leo, Gradara, Santarcangelo. In alta stagione partono bus da Gatteo Mare e Villamarina.','Ravenna, San Marino, San Leo, Gradara, Santarcangelo. In der Hochsaison fahren Busse ab Gatteo Mare und Villamarina.','Ravenna, San Marino, San Leo, Gradara, Santarcangelo. In high season buses leave from Gatteo Mare and Villamarina.')],
[T('In bicicletta','Mit dem Rad','Cycling'),T('Strade e colline della Romagna partono dai dintorni di Cesenatico.','Rund um Cesenatico beginnen Straßen und Hügelrouten der Romagna.',"Romagna's road and hill routes start around Cesenatico.")],
[T('La sera','Am Abend','Evenings'),T('Gatteo a Mare si raggiunge a piedi: liscio, mercatini e spettacoli. Il programma della serata è esposto in hotel.','Gatteo a Mare ist zu Fuß erreichbar: Tanzmusik, Märkte und Shows. Das Abendprogramm hängt im Hotel aus.',"Gatteo a Mare is within walking distance: ballroom music, markets and shows. The evening's programme is posted in the hotel.")]];
return`<section class="sec"><div class="wrap"><h1>${T('Mare e dintorni','Strand und Umgebung','Beach and area')}</h1><div class="pics3">${s.map(k=>ph(k,s,0)).join('')}</div><div class="topics">${tp.map(t=>`<div><h3>${t[0]}</h3><p>${t[1]}</p></div>`).join('')}</div><p style="margin-top:3rem"><a href="https://www.visitcesenatico.it/" target="_blank" rel="noopener">${T('Eventi e itinerari: visitcesenatico.it','Veranstaltungen und Routen: visitcesenatico.it','Events and itineraries: visitcesenatico.it')}</a></p></div></section>`};
V.arrivare=()=>`<section class="sec"><div class="wrap"><h1>${T('Come arrivare','Anreise','Getting here')}</h1><p class="lead" style="margin-top:1rem">Via Enrico Fermi 15, Villamarina, 47042 Cesenatico (FC)</p><div class="split" style="margin-top:2.5rem;align-items:start"><div><div class="ph"><img src="assets/img/mappa.jpg" width="543" height="411" alt="${T("Piantina: l'hotel in via Fermi, tra la stazione di Gatteo a Mare e il lungomare",'Lageplan: das Hotel in der Via Fermi zwischen Bahnhof Gatteo a Mare und Strandpromenade','Map: the hotel on Via Fermi between Gatteo a Mare station and the seafront')}"></div><div class="btns" style="margin-top:1rem"><a class="btn" href="${HOTEL.map}" target="_blank" rel="noopener">${T('Aprite in Google Maps','In Google Maps öffnen','Open in Google Maps')}</a></div></div>
<div class="topics" style="grid-template-columns:1fr;margin:0;gap:1.6rem">${[[T('In treno','Mit dem Zug','By train'),T('Stazione di Gatteo a Mare, a 400 metri, sulla linea Rimini-Ravenna. Cambio con i treni veloci a Rimini.','Bahnhof Gatteo a Mare, 400 Meter entfernt, an der Linie Rimini-Ravenna. Umstieg vom Schnellzug in Rimini.','Gatteo a Mare station, 400 metres away, on the Rimini-Ravenna line. Change from fast trains at Rimini.')],
[T('In auto','Mit dem Auto','By car'),T('Autostrada A14, uscita Valle del Rubicone (10 km) oppure Cesena (17 km), poi direzione Cesenatico-Villamarina.','Autobahn A14, Ausfahrt Valle del Rubicone (10 km) oder Cesena (17 km), dann Richtung Cesenatico-Villamarina.','A14 motorway, exit Valle del Rubicone (10 km) or Cesena (17 km), then towards Cesenatico-Villamarina.')],
[T('In aereo','Mit dem Flugzeug','By air'),T("Rimini a 25 km, Bologna a 110 km. Da Rimini l'hotel organizza il trasporto su richiesta.",'Rimini 25 km, Bologna 110 km. Ab Rimini organisiert das Hotel auf Anfrage den Transfer.','Rimini 25 km, Bologna 110 km. From Rimini the hotel can arrange a transfer on request.')],
[T('In pullman','Mit dem Bus','By coach'),T("Fermate Gatteo a Mare o Villamarina, a circa 300 metri dall'hotel.",'Haltestellen Gatteo a Mare oder Villamarina, etwa 300 Meter vom Hotel.','Gatteo a Mare or Villamarina stops, about 300 metres from the hotel.')]].map(t=>`<div><h3>${t[0]}</h3><p>${t[1]}</p></div>`).join('')}</div></div></div></section>`;

/* booking */
let cm=null,pend=null,contact={},done=false;
const first=()=>+(S.from||FIRST).slice(5,7);
function month(m){const p=n=>String(n).padStart(2,'0'),d1=`${Y}-${p(m)}-01`,off=(D(d1).getUTCDay()+6)%7,len=new Date(Date.UTC(Y,m,0)).getUTCDate();
 const wd=[0,1,2,3,4,5,6].map(i=>`<i aria-hidden="true">${D(add('2026-06-01',i)).toLocaleDateString(loc(),{weekday:'short',timeZone:'UTC'}).slice(0,2)}</i>`).join('');let h='';
 for(let d=1;d<=len;d++){const s=`${Y}-${p(m)}-${p(d)}`,r=rate(s,S.board==='bb'?'hb':S.board);
  const ok=pend?(s>=FIRST&&s<=add(LAST,1)):(s>=FIRST&&s<=LAST);const a=pend||S.from,b=pend?null:S.to;
  const c=s===a?' a'+(b?'':' solo'):s===b?' b':a&&b&&s>a&&s<b?' in':'';
  h+=`<button type="button" class="day${c}" data-day="${s}"${ok?'':' disabled'}${d===1?` style="grid-column:${off+1}"`:''} aria-pressed="${!!c}" aria-label="${fmt(s,{weekday:'long',day:'numeric',month:'long'})}${ok&&r&&S.board!=='bb'?', '+r+' €':''}">${d}${ok&&r&&S.board!=='bb'?`<small>${r}</small>`:''}</button>`}
 return`<div><h3>${fmt(d1,{month:'long',year:'numeric'})}</h3><div class="days">${wd}${h}</div></div>`}
const calMax=()=>matchMedia('(max-width:1120px)').matches?(pend?10:9):(pend?9:8);
function cal(){const max=calMax(),min=+FIRST.slice(5,7);cm=Math.max(Math.min(min,max),Math.min(cm??first(),max));
 return`<div class="calh"><button type="button" data-cm="-1" aria-label="${T('Mese precedente','Voriger Monat','Previous month')}"${cm<=min?' disabled':''}>←</button><span aria-live="polite">${pend?T('Ora scegliete la partenza','Jetzt Abreise wählen','Now choose departure'):nights()?`${datesTxt()}, ${nights()} ${nights()===1?T('notte','Nacht','night'):T('notti','Nächte','nights')}`:T("Scegliete l'arrivo",'Anreise wählen','Choose arrival')}</span><button type="button" data-cm="1" aria-label="${T('Mese successivo','Nächster Monat','Next month')}"${cm>=max?' disabled':''}>→</button></div><div class="months">${month(cm)}${cm<10?month(cm+1):''}</div>`}
const stepr=(k,l,n,min,max)=>`<div class="step"><span>${l}</span><div><button type="button" data-st="${k}-" aria-label="${l}: −1"${n<=min?' disabled':''}>−</button><output>${n}</output><button type="button" data-st="${k}+" aria-label="${l}: +1"${n>=max?' disabled':''}>+</button></div></div>`;
const gst=()=>`<div class="guests">${stepr('ad',T('Adulti','Erwachsene','Adults'),S.ad,1,6)}${stepr('ch',T('Bambini e ragazzi (0–17)','Kinder (0–17)','Children (0–17)'),S.ch.length,0,4)}</div>${S.ch.length?`<div class="ages">${S.ch.map((a,i)=>`<label class="fld"><span>${T('Età bambino','Alter Kind','Age of child')} ${i+1}</span><select class="inp${err.age&&a==null?' bad':''}" data-age="${i}"><option value="">${T('Scegliete','Wählen','Choose')}</option>${Array.from({length:18},(_,n)=>`<option value="${n}"${a===n?' selected':''}>${n===0?T('meno di 1','unter 1','under 1'):n}</option>`).join('')}</select></label>`).join('')}</div>`:''}${er('age')}`;
let err={};const er=k=>err[k]?`<p class="err" role="alert">${err[k]}</p>`:'';
const rms=()=>ROOMS.map(r=>{const no=fits(r.id);return`<label class="opt${no?' off':''}"><span class="pic"><input type="radio" name="room" value="${r.id}"${S.room===r.id?' checked':''}${no?' disabled':''}><img src="${src(r.ph[0])}" alt="" width="120" height="80"></span><span><span class="t">${r.n[li]}</span><span class="d">${no||r.d[li]}</span></span><span></span></label>`}).join('')+er('room');
const brd=()=>['hb','fb','bb'].map(b=>{const s=S.board;S.board=b;const q=quote();S.board=s;return`<label class="opt nopic"><input type="radio" name="board" value="${b}"${s===b?' checked':''}><span><span class="t">${board(b)}</span><span class="d">${{hb:T('Colazione, più pranzo o cena','Frühstück, dazu Mittag- oder Abendessen','Breakfast, plus lunch or dinner'),fb:T('Colazione, pranzo e cena','Frühstück, Mittag- und Abendessen','Breakfast, lunch and dinner'),bb:T("Prezzo su richiesta all'hotel",'Preis auf Anfrage beim Hotel','Price on request from the hotel')}[b]}</span></span><b>${q?eur(q.tot):''}</b></label>`}).join('');
const OPT=()=>[['ac',T('Aria condizionata, gratis, secondo disponibilità','Klimaanlage, kostenlos, je nach Verfügbarkeit','Air conditioning, free, subject to availability')],['park',T('Posto auto, gratis','Parkplatz, kostenlos','Parking space, free')],['baby',T('Culla o seggiolone','Babybett oder Hochstuhl','Cot or high chair')],['rimini',T("Trasporto dall'aeroporto di Rimini, da concordare",'Transfer ab Flughafen Rimini, nach Absprache','Transfer from Rimini airport, to be arranged')],['beach',T("Offerta con bevande, ombrellone e lettini, prezzo su richiesta",'Angebot mit Getränken, Sonnenschirm und Liegen, Preis auf Anfrage','Offer with drinks, umbrella and sunbeds, price on request')]];
function sum(){const q=quote(),r=ROOMS.find(r=>r.id===S.room);
 return`<h2>${T('Il vostro soggiorno','Ihr Aufenthalt','Your stay')}</h2><ul class="list">${li_(T('Date','Daten','Dates'),nights()?datesTxt():'–')}${li_(T('Ospiti','Gäste','Guests'),guests())}${li_(T('Camera','Zimmer','Room'),r?r.n[li]:'–')}${li_(T('Trattamento','Verpflegung','Board'),board(S.board))}${q?li_(`${S.ad} ${S.ad===1?T('adulto','Erwachsener','adult'):T('adulti','Erwachsene','adults')}`,eur(q.ad))+q.kids.map((k,i)=>li_(`${T('Bambino','Kind','Child')}, ${S.ch[i]===0?T('meno di 1 anno','unter 1 Jahr','under 1'):S.ch[i]+' '+(S.ch[i]===1?T('anno','Jahr','year'):T('anni','Jahre','years'))}`,k?eur(k):T('gratis','frei','free'))).join('')+(q.single?li_(T('Supplemento singola','Einzelzimmerzuschlag','Single supplement'),eur(q.single)):''):''}</ul>
 <div class="tot" aria-live="polite"><span>${T('Totale','Gesamt','Total')}</span><b>${q?eur(q.tot):S.board==='bb'?T('su richiesta','auf Anfrage','on request'):'–'}</b></div><p class="small">${q?T('Bevande e tassa di soggiorno escluse.','Ohne Getränke und Kurtaxe.','Drinks and tourist tax not included.')+' '+priceNote():S.board==='bb'?'':!nights()?T('Scegliete le date per vedere il totale.','Wählen Sie die Daten für den Gesamtpreis.','Choose dates to see the total.'):T("Indicate l'età dei bambini per vedere il totale.",'Geben Sie das Alter der Kinder an.',"Enter the children's ages to see the total.")}</p>`}
const cf=(k,l,t,ac,opt)=>`<label class="fld"><span>${l}${opt?` (${T('facoltativo','freiwillig','optional')})`:''}</span><input class="inp${err[k]?' bad':''}" type="${t}" data-c="${k}" autocomplete="${ac}" value="${esc(contact[k]||'')}"${err[k]?' aria-invalid="true"':''}>${er(k)}</label>`;
function reqText(){const q=quote(),r=ROOMS.find(r=>r.id===S.room),o=OPT().filter(x=>S.opt[x[0]]).map(x=>'- '+x[1]);
 const L=(a,b)=>`${a}: ${b}`;return[T('Buongiorno,','Guten Tag,','Hello,'),T('vorrei prenotare questo soggiorno:','ich möchte diesen Aufenthalt buchen:','I would like to book this stay:'),'',
 L(T('Arrivo','Anreise','Arrival'),fmt(S.from,{day:'numeric',month:'long',year:'numeric'})),L(T('Partenza','Abreise','Departure'),fmt(S.to,{day:'numeric',month:'long',year:'numeric'})+` (${nights()} ${nights()===1?T('notte','Nacht','night'):T('notti','Nächte','nights')})`),
 L(T('Ospiti','Gäste','Guests'),guests()+(S.ch.length?` (${T('età','Alter','ages')}: ${S.ch.join(', ')})`:'')),L(T('Camera','Zimmer','Room'),r.n[li]),L(T('Trattamento','Verpflegung','Board'),board(S.board)),
 q?L(T('Totale calcolato con il listino 2026','Gesamtpreis nach Preisliste 2026','Total based on the 2026 price list'),eur(q.tot)):T("Vi chiedo il prezzo per camera e colazione.",'Bitte nennen Sie mir den Preis mit Frühstück.','Please send me the bed and breakfast price.'),
 ...(o.length?['',T('Richieste:','Wünsche:','Requests:'),...o]:[]),...(contact.note?['',contact.note]:[]),'',contact.name,contact.email,...(contact.phone?[contact.phone]:[])].join('\n')}
V.prenota=()=>done?result():`<section class="sec" style="padding-top:2.75rem"><div class="wrap"><h1 style="margin-bottom:2.25rem">${T('Prenotate','Buchen','Book your stay')}</h1><form class="book" id="bf" novalidate><div>
<fieldset><legend>${T('Date e ospiti','Daten und Gäste','Dates and guests')}</legend><div class="cal" id="cal">${cal()}</div><div id="e-date">${er('date')}</div><div id="gst">${gst()}</div></fieldset>
<fieldset><legend>${T('Camera','Zimmer','Room')}</legend><div class="opts" id="rms">${rms()}</div></fieldset>
<fieldset><legend>${T('Trattamento','Verpflegung','Board')}</legend><div class="opts" id="brd">${brd()}</div></fieldset>
<fieldset><legend>${T('Vi serve altro?','Brauchen Sie noch etwas?','Anything else?')}</legend>${OPT().map(([k,l])=>`<label class="chk"><input type="checkbox" data-o="${k}"${S.opt[k]?' checked':''}><span>${l}</span></label>`).join('')}<label class="fld" style="margin-top:.75rem"><span>${T('Messaggio, allergie, menù dei bambini','Nachricht, Allergien, Kindermenü',"Message, allergies, children's menu")}</span><textarea class="inp" data-c="note">${esc(contact.note||'')}</textarea></label></fieldset>
<fieldset style="margin-bottom:1rem"><legend>${T('I vostri contatti','Ihre Kontaktdaten','Your details')}</legend><div class="two" id="cts">${cts()}</div></fieldset></div>
<aside class="card sum stick"><div id="sum">${sum()}</div><button class="btn" type="submit">${T('Preparate la richiesta','Anfrage vorbereiten','Prepare request')}</button><p class="small" style="margin-top:.75rem">${T("La disponibilità la conferma l'hotel. Non si paga nulla adesso.",'Die Verfügbarkeit bestätigt das Hotel. Jetzt ist nichts zu zahlen.','The hotel confirms availability. Nothing to pay now.')}</p></aside></form></div></section>`;
const cts=()=>cf('name',T('Nome e cognome','Vor- und Nachname','Full name'),'text','name')+cf('email','Email','email','email')+cf('phone',T('Telefono','Telefon','Phone'),'tel','tel',1);
const result=()=>`<section class="sec"><div class="wrap"><h1>${T('La richiesta è pronta','Die Anfrage ist fertig','Your request is ready')}</h1><p class="lead" style="margin-top:1rem">${T("Non è ancora stata inviata. Aprite l'email già compilata e speditela all'hotel, oppure chiamate.",'Sie wurde noch nicht gesendet. Öffnen Sie die vorbereitete E-Mail und senden Sie sie ab, oder rufen Sie an.','It has not been sent yet. Open the ready-made email and send it to the hotel, or call.')}</p><div class="req" id="req">${esc(reqText())}</div><div class="btns"><a class="btn" href="mailto:${HOTEL.mail}?subject=${encodeURIComponent(T('Richiesta di prenotazione','Buchungsanfrage','Booking request')+' '+datesTxt())}&body=${encodeURIComponent(reqText().replace(/\n/g,'\r\n'))}">${T("Aprite l'email",'E-Mail öffnen','Open email')}</a><button class="btn alt" data-copy>${T('Copiate il testo','Text kopieren','Copy text')}</button><a class="btn alt" href="tel:${HOTEL.telh}">${T('Chiamate','Anrufen','Call')}</a><button class="btn alt" data-edit>${T('Modificate','Ändern','Edit')}</button></div></div></section>`;
function upd(){if(S.room&&fits(S.room))S.room=null;save();const p={cal,gst,rms,brd,sum};for(const k in p){const e=$('#'+k);if(e)e.innerHTML=p[k]()}const d=$('#e-date');if(d)d.innerHTML=er('date')}
function refocus(sel){const e=$(sel);if(e&&!e.disabled)e.focus({preventScroll:true})}

/* routing */
function render(keep){const[p,a]=location.hash.replace(/^#\/?/,'').split('/');const v=V[p]?p:'home';
 $('#main').innerHTML=V[v](a);shell(v==='camera'?'camere':v);
 const h=$('#main h1');document.title=(v==='home'?'':h.textContent+' | ')+'Hotel Casanova, Cesenatico';
 if(!keep){scrollTo({top:0,behavior:'instant'});$('#main').focus({preventScroll:true})}}
addEventListener('hashchange',()=>{if($('#lb').open)$('#lb').close();done=false;pend=null;cm=null;err={};render()});

/* lightbox */
let set=[],ix=0,opener=null;const lb=$('#lb');
function show(){const k=set[ix];lb.setAttribute('aria-label',T('Foto','Fotos','Photos'));lb.innerHTML=`<header><span>${ix+1} / ${set.length}</span><button data-x>${T('Chiudete','Schließen','Close')}</button></header><div class="st">${img(k,0)}</div><footer><button data-p aria-label="${T('Foto precedente','Voriges Foto','Previous photo')}">←</button><span aria-live="polite">${cap(k)}${PH[k][3]?` (${T('immagine di esempio','Beispielbild','sample image')})`:''}</span><button data-n aria-label="${T('Foto successiva','Nächstes Foto','Next photo')}">→</button></footer>`}
const go=(d,f)=>{ix=(ix+d+set.length)%set.length;show();$(f,lb).focus()};
lb.addEventListener('click',e=>{const t=e.target;if(t.closest('[data-x]')||t.classList.contains('st'))lb.close();else if(t.closest('[data-p]'))go(-1,'[data-p]');else if(t.closest('[data-n]'))go(1,'[data-n]')});
lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')go(-1,'[data-p]');if(e.key==='ArrowRight')go(1,'[data-n]')});
let tx=null;lb.addEventListener('touchstart',e=>{tx=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
lb.addEventListener('touchend',e=>{if(tx==null)return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)go(d<0?1:-1,'[data-x]');tx=null});
lb.addEventListener('close',()=>{document.documentElement.style.overflow='';opener?.focus({preventScroll:true})});

document.addEventListener('click',async e=>{const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;
 if(d.lb){set=d.set.split(',');ix=set.indexOf(d.lb);opener=b;show();lb.showModal();document.documentElement.style.overflow='hidden'}
 else if(d.lang){li=+d.lang;LS.set('hc-lang',LG[li]);err={};render(1);refocus(`[data-lang="${li}"]`)}
 else if(b.classList.contains('burger')){const o=$('#menu').classList.toggle('open');b.setAttribute('aria-expanded',o)}
 else if(d.gf){gf=d.gf;$$('[data-gf]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#gal').innerHTML=gal()}
 else if(d.sb){sb=d.sb;$$('[data-sb]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#season').innerHTML=season()}
 else if(d.pick){S.room=d.pick;if(d.pick==='singola'){S.ad=1;S.ch=[]}else if(d.pick==='famiglia'){if(people()<4){S.ad=2;S.ch=[null,null]}}else if(people()>3||people()<2){S.ad=2;S.ch=[]}save()}
 else if(d.cm){cm+=+d.cm;$('#cal').innerHTML=cal();refocus(`[data-cm="${d.cm}"]`)}
 else if(d.day){if(!pend||d.day<=pend){if(d.day>LAST)return;pend=d.day;S.from=S.to=null}else{S.from=pend;S.to=d.day;pend=null;delete err.date}upd();refocus(`[data-day="${d.day}"]`)}
 else if(d.st){const k=d.st.slice(0,2),u=d.st[2]==='+';if(k==='ad')S.ad+=u?1:-1;else u?S.ch.push(null):S.ch.pop();delete err.age;upd();refocus(`[data-st="${d.st}"]`)}
 else if('copy'in d){let ok=true;try{await navigator.clipboard.writeText(reqText())}catch{ok=false;const r=document.createRange();r.selectNodeContents($('#req'));getSelection().removeAllRanges();getSelection().addRange(r)}b.textContent=ok?T('Copiato','Kopiert','Copied'):T('Testo selezionato','Text markiert','Text selected')}
 else if('edit'in d){done=false;render()}});
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;if(d.c){contact[d.c]=t.value}});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;
 if(d.s){S[d.s]=d.s==='ad'?+t.value:t.value;if(S.room&&fits(S.room))S.room=null;save()}
 else if(d.o){S.opt[d.o]=t.checked;save()}
 else if(d.age){S.ch[d.age]=t.value===''?null:+t.value;if(!S.ch.includes(null))delete err.age;upd();refocus(`[data-age="${d.age}"]`)}
 else if(t.name==='room'){S.room=t.value;delete err.room;upd();refocus(`[name=room][value=${t.value}]`)}
 else if(t.name==='board'){S.board=t.value;upd();refocus(`[name=board][value=${t.value}]`)}});
document.addEventListener('submit',e=>{e.preventDefault();err={};const c=contact;
 if(!nights())err.date=T('Scegliete arrivo e partenza.','Bitte An- und Abreise wählen.','Choose arrival and departure.');
 if(S.ch.includes(null))err.age=T("Indicate l'età di ogni bambino.",'Bitte das Alter jedes Kindes angeben.',"Enter each child's age.");
 if(!S.room)err.room=T('Scegliete una camera.','Bitte ein Zimmer wählen.','Choose a room.');
 if(!(c.name||'').trim())err.name=T('Scrivete il vostro nome.','Bitte Namen eingeben.','Enter your name.');
 if(!/^\S+@\S+\.\S+$/.test((c.email||'').trim()))err.email=T("Controllate l'indirizzo email.",'Bitte E-Mail-Adresse prüfen.','Check the email address.');
 if(Object.keys(err).length){upd();$('#cts').innerHTML=cts();const x=$('.err');x.scrollIntoView({block:'center'});(x.parentElement.querySelector('input,select')||$('#cal button:not(:disabled)'))?.focus({preventScroll:true});return}
 done=true;render()});
matchMedia('(max-width:1120px)').addEventListener('change',()=>{const c=$('#cal');if(c)c.innerHTML=cal()});
render(1);
})();
