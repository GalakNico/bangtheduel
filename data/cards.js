/* =====================================================================
   DATI: CARTE
   Qui si modificano nomi, descrizioni, copie nel mazzo (dist), immagini e
   parametri delle carte. Il COMPORTAMENTO delle carte (cosa fanno davvero)
   sta in js/game.js e si aggancia tramite il nome della carta (chiave) e i
   suoi flag (isShotCard, isDodgeCard, target, ...).
   Caricato PRIMA di game.js.
   ===================================================================== */

// Dorsi delle carte: lascia vuoto "" per usare la grafica generata automaticamente (stemma/fascia),
// oppure incolla qui la tua immagine in base64 (es. "data:image/png;base64,iVBORw0KG...") per personalizzarli.
const CARD_BACK_IMAGES = {
  legge: "",
  fuorilegge: ""
};

// FRONTE delle carte: in ogni carta di CARD_TYPES puoi aggiungere:
//   image:       stessa immagine per la carta, sia nel mazzo Legge sia nel mazzo Fuorilegge
//   imageLegge:  immagine (o immagini) per le copie della carta nel mazzo Legge
//   imageFuori:  immagine (o immagini) per le copie della carta nel mazzo Fuorilegge
// Se imposti sia imageLegge sia imageFuori, questi hanno la precedenza su "image".
//
// imageLegge/imageFuori possono essere:
//   - una STRINGA: quell'immagine vale per tutte le copie di quella carta in quella fazione
//       imageFuori: "data:image/png;base64,...."
//   - un OGGETTO per avere immagini diverse in base al simbolo "rivela" di ogni copia
//     (utile quando, come Borseggio, la stessa carta ha copie con simboli diversi):
//       imageFuori: {
//         ferrodicavallo: "data:image/png;base64,....",   // le copie col simbolo Ferro di Cavallo
//         barile:         "data:image/png;base64,....",   // le copie col simbolo Barile
//         default:        "data:image/png;base64,...."    // ripiego per simboli non elencati (opzionale)
//       }

const CARD_TYPES = {
  seicolpi:       { name:"Sei Colpi",      icon:"🔫", type:"bang",   isShotCard:true, countsAsBang:true,
                    desc:"Colpo principale. Bersaglio: il PA avversario (o anche il PR con Occhio di Falco). Solo 1 a turno, salvo Fondina Rapida.",
                    bar:"bar-colpo", target:"enemyPA",
					imageLegge: {dinamite: "img/card_01_8710b29f.webp"},
					imageFuori: {dinamite: "img/card_02_acea4f92.webp"},
                    dist:{ legge:[{n:1,suit:'dinamite'}], fuori:[{n:5,suit:'dinamite'}] } },

  schivo:         { name:"Schivata",       icon:"🛡️", type:"azione", isDodgeCard:true, desc:"Annulla un colpo subito. Giocabile solo in risposta.",
                    bar:"bar-schivata", target:"none",
					imageLegge: {barile: "img/card_03_5c00ffe7.webp",
								 serpente: "img/card_04_350b2870.webp"},
					imageFuori: {serpente: "img/card_05_a2eb33c1.webp",
								 barile: "img/card_06_263925bd.webp",
								 ferrodicavallo: "img/card_07_ebc58654.webp"},
                    dist:{ legge:[{n:1,suit:'barile'},{n:5,suit:'serpente'}], fuori:[{n:5,suit:'serpente'},{n:1,suit:'barile'},{n:1,suit:'ferrodicavallo'}] } },

  fiaschetta:     { name:"Whiskey",        icon:"🥃", type:"azione", desc:"Il tuo PA e il tuo PR recuperano 1 vita ciascuno (max iniziale).",
                    bar:"bar-cura", target:"none",
					imageFuori: {barile: "img/card_08_31a93e82.webp"},
                    dist:{ legge:[], fuori:[{n:1,suit:'barile'}] } },

  sorsoforte:     { name:"Moonshine",      icon:"🍺", type:"azione", desc:"Porta un personaggio a scelta (non il PR avversario) a 3 punti vita.",
                    bar:"bar-cura", target:"anyExceptEnemyPR",
					imageLegge: {barile: "img/card_09_a7fdc40d.webp"},
                    dist:{ legge:[{n:1,suit:'barile'}], fuori:[] } },

  imboscata:      { name:"Assalto Tribale",icon:"🏹", type:"azione", isAoe:true, desc:"Ogni personaggio tranne il tuo PA subisce un colpo, salvo schivata.",
                    bar:"bar-colpo", target:"none",
					imageLegge: {ferrodicavallo: "img/card_10_72a10868.webp"},
					imageFuori: {ferrodicavallo: "img/card_11_126e6265.webp"},
                    dist:{ legge:[{n:1,suit:'ferrodicavallo'}], fuori:[{n:1,suit:'ferrodicavallo'}] } },

  facciaafaccia:  { name:"Sfida",          icon:"🤺", type:"azione", desc:"Duello: a turni scartate un colpo dalla mano. Chi non può, perde 1 vita sul PA.",
                    bar:"bar-colpo", target:"enemyPA",
					imageLegge: {dinamite: "img/card_12_46fcf1c6.webp"},
					imageFuori: {ferrodicavallo: "img/card_13_ae54feb7.webp"},
                    dist:{ legge:[{n:1,suit:'dinamite'}], fuori:[{n:1,suit:'ferrodicavallo'}] } },

  rapina:         { name:"Borseggio",      icon:"💰", type:"azione", desc:"Pesca una carta a caso dalla mano avversaria, oppure scarta un equipaggiamento del suo PA.",
                    bar:"bar-azione", target:"none",
					imageFuori: {ferrodicavallo: "img/card_14_f0131aad.webp",
								 barile: "img/card_15_cb6ab63d.webp"},
                    dist:{ legge:[], fuori:[{n:3,suit:'ferrodicavallo'},{n:1,suit:'barile'}] } },

  diversivo:      { name:"Borraccia",      icon:"🌪️", type:"azione", desc:"Scambia PA e PR, tuoi o dell'avversario (non con un solo personaggio in gioco).",
                    bar:"bar-azione", target:"side",
					imageLegge: {serpente: "img/card_16_b0e04c4d.webp",
								 barile: "img/card_17_61aa1f60.webp"},
					imageFuori: {barile: "img/card_18_6a1abf88.webp"},
                    dist:{ legge:[{n:3,suit:'serpente'},{n:1,suit:'barile'}], fuori:[{n:1,suit:'barile'}] } },

  fondina:        { name:"Fondina Rapida", icon:"🧥", type:"equip", forceConfirmTarget:true, desc:"Va sul tuo PR. Se in seguito quel personaggio diventa il tuo PA, potrai giocare quanti Sei Colpi vuoi in un turno.",
                    bar:"bar-equip", target:"ownSlot",
					imageLegge: {dinamite: "img/card_19_ef1368c2.webp"},
					imageFuori: {serpente: "img/card_20_7414922e.webp"},
                    dist:{ legge:[{n:1,suit:'dinamite'}], fuori:[{n:1,suit:'serpente'}] } },

  botte:          { name:"Riparo",         icon:"🛢️", type:"equip", forceConfirmTarget:true, desc:"Va sul tuo PR. Quando il personaggio con il Riparo è bersaglio di un colpo, rivela una carta dal mazzo: se esce il simbolo Barile lo eviti.",
                    bar:"bar-equip", target:"ownSlot",
					imageLegge: {serpente: "img/card_21_44e53306.webp"},
					imageFuori: {serpente: "img/card_22_a897a8c4.webp"},
                    dist:{ legge:[{n:1,suit:'serpente'}], fuori:[{n:1,suit:'serpente'}] } },

  occhiodifalco:  { name:"Occhio di Falco",icon:"🎯", type:"equip", forceConfirmTarget:true, desc:"Va sul tuo PR. Se in seguito quel personaggio diventa il tuo PA, potrà bersagliare anche il PR avversario con carte Sei Colpi.",
                    bar:"bar-equip", target:"ownSlot",
					imageLegge: {ferrodicavallo: "img/card_23_54a92a06.webp"},
					imageFuori: {ferrodicavallo: "img/card_24_ddb27f91.webp"},
                    dist:{ legge:[{n:1,suit:'ferrodicavallo'}], fuori:[{n:1,suit:'ferrodicavallo'}] } },

  placca:         { name:"Stetson",        icon:"🪙", type:"equip", forceConfirmTarget:true, desc:"Va sul tuo PR. Scartala dal gioco (non dalla mano) per evitare un colpo subito, come una Schivata.",
                    bar:"bar-equip", target:"ownSlot",
					imageLegge: {ferrodicavallo: "img/card_25_3f79d542.webp"},
					imageFuori: {ferrodicavallo: "img/card_26_c644828f.webp"},
                    dist:{ legge:[{n:1,suit:'ferrodicavallo'}], fuori:[{n:1,suit:'ferrodicavallo'}] } },

  cassaforte:     { name:"Cassaforte",     icon:"🧰", type:"equip", forceConfirmTarget:true, desc:"Va sul tuo PR. Effetto sempre attivo: peschi 1 carta in più a inizio turno (obbligatorio).",
                    bar:"bar-equip", target:"ownSlot",
					imageLegge: {barile: "img/card_27_db00b401.webp"},
                    dist:{ legge:[{n:1,suit:'barile'}], fuori:[] } },

  candelotto:     { name:"Candelotto",     icon:"🧨", type:"equip",  desc:"Va sul tuo PR. A inizio turno rivela una carta: con Dinamite esplode (-3 vite); altrimenti passa al PR avversario.",
                    bar:"bar-equip", target:"ownSlot",
					imageFuori: {barile: "img/card_28_c0b80140.webp"},
                    dist:{ legge:[], fuori:[{n:1,suit:'barile'}] } },

  mandriaimpazzita:{ name:"Mandria Impazzita", icon:"🐂", type:"equip", desc:"Va sul tuo PR o sul PA avversario. A inizio turno, se quel personaggio è PA diventa PR e viceversa (nessun effetto con un solo personaggio in gioco).",
                    bar:"bar-equip", target:"ownPRorEnemyPA",
					imageLegge: {barile: "img/card_29_cab55197.webp"},
                    dist:{ legge:[{n:1,suit:'barile'}], fuori:[] } },

  tempoprezioso:  { name:"Tempo Prezioso", icon:"⏱️", type:"equip",  desc:"Va sul tuo PR. Ogni volta che l'avversario scambia PA/PR, peschi 1 carta (non funziona se ha un solo personaggio).",
                    bar:"bar-equip", target:"ownSlot",
					imageFuori: {ferrodicavallo: "img/card_30_d1f0607b.webp"},
                    dist:{ legge:[], fuori:[{n:2,suit:'ferrodicavallo'}] } },

  viperadeserto:  { name:"Vipera del Deserto", icon:"🐍", type:"equip", desc:"Va sul tuo PR. A inizio turno rivela una carta: con Serpente perde 1 vita. Resta in gioco finché non viene rimossa.",
                    bar:"bar-equip", target:"ownSlot",
					imageFuori: {serpente: "img/card_31_3eef8e6f.webp"},
                    dist:{ legge:[], fuori:[{n:1,suit:'serpente'}] } },

  diligenza:      { name:"Diligenza",      icon:"🚂", type:"azione", desc:"Pesca 3 carte, tienine 2 a scelta e scarta la terza.",
                    bar:"bar-azione", target:"none",
					imageLegge: {barile: "img/card_32_17a59e09.webp"},
					imageFuori: {barile: "img/card_33_6982b204.webp"},
                    dist:{ legge:[{n:2,suit:'barile'}], fuori:[{n:1,suit:'barile'}] } },

  tradingpost:    { name:"Trading Post",   icon:"🏪", type:"azione", desc:"Rivela 2 carte da ciascun mazzo. I giocatori si alternano a scegliere una carta dal mucchio, iniziando da te.",
                    bar:"bar-azione", target:"none",
					imageLegge: {serpente: "img/card_34_8ec0c162.webp"},
					imageFuori: {ferrodicavallo: "img/card_35_77df061a.webp"},
                    dist:{ legge:[{n:1,suit:'serpente'}], fuori:[{n:1,suit:'ferrodicavallo'}] } },

  tascabile:      { name:"Tascabile",      icon:"🔧", type:"azione", isShotCard:true, countsAsBang:false, anyCardDodges:true,
                    desc:"Colpo leggero: l'avversario può schivarlo scartando una carta qualsiasi dalla mano, non solo una Schivata. Non conta nel limite di 1 colpo a turno.",
                    bar:"bar-colpo", target:"enemyPA",
					imageLegge: {ferrodicavallo: "img/card_36_592a27d6.webp",
								 serpente: "img/card_37_a3e2ffa0.webp"},
					dist:{ legge:[{n:3,suit:'ferrodicavallo'},{n:1,suit:'serpente'}], fuori:[] } },

  mitragliatrice: { name:"Mitragliatrice", icon:"💥", type:"azione", isAoe:true,
                    desc:"Colpisce tutti i personaggi tranne il tuo PA: ognuno schiva o perde 1 vita.",
                    bar:"bar-colpo", target:"none",
					imageLegge: {barile: "img/card_38_90717c38.webp"},
                    dist:{ legge:[{n:1,suit:'barile'}], fuori:[] } },

  lezionedatiro:  { name:"Lezione di Tiro", icon:"📖", type:"azione", desc:"Pesca un equipaggiamento in gioco (non dal PR avversario) e aggiungilo alla tua mano.",
                    bar:"bar-azione", target:"none",
					imageLegge: {barile: "img/card_39_079cc80c.webp", 
								 ferrodicavallo: "img/card_40_b866a78b.webp"},
                    dist:{ legge:[{n:1,suit:'barile'},{n:1,suit:'ferrodicavallo'}], fuori:[] } },

  coltellobowie:  { name:"Coltello Bowie", icon:"🔪", type:"bang", isShotCard:true, countsAsBang:false,
                    desc:"Colpo che non conta nel limite di 1 a turno: puoi giocarne quanti vuoi.",
                    bar:"bar-colpo", target:"enemyPA",
					imageFuori: {ferrodicavallo: "img/card_41_4fd181ae.webp", 
								 serpente: "img/card_42_ca22735a.webp"},
                    dist:{ legge:[], fuori:[{n:1,suit:'ferrodicavallo'},{n:1,suit:'serpente'}] } },

  contrattacco:   { name:"Contrattacco",   icon:"🔁", type:"azione", isDodgeCard:true, onDodgeCounter:true,
                    desc:"Schivata speciale: annulla il colpo subito e spara di rimando 1 colpo al PA dell'attaccante. Giocabile solo in risposta.",
                    bar:"bar-schivata", target:"none",
					imageLegge: {ferrodicavallo: "img/card_43_d9aee813.webp"},
                    dist:{ legge:[{n:1,suit:'ferrodicavallo'}], fuori:[] } },

  fuciledacaccia: { name:"Fucile da Caccia", icon:"🔫", type:"bang", isShotCard:true, countsAsBang:true, onDodgedEffect:"discardEquip",
                    desc:"Colpo principale. Se schivato, puoi scartare un equipaggiamento a tua scelta in gioco (tuo o dell'avversario).",
                    bar:"bar-colpo", target:"enemyPA",
					imageLegge: {ferrodicavallo: "img/card_44_823fd371.webp"},
					imageFuori: {barile: "img/card_45_4227e21b.webp"},
                    dist:{ legge:[{n:2,suit:'ferrodicavallo'}], fuori:[{n:1,suit:'barile'}] } },

  revolverdelite: { name:"Revolver d'Élite", icon:"🔫", type:"bang", isShotCard:true, countsAsBang:true, onDodgedEffect:"targetDiscard",
                    desc:"Colpo principale. Se schivato, l'avversario deve scartare una carta a sua scelta dalla mano.",
                    bar:"bar-colpo", target:"enemyPA",
					imageLegge: {ferrodicavallo: "img/card_46_3aa50d8e.webp"},
                    dist:{ legge:[{n:2,suit:'ferrodicavallo'}], fuori:[] } },

  fuocorapido:    { name:"Fuoco Rapido",   icon:"🔫", type:"bang", isShotCard:true, countsAsBang:true, isMultiShot:true,
                    desc:"Colpo principale che colpisce il bersaglio tante volte quanti sono i suoi equipaggiamenti in gioco (ognuno va schivato singolarmente).",
                    bar:"bar-colpo", target:"enemyPA",
					imageLegge: {barile: "img/card_47_c81b56ff.webp", 
								 ferrodicavallo: "img/card_48_55bc2317.webp"},
                    dist:{ legge:[{n:1,suit:'barile'},{n:1,suit:'ferrodicavallo'}], fuori:[] } },

  pistolapesante: { name:"Pistola Pesante", icon:"🔫", type:"bang", isShotCard:true, countsAsBang:true, onDodgedEffect:"attackerDraw",
                    desc:"Colpo principale. Se schivato, tu peschi 1 carta dal mazzo.",
                    bar:"bar-colpo", target:"enemyPA",
					imageFuori: {serpente: "img/card_49_28a96d4b.webp", 
								 barile: "img/card_50_a6b9535c.webp"},
                    dist:{ legge:[], fuori:[{n:1,suit:'serpente'},{n:1,suit:'barile'}] } },

  revolvermilitare:{ name:"Revolver Militare", icon:"🔫", type:"bang", isShotCard:true, countsAsBang:true, onDodgedEffect:"attackerHeal",
                    desc:"Colpo principale. Se schivato, il tuo PA recupera 1 punto vita.",
                    bar:"bar-colpo", target:"enemyPA",
					imageFuori: {barile: "img/card_51_d4b82a5d.webp"},
                    dist:{ legge:[], fuori:[{n:2,suit:'barile'}] } },

  doppietta:      { name:"Doppietta",      icon:"🔫", type:"bang", isShotCard:true, countsAsBang:true, onDodgedEffect:"attackerSwap",
                    desc:"Colpo principale. Se schivato, puoi scambiare PA e PR (tuoi o dell'avversario).",
                    bar:"bar-colpo", target:"enemyPA",
					imageLegge: {dinamite: "img/card_52_7ac84382.webp"},
					imageFuori: {ferrodicavallo: "img/card_53_6163150a.webp"},
                    dist:{ legge:[{n:2,suit:'dinamite'}], fuori:[{n:2,suit:'ferrodicavallo'}] } },

  fucileleva:     { name:"Fucile a Leva",  icon:"🔫", type:"bang", isShotCard:true, countsAsBang:true,
                    desc:"Colpo principale che può bersagliare anche il PR avversario direttamente, senza bisogno di Occhio di Falco.",
                    bar:"bar-colpo", target:"enemyAny",
					imageLegge: {ferrodicavallo: "img/card_54_636fdc64.webp"},
                    dist:{ legge:[{n:2,suit:'ferrodicavallo'}], fuori:[] } }
};

// Simboli "rivela": ogni copia di carta ha un simbolo fisso assegnato in dist, usato per effetti probabilistici (es. Riparo)
const REVEAL_SUITS = {
  dinamite:       { icon:'🧨', name:'Dinamite',        weight:1 },  // 1/8 = 12.5%
  barile:         { icon:'🛢️', name:'Barile',          weight:2 },  // 2/8 = 25%
  serpente:       { icon:'🐍', name:'Serpente',        weight:2 },  // 2/8 = 25%
  ferrodicavallo: { icon:'🐴', name:'Ferro di Cavallo', weight:3 }  // 3/8 = 37.5%
};
