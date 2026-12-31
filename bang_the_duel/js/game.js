/* =============== UI: AUTENTICAZIONE =============== */

function showAuthScreen(){
  document.getElementById('auth-screen').classList.remove('hidden');
  document.getElementById('menu-screen').classList.add('hidden');
}
function showMenuScreenAfterAuth(){
  document.getElementById('auth-screen').classList.add('hidden');
  document.getElementById('menu-screen').classList.remove('hidden');
  const uname = AuthService.getCurrentUser();
  document.getElementById('user-bar-name').textContent = `👋 ${uname}`;
}

document.getElementById('auth-tab-login').addEventListener('click', ()=>{
  document.getElementById('auth-tab-login').classList.add('active');
  document.getElementById('auth-tab-register').classList.remove('active');
  document.getElementById('auth-form-login').classList.remove('hidden');
  document.getElementById('auth-form-register').classList.add('hidden');
  document.getElementById('auth-error').style.display = 'none';
});
document.getElementById('auth-tab-register').addEventListener('click', ()=>{
  document.getElementById('auth-tab-register').classList.add('active');
  document.getElementById('auth-tab-login').classList.remove('active');
  document.getElementById('auth-form-register').classList.remove('hidden');
  document.getElementById('auth-form-login').classList.add('hidden');
  document.getElementById('auth-error').style.display = 'none';
});

function showAuthError(msg){
  const el = document.getElementById('auth-error');
  el.textContent = msg;
  el.style.color = '#ff8a70';
  el.style.display = 'block';
}

function setBusy(btn, busy, label){ btn.disabled = busy; if(label) btn.textContent = busy ? 'Attendi…' : label; }

document.getElementById('login-submit-btn').addEventListener('click', async ()=>{
  const btn = document.getElementById('login-submit-btn');
  setBusy(btn, true, 'Accedi');
  const res = await AuthService.login(
    document.getElementById('login-email').value,
    document.getElementById('login-password').value);
  setBusy(btn, false, 'Accedi');
  if(!res.ok){ showAuthError(res.error); return; }
  showMenuScreenAfterAuth();
});
document.getElementById('register-submit-btn').addEventListener('click', async ()=>{
  const btn = document.getElementById('register-submit-btn');
  setBusy(btn, true, 'Crea account');
  const res = await AuthService.register(
    document.getElementById('register-username').value,
    document.getElementById('register-email').value,
    document.getElementById('register-password').value);
  setBusy(btn, false, 'Crea account');
  if(!res.ok){ showAuthError(res.error); return; }
  if(res.needsConfirm){
    showAuthError('Account creato! Controlla la tua email e conferma l\'indirizzo, poi accedi.');
    document.getElementById('auth-error').style.color = '#9be28f';
    return;
  }
  showMenuScreenAfterAuth();
});
document.getElementById('logout-btn').addEventListener('click', async ()=>{
  await AuthService.logout();
  showAuthScreen();
});

/* =============== UI: PROFILO =============== */

document.getElementById('open-profile-btn').addEventListener('click', ()=>{
  document.getElementById('menu-screen').classList.add('hidden');
  document.getElementById('profile-screen').classList.remove('hidden');
  renderProfileScreen();
});
document.getElementById('profile-back-btn').addEventListener('click', ()=>{
  document.getElementById('profile-screen').classList.add('hidden');
  document.getElementById('menu-screen').classList.remove('hidden');
});

async function renderProfileScreen(){
  document.getElementById('profile-username').textContent = AuthService.getCurrentUser() || '';
  const createdAt = AuthService.getCreatedAt();
  document.getElementById('profile-created').textContent = createdAt
    ? `Account creato il ${new Date(createdAt).toLocaleDateString('it-IT')}`
    : '';
  const stats = await StatsService.getStats();
  ['classica','ranked','amichevole'].forEach(mode=>{
    const s = stats[mode] || { giocate:0, vinte:0 };
    const perc = s.giocate > 0 ? Math.round((s.vinte / s.giocate) * 100) : 0;
    document.getElementById(`stat-${mode}-giocate`).textContent = s.giocate;
    document.getElementById(`stat-${mode}-vinte`).textContent = s.vinte;
    document.getElementById(`stat-${mode}-perc`).textContent = perc + '%';
  });
}

/* =============== UI: AMICI =============== */

document.getElementById('open-friends-btn').addEventListener('click', ()=>{
  document.getElementById('menu-screen').classList.add('hidden');
  document.getElementById('friends-screen').classList.remove('hidden');
  renderFriendsScreen();
});
document.getElementById('friends-back-btn').addEventListener('click', ()=>{
  document.getElementById('friends-screen').classList.add('hidden');
  document.getElementById('menu-screen').classList.remove('hidden');
});
document.getElementById('send-friend-request-btn').addEventListener('click', async ()=>{
  const target = document.getElementById('friend-request-input').value;
  const res = await FriendsService.sendRequest(target);
  const msgEl = document.getElementById('friend-request-msg');
  if(!res.ok){
    msgEl.style.color = '#ff8a70';
    msgEl.textContent = res.error;
  } else {
    msgEl.style.color = '';
    msgEl.textContent = 'Richiesta inviata!';
    document.getElementById('friend-request-input').value = '';
  }
  renderFriendsScreen();
});

async function renderFriendsScreen(){
  const { friends, incoming } = await FriendsService.list();

  const incomingList = document.getElementById('incoming-requests-list');
  incomingList.innerHTML = '';
  incoming.forEach(req=>{
    const row = document.createElement('div');
    row.className = 'friend-row';
    const nm = document.createElement('div'); nm.className = 'fr-name'; nm.textContent = req.name;
    row.appendChild(nm);
    const actions = document.createElement('div');
    actions.className = 'fr-actions';
    const acceptBtn = document.createElement('button');
    acceptBtn.textContent = 'Accetta';
    acceptBtn.onclick = async ()=>{ await FriendsService.acceptRequest(req.id); renderFriendsScreen(); };
    const declineBtn = document.createElement('button');
    declineBtn.textContent = 'Rifiuta';
    declineBtn.className = 'secondary';
    declineBtn.onclick = async ()=>{ await FriendsService.declineRequest(req.id); renderFriendsScreen(); };
    actions.appendChild(acceptBtn);
    actions.appendChild(declineBtn);
    row.appendChild(actions);
    incomingList.appendChild(row);
  });
  document.getElementById('no-incoming-msg').style.display = incoming.length ? 'none' : 'block';

  const friendsList = document.getElementById('friends-list');
  friendsList.innerHTML = '';
  friends.forEach(fr=>{
    const row = document.createElement('div');
    row.className = 'friend-row';
    const nm = document.createElement('div'); nm.className = 'fr-name'; nm.textContent = fr.name;
    row.appendChild(nm);
    const removeBtn = document.createElement('button');
    removeBtn.textContent = 'Rimuovi';
    removeBtn.className = 'secondary';
    removeBtn.onclick = async ()=>{ await FriendsService.removeFriend(fr.id); renderFriendsScreen(); };
    row.appendChild(removeBtn);
    friendsList.appendChild(row);
  });
  document.getElementById('no-friends-msg').style.display = friends.length ? 'none' : 'block';
}

/* =============== AVVIO: mostra login o menù =============== */

(async function bootAuth(){
  if(!SUPABASE_READY){
    showAuthScreen();
    showAuthError('Database non configurato: inserisci URL e chiave in js/config.js.');
    return;
  }
  await AuthService.init();
  if(AuthService.getCurrentUser()) showMenuScreenAfterAuth(); else showAuthScreen();
})();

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

const CARD_KEYS = Object.keys(CARD_TYPES);
function isShotCard(type){ return !!(CARD_TYPES[type] && CARD_TYPES[type].isShotCard); }
function countsAsBang(type){ return !!(CARD_TYPES[type] && CARD_TYPES[type].countsAsBang); }

// Simboli "rivela": ogni copia di carta ha un simbolo fisso assegnato in dist, usato per effetti probabilistici (es. Riparo)
const REVEAL_SUITS = {
  dinamite:       { icon:'🧨', name:'Dinamite',        weight:1 },  // 1/8 = 12.5%
  barile:         { icon:'🛢️', name:'Barile',          weight:2 },  // 2/8 = 25%
  serpente:       { icon:'🐍', name:'Serpente',        weight:2 },  // 2/8 = 25%
  ferrodicavallo: { icon:'🐴', name:'Ferro di Cavallo', weight:3 }  // 3/8 = 37.5%
};
const REVEAL_SUIT_KEYS = Object.keys(REVEAL_SUITS);
function rollRevealSuit(){
  const totalWeight = REVEAL_SUIT_KEYS.reduce((s,k)=>s+REVEAL_SUITS[k].weight, 0);
  let r = Math.random() * totalWeight;
  for(const k of REVEAL_SUIT_KEYS){
    r -= REVEAL_SUITS[k].weight;
    if(r <= 0) return k;
  }
  return REVEAL_SUIT_KEYS[REVEAL_SUIT_KEYS.length-1];
}

const ROSTERS = {
  legge: [
    {id:'l1', name:'Sceriffo Cassidy', life:4, icon:'⭐'},
    {id:'l2', name:'Marshal Colton', life:5, icon:'⭐'},
    {id:'l3', name:'Deputato Reeves', life:4, icon:'⭐'},
    {id:'l4', name:'Agente Doyle', life:4, icon:'⭐'},
    {id:'l5', name:'Capitano Hardin', life:5, icon:'⭐'},
    {id:'l6', name:'Ranger Silas', life:5, icon:'⭐'},
    {id:'l7', name:'Investigatrice Vance', life:4, icon:'⭐'},
    {id:'l8', name:'Giudice Boone', life:3, icon:'⭐'},
    {id:'l9', name:'Tex Calder', life:4, icon:'⭐'},
    {id:'l10', name:'Il Forestiero Grigio', life:4, icon:'⭐'},
    {id:'l11', name:'Bill Coltrane', life:5, icon:'⭐'},
    {id:'l12', name:'Cacciatore Doss', life:4, icon:'⭐'}
  ],
  fuorilegge: [
    {id:'f1', name:'Belle Rosario', life:4, icon:'🏴'},
    {id:'f2', name:'Grizzly Doone', life:5, icon:'🏴'},
    {id:'f3', name:'Kate delle Pianure', life:4, icon:'🏴'},
    {id:'f4', name:'I Fratelli Malone', life:3, icon:'🏴'},
    {id:'f5', name:'Jack Renegade', life:4, icon:'🏴'},
    {id:'f6', name:'Perla Nera', life:3, icon:'🏴'},
    {id:'f7', name:'Curly Sid', life:4, icon:'🏴'},
    {id:'f8', name:'Slim Rimatore', life:4, icon:'🏴'},
    {id:'f9', name:'Sundance Wraith', life:4, icon:'🏴'},
    {id:'f10', name:'Ramirez lo Sciacallo', life:4, icon:'🏴'},
    {id:'f11', name:'Spino Tom', life:4, icon:'🏴'},
    {id:'f12', name:'Wade Harding', life:4, icon:'🏴'}
  ]
};

const MOCK_LOBBIES = [
  { name:"Il Covo del Coyote",     host:"Doc_Holliday88", players:"1/2", roles:"Ruoli casuali",      hostRole:"random",     locked:false },
  { name:"Salotto del Serpente",   host:"Belle_Star",     players:"1/2", roles:"Host: ⭐ Legge",      hostRole:"legge",      locked:true  },
  { name:"Canyon dei Perduti",     host:"El_Rojo",        players:"1/2", roles:"Host: 🏴 Fuorilegge", hostRole:"fuorilegge", locked:false }
];

let idCounter = 0;
let state = null;
let sharedDiscard = [];
let isBotOpponent = false;
let botDifficulty = 'normale';
let botMoveDelay = 700;
const BOT_SPEED_MS = { lenta: 1400, normale: 700, veloce: 300 };
let selectedBotSpeed = 'normale';
document.querySelectorAll('#bot-speed-options .role-choice[data-speed]').forEach(el=>{
  el.addEventListener('click', ()=>{
    document.querySelectorAll('#bot-speed-options .role-choice').forEach(o=>o.classList.remove('selected'));
    el.classList.add('selected');
    selectedBotSpeed = el.dataset.speed;
  });
});
let selectedRole = 'random';
let currentLobby = null;

function shuffle(arr){
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]] = [arr[j],arr[i]];
  }
  return arr;
}
function pickRandom(arr, n){ return shuffle(arr.slice()).slice(0,n); }
function buildPersonalDeck(role){
  const deck = [];
  const distKey = role === 'legge' ? 'legge' : 'fuori';
  for(const type in CARD_TYPES){
    const entries = CARD_TYPES[type].dist[distKey] || [];
    entries.forEach(entry=>{
      for(let i=0;i<entry.n;i++) deck.push({ id: idCounter++, type, suit: entry.suit, printRole: distKey });
    });
  }
  return shuffle(deck);
}

document.querySelectorAll('.menu-btn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    if(btn.classList.contains('locked')){
      const note = document.getElementById('menu-note');
      note.style.display = 'block';
      note.textContent = 'Questa modalità è ancora in lavorazione. Prova intanto "Amichevole"!';
      return;
    }
    if(btn.dataset.mode === 'amichevole') openLobbyScreen();
    if(btn.dataset.mode === 'collezione') openCollectionScreen();
  });
});

/* =============== COLLEZIONE =============== */

let collectionFaction = 'legge';

function openCollectionScreen(){
  document.getElementById('menu-screen').classList.add('hidden');
  document.getElementById('menu-note').style.display = 'none';
  document.getElementById('collection-screen').classList.remove('hidden');
  renderCollection();
}
document.getElementById('collection-back-btn').addEventListener('click', ()=>{
  document.getElementById('collection-screen').classList.add('hidden');
  document.getElementById('menu-screen').classList.remove('hidden');
});
document.querySelectorAll('.collection-tab').forEach(tab=>{
  tab.addEventListener('click', ()=>{
    document.querySelectorAll('.collection-tab').forEach(t=>t.classList.remove('active'));
    tab.classList.add('active');
    collectionFaction = tab.dataset.faction;
    renderCollection();
  });
});

function renderCollection(){
  const grid = document.getElementById('collection-grid');
  grid.innerHTML = '';
  const distKey = collectionFaction === 'legge' ? 'legge' : 'fuori';
  const printRole = distKey;

  CARD_KEYS.forEach(type=>{
    const info = CARD_TYPES[type];
    const entries = info.dist[distKey] || [];
    entries.forEach(entry=>{
      const item = document.createElement('div');
      item.className = 'collection-item';
      const fakeCard = { type, suit: entry.suit, printRole };
      const cardEl = renderCard(fakeCard, { disabled:false, onClick:()=>{} });
      cardEl.style.cursor = 'default';
      cardEl.style.margin = '0';
      const countLabel = document.createElement('div');
      countLabel.className = 'ci-count';
      countLabel.textContent = `×${entry.n}`;
      item.appendChild(cardEl);
      item.appendChild(countLabel);
      grid.appendChild(item);
    });
  });

  if(grid.children.length === 0){
    grid.innerHTML = '<p style="opacity:0.6;">Nessuna carta trovata per questa fazione.</p>';
  }
}

function renderLobbyList(){
  const list = document.getElementById('lobby-list');
  list.innerHTML = '';
  MOCK_LOBBIES.forEach(lobby=>{
    const row = document.createElement('div');
    row.className = 'lobby-row';
    row.innerHTML = `
      <div>
        <div class="l-name">${lobby.name}${lobby.locked ? ' 🔒' : ''}</div>
        <div class="l-meta">Host: ${lobby.host} &middot; ${lobby.players} giocatori &middot; ${lobby.roles}</div>
      </div>
      <button class="join-lobby-btn">Entra</button>
    `;
    row.querySelector('.join-lobby-btn').addEventListener('click', ()=>joinLobby(lobby));
    list.appendChild(row);
  });
}

function openLobbyScreen(){
  document.getElementById('menu-screen').classList.add('hidden');
  document.getElementById('lobby-room-screen').classList.add('hidden');
  document.getElementById('menu-note').style.display = 'none';
  document.getElementById('lobby-screen').classList.remove('hidden');
  renderLobbyList();
}
document.getElementById('lobby-back-btn').addEventListener('click', ()=>{
  document.getElementById('lobby-screen').classList.add('hidden');
  document.getElementById('menu-screen').classList.remove('hidden');
});
document.getElementById('room-back-btn').addEventListener('click', openLobbyScreen);

document.querySelectorAll('#lobby-screen .role-choice[data-role]').forEach(el=>{
  el.addEventListener('click', ()=>{
    document.querySelectorAll('#lobby-screen .role-choice[data-role]').forEach(o=>o.classList.remove('selected'));
    el.classList.add('selected');
    selectedRole = el.dataset.role;
  });
});

function joinLobby(lobby){
  let myRole = 'random';
  if(lobby.hostRole === 'legge') myRole = 'fuorilegge';
  else if(lobby.hostRole === 'fuorilegge') myRole = 'legge';
  enterWaitingRoom({ text:`Ti unisci a "${lobby.name}"...`, role:myRole, bot:false });
}

document.getElementById('create-lobby-btn').addEventListener('click', ()=>{
  const name = document.getElementById('lobby-name-input').value.trim() || 'Lobby senza nome';
  const password = document.getElementById('lobby-password-input').value.trim();
  currentLobby = { name, password, role: selectedRole };
  openLobbyRoomScreen();
});

function openLobbyRoomScreen(){
  document.getElementById('lobby-screen').classList.add('hidden');
  document.getElementById('lobby-room-screen').classList.remove('hidden');
  document.getElementById('room-title').textContent = `Lobby: ${currentLobby.name}`;
  const roleLabel = currentLobby.role === 'random' ? "Casuale (deciso all'inizio della partita)"
                    : currentLobby.role === 'legge' ? '⭐ La Legge' : '🏴 Il Fuorilegge';
  document.getElementById('room-role-line').textContent = `Il tuo ruolo: ${roleLabel}`;
  document.getElementById('room-password-line').style.display = currentLobby.password ? 'block' : 'none';
}

document.querySelectorAll('#lobby-room-screen .role-choice[data-diff]').forEach(el=>{
  el.addEventListener('click', ()=>{
    enterWaitingRoom({
      text: `Il bot si sta sedendo al tavolo...`,
      role: currentLobby.role, bot:true, difficulty: el.dataset.diff, speed: selectedBotSpeed
    });
  });
});
document.getElementById('wait-player-btn').addEventListener('click', ()=>{
  const overlay = document.getElementById('waiting-overlay');
  document.getElementById('waiting-text').textContent = 'In attesa che un altro giocatore entri nella lobby...';
  document.getElementById('cancel-wait-btn').classList.remove('hidden');
  overlay.style.display = 'flex';
  document.getElementById('lobby-room-screen').classList.add('hidden');
});
document.getElementById('cancel-wait-btn').addEventListener('click', ()=>{
  document.getElementById('waiting-overlay').style.display = 'none';
  document.getElementById('cancel-wait-btn').classList.add('hidden');
  openLobbyRoomScreen();
});

function enterWaitingRoom(opts){
  document.getElementById('lobby-screen').classList.add('hidden');
  document.getElementById('lobby-room-screen').classList.add('hidden');
  const overlay = document.getElementById('waiting-overlay');
  document.getElementById('cancel-wait-btn').classList.add('hidden');
  document.getElementById('waiting-text').textContent = opts.text;
  overlay.style.display = 'flex';
  setTimeout(()=>{
    overlay.style.display = 'none';
    beginMatchSetup(opts.role, { bot: opts.bot, difficulty: opts.difficulty, speed: opts.speed });
  }, 1400);
}

let roles = {};
let teams = {};
let draftQueue = [];
let draftCurrent = null;

function beginMatchSetup(preferredRole, opts){
  isBotOpponent = !!opts.bot;
  botDifficulty = opts.difficulty || 'normale';
  botMoveDelay = BOT_SPEED_MS[opts.speed] || 700;

  let myRole = preferredRole;
  if(myRole === 'random') myRole = Math.random() < 0.5 ? 'legge' : 'fuorilegge';
  const otherRole = myRole === 'legge' ? 'fuorilegge' : 'legge';
  roles = { 0: myRole, 1: otherRole };
  teams = {};

  draftQueue = [0];
  if(!isBotOpponent) draftQueue.push(1);
  else teams[1] = autoBotTeam(roles[1]);

  document.getElementById('draft-screen').classList.remove('hidden');
  processDraftQueue();
}

function autoBotTeam(role){
  const revealed = pickRandom(ROSTERS[role], 6);
  const kept = pickRandom(revealed, 4);
  const starting = pickRandom(kept, 2);
  const pa = starting[Math.floor(Math.random()*starting.length)];
  return {
    characters: kept.map(c=>({...c, status: starting.includes(c) ? 'starting':'bench', alive:true})),
    activeId: pa.id
  };
}

function processDraftQueue(){
  if(draftQueue.length === 0){ launchDuel(); return; }
  const idx = draftQueue[0];
  if(idx === 1 && !isBotOpponent){
    showPassDevice(idx, roles[idx], ()=>startDraftFor(idx));
  } else {
    startDraftFor(idx);
  }
}

function showPassDevice(idx, role, onContinue){
  const el = document.getElementById('draft-screen');
  const roleLabel = role === 'legge' ? '⭐ La Legge' : '🏴 Il Fuorilegge';
  el.innerHTML = `
    <div class="pass-device-box">
      <h2>Passa il dispositivo</h2>
      <p>Tocca al secondo giocatore (${roleLabel}) scegliere i propri personaggi.<br>Quando è pronto, prema Continua.</p>
      <button id="pass-continue-btn">Continua</button>
    </div>
  `;
  document.getElementById('pass-continue-btn').addEventListener('click', onContinue);
}

function startDraftFor(idx){
  const role = roles[idx];
  draftCurrent = {
    idx, role,
    revealed: pickRandom(ROSTERS[role], 6),
    kept: [], starting: [], pa: null,
    step: 'select4'
  };
  renderDraftScreen();
}

function renderDraftScreen(){
  const el = document.getElementById('draft-screen');
  const d = draftCurrent;
  const roleLabel = d.role === 'legge' ? '⭐ La Legge' : '🏴 Il Fuorilegge';

  let title, subtitle, pool, isSelected, onToggle;

  if(d.step === 'select4'){
    title = 'Scegli 4 personaggi';
    subtitle = `Ti sono stati rivelati 6 personaggi ${roleLabel}. Scegline 4 da portare in partita.`;
    pool = d.revealed;
    isSelected = c => d.kept.includes(c);
    onToggle = c => {
      if(d.kept.includes(c)) d.kept = d.kept.filter(x=>x!==c);
      else if(d.kept.length < 4) d.kept.push(c);
      renderDraftScreen();
    };
  } else if(d.step === 'assign'){
    title = 'Scegli i 2 personaggi di partenza';
    subtitle = 'Gli altri 2 andranno in panchina, disponibili come riserva.';
    pool = d.kept;
    isSelected = c => d.starting.includes(c);
    onToggle = c => {
      if(d.starting.includes(c)) d.starting = d.starting.filter(x=>x!==c);
      else if(d.starting.length < 2) d.starting.push(c);
      renderDraftScreen();
    };
  } else if(d.step === 'pa'){
    title = 'Scegli il Personaggio Attivo (PA)';
    subtitle = 'Sarà il primo a scendere in campo. È riconoscibile dal segnalino ⭐.';
    pool = d.starting;
    isSelected = c => d.pa === c.id;
    onToggle = c => { d.pa = c.id; renderDraftScreen(); };
  }

  const canConfirm = (d.step==='select4' && d.kept.length===4)
                   || (d.step==='assign' && d.starting.length===2)
                   || (d.step==='pa' && d.pa !== null);

  el.innerHTML = `
    <div class="draft-header"><h2>${title}</h2><p>${subtitle}</p></div>
    <div class="draft-counter" id="draft-counter"></div>
    <div class="draft-grid" id="draft-grid"></div>
    <div class="draft-actions"><button id="draft-confirm-btn" ${canConfirm ? '' : 'disabled'}>Conferma</button></div>
  `;

  const grid = document.getElementById('draft-grid');
  pool.forEach(c=>{
    const card = document.createElement('div');
    card.className = 'char-card' + (isSelected(c) ? ' selected' : '');
    card.innerHTML = `<div class="c-icon">${c.icon || '🤠'}</div><div class="c-name">${c.name}</div><div class="c-life">${c.life} ❤</div>`;
    card.addEventListener('click', ()=>onToggle(c));
    grid.appendChild(card);
  });

  const counterEl = document.getElementById('draft-counter');
  if(d.step==='select4') counterEl.textContent = `${d.kept.length} / 4 selezionati`;
  else if(d.step==='assign') counterEl.textContent = `${d.starting.length} / 2 di partenza`;
  else counterEl.textContent = d.pa ? '1 / 1 selezionato' : '0 / 1 selezionato';

  document.getElementById('draft-confirm-btn').addEventListener('click', onDraftConfirm);
}

function onDraftConfirm(){
  const d = draftCurrent;
  if(d.step === 'select4'){
    d.step = 'assign';
    d.starting = [];
  } else if(d.step === 'assign'){
    d.step = 'pa';
  } else if(d.step === 'pa'){
    const characters = d.kept.map(c=>({
      ...c,
      status: d.starting.includes(c) ? 'starting' : 'bench',
      alive: true
    }));
    teams[d.idx] = { characters, activeId: d.pa };
    draftQueue.shift();
    processDraftQueue();
    return;
  }
  renderDraftScreen();
}

function launchDuel(){
  document.getElementById('draft-screen').classList.add('hidden');
  document.getElementById('game-board').classList.remove('hidden');
  document.getElementById('hand-area').classList.remove('hidden');
  document.getElementById('back-to-menu-btn').classList.remove('hidden');
  document.getElementById('log-panel').classList.remove('hidden');
  document.getElementById('title-header').classList.add('hidden');
  const modeTag = document.getElementById('mode-tag');
  modeTag.classList.remove('hidden');
  modeTag.textContent = 'MODALITÀ: AMICHEVOLE' + (isBotOpponent ? ' · VS BOT' : '');
  document.getElementById('log').innerHTML = '';

  const legeIdx = roles[0] === 'legge' ? 0 : 1;
  const fuoriIdx = 1 - legeIdx;

  function makeCharState(c){
    return { id:c.id, name:c.name, icon:c.icon, life:c.life, maxLife:c.life, equipment:[] };
  }

  function attachPARoles(playerObj, charA, charB){
    playerObj._charA = charA;
    playerObj._charB = charB;
    playerObj._paIsA = true;
    Object.defineProperty(playerObj, 'pa', {
      get(){ return this._paIsA ? this._charA : this._charB; },
      set(v){ if(this._paIsA) this._charA = v; else this._charB = v; }
    });
    Object.defineProperty(playerObj, 'pr', {
      get(){ return this._paIsA ? this._charB : this._charA; },
      set(v){ if(this._paIsA) this._charB = v; else this._charA = v; }
    });
    return playerObj;
  }

  function makePlayerState(idx){
    const team = teams[idx];
    const paSrc = team.characters.find(c=>c.id === team.activeId);
    const prSrc = team.characters.find(c=>c.status==='starting' && c.id !== team.activeId);
    const bench = team.characters.filter(c=>c.status==='bench');
    const playerObj = {
      role: roles[idx],
      hand: [],
      deck: buildPersonalDeck(roles[idx]),
      bench: bench,
      usedBangThisTurn: false,
      swappedThisTurn: false,
      label: (isBotOpponent && idx===1 ? 'Bot · ' : '')
    };
    return attachPARoles(playerObj, makeCharState(paSrc), makeCharState(prSrc));
  }

  sharedDiscard = [];
  state = {
    players: { 0: makePlayerState(0), 1: makePlayerState(1) },
    current: legeIdx,
    pending: null,          // { attacker, targetIdx, targetSlot, kind }
    targeting: null,        // { cardIdx, cardType, validTargets:[{idx,slot}] }
    duel: null,             // faccia a faccia state
    awaitingSwap: null,
    turnStartContinuation: null,
    cardChoice: null,       // { title, cards:[...], onPick(card) }
    tradingPost: null,      // { pool:[...], turn, starter }
    over: false
  };

  drawCards(legeIdx, 4);
  drawCards(fuoriIdx, 5);
  addLog(`🎬 Il duello ha inizio. ${charLabel(legeIdx,'pa')} (Legge) muove per primo.`);
  drawCards(state.current, 2);
  addLog(`🃏 ${state.players[state.current].label}${state.players[state.current].pa.name} pesca 2 carte.`);

  render();
  if(isBotOpponent && state.current === 1){
    setTimeout(botTakeTurn, 800);
  }
}

function charLabel(idx, slot){
  const p = state.players[idx];
  return p.label + p[slot].name;
}

/* =============== MAZZI E PESCA =============== */

function drawOne(idx){
  const p = state.players[idx];
  if(p.deck.length === 0){
    if(sharedDiscard.length === 0) return null;
    p.deck = shuffle(sharedDiscard);
    sharedDiscard = [];
    addLog(`🔀 ${p.label}${p.pa.name} rimescola gli scarti comuni nel proprio mazzo.`);
  }
  return p.deck.pop();
}
function drawCards(idx, n){
  for(let i=0;i<n;i++){
    const c = drawOne(idx);
    if(c) state.players[idx].hand.push(c);
  }
}
function addLog(msg){
  const logEl = document.getElementById('log');
  const div = document.createElement('div');
  div.innerHTML = msg;
  logEl.appendChild(div);
  logEl.scrollTop = logEl.scrollHeight;
}
function discardCard(card){ sharedDiscard.push(card); }

/* =============== EFFETTI VISIVI =============== */

function spawnFloaterAt(el, text, cls){
  const rect = el.getBoundingClientRect();
  const f = document.createElement('div');
  f.className = 'floater ' + cls;
  f.textContent = text;
  f.style.left = (rect.left + rect.width/2 - 14) + 'px';
  f.style.top = (rect.top - 4) + 'px';
  document.body.appendChild(f);
  setTimeout(()=>f.remove(), 900);
}
function shakeScreen(){
  document.body.classList.add('shake');
  setTimeout(()=>document.body.classList.remove('shake'), 350);
}

function showPlayedCardFlash(card, playerLabelText, isMine){
  const el = document.createElement('div');
  el.className = 'play-flash ' + (isMine ? 'mine' : 'theirs');
  const labelDiv = document.createElement('div');
  labelDiv.className = 'pf-label';
  labelDiv.textContent = `${playerLabelText} gioca: ${CARD_TYPES[card.type] ? CARD_TYPES[card.type].name : ''}`;
  el.appendChild(labelDiv);
  const cardEl = renderCard(card, { disabled:true, onClick:()=>{} });
  cardEl.classList.add('pf-card');
  el.appendChild(cardEl);
  document.body.appendChild(el);
  requestAnimationFrame(()=>el.classList.add('show'));
  setTimeout(()=>{
    el.classList.remove('show');
    setTimeout(()=>el.remove(), 280);
  }, 1000);
}

function showActionToast(opts){
  // opts: { icon, title, detail, card } dove card è un oggetto {type, suit, printRole}
  const el = document.createElement('div');
  el.className = 'action-toast';
  let cardHtml = '';
  if(opts.card && CARD_TYPES[opts.card.type]){
    const info = CARD_TYPES[opts.card.type];
    const img = getCardImage(opts.card);
    if(img){
      cardHtml = `<div class="at-mini-card has-image" style="background-image:url('${img}')"></div>`;
    } else {
      cardHtml = `<div class="at-mini-card"><div class="mc-icon">${info.icon}</div><div class="mc-name">${info.name}</div></div>`;
    }
  }
  el.innerHTML = `
    <div class="at-icon">${opts.icon || '✨'}</div>
    <div class="at-title">${opts.title || ''}</div>
    ${opts.detail ? `<div class="at-detail">${opts.detail}</div>` : ''}
    ${cardHtml}
  `;
  document.body.appendChild(el);
  requestAnimationFrame(()=>el.classList.add('show'));
  setTimeout(()=>{
    el.classList.remove('show');
    setTimeout(()=>el.remove(), 300);
  }, 1700);
}
function physKeyOf(idx, role){
  const p = state.players[idx];
  const isA = (role === 'pa') ? p._paIsA : !p._paIsA;
  return isA ? 'A' : 'B';
}
function slotEl(idx, role){ return document.getElementById(`slot-${idx}-${physKeyOf(idx, role)}`); }

/* =============== HELPER PERSONAGGI =============== */

function getChar(idx, slot){ return state.players[idx][slot]; }
function otherSlot(slot){ return slot === 'pa' ? 'pr' : 'pa'; }
function hasEquip(idx, slot, type){ return getChar(idx, slot).equipment.some(e=>e.type===type); }
function onlyOneLeft(idx){ return state.players[idx].pr === null; }

/* =============== DANNO / CURA / ELIMINAZIONE =============== */

function applyDamage(idx, slot, dmg){
  const p = state.players[idx];
  const ch = p[slot];
  if(!ch) return;
  ch.life = Math.max(0, ch.life - dmg);
  const el = slotEl(idx, slot);
  if(el) spawnFloaterAt(el, '-'+dmg, 'dmg');
  shakeScreen();
  if(ch.life <= 0) handleDefeat(idx, slot);
}
function applyHeal(idx, slot, amt){
  const p = state.players[idx];
  const ch = p[slot];
  if(!ch) return;
  ch.life = Math.min(ch.maxLife, ch.life + amt);
  const el = slotEl(idx, slot);
  if(el) spawnFloaterAt(el, '+'+amt, 'heal');
}

function handleDefeat(idx, slot){
  const p = state.players[idx];
  const ch = p[slot];
  addLog(`☠️ ${p.label}<strong>${ch.name}</strong> è stato eliminato!`);
  ch.equipment.forEach(()=>{});
  p[slot] = null;
  drawCards(idx, 2);
  addLog(`🃏 ${p.label}pesca 2 carte per l'eliminazione.`);

  const otherAlive = p[otherSlot(slot)];
  if(!otherAlive && p.bench.length === 0){
    state.over = true;
    setTimeout(()=>showWinner(1-idx), 500);
    return;
  }

  if(p.bench.length === 0){
    // resta un solo personaggio: diventa PA/PR combinato
    render();
    return;
  }

  if(p.bench.length === 1){
    const c = p.bench[0];
    p.bench = [];
    p[slot] = { id:c.id, name:c.name, icon:c.icon, life:c.life, maxLife:c.life, equipment:[] };
    addLog(`🤠 ${p.label}<strong>${c.name}</strong> entra in campo dalla panchina!`);
    render();
    return;
  }

  state.awaitingSwap = { idx, slot };
  render();
  if(idx === 1 && isBotOpponent){
    const choice = p.bench[Math.floor(Math.random()*p.bench.length)];
    setTimeout(()=>resolveBenchChoice(idx, slot, choice), botMoveDelay);
  } else {
    showBenchChoice(idx, slot, p.bench);
  }
}

function showBenchChoice(idx, slot, options){
  const overlay = document.getElementById('swap-overlay');
  document.getElementById('swap-title').textContent = 'Scegli il personaggio da schierare';
  const grid = document.getElementById('swap-grid');
  grid.innerHTML = '';
  options.forEach(c=>{
    const card = document.createElement('div');
    card.className = 'char-card';
    card.innerHTML = `<div class="c-icon">${c.icon||'🤠'}</div><div class="c-name">${c.name}</div><div class="c-life">${c.life} ❤</div>`;
    card.addEventListener('click', ()=>{ overlay.style.display='none'; resolveBenchChoice(idx, slot, c); });
    grid.appendChild(card);
  });
  overlay.style.display = 'flex';
}
function resolveBenchChoice(idx, slot, c){
  const p = state.players[idx];
  p.bench = p.bench.filter(x=>x.id !== c.id);
  p[slot] = { id:c.id, name:c.name, icon:c.icon, life:c.life, maxLife:c.life, equipment:[] };
  addLog(`🤠 ${p.label}<strong>${c.name}</strong> entra in campo dalla panchina!`);
  state.awaitingSwap = null;

  if(state.turnStartContinuation === idx){
    state.turnStartContinuation = null;
    finishDrawPhase(idx);
    return;
  }

  render();
  if(isBotOpponent && state.current === 1 && !state.pending){
    setTimeout(botTakeTurn, botMoveDelay);
  }
}

/* =============== TARGETING =============== */

function computeValidTargets(playerIdx, cardType){
  const def = CARD_TYPES[cardType];
  const oppIdx = 1 - playerIdx;
  const list = [];
  if(def.target === 'enemyPA'){
    if(state.players[oppIdx].pa) list.push({idx:oppIdx, slot:'pa'});
    const canHitPR = hasEquip(playerIdx,'pa','occhiodifalco');
    if(canHitPR && state.players[oppIdx].pr) list.push({idx:oppIdx, slot:'pr'});
  } else if(def.target === 'anyExceptEnemyPR'){
    ['pa','pr'].forEach(s=>{ if(state.players[playerIdx][s]) list.push({idx:playerIdx, slot:s}); });
    if(state.players[oppIdx].pa) list.push({idx:oppIdx, slot:'pa'});
  } else if(def.target === 'ownSlot'){
    if(state.players[playerIdx].pr) list.push({idx:playerIdx, slot:'pr'});
  } else if(def.target === 'ownPRorEnemyPA'){
    if(state.players[playerIdx].pr) list.push({idx:playerIdx, slot:'pr'});
    if(state.players[oppIdx].pa) list.push({idx:oppIdx, slot:'pa'});
  } else if(def.target === 'enemyAny'){
    if(state.players[oppIdx].pa) list.push({idx:oppIdx, slot:'pa'});
    if(state.players[oppIdx].pr) list.push({idx:oppIdx, slot:'pr'});
  }
  return list;
}

function beginTargeting(cardIdx){
  const p = state.players[state.current];
  const card = p.hand[cardIdx];
  const def = CARD_TYPES[card.type];

  if(def.target === 'none'){
    resolveCardEffect(cardIdx, null);
    return;
  }
  if(def.target === 'side'){
    // Diversivo: scegli il lato (tuo o avversario)
    state.targeting = { cardIdx, cardType:card.type, mode:'side' };
    render();
    return;
  }
  const targets = computeValidTargets(state.current, card.type);
  if(targets.length === 0){
    addLog(`🚫 Nessun bersaglio valido per ${def.name}.`);
    return;
  }
  if(targets.length === 1 && !def.forceConfirmTarget){
    resolveCardEffect(cardIdx, targets[0]);
    return;
  }
  state.targeting = { cardIdx, cardType:card.type, mode:'char', validTargets:targets };
  render();
}

function chooseTarget(target){
  if(!state.targeting) return;
  const cardIdx = state.targeting.cardIdx;
  state.targeting = null;
  resolveCardEffect(cardIdx, target);
}
function chooseSide(side){
  if(!state.targeting) return;
  const cardIdx = state.targeting.cardIdx;
  state.targeting = null;
  resolveCardEffect(cardIdx, { side });
}
function cancelTargeting(){ state.targeting = null; render(); }

/* =============== GIOCARE UNA CARTA =============== */

function playCard(cardIdx){
  if(state.over || state.pending || state.awaitingSwap || state.targeting || state.duel || state.tradingPost) return;
  const p = state.players[state.current];
  const card = p.hand[cardIdx];
  if(!card || (CARD_TYPES[card.type] && CARD_TYPES[card.type].isDodgeCard)) return;

  if(isShotCard(card.type) && countsAsBang(card.type) && p.usedBangThisTurn && !hasEquip(state.current,'pa','fondina')) return;

  beginTargeting(cardIdx);
}

function resolveCardEffect(cardIdx, target){
  const idx = state.current;
  const p = state.players[idx];
  const card = p.hand[cardIdx];
  if(!card) return;
  const def = CARD_TYPES[card.type];

  p.hand.splice(cardIdx,1);
  showPlayedCardFlash(card, `${p.label}${p.pa.name}`, idx === 0);

  if(def.type === 'equip'){
    const ch = state.players[target.idx][target.slot];
    ch.equipment = ch.equipment.filter(e=>e.type !== card.type);
    ch.equipment.push({ type:card.type, printRole:card.printRole, suit:card.suit });
    addLog(`🧰 ${p.label}equipaggia <strong>${def.name}</strong> su ${ch.name}.`);
    discardCard(card);
    render();
    return;
  }

  discardCard(card);

  if(isShotCard(card.type)){
    if(countsAsBang(card.type)) p.usedBangThisTurn = true;
    addLog(`🔫💥 ${p.label}<strong>${p.pa.name}</strong> usa ${def.name}! Bersaglio: ${charLabel(target.idx, target.slot)}.`);
    if(def.isMultiShot){
      const targetChar = state.players[target.idx][target.slot];
      const hits = targetChar ? targetChar.equipment.length : 0;
      if(hits === 0){
        addLog(`💨 Il bersaglio non ha equipaggiamenti in gioco: ${def.name} non ha effetto.`);
        render();
      } else {
        fireMultiShot(idx, target.idx, target.slot, hits, 0, card.type, ()=>{ render(); });
      }
    } else {
      fireShot(idx, target.idx, target.slot, 1, card.type, ()=>{ render(); });
    }
    return;
  }

  if(def.isAoe){
    addLog(`💥 ${p.label}scatena ${def.name}!`);
    const oppIdx = 1-idx;
    const list = [];
    if(p.pr) list.push({idx, slot:'pr'});
    if(state.players[oppIdx].pa) list.push({idx:oppIdx, slot:'pa'});
    if(state.players[oppIdx].pr) list.push({idx:oppIdx, slot:'pr'});
    resolveAoeQueue(list, 0);
    return;
  }

  switch(card.type){
    case 'fiaschetta': {
      applyHeal(idx, 'pa', 1);
      if(p.pr) applyHeal(idx, 'pr', 1);
      addLog(`🥃✨ ${p.label}beve una Fiaschetta e recupera vita.`);
      render();
      break;
    }
    case 'sorsoforte': {
      const ch = state.players[target.idx][target.slot];
      ch.life = 3;
      if(ch.life > ch.maxLife) ch.maxLife = ch.life;
      addLog(`🍺 ${p.label}usa Sorso Forte su ${ch.name}: ora ha 3 vite.`);
      render();
      break;
    }
    case 'facciaafaccia': {
      startDuelCard(idx, target.idx);
      break;
    }
    case 'rapina': {
      const oppIdx = 1-idx;
      const oppPA = state.players[oppIdx].pa;
      if(oppPA && oppPA.equipment.length){
        const removed = oppPA.equipment.pop();
        addLog(`💰 ${p.label}usa Borseggio: scarta <strong>${CARD_TYPES[removed.type].name}</strong> dal PA avversario.`);
        showActionToast({ icon:'💰', title:'Borseggio', detail:`Scartato: ${CARD_TYPES[removed.type].name}`, card:removed });
      } else if(state.players[oppIdx].hand.length){
        const oh = state.players[oppIdx].hand;
        const stolenIdx = Math.floor(Math.random()*oh.length);
        const stolen = oh.splice(stolenIdx,1)[0];
        p.hand.push(stolen);
        addLog(`💰 ${p.label}usa Borseggio e ruba <strong>${CARD_TYPES[stolen.type].name}</strong> dalla mano avversaria.`);
        showActionToast({ icon:'💰', title:'Borseggio', detail:`Rubata: ${CARD_TYPES[stolen.type].name}`, card:stolen });
      } else {
        addLog(`💰 ${p.label}usa Borseggio, ma non c'è nulla da rubare.`);
        showActionToast({ icon:'💰', title:'Borseggio', detail:"Niente da rubare" });
      }
      render();
      break;
    }
    case 'diversivo': {
      const targetIdx = target.side === 'own' ? idx : 1-idx;
      const tp = state.players[targetIdx];
      if(tp.pa && tp.pr){
        tp._paIsA = !tp._paIsA;
        addLog(`🌪️ ${p.label}usa Diversivo: ${tp.label || (targetIdx===idx?'i tuoi':'gli avversari')} personaggi scambiano il segnalino PA/PR.`);
      } else {
        addLog(`🌪️ Diversivo non ha effetto: un solo personaggio in gioco.`);
      }
      render();
      break;
    }
    case 'diligenza': {
      playDiligenza(idx);
      break;
    }
    case 'tradingpost': {
      playTradingPost(idx);
      break;
    }
    case 'lezionedatiro': {
      playLezioneDiTiro(idx);
      break;
    }
    default:
      render();
  }
}

function playDiligenza(idx){
  const p = state.players[idx];
  const drawn = [];
  for(let i=0;i<3;i++){ const c = drawOne(idx); if(c) drawn.push(c); }
  animateDrawCards(idx, drawn.length);
  if(drawn.length === 0){ addLog(`🚂 ${p.label}gioca Diligenza, ma il mazzo è vuoto.`); render(); return; }
  if(drawn.length <= 2){
    drawn.forEach(c=>p.hand.push(c));
    addLog(`🚂 ${p.label}gioca Diligenza e tiene tutte le carte pescate.`);
    render();
    return;
  }
  addLog(`🚂 ${p.label}gioca Diligenza: pesca 3 carte e ne sceglie 2.`);
  if(idx === 1 && isBotOpponent){
    const discardChoice = drawn[Math.floor(Math.random()*drawn.length)];
    resolveDiligenzaChoice(idx, drawn, discardChoice);
  } else {
    showCardChoiceOverlay('Scegli quale carta scartare (le altre 2 andranno in mano)', drawn, (chosen)=>{
      resolveDiligenzaChoice(idx, drawn, chosen);
    });
  }
}
function resolveDiligenzaChoice(idx, drawn, discardChoice){
  const p = state.players[idx];
  drawn.forEach(c=>{
    if(c.id === discardChoice.id) discardCard(c);
    else p.hand.push(c);
  });
  render();
  if(isBotOpponent && state.current===1 && !state.pending) setTimeout(botTakeTurn, botMoveDelay);
}

function playTradingPost(idx){
  if(state.tradingPost) return; // già in corso, evita sovrapposizioni
  const p = state.players[idx];
  const pool = [];
  for(let i=0;i<2;i++){ const c = drawOne(idx); if(c){ c._fromIdx = idx; pool.push(c); } }
  for(let i=0;i<2;i++){ const c = drawOne(1-idx); if(c){ c._fromIdx = 1-idx; pool.push(c); } }
  if(pool.length === 0){
    addLog(`🏪 ${p.label}gioca Trading Post, ma non ci sono carte da rivelare.`);
    render();
    return;
  }
  addLog(`🏪 ${p.label}gioca Trading Post: si rivelano ${pool.length} carte. Si sceglie a turno, iniziando da ${p.pa.name}.`);
  state.tradingPost = { pool, turn: idx };
  render();
  renderTradingPostOverlay();
  if(isBotOpponent && state.tradingPost.turn === 1) setTimeout(botTradingPick, botMoveDelay);
}
function renderTradingPostOverlay(){
  const tp = state.tradingPost;
  const overlay = document.getElementById('swap-overlay');
  if(!tp){ overlay.style.display = 'none'; return; }
  const titleEl = document.getElementById('swap-title');
  const grid = document.getElementById('swap-grid');
  grid.innerHTML = '';
  if(tp.turn === 1 && isBotOpponent){
    titleEl.textContent = `🏪 Trading Post — ${state.players[1].label}${state.players[1].pa.name} sta scegliendo...`;
  } else {
    titleEl.textContent = `🏪 Trading Post — ${state.players[tp.turn].label}scegli una carta (${tp.pool.length} rimaste)`;
    tp.pool.forEach(card=>{
      const wrap = document.createElement('div');
      wrap.style.display = 'flex';
      wrap.style.flexDirection = 'column';
      wrap.style.alignItems = 'center';
      const el = renderCard(card, { disabled:false, onClick: ()=>pickTradingCard(card.id) });
      el.style.margin = '0';
      const srcLabel = document.createElement('div');
      srcLabel.style.fontFamily = "'Cinzel',serif";
      srcLabel.style.fontSize = '9px';
      srcLabel.style.marginTop = '4px';
      srcLabel.style.opacity = '0.8';
      srcLabel.style.color = 'var(--gold-bright)';
      srcLabel.textContent = card._fromIdx === tp.turn ? 'Dal tuo mazzo' : 'Dal mazzo avversario';
      wrap.appendChild(el);
      wrap.appendChild(srcLabel);
      grid.appendChild(wrap);
    });
  }
  overlay.style.display = 'flex';
}
function pickTradingCard(cardId, isBotCall){
  const tp = state.tradingPost;
  if(!tp) return;
  if(tp.turn === 1 && isBotOpponent && !isBotCall) return; // non è il tuo turno di scegliere: tocca al bot
  const i = tp.pool.findIndex(c=>c.id === cardId);
  if(i === -1) return;
  const card = tp.pool.splice(i,1)[0];
  const p = state.players[tp.turn];
  p.hand.push(card);
  addLog(`🏪 ${p.label}prende <strong>${CARD_TYPES[card.type].name}</strong> dal Trading Post.`);
  if(tp.pool.length === 0){
    state.tradingPost = null;
    document.getElementById('swap-overlay').style.display = 'none';
    render();
    if(isBotOpponent && state.current===1 && !state.pending) setTimeout(botTakeTurn, botMoveDelay);
    return;
  }
  tp.turn = 1 - tp.turn;
  render();
  renderTradingPostOverlay();
  if(isBotOpponent && tp.turn === 1) setTimeout(botTradingPick, botMoveDelay);
}
function botTradingPick(){
  const tp = state.tradingPost;
  if(!tp || tp.turn !== 1) return;
  const pick = tp.pool.find(c=>isShotCard(c.type)) || tp.pool[0];
  pickTradingCard(pick.id, true);
}

/* =============== OVERLAY GENERICO DI SCELTA CARTE =============== */

function showCardChoiceOverlay(title, cards, onPick){
  const overlay = document.getElementById('swap-overlay');
  document.getElementById('swap-title').textContent = title;
  const grid = document.getElementById('swap-grid');
  grid.innerHTML = '';
  cards.forEach(card=>{
    const el = renderCard(card, { disabled:false, onClick: ()=>{ overlay.style.display='none'; onPick(card); } });
    el.style.margin = '0';
    grid.appendChild(el);
  });
  overlay.style.display = 'flex';
}

function showMultiCardChoiceOverlay(title, cards, count, onConfirm){
  const overlay = document.getElementById('swap-overlay');
  const titleEl = document.getElementById('swap-title');
  const grid = document.getElementById('swap-grid');
  let selected = [];

  function draw(){
    titleEl.textContent = `${title} (${selected.length}/${count} selezionate)`;
    grid.innerHTML = '';
    cards.forEach(card=>{
      const isSel = selected.some(c=>c.id === card.id);
      const el = renderCard(card, { disabled:false, onClick: ()=>{
        if(isSel){
          selected = selected.filter(c=>c.id !== card.id);
        } else if(selected.length < count){
          selected.push(card);
        }
        draw();
      }});
      el.style.margin = '0';
      if(isSel){
        el.style.outline = '3px solid var(--gold-bright)';
        el.style.transform = 'translateY(-10px)';
      }
      grid.appendChild(el);
    });
    const btnRow = document.createElement('div');
    btnRow.style.width = '100%';
    btnRow.style.display = 'flex';
    btnRow.style.justifyContent = 'center';
    btnRow.style.marginTop = '10px';
    const btn = document.createElement('button');
    btn.textContent = selected.length === count ? 'Conferma scelta' : `Seleziona ${count - selected.length} cart${count-selected.length===1?'a':'e'} in più`;
    btn.disabled = selected.length !== count;
    btn.style.margin = '0';
    btn.onclick = ()=>{
      overlay.style.display = 'none';
      onConfirm(selected.slice());
    };
    btnRow.appendChild(btn);
    grid.appendChild(btnRow);
  }
  draw();
  overlay.style.display = 'flex';
}

function showEquipChoiceOverlay(title, items, onPick){
  const overlay = document.getElementById('swap-overlay');
  document.getElementById('swap-title').textContent = title;
  const grid = document.getElementById('swap-grid');
  grid.innerHTML = '';
  items.forEach(item=>{
    const div = document.createElement('div');
    div.className = 'char-card';
    div.innerHTML = `<div class="c-icon">${EQUIP_ICONS[item.e.type]||'🧰'}</div><div class="c-name">${CARD_TYPES[item.e.type].name}</div><div class="c-life">${item.ch.name}</div>`;
    div.addEventListener('click', ()=>{ overlay.style.display='none'; onPick(item); });
    grid.appendChild(div);
  });
  overlay.style.display = 'flex';
}

function collectEquipment(excludeOpponentPRof){
  // Ritorna tutti gli equipaggiamenti in gioco, escludendo il PR avversario rispetto a excludeOpponentPRof (se fornito)
  const items = [];
  [[0,'pa'],[0,'pr'],[1,'pa'],[1,'pr']].forEach(([pi,slot])=>{
    if(excludeOpponentPRof !== undefined && pi === 1-excludeOpponentPRof && slot === 'pr') return;
    const ch = state.players[pi][slot];
    if(ch) ch.equipment.forEach(e=>items.push({pi, slot, e, ch}));
  });
  return items;
}

function playLezioneDiTiro(idx){
  const p = state.players[idx];
  const items = collectEquipment(idx);
  if(!items.length){
    addLog(`📖 ${p.label}gioca Lezione di Tiro, ma non ci sono equipaggiamenti da prendere.`);
    render();
    return;
  }
  const doPick = (item)=>{
    item.ch.equipment = item.ch.equipment.filter(x=>x!==item.e);
    p.hand.push({ id: idCounter++, type: item.e.type, suit: rollRevealSuit(), printRole: item.e.printRole });
    addLog(`📖 ${p.label}prende <strong>${CARD_TYPES[item.e.type].name}</strong> da ${item.ch.name} con Lezione di Tiro.`);
    showActionToast({ icon:'📖', title:'Lezione di Tiro', detail:`Preso: ${CARD_TYPES[item.e.type].name}`, card:item.e });
    render();
    if(isBotOpponent && state.current===1 && !state.pending) setTimeout(botTakeTurn, botMoveDelay);
  };
  if(idx === 1 && isBotOpponent){
    doPick(items[Math.floor(Math.random()*items.length)]);
  } else {
    showEquipChoiceOverlay('Scegli un equipaggiamento da prendere in mano', items, doPick);
  }
}

function resolveAoeQueue(list, i){
  if(i >= list.length){ render(); return; }
  const {idx, slot} = list[i];
  if(!state.players[idx] || !state.players[idx][slot]){ resolveAoeQueue(list, i+1); return; }
  const isBot = isBotOpponent && idx===1;
  if(isBot){
    const bot = state.players[1];
    const dodgeIdx = bot.hand.findIndex(c=>CARD_TYPES[c.type] && CARD_TYPES[c.type].isDodgeCard);
    const dodgeChance = botDifficulty==='facile'?0.3:botDifficulty==='normale'?0.7:1.0;
    setTimeout(()=>{
      if(dodgeIdx!==-1 && Math.random()<dodgeChance){
        const c = bot.hand.splice(dodgeIdx,1)[0];
        discardCard(c);
        addLog(`🛡️💨 ${bot.label}${bot[slot] ? bot[slot].name : ''} schiva!`);
      } else {
        applyDamage(idx, slot, 1);
      }
      resolveAoeQueue(list, i+1);
    }, 500);
  } else {
    // per un umano, auto-schivo se disponibile e in mano (semplificazione: chiede tramite pending)
    const pl = state.players[idx];
    const dodgeIdx = pl.hand.findIndex(c=>CARD_TYPES[c.type] && CARD_TYPES[c.type].isDodgeCard);
    if(dodgeIdx === -1){
      applyDamage(idx, slot, 1);
      resolveAoeQueue(list, i+1);
    } else {
      state.pending = { kind:'aoe', targetIdx:idx, targetSlot:slot, onResolve:(dodged)=>{
        if(!dodged) applyDamage(idx, slot, 1);
        resolveAoeQueue(list, i+1);
      }};
      render();
    }
  }
}

/* =============== SPARO / SCHIVO / BOTTE / PLACCA =============== */

function fireShot(attackerIdx, targetIdx, targetSlot, dmg, cardType, done){
  const target = state.players[targetIdx];
  const isBot = isBotOpponent && targetIdx===1;
  const def = CARD_TYPES[cardType] || {};

  const finish = (dodged)=>{
    if(!dodged){
      applyDamage(targetIdx, targetSlot, dmg);
      done && done(dodged);
      return;
    }
    if(def.onDodgedEffect){
      applyDodgedEffect(def.onDodgedEffect, attackerIdx, targetIdx, targetSlot, ()=>{ done && done(dodged); });
    } else {
      done && done(dodged);
    }
  };

  if(isBot){
    const bot = state.players[targetIdx];
    const dodgeIdx = bot.hand.findIndex(c=>CARD_TYPES[c.type] && CARD_TYPES[c.type].isDodgeCard);
    const anyIdx = def.anyCardDodges ? bot.hand.findIndex(c=>c.type!=='schivo') : -1;
    const placcaEquipped = hasEquip(targetIdx, targetSlot, 'placca');
    const botteEquipped = hasEquip(targetIdx, targetSlot, 'botte');
    const dodgeChance = botDifficulty==='facile'?0.3:botDifficulty==='normale'?0.7:1.0;
    setTimeout(()=>{
      if(botteEquipped && checkBotteReveal(targetIdx)){
        finish(true);
      } else if(dodgeIdx!==-1 && Math.random()<dodgeChance){
        const c = bot.hand.splice(dodgeIdx,1)[0];
        const cDef = CARD_TYPES[c.type];
        discardCard(c);
        addLog(`🛡️💨 ${bot.label}${target[targetSlot].name} si schiva con ${cDef.name}!`);
        if(cDef.onDodgeCounter){
          addLog(`🔁 ${bot.label}contrattacca! Bersaglio: ${charLabel(attackerIdx,'pa')}.`);
          fireShot(targetIdx, attackerIdx, 'pa', 1, 'contrattacco', ()=>{ render(); });
        }
        finish(true);
      } else if(anyIdx !== -1 && Math.random() < dodgeChance){
        const c = bot.hand.splice(anyIdx,1)[0];
        discardCard(c);
        addLog(`🛡️💨 ${bot.label}${target[targetSlot].name} scarta una carta per schivare!`);
        finish(true);
      } else if(placcaEquipped){
        target[targetSlot].equipment = target[targetSlot].equipment.filter(e=>e.type!=='placca');
        addLog(`🪙✅ ${bot.label}${target[targetSlot].name} scarta la Placca ed evita il colpo!`);
        finish(true);
      } else {
        finish(false);
      }
    }, botMoveDelay);
    return;
  }

  state.pending = { kind:'shot', attackerIdx, targetIdx, targetSlot, allowAnyCardDodge: !!def.anyCardDodges, botteUsedThisShot:false, onResolve: finish };
  render();
}

function fireMultiShot(attackerIdx, targetIdx, targetSlot, totalHits, hitsDone, cardType, done){
  if(state.over || hitsDone >= totalHits){ done && done(); return; }
  if(!state.players[targetIdx] || !state.players[targetIdx][targetSlot]){ done && done(); return; }
  addLog(`🔫 Colpo ${hitsDone+1}/${totalHits}...`);
  fireShot(attackerIdx, targetIdx, targetSlot, 1, cardType, ()=>{
    fireMultiShot(attackerIdx, targetIdx, targetSlot, totalHits, hitsDone+1, cardType, done);
  });
}

function applyDodgedEffect(effectKey, attackerIdx, targetIdx, targetSlot, done){
  const attacker = state.players[attackerIdx];
  const target = state.players[targetIdx];

  if(effectKey === 'attackerDraw'){
    drawCards(attackerIdx, 1);
    addLog(`🃏 ${attacker.label}pesca 1 carta (colpo schivato).`);
    done(); return;
  }

  if(effectKey === 'attackerHeal'){
    if(attacker.pa) applyHeal(attackerIdx, 'pa', 1);
    addLog(`❤️ ${attacker.label}recupera 1 vita (colpo schivato).`);
    done(); return;
  }

  if(effectKey === 'targetDiscard'){
    if(!target.hand.length){ done(); return; }
    if(targetIdx === 1 && isBotOpponent){
      const ci = Math.floor(Math.random()*target.hand.length);
      const c = target.hand.splice(ci,1)[0];
      discardCard(c);
      addLog(`🗑️ ${target.label}scarta <strong>${CARD_TYPES[c.type].name}</strong> (colpo schivato).`);
      showActionToast({ icon:'🗑️', title:"Revolver d'Élite", detail:`${target.label}scarta: ${CARD_TYPES[c.type].name}`, card:c });
      done();
    } else {
      showCardChoiceOverlay("Scarta una carta a tua scelta (Revolver d'Élite)", target.hand.slice(), (chosen)=>{
        const ci = target.hand.findIndex(c=>c.id===chosen.id);
        if(ci!==-1){ const c = target.hand.splice(ci,1)[0]; discardCard(c); }
        addLog(`🗑️ ${target.label}scarta <strong>${CARD_TYPES[chosen.type].name}</strong> (colpo schivato).`);
        showActionToast({ icon:'🗑️', title:"Revolver d'Élite", detail:`${target.label}scarta: ${CARD_TYPES[chosen.type].name}`, card:chosen });
        done();
      });
    }
    return;
  }

  if(effectKey === 'discardEquip'){
    const items = collectEquipment();
    if(!items.length){ done(); return; }
    if(attackerIdx === 1 && isBotOpponent){
      const pick = items[Math.floor(Math.random()*items.length)];
      pick.ch.equipment = pick.ch.equipment.filter(x=>x!==pick.e);
      addLog(`🗑️ ${attacker.label}scarta <strong>${CARD_TYPES[pick.e.type].name}</strong> da ${pick.ch.name} (colpo schivato).`);
      showActionToast({ icon:'🗑️', title:'Fucile da Caccia', detail:`Scartato: ${CARD_TYPES[pick.e.type].name} (${pick.ch.name})`, card:pick.e });
      done();
    } else {
      showEquipChoiceOverlay('Fucile da Caccia: scarta un equipaggiamento in gioco', items, (pick)=>{
        pick.ch.equipment = pick.ch.equipment.filter(x=>x!==pick.e);
        addLog(`🗑️ ${attacker.label}scarta <strong>${CARD_TYPES[pick.e.type].name}</strong> da ${pick.ch.name} (colpo schivato).`);
        showActionToast({ icon:'🗑️', title:'Fucile da Caccia', detail:`Scartato: ${CARD_TYPES[pick.e.type].name} (${pick.ch.name})`, card:pick.e });
        done();
      });
    }
    return;
  }

  if(effectKey === 'attackerSwap'){
    const canOwn = attacker.pa && attacker.pr;
    const oppP = state.players[1-attackerIdx];
    const canEnemy = oppP.pa && oppP.pr;
    if(!canOwn && !canEnemy){ done(); return; }
    if(attackerIdx === 1 && isBotOpponent){
      const sideIdx = canOwn ? attackerIdx : (1-attackerIdx);
      const sp = state.players[sideIdx];
      sp._paIsA = !sp._paIsA;
      addLog(`🌀 ${attacker.label}scambia PA/PR con la Doppietta (colpo schivato).`);
      done();
    } else {
      const overlay = document.getElementById('swap-overlay');
      document.getElementById('swap-title').textContent = 'Doppietta: scambia PA/PR di chi?';
      const grid = document.getElementById('swap-grid');
      grid.innerHTML = '';
      if(canOwn){
        const b = document.createElement('button');
        b.textContent = 'I tuoi personaggi';
        b.onclick = ()=>{ overlay.style.display='none'; state.players[attackerIdx]._paIsA = !state.players[attackerIdx]._paIsA; addLog(`🌀 ${attacker.label}scambia i propri PA/PR.`); done(); };
        grid.appendChild(b);
      }
      if(canEnemy){
        const b2 = document.createElement('button');
        b2.textContent = "Personaggi dell'avversario";
        b2.className = 'secondary';
        b2.onclick = ()=>{ overlay.style.display='none'; const op = state.players[1-attackerIdx]; op._paIsA = !op._paIsA; addLog(`🌀 ${attacker.label}scambia PA/PR dell'avversario.`); done(); };
        grid.appendChild(b2);
      }
      const skip = document.createElement('button');
      skip.textContent = 'Non scambiare';
      skip.className = 'secondary';
      skip.onclick = ()=>{ overlay.style.display='none'; done(); };
      grid.appendChild(skip);
      overlay.style.display = 'flex';
    }
    return;
  }

  done();
}

function respondSchivo(cardIdx){
  if(!state.pending) return;
  const p = state.players[state.pending.targetIdx];
  const card = p.hand[cardIdx];
  if(!card || !(CARD_TYPES[card.type] && CARD_TYPES[card.type].isDodgeCard)) return;
  const def = CARD_TYPES[card.type];
  p.hand.splice(cardIdx,1);
  discardCard(card);
  showPlayedCardFlash(card, `${p.label}${p[state.pending.targetSlot].name}`, state.pending.targetIdx === 0);
  addLog(`🛡️💨 ${p.label}${p[state.pending.targetSlot].name} si schiva con ${def.name}!`);
  const pending = state.pending;
  const resolve = pending.onResolve;
  state.pending = null;
  resolve(true);

  if(def.onDodgeCounter && pending.kind === 'shot'){
    const attackerIdx = pending.attackerIdx;
    const attacker = state.players[attackerIdx];
    if(attacker && attacker.pa){
      addLog(`🔁 ${p.label}contrattacca! Bersaglio: ${charLabel(attackerIdx,'pa')}.`);
      fireShot(pending.targetIdx, attackerIdx, 'pa', 1, 'contrattacco', ()=>{ render(); });
    }
  }
}
function respondPlacca(){
  if(!state.pending) return;
  const p = state.players[state.pending.targetIdx];
  const ch = p[state.pending.targetSlot];
  ch.equipment = ch.equipment.filter(e=>e.type!=='placca');
  addLog(`🪙✅ ${p.label}${ch.name} scarta la Placca ed evita il colpo!`);
  const resolve = state.pending.onResolve;
  state.pending = null;
  resolve(true);
}
function checkBotteReveal(idx){
  const p = state.players[idx];
  const revealed = drawOne(idx);
  if(!revealed) return false;
  discardCard(revealed);
  const suit = REVEAL_SUITS[revealed.suit];
  const success = revealed.suit === 'barile';
  addLog(`${suit.icon} ${p.label}rivela <strong>${suit.name}</strong> dal mazzo con il Riparo${success ? ': colpo evitato!' : ', ma non basta.'}`);
  return success;
}
function respondBotte(){
  if(!state.pending || state.pending.botteUsedThisShot) return;
  state.pending.botteUsedThisShot = true;
  const success = checkBotteReveal(state.pending.targetIdx);
  if(success){
    const resolve = state.pending.onResolve;
    state.pending = null;
    resolve(true);
  } else {
    render();
  }
}
function takeHit(){
  if(!state.pending) return;
  const p = state.players[state.pending.targetIdx];
  addLog(`🩸 ${p.label}${p[state.pending.targetSlot].name} subisce il colpo.`);
  const resolve = state.pending.onResolve;
  state.pending = null;
  resolve(false);
}

/* =============== FACCIA A FACCIA (duello) =============== */

function startDuelCard(initiatorIdx, targetIdx){
  state.duel = { turn: targetIdx, initiator: initiatorIdx, loserIdx:null };
  addLog(`🤺 ${state.players[initiatorIdx].label}sfida a Faccia a Faccia!`);
  render();
  if(isBotOpponent && targetIdx === 1) setTimeout(botDuelStep, botMoveDelay);
}
function duelPlayShot(cardIdx){
  if(!state.duel) return;
  const idx = state.duel.turn;
  const p = state.players[idx];
  const card = p.hand[cardIdx];
  if(!card || !isShotCard(card.type)) return;
  p.hand.splice(cardIdx,1);
  discardCard(card);
  addLog(`🤺 ${p.label}scarta un colpo nel Faccia a Faccia.`);
  state.duel.turn = 1 - idx;
  render();
  if(isBotOpponent && state.duel.turn === 1) setTimeout(botDuelStep, botMoveDelay);
}
function duelPass(){
  if(!state.duel) return;
  const loserIdx = state.duel.turn;
  const loser = state.players[loserIdx];
  addLog(`🤺💥 ${loser.label}non ha un colpo da scartare e perde il Faccia a Faccia!`);
  state.duel = null;
  render();
  applyDamage(loserIdx, 'pa', 1);
  render();
  if(isBotOpponent && state.current===1 && !state.pending && !state.over) setTimeout(botTakeTurn, botMoveDelay);
}
function botDuelStep(){
  if(!state.duel || state.duel.turn !== 1) return;
  const bot = state.players[1];
  const idx = bot.hand.findIndex(c=>isShotCard(c.type));
  if(idx !== -1 && Math.random() < 0.7){
    duelPlayShot(idx);
  } else {
    duelPass();
  }
}

/* =============== FINE TURNO =============== */

function endTurn(){
  if(state.over || state.pending || state.awaitingSwap || state.targeting || state.duel || state.tradingPost) return;
  const p = state.players[state.current];
  const limit = p.pa.life === 1 ? 2 : p.pa.life;
  if(p.hand.length > limit){
    state.discardMode = true;
    render();
    return;
  }
  reallyEndTurn();
}
function discardForEndTurn(cardIdx){
  const p = state.players[state.current];
  const card = p.hand.splice(cardIdx,1)[0];
  discardCard(card);
  const limit = p.pa.life === 1 ? 2 : p.pa.life;
  render();
  if(p.hand.length <= limit){
    state.discardMode = false;
    reallyEndTurn();
  }
}
function reallyEndTurn(){
  const p = state.players[state.current];
  p.usedBangThisTurn = false;
  p.swappedThisTurn = false;
  state.current = 1 - state.current;
  beginTurnFor(state.current);
}

function triggerTempoPrezioso(swappedIdx){
  // Chi ha scambiato il segnalino fa pescare l'avversario, se questo ha Tempo Prezioso equipaggiato.
  const otherIdx = 1 - swappedIdx;
  const other = state.players[otherIdx];
  const hasTempo = (other.pa && other.pa.equipment.some(e=>e.type==='tempoprezioso')) ||
                    (other.pr && other.pr.equipment.some(e=>e.type==='tempoprezioso'));
  if(hasTempo){
    drawCards(otherIdx, 1);
    addLog(`⏱️ ${other.label}pesca 1 carta grazie al Tempo Prezioso!`);
  }
}

function beginTurnFor(idx){
  const p = state.players[idx];

  // Mandria Impazzita: scambio automatico di PA/PR a inizio turno
  if(p.pa && p.pr){
    const hasMandria = p.pa.equipment.some(e=>e.type==='mandriaimpazzita') || p.pr.equipment.some(e=>e.type==='mandriaimpazzita');
    if(hasMandria){
      p._paIsA = !p._paIsA;
      addLog(`🐂 ${p.label}la Mandria Impazzita scambia automaticamente PA e PR!`);
      triggerTempoPrezioso(idx);
    }
  }

  // Candelotto: rivelazione a inizio turno
  let candelottoSlot = null;
  if(p.pa && p.pa.equipment.some(e=>e.type==='candelotto')) candelottoSlot = 'pa';
  else if(p.pr && p.pr.equipment.some(e=>e.type==='candelotto')) candelottoSlot = 'pr';
  if(candelottoSlot){
    const revealed = drawOne(idx);
    if(revealed){
      discardCard(revealed);
      const suit = REVEAL_SUITS[revealed.suit];
      const ch = p[candelottoSlot];
      ch.equipment = ch.equipment.filter(e=>e.type!=='candelotto');
      if(revealed.suit === 'dinamite'){
        addLog(`${suit.icon} ${p.label}rivela Dinamite: il Candelotto esplode su <strong>${ch.name}</strong>! -3 vite.`);
        applyDamage(idx, candelottoSlot, 3);
        if(state.over) return;
        if(state.awaitingSwap){ state.turnStartContinuation = idx; render(); return; }
      } else {
        addLog(`${suit.icon} ${p.label}rivela ${suit.name}: il Candelotto non esplode e passa al PR avversario.`);
        const oppPR = state.players[1-idx].pr;
        if(oppPR) oppPR.equipment.push({type:'candelotto'});
        else addLog(`💨 Il Candelotto si disperde: l'avversario non ha un PR.`);
      }
    }
  }

  // Vipera del Deserto: rivelazione a inizio turno (indipendente dal Candelotto)
  ['pa','pr'].forEach(slot=>{
    if(state.over || state.awaitingSwap) return;
    const ch = p[slot];
    if(ch && ch.equipment.some(e=>e.type==='viperadeserto')){
      const revealed = drawOne(idx);
      if(revealed){
        discardCard(revealed);
        const suit = REVEAL_SUITS[revealed.suit];
        if(revealed.suit === 'serpente'){
          addLog(`${suit.icon} ${p.label}la Vipera del Deserto morde <strong>${ch.name}</strong>! -1 vita.`);
          applyDamage(idx, slot, 1);
          if(state.awaitingSwap){ state.turnStartContinuation = idx; }
        } else {
          addLog(`${suit.icon} ${p.label}rivela ${suit.name}: la Vipera del Deserto resta silenziosa.`);
        }
      }
    }
  });

  if(state.awaitingSwap){ render(); return; }
  if(state.over) return;

  finishDrawPhase(idx);
}

function finishDrawPhase(idx){
  const p = state.players[idx];
  const hasCassaforte = (p.pa && p.pa.equipment.some(e=>e.type==='cassaforte')) || (p.pr && p.pr.equipment.some(e=>e.type==='cassaforte'));
  const drawCount = hasCassaforte ? 3 : 2;
  const animMs = animateDrawCards(idx, drawCount);
  drawCards(idx, drawCount);
  if(hasCassaforte) addLog(`🧰 ${p.label}pesca una carta extra grazie alla Cassaforte.`);
  addLog(`⏳ <strong>Turno di ${charLabel(idx,'pa')}</strong>`);
  setTimeout(()=>{
    render();
    if(isBotOpponent && idx === 1 && !state.over){
      setTimeout(botTakeTurn, botMoveDelay);
    }
  }, animMs);
}

function trySwap(){
  if(state.over || state.pending || state.awaitingSwap || state.targeting || state.duel || state.tradingPost) return;
  const p = state.players[state.current];
  if(p.swappedThisTurn || !p.pr) return;
  p._paIsA = !p._paIsA;
  p.swappedThisTurn = true;
  addLog(`🌀 ${p.label}scambia il segnalino: ora <strong>${p.pa.name}</strong> è il Personaggio Attivo.`);
  triggerTempoPrezioso(state.current);
  render();
}

function showWinner(winnerIdx){
  document.getElementById('winner-text').textContent = `${state.players[winnerIdx].label}${state.players[winnerIdx].pa ? state.players[winnerIdx].pa.name : ''} vince il duello!`;
  document.getElementById('overlay').style.display = 'flex';
  if(AuthService.getCurrentUserKey()){
    StatsService.recordResult('amichevole', winnerIdx === 0).catch(()=>{});
  }
}
function toggleRules(){
  const box = document.getElementById('rules-box');
  box.style.display = box.style.display === 'block' ? 'none' : 'block';
}

/* =============== RENDER =============== */

const SPARO_SVG = `
<svg viewBox="0 0 64 40" width="46" height="29" style="overflow:visible;">
  <g stroke="#241a10" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
    <rect x="4" y="15" width="28" height="6" rx="1.5" fill="#8a97a3"/>
    <circle cx="33" cy="18" r="7.5" fill="#4a3320"/>
    <circle cx="33" cy="18" r="2.2" fill="#241a10" stroke="none"/>
    <path d="M39 14 L52 9 L52 21 L40 23 Z" fill="#5a4028"/>
    <path d="M43 23 L48 37 L39 37 L37 25 Z" fill="#3b2a1c"/>
    <path d="M35 23 Q40 29 35 32" fill="none"/>
    <circle cx="8" cy="18" r="1.4" fill="#241a10" stroke="none"/>
  </g>
</svg>`;

function getCardImage(card){
  const info = CARD_TYPES[card.type];
  if(!info) return null;

  const roleField = card.printRole === 'legge' ? info.imageLegge : (card.printRole === 'fuori' ? info.imageFuori : null);

  if(roleField){
    if(typeof roleField === 'string') return roleField; // stessa immagine per tutti i simboli di quella fazione
    if(typeof roleField === 'object'){
      if(roleField[card.suit]) return roleField[card.suit]; // immagine specifica per quel simbolo
      if(roleField.default) return roleField.default;       // ripiego per simboli non specificati
    }
  }

  return info.image || null; // ripiego finale: campo unico condiviso, se presente
}

function cardInner(card){
  const info = CARD_TYPES[card.type];
  const suit = REVEAL_SUITS[card.suit];
  const suitBadge = suit ? `<div class="suit-badge" title="Simbolo rivela: ${suit.name}">${suit.icon}</div>` : '';

  if(getCardImage(card)){
    // L'immagine custom copre l'intera carta: nome/descrizione/icona/badge non vengono mostrati sopra.
    return '';
  }

  let iconHtml;
  if(isShotCard(card.type)){
    iconHtml = `<div class="icon">${SPARO_SVG}</div>`;
  } else {
    iconHtml = `<div class="icon">${info.icon}</div>`;
  }
  return `${suitBadge}<div class="card-bar ${info.bar}"></div>${iconHtml}<div class="name">${info.name}</div><div class="desc">${info.desc}</div>`;
}
function applyCardImage(div, card){
  const img = getCardImage(card);
  if(img){
    div.classList.add('has-image');
    div.style.backgroundImage = `url('${img}')`;
  }
}
function renderCard(card, opts){
  const div = document.createElement('div');
  div.className = 'card' + (opts.disabled ? ' disabled' : '');
  div.innerHTML = cardInner(card);
  applyCardImage(div, card);
  if(!opts.disabled) div.addEventListener('click', ()=>opts.onClick(div));
  return div;
}
function computeFan(i, n){
  const center = (n-1)/2;
  const offset = i - center;
  return `rotate(${offset*6}deg) translateY(${Math.abs(offset)*6}px)`;
}

function renderDimmedHand(playerObj, highlightCardIdx){
  const handEl = document.getElementById('hand');
  playerObj.hand.forEach((card, i)=>{
    const el = renderCard(card, { disabled:true, onClick:()=>{} });
    el.style.transform = computeFan(i, playerObj.hand.length);
    el.style.opacity = (highlightCardIdx !== undefined && i === highlightCardIdx) ? '1' : '0.45';
    el.style.cursor = 'default';
    if(highlightCardIdx !== undefined && i === highlightCardIdx){
      el.style.outline = '3px solid var(--gold-bright)';
      el.style.boxShadow = '0 0 16px 4px rgba(216,161,58,0.6)';
      el.style.transform += ' translateY(-14px)';
    }
    handEl.appendChild(el);
  });
}

const EQUIP_ICONS = { fondina:'🧥', botte:'🛢️', occhiodifalco:'🎯', placca:'🪙', cassaforte:'🧰', candelotto:'🧨', mandriaimpazzita:'🐂', tempoprezioso:'⏱️', viperadeserto:'🐍' };

function renderCharSlot(idx, physKey, isFirstInRow){
  const p = state.players[idx];
  const ch = p ? (physKey === 'A' ? p._charA : p._charB) : null;
  const isPA = (physKey === 'A') === p._paIsA;
  const role = isPA ? 'pa' : 'pr';
  const wrapper = document.createElement('div');
  wrapper.className = 'char-wrapper';

  const cardDiv = document.createElement('div');
  if(!ch){
    cardDiv.className = 'char-slot dead';
    cardDiv.innerHTML = `<div class="cs-badge">${role.toUpperCase()}</div><div class="cs-icon">💀</div><div class="cs-name">eliminato</div>`;
    const emptyStrip = document.createElement('div');
    emptyStrip.className = 'equip-strip empty-zone';
    if(isFirstInRow === false){
      wrapper.appendChild(cardDiv);
      wrapper.appendChild(emptyStrip);
    } else {
      wrapper.appendChild(emptyStrip);
      wrapper.appendChild(cardDiv);
    }
    return wrapper;
  }
  cardDiv.id = `slot-${idx}-${physKey}`;
  cardDiv.className = 'char-slot ' + role;
  let badge = role.toUpperCase();
  if(p.pr === null) badge = 'PA/PR';
  const lifeHtml = Array.from({length:ch.maxLife}).map((_,i)=>`<div class="life-pip${i<ch.life?'':' empty'}"></div>`).join('');
  cardDiv.innerHTML = `
    <div class="cs-badge">${badge}</div>
    <div class="cs-icon">${ch.icon || '🤠'}</div>
    <div class="cs-name">${ch.name}</div>
    <div class="cs-life">${lifeHtml}</div>
  `;

  if(state.targeting){
    const isValidTarget = state.targeting.mode==='char' && state.targeting.validTargets.some(t=>t.idx===idx && t.slot===role);
    if(isValidTarget){
      cardDiv.classList.add('targetable');
      cardDiv.addEventListener('click', ()=>chooseTarget({idx, slot:role}));
    }
  }

  const equipStrip = document.createElement('div');
  equipStrip.className = 'equip-strip';
  ch.equipment.forEach(e=>{
    const b = document.createElement('div');
    b.className = 'equip-mini-card';
    b.title = CARD_TYPES[e.type].name;
    const img = getCardImage(e);
    if(img){
      b.classList.add('has-image');
      b.style.backgroundImage = `url('${img}')`;
    } else {
      b.innerHTML = `<div class="emc-icon">${EQUIP_ICONS[e.type] || CARD_TYPES[e.type].icon}</div>`;
    }
    equipStrip.appendChild(b);
  });
  if(ch.equipment.length === 0){
    equipStrip.classList.add('empty-zone');
  }

  if(isFirstInRow === false){
    wrapper.appendChild(cardDiv);
    wrapper.appendChild(equipStrip);
  } else {
    wrapper.appendChild(equipStrip);
    wrapper.appendChild(cardDiv);
  }
  return wrapper;
}

function animateDrawCards(idx, count){
  if(count <= 0) return 0;
  const deckEl = document.querySelector(idx === 0 ? '#deck-strip-me .deck-pile' : '#deck-strip-opp .deck-pile');
  const handEl = document.getElementById(idx === 0 ? 'hand' : 'opp-hand-container');
  if(!deckEl || !handEl) return 0;
  const deckRect = deckEl.getBoundingClientRect();
  const handRect = handEl.getBoundingClientRect();
  const role = state.players[idx].role;
  const stagger = 220;
  const flightMs = 550;
  for(let i=0;i<count;i++){
    setTimeout(()=>{
      const ghost = renderCardBackEl(role);
      ghost.classList.add('draw-flight');
      ghost.style.width = '52px';
      ghost.style.height = '73px';
      ghost.style.left = (deckRect.left + deckRect.width/2 - 26) + 'px';
      ghost.style.top = (deckRect.top + deckRect.height/2 - 36) + 'px';
      ghost.style.transform = 'scale(1) rotate(0deg)';
      ghost.style.opacity = '1';
      document.body.appendChild(ghost);
      // forza il browser a registrare la posizione iniziale prima di animare
      ghost.getBoundingClientRect();
      requestAnimationFrame(()=>{
        requestAnimationFrame(()=>{
          const landX = handRect.left + handRect.width/2 - 26 + (Math.random()*70 - 35);
          const landY = handRect.top + 16;
          ghost.style.left = landX + 'px';
          ghost.style.top = landY + 'px';
          ghost.style.transform = `scale(0.82) rotate(${Math.random()*26 - 13}deg)`;
          ghost.style.opacity = '0.2';
        });
      });
      setTimeout(()=>ghost.remove(), flightMs);
    }, i * stagger);
  }
  return (count - 1) * stagger + flightMs;
}

function renderCardBackEl(role){
  const div = document.createElement('div');
  div.className = 'card-back-mini ' + role;
  const custom = CARD_BACK_IMAGES[role];
  if(custom){
    div.innerHTML = `<img src="${custom}" alt="dorso ${role}">`;
  } else {
    div.innerHTML = `<div class="cb-icon">${role==='legge' ? '⭐' : '🏴'}</div><div class="cb-label">${role==='legge' ? 'Legge' : 'Fuorilegge'}</div>`;
  }
  return div;
}

function renderDeckPile(role, count){
  const wrap = document.createElement('div');
  wrap.className = 'deck-pile ' + role + (count === 0 ? ' empty' : '');
  wrap.innerHTML = `
    <div class="stack">
      <div class="layer l3"></div>
      <div class="layer l2"></div>
      <div class="layer l1" id="deckpile-back-${role}"></div>
    </div>
    <div class="pile-count">${count} carte</div>
  `;
  wrap.querySelector(`#deckpile-back-${role}`).appendChild(renderCardBackEl(role));
  return wrap;
}

function renderOppHand(){
  const wrap = document.createElement('div');
  wrap.className = 'opp-hand-strip';
  const opp = state.players[1];
  const n = opp.hand.length;
  wrap.innerHTML = `<div class="ohs-label">Mano avversario: ${n} cart${n===1?'a':'e'}</div>`;
  const cardsRow = document.createElement('div');
  cardsRow.className = 'opp-hand-cards';
  for(let i=0;i<n;i++){
    const back = renderCardBackEl(opp.role);
    back.classList.add('opp-hand-card');
    cardsRow.appendChild(back);
  }
  wrap.appendChild(cardsRow);
  return wrap;
}

function renderDiscardPile(){
  const wrap = document.createElement('div');
  wrap.className = 'discard-pile';
  const top = sharedDiscard[sharedDiscard.length - 1];
  let faceHtml;
  if(top){
    const img = getCardImage(top);
    if(img){
      faceHtml = `<div class="discard-face has-image" style="background-image:url('${img}')" title="${CARD_TYPES[top.type].name}"></div>`;
    } else {
      faceHtml = `<div class="discard-face"><div class="df-icon">${CARD_TYPES[top.type].icon}</div><div class="df-name">${CARD_TYPES[top.type].name}</div></div>`;
    }
  } else {
    faceHtml = `<div class="discard-face empty"><div class="df-icon">🂠</div></div>`;
  }
  wrap.innerHTML = `
    ${faceHtml}
    <div class="discard-label">Scarti comuni</div>
    <div class="pile-count">${sharedDiscard.length} carte</div>
  `;
  return wrap;
}

function render(){
  const rowOpp = document.getElementById('row-opp');
  const rowMe = document.getElementById('row-me');
  rowOpp.innerHTML = ''; rowMe.innerHTML = '';
  rowOpp.appendChild(renderCharSlot(1,'B', true));
  rowOpp.appendChild(renderCharSlot(1,'A', false));
  rowMe.appendChild(renderCharSlot(0,'A', true));
  rowMe.appendChild(renderCharSlot(0,'B', false));

  const deckStripOpp = document.getElementById('deck-strip-opp');
  const deckStripMe = document.getElementById('deck-strip-me');
  deckStripOpp.innerHTML = ''; deckStripMe.innerHTML = '';
  deckStripOpp.appendChild(renderDeckPile(state.players[1].role, state.players[1].deck.length));
  deckStripMe.appendChild(renderDeckPile(state.players[0].role, state.players[0].deck.length));

  document.getElementById('table-center-row').innerHTML = '';
  document.getElementById('table-center-row').appendChild(renderDiscardPile());

  const oppHandContainer = document.getElementById('opp-hand-container');
  oppHandContainer.innerHTML = '';
  oppHandContainer.appendChild(renderOppHand());

  const pendingBox = document.getElementById('pending-box');
  const handEl = document.getElementById('hand');
  const handLabel = document.getElementById('hand-label');
  const endBtn = document.getElementById('end-turn-btn');
  const swapBtn = document.getElementById('swap-btn');
  handEl.innerHTML = '';
  pendingBox.style.display = 'none';
  swapBtn.disabled = true;
  endBtn.disabled = true;

  if(state.awaitingSwap){
    handLabel.textContent = 'In attesa della scelta del prossimo personaggio...';
    document.getElementById('turn-banner').textContent = 'CAMBIO PERSONAGGIO';
    return;
  }

  

  if(state.duel){
    const idx = state.duel.turn;
    const p = state.players[idx];
    document.getElementById('turn-banner').textContent = 'FACCIA A FACCIA!';
    if(idx===1 && isBotOpponent){
      handLabel.textContent = `${p.label}sta decidendo...`;
      return;
    }
    handLabel.textContent = `${p.label}${p.pa.name}: scarta un colpo o passa`;
    p.hand.forEach((card, i)=>{
      const disabled = !isShotCard(card.type);
      const el = renderCard(card, { disabled, onClick: ()=>duelPlayShot(i) });
      el.style.transform = computeFan(i, p.hand.length);
      handEl.appendChild(el);
    });
    pendingBox.style.display = 'block';
    pendingBox.innerHTML = '';
    const btn = document.createElement('button');
    btn.textContent = 'Passa (perdi 1 vita)';
    btn.className = 'secondary';
    btn.onclick = duelPass;
    pendingBox.appendChild(btn);
    return;
  }

  if(state.pending){
    const kind = state.pending.kind;
    const targetIdx = state.pending.targetIdx;
    const targetSlot = state.pending.targetSlot;
    const target = state.players[targetIdx];
    const ch = target[targetSlot];

    if(!ch){ return; }

    document.getElementById('turn-banner').textContent = 'SOTTO TIRO!';

    if(targetIdx === 1 && isBotOpponent){
      handLabel.textContent = `${target.label}sta decidendo come rispondere...`;
      renderDimmedHand(state.players[state.pending.attackerIdx] || state.players[0]);
      return;
    }

    pendingBox.style.display = 'block';
    pendingBox.innerHTML = `<strong>${target.label}${ch.name}</strong> è sotto tiro!`;
    const hasPlacca = hasEquip(targetIdx, targetSlot, 'placca');
    const hasBotte = hasEquip(targetIdx, targetSlot, 'botte');
    if(hasPlacca){
      const b = document.createElement('button');
      b.textContent = 'Usa Placca (scarta)';
      b.onclick = respondPlacca;
      pendingBox.appendChild(b);
    }
    if(hasBotte){
      if(!state.pending.botteUsedThisShot){
        const b = document.createElement('button');
        b.textContent = 'Rivela Riparo (25%)';
        b.onclick = respondBotte;
        pendingBox.appendChild(b);
      } else {
        const usedMsg = document.createElement('div');
        usedMsg.className = 'm-sub';
        usedMsg.style.marginTop = '4px';
        usedMsg.textContent = 'Riparo già rivelato per questo colpo: schivati con una carta o subisci il colpo.';
        pendingBox.appendChild(usedMsg);
      }
    }
    const takeBtn = document.createElement('button');
    takeBtn.textContent = 'Subisci il colpo';
    takeBtn.className = 'secondary';
    takeBtn.onclick = takeHit;
    pendingBox.appendChild(takeBtn);

    handLabel.textContent = `Mano di ${target.label}${ch.name} (rispondi)`;
    target.hand.forEach((card, i)=>{
      const cardDef = CARD_TYPES[card.type];
      const isValidDodge = (cardDef && cardDef.isDodgeCard) || (state.pending.allowAnyCardDodge);
      const disabled = !isValidDodge;
      const el = renderCard(card, { disabled, onClick: ()=>respondSchivo(i) });
      el.style.transform = computeFan(i, target.hand.length);
      handEl.appendChild(el);
    });
    return;
  }

  if(state.targeting){
    document.getElementById('turn-banner').textContent = 'SCEGLI IL BERSAGLIO';
    handLabel.textContent = 'Clicca su un personaggio evidenziato per scegliere il bersaglio';
    if(state.targeting.mode === 'side'){
      pendingBox.style.display = 'block';
      pendingBox.innerHTML = '';
      const b1 = document.createElement('button');
      b1.textContent = 'I tuoi personaggi';
      b1.onclick = ()=>chooseSide('own');
      const b2 = document.createElement('button');
      b2.textContent = "Personaggi dell'avversario";
      b2.className = 'secondary';
      b2.onclick = ()=>chooseSide('enemy');
      pendingBox.appendChild(b1);
      pendingBox.appendChild(b2);
    } else {
      pendingBox.style.display = 'block';
      pendingBox.innerHTML = '';
      const cancelBtn = document.createElement('button');
      cancelBtn.textContent = 'Annulla';
      cancelBtn.className = 'secondary';
      cancelBtn.onclick = cancelTargeting;
      pendingBox.appendChild(cancelBtn);
    }
    renderDimmedHand(state.players[state.current], state.targeting.cardIdx);
    return;
  }

  if(isBotOpponent && state.current === 1){
    handLabel.textContent = `${state.players[1].label}sta giocando...`;
    document.getElementById('turn-banner').textContent = `${state.players[1].pa.name.toUpperCase()} STA GIOCANDO...`;
    renderDimmedHand(state.players[0]);
    return;
  }

  const p = state.players[state.current];
  document.getElementById('turn-banner').textContent = `TOCCA A ${p.pa.name.toUpperCase()}`;
  swapBtn.disabled = p.swappedThisTurn || !p.pr;

  if(state.discardMode){
    const limit = p.pa.life === 1 ? 2 : p.pa.life;
    handLabel.textContent = `Scarta carte fino ad averne ${limit} (hai ${p.hand.length})`;
    p.hand.forEach((card, i)=>{
      const el = renderCard(card, { disabled:false, onClick: ()=>discardForEndTurn(i) });
      el.style.transform = computeFan(i, p.hand.length);
      handEl.appendChild(el);
    });
    return;
  }

  handLabel.textContent = `Mano di ${p.label}${p.pa.name}`;
  endBtn.disabled = state.over;
  p.hand.forEach((card, i)=>{
    let disabled = (CARD_TYPES[card.type] && CARD_TYPES[card.type].isDodgeCard) || state.over;
    if(isShotCard(card.type) && countsAsBang(card.type) && p.usedBangThisTurn && !hasEquip(state.current,'pa','fondina')) disabled = true;
    const el = renderCard(card, { disabled, onClick: ()=>playCard(i) });
    el.style.transform = computeFan(i, p.hand.length);
    handEl.appendChild(el);
  });
}

document.getElementById('end-turn-btn').addEventListener('click', endTurn);
document.getElementById('swap-btn').addEventListener('click', trySwap);
document.getElementById('restart-btn').addEventListener('click', ()=>{
  document.getElementById('overlay').style.display = 'none';
  goToMenu();
});
document.getElementById('back-to-menu-btn').addEventListener('click', ()=>{
  document.getElementById('overlay').style.display = 'none';
  goToMenu();
});

function goToMenu(){
  document.getElementById('game-board').classList.add('hidden');
  document.getElementById('hand-area').classList.add('hidden');
  document.getElementById('back-to-menu-btn').classList.add('hidden');
  document.getElementById('mode-tag').classList.add('hidden');
  document.getElementById('log-panel').classList.add('hidden');
  document.getElementById('menu-note').style.display = 'none';
  document.getElementById('draft-screen').classList.add('hidden');
  document.getElementById('swap-overlay').style.display = 'none';
  document.getElementById('title-header').classList.remove('hidden');
  isBotOpponent = false;
  document.getElementById('menu-screen').classList.remove('hidden');
}

/* =============== IA DEL BOT =============== */

function botTakeTurn(){
  if(state.over || state.pending || state.current !== 1 || !isBotOpponent || state.awaitingSwap || state.duel || state.tradingPost || state.discardMode || state.targeting) return;
  const bot = state.players[1];

  // possibile scambio PA/PR strategico: se il PA bot ha meno vite del PR, e non ha ancora scambiato
  if(!bot.swappedThisTurn && bot.pr && bot.pa.life < bot.pr.life && botDifficulty !== 'facile'){
    bot._paIsA = !bot._paIsA;
    bot.swappedThisTurn = true;
    addLog(`🌀 ${bot.label}scambia il segnalino PA/PR.`);
  }

  const idxSparo = bot.hand.findIndex(c=>isShotCard(c.type) && countsAsBang(c.type));
  const idxFiaschetta = bot.hand.findIndex(c=>c.type==='fiaschetta');
  const canSparo = idxSparo!==-1 && (!bot.usedBangThisTurn || hasEquip(1,'pa','fondina'));

  let action = null;
  if(botDifficulty === 'facile'){
    const playable = bot.hand.map((c,i)=>i).filter(i=>{
      const t = bot.hand[i].type;
      if(t==='schivo') return false;
      if(isShotCard(t) && countsAsBang(t)) return canSparo;
      return true;
    });
    if(playable.length && Math.random()<0.75) action = playable[Math.floor(Math.random()*playable.length)];
  } else {
    const lifeLow = bot.pa.life <= (botDifficulty==='difficile' ? Math.ceil(bot.pa.maxLife*0.6) : Math.ceil(bot.pa.maxLife*0.4));
    if(idxFiaschetta!==-1 && lifeLow) action = idxFiaschetta;
    else if(canSparo) action = idxSparo;
  }

  if(action !== null && action !== -1){
    const card = bot.hand[action];
    if(isShotCard(card.type)){
      const cardDef = CARD_TYPES[card.type];
      const targets = computeValidTargets(1, card.type);
      if(targets.length){
        if(countsAsBang(card.type)) bot.usedBangThisTurn = true;
        const t = targets[0];
        const p = bot; p.hand.splice(action,1); discardCard(card);
        showPlayedCardFlash(card, `${bot.label}${bot.pa.name}`, false);
        addLog(`🔫💥 ${bot.label}<strong>${bot.pa.name}</strong> usa ${cardDef.name}!`);
        if(cardDef.isMultiShot){
          const targetChar = state.players[t.idx][t.slot];
          const hits = targetChar ? targetChar.equipment.length : 0;
          if(hits === 0){
            render();
            if(!state.over && !state.pending) setTimeout(botTakeTurn, botMoveDelay);
          } else {
            fireMultiShot(1, t.idx, t.slot, hits, 0, card.type, ()=>{
              render();
              if(!state.over && !state.pending) setTimeout(botTakeTurn, botMoveDelay);
            });
          }
        } else {
          fireShot(1, t.idx, t.slot, 1, card.type, ()=>{
            render();
            if(!state.over && !state.pending) setTimeout(botTakeTurn, botMoveDelay);
          });
        }
        return;
      }
    } else if(card.type === 'fiaschetta'){
      bot.hand.splice(action,1); discardCard(card);
      showPlayedCardFlash(card, `${bot.label}${bot.pa.name}`, false);
      applyHeal(1,'pa',1); if(bot.pr) applyHeal(1,'pr',1);
      addLog(`🥃✨ ${bot.label}beve una Fiaschetta.`);
      render();
      setTimeout(botTakeTurn, botMoveDelay);
      return;
    } else {
      const def = CARD_TYPES[card.type];
      let chosenTarget = null;
      if(def.target === 'enemyPA' || def.target === 'ownSlot'){
        const targets = computeValidTargets(1, card.type);
        chosenTarget = targets[0] || null;
      } else if(def.target === 'ownPRorEnemyPA'){
        const targets = computeValidTargets(1, card.type);
        chosenTarget = targets.find(t=>t.idx !== 1) || targets[0] || null; // preferisce metterla sul PA avversario
      } else if(def.target === 'anyExceptEnemyPR'){
        const targets = computeValidTargets(1, card.type);
        chosenTarget = targets.length ? targets[Math.floor(Math.random()*targets.length)] : null;
      } else if(def.target === 'side'){
        chosenTarget = { side: Math.random() < 0.5 ? 'own' : 'enemy' };
      }
      if(def.target !== 'none' && !chosenTarget){
        bot.hand.splice(action,1); discardCard(card);
        addLog(`🃏 ${bot.label}scarta ${def.name} (nessun bersaglio valido).`);
        render();
        setTimeout(botTakeTurn, botMoveDelay);
        return;
      }
      resolveCardEffect(action, chosenTarget);
      if(!state.over && !state.pending && !state.duel && !state.tradingPost && !state.awaitingSwap){
        setTimeout(botTakeTurn, botMoveDelay);
      }
      return;
    }
  }

  // fine turno bot
  const limit = bot.pa.life === 1 ? 2 : bot.pa.life;
  while(bot.hand.length > limit){
    discardCard(bot.hand.pop());
  }
  bot.usedBangThisTurn = false;
  bot.swappedThisTurn = false;
  if(!state.over){
    state.current = 0;
    beginTurnFor(0);
  }
}
