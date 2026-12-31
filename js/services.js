/* =====================================================================
   SERVIZI ACCOUNT / STATISTICHE / AMICI  -  versione Supabase
   Tutti i metodi sono asincroni (restituiscono una Promise).
   Tabelle: bang_users, bang_matches, bang_friends (vedi supabase_setup.sql)
   ===================================================================== */

const SUPABASE_READY = !!(window.SUPABASE_URL && window.SUPABASE_ANON_KEY && window.supabase);
const sb = SUPABASE_READY ? window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY) : null;

function _fail(msg){ return { ok:false, error:msg }; }
function _niceError(err){
  const m = (err && err.message || '').toLowerCase();
  if(m.includes('invalid login')) return 'Email o password non corretti.';
  if(m.includes('already registered') || m.includes('already been registered')) return 'Questa email è già registrata.';
  if(m.includes('password') && m.includes('least')) return 'La password è troppo corta (minimo 6 caratteri).';
  if(m.includes('email not confirmed')) return 'Conferma prima la tua email (controlla la posta).';
  if(m.includes('rate limit')) return 'Troppi tentativi, riprova tra qualche minuto.';
  if(m.includes('invalid') && m.includes('email')) return 'Indirizzo email non valido.';
  return (err && err.message) ? err.message : 'Errore imprevisto, riprova.';
}

const AuthService = {
  _user: null,   // { id, username, email, createdAt }

  // Da chiamare all'avvio: recupera l'eventuale sessione già salvata.
  async init(){
    if(!sb) return null;
    const { data } = await sb.auth.getSession();
    if(data && data.session){ await this._loadProfile(data.session.user); }
    return this._user;
  },
  async _loadProfile(authUser){
    const { data } = await sb.from('bang_users')
      .select('user_id, creation_date').eq('auth_id', authUser.id).maybeSingle();
    this._user = {
      id: authUser.id,
      email: authUser.email,
      username: (data && data.user_id) || (authUser.user_metadata && authUser.user_metadata.username) || authUser.email.split('@')[0],
      createdAt: data && data.creation_date ? data.creation_date : null
    };
  },
  async register(username, email, password){
    if(!sb) return _fail('Database non configurato (js/config.js).');
    username = (username||'').trim(); email = (email||'').trim();
    if(!username || !email || !password) return _fail('Compila tutti i campi.');
    if(username.length < 3) return _fail('Il nome utente deve avere almeno 3 caratteri.');
    if(!/^[A-Za-z0-9_.-]+$/.test(username)) return _fail('Nome utente: solo lettere, numeri, _ . -');
    if(password.length < 6) return _fail('La password deve avere almeno 6 caratteri.');
    const avail = await sb.rpc('bang_username_available', { name: username });
    if(avail.error) return _fail(_niceError(avail.error));
    if(avail.data === false) return _fail('Questo nome utente è già in uso.');
    const { data, error } = await sb.auth.signUp({ email, password, options:{ data:{ username }, emailRedirectTo: 'https://galaknico.github.io/bangtheduel/'} });
    if(error) return _fail(_niceError(error));
    if(!data.session){
      // conferma email attiva: l'utente deve prima confermare
      return { ok:true, needsConfirm:true };
    }
    await this._loadProfile(data.user);
    return { ok:true, username:this._user.username };
  },
  async login(email, password){
    if(!sb) return _fail('Database non configurato (js/config.js).');
    const { data, error } = await sb.auth.signInWithPassword({ email:(email||'').trim(), password });
    if(error) return _fail(_niceError(error));
    await this._loadProfile(data.user);
    const now = new Date();
    // aggiornamento "ultimo accesso" (non blocca il login se fallisce)
    sb.from('bang_users').update({
      last_login_date: now.toISOString().slice(0,10),
      last_login_time: now.toTimeString().slice(0,8),
      last_update: now.toISOString()
    }).eq('auth_id', data.user.id).then(()=>{}, ()=>{});
    return { ok:true, username:this._user.username };
  },
  async logout(){
    if(sb) await sb.auth.signOut();
    this._user = null;
  },
  getCurrentUser(){ return this._user ? this._user.username : null; },
  getCurrentUserKey(){ return this._user ? this._user.id : null; },
  getCreatedAt(){ return this._user ? this._user.createdAt : null; }
};

const StatsService = {
  _empty(){
    return {
      classica:   { giocate:0, vinte:0 },
      ranked:     { giocate:0, vinte:0 },
      amichevole: { giocate:0, vinte:0 }
    };
  },
  async getStats(){
    const stats = this._empty();
    if(!sb) return stats;
    const { data, error } = await sb.from('bang_matches').select('mode, won');
    if(error || !data) return stats;
    data.forEach(r=>{
      if(!stats[r.mode]) stats[r.mode] = { giocate:0, vinte:0 };
      stats[r.mode].giocate++;
      if(r.won) stats[r.mode].vinte++;
    });
    return stats;
  },
  async recordResult(mode, won){
    if(!sb || !AuthService.getCurrentUserKey()) return;
    await sb.from('bang_matches').insert({ mode, won: !!won });
  }
};

const FriendsService = {
  async sendRequest(toUsername){
    if(!sb) return _fail('Database non configurato.');
    const name = (toUsername||'').trim();
    if(!name) return _fail('Inserisci un nome utente.');
    const myId = AuthService.getCurrentUserKey();
    const { data: prof } = await sb.from('bang_public_profiles')
      .select('auth_id, user_id').ilike('user_id', name).maybeSingle();
    if(!prof) return _fail('Nessun giocatore con questo nome.');
    if(prof.auth_id === myId) return _fail('Non puoi aggiungere te stesso.');
    const { data: existing } = await sb.from('bang_friends').select('id, status, requester')
      .or(`and(requester.eq.${myId},addressee.eq.${prof.auth_id}),and(requester.eq.${prof.auth_id},addressee.eq.${myId})`);
    if(existing && existing.length){
      const e = existing[0];
      if(e.status === 'accepted') return _fail('Siete già amici.');
      if(e.requester === myId) return _fail('Richiesta già inviata.');
      return _fail('Questo giocatore ti ha già inviato una richiesta: accettala qui sotto.');
    }
    const { error } = await sb.from('bang_friends').insert({ requester: myId, addressee: prof.auth_id });
    if(error) return _fail(_niceError(error));
    return { ok:true };
  },
  async acceptRequest(id){
    const { error } = await sb.from('bang_friends').update({ status:'accepted' }).eq('id', id);
    return error ? _fail(_niceError(error)) : { ok:true };
  },
  async declineRequest(id){ return this.removeFriend(id); },
  async removeFriend(id){
    const { error } = await sb.from('bang_friends').delete().eq('id', id);
    return error ? _fail(_niceError(error)) : { ok:true };
  },
  // Restituisce { friends:[{id,name}], incoming:[{id,name}] }
  async list(){
    const out = { friends:[], incoming:[] };
    if(!sb) return out;
    const myId = AuthService.getCurrentUserKey();
    const { data } = await sb.from('bang_friends').select('id, requester, addressee, status');
    if(!data || !data.length) return out;
    const otherIds = [...new Set(data.map(r => r.requester === myId ? r.addressee : r.requester))];
    const { data: profs } = await sb.from('bang_public_profiles').select('auth_id, user_id').in('auth_id', otherIds);
    const nameOf = {}; (profs||[]).forEach(p => nameOf[p.auth_id] = p.user_id);
    data.forEach(r=>{
      const other = r.requester === myId ? r.addressee : r.requester;
      const item = { id:r.id, name:nameOf[other] || 'Giocatore' };
      if(r.status === 'accepted') out.friends.push(item);
      else if(r.addressee === myId) out.incoming.push(item);
    });
    return out;
  }
};
