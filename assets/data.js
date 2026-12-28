// Fonte: casanovahotel.it (listino 2026, pagine IT/DE/EN), letto il 28.12.2026
const HOTEL={tel:'+39 0547 87142',telh:'+39054787142',mail:'hotel.casanova@libero.it',cin:'IT040008A1YNGEYCJ4',map:'https://www.google.com/maps/search/?api=1&query=Hotel+Casanova+Via+Enrico+Fermi+15+Cesenatico'};
// [inizio MMGG, fine MMGG, pensione completa, mezza pensione]
const RATES=[[515,615,62,57],[616,630,65,60],[701,807,74,69],[808,820,84,79],[821,831,74,69],[901,930,65,60]];
const KIDS=[[0,2,0],[3,6,.5],[7,10,.7],[11,17,.8]], SINGLE=3;
// id: [gruppo, larghezza, altezza, esempio?, it, de, en]
const PH={
veranda:['hotel',855,570,0,'La veranda','Die Terrasse','The terrace'],
facciata:['hotel',640,480,0,"L'ingresso su via Fermi",'Der Eingang an der Via Fermi','The entrance on Via Fermi'],
bar:['hotel',558,403,0,'Il bar','Die Bar','The bar'],
sala:['hotel',629,457,0,'La sala da pranzo','Der Speisesaal','The dining room'],
viale:['hotel',855,570,0,'I tavoli sotto la tenda','Tische unter der Markise','Tables under the awning'],
sera:['hotel',640,480,0,"L'insegna di sera",'Das Leuchtschild am Abend','The sign at night'],
salotto:['hotel',640,480,0,'Il salotto','Der Aufenthaltsraum','The lounge'],
sala2:['hotel',593,304,0,'La sala prima di cena','Der Saal vor dem Abendessen','The dining room before dinner'],
portico:['hotel',640,480,0,'Il portico','Die Loggia','The portico'],
ingresso:['hotel',640,480,0,"L'ingresso",'Der Eingang','The entrance'],
hall:['hotel',640,480,0,'La hall','Die Lobby','The lobby'],
ping:['hotel',640,480,0,'Ping pong nel portico','Tischtennis in der Loggia','Table tennis in the portico'],
festa:['hotel',799,447,0,'Una serata di musica','Ein Musikabend','A music night'],
camera:['camere',747,495,0,'Camera matrimoniale con balcone','Doppelzimmer mit Balkon','Double room with balcony'],
camera2:['camere',260,301,0,'La porta sul balcone','Die Tür zum Balkon','The balcony door'],
ch_doppia:['camere',1280,854,1,'Camera con letti singoli','Zimmer mit Einzelbetten','Room with single beds'],
ch_singola:['camere',1280,854,1,'Camera singola','Einzelzimmer','Single room'],
ch_famiglia:['camere',1280,854,1,'Due camere vicine','Zwei Zimmer nebeneinander','Two adjoining rooms'],
ch_bagno:['camere',1280,854,1,'Il bagno con doccia','Das Bad mit Dusche','The shower room'],
ch_balcone:['camere',1280,854,1,'Il balcone','Der Balkon','The balcony'],
ch_ombrelloni:['mare',1536,1024,1,'Gli ombrelloni al mattino','Sonnenschirme am Morgen','Beach umbrellas in the morning'],
palme:['mare',1600,900,0,'La spiaggia libera, zona Cesarini','Freier Strand, Zona Cesarini','The free beach at Zona Cesarini'],
vele:['citta',1600,1167,0,'Le vele storiche nel porto canale','Historische Segel im Kanalhafen','Historic sails in the canal harbour'],
canale:['citta',1080,608,0,'La passeggiata sul porto canale','Promenade am Kanalhafen','The canal harbour promenade'],
barche:['citta',757,421,0,'Il Museo della Marineria','Das Schiffsmuseum','The Maritime Museum'],
fontane:['citta',396,600,0,'Le fontane e il grattacielo','Brunnen und Hochhaus','Fountains and the tower'],
ch_pesce:['tavola',1280,854,1,'Tagliatelle ai frutti di mare','Tagliatelle mit Meeresfrüchten','Seafood tagliatelle'],
ch_colazione:['tavola',1280,854,1,'La colazione','Das Frühstück','Breakfast']};
const ROOMS=[
{id:'matrimoniale',ph:['camera','camera2','ch_bagno','ch_balcone'],n:['Matrimoniale','Doppelzimmer','Double room'],
 d:['Letto matrimoniale e porta sul balcone.','Doppelbett und Tür zum Balkon.','Double bed and a door onto the balcony.']},
{id:'doppia',ph:['ch_doppia','ch_balcone','ch_bagno'],n:['Doppia con letti singoli','Zweibettzimmer','Twin room'],
 d:['Due letti separati, su richiesta.','Zwei getrennte Betten, auf Anfrage.','Two separate beds, on request.']},
{id:'singola',ph:['ch_singola','ch_bagno','ch_balcone'],n:['Singola','Einzelzimmer','Single room'],
 d:['Per chi viaggia da solo, con letto matrimoniale.','Für Alleinreisende, mit Doppelbett.','For solo travellers, with a double bed.']},
{id:'famiglia',ph:['ch_famiglia','camera','ch_doppia','ch_bagno'],n:['Due camere vicine','Zwei Zimmer nebeneinander','Two rooms side by side'],
 d:['Per famiglie da 4 persone in su, secondo disponibilità.','Für Familien ab 4 Personen, je nach Verfügbarkeit.','For families of 4 or more, subject to availability.']}];
