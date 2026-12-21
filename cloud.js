
(()=>{
if(!window.supabase){
  document.getElementById('cloudMessage').textContent='Supabase-Bibliothek nicht geladen.';
  return;
}

const initialUrl=new URL(location.href);
const hashParams=new URLSearchParams(initialUrl.hash.slice(1));
const linkType=hashParams.get('type')||initialUrl.searchParams.get('type');
let recovery=['recovery','invite'].includes(linkType);
const linkError=hashParams.get('error_description')||initialUrl.searchParams.get('error_description');

const db=supabase.createClient(
  'https://amixzpaqxqjcphcnvkme.supabase.co',
  'sb_publishable_N_asUTH_lP2AWqcF9V-7iw_8JADsXYg'
);

const el=id=>document.getElementById(id);
const root=el('cloudPortal');

let user=null,admin=false;

const E=s=>String(s??'').replace(/[&<>"']/g,c=>({
  '&':'&amp;',
  '<':'&lt;',
  '>':'&gt;',
  '"':'&quot;',
  "'":'&#39;'
}[c]));

const val=id=>el(id).value.trim();
const msg=s=>el('cloudMessage').textContent=s;

const check=r=>{
  if(r.error)throw Error(r.error.message);
  return r.data;
};

const run=async fn=>{
  if(root.dataset.busy)return;
  root.dataset.busy='1';

  try{
    await fn();
  }catch(e){
    msg(e.message);
  }finally{
    delete root.dataset.busy;
  }
};

async function refresh(){
  if(recovery){
    openReset();
    return;
  }

  const session=check(await db.auth.getSession()).session;

  user=session?check(await db.auth.getUser()).user:null;
  admin=user?check(await db.rpc('is_admin')):false;

  el('cloudLogin').hidden=!!user;
  el('cloudData').hidden=!user;
  el('cloudAdmin').hidden=!admin;
  el('cloudLogout').hidden=!user;
  el('cloudChangePassword').hidden=!user;
  el('cloudReset').hidden=true;
  el('cloudRows').innerHTML='';

  if(!user)return;

  const [customers,orders,invoices,balances,payments,reversals]=await Promise.all(
    ['customers','orders','invoices','invoice_balances','payments','payment_reversals']
    .map(async t=>check(await db.from(t).select('*')))
  );

  el('cloudCustomers').innerHTML=customers.map(c=>
    `<option value="${E(c.id)}">${E(c.full_name)}</option>`
  ).join('');

  el('cloudOrders').innerHTML=orders
    .filter(o=>!invoices.some(i=>i.order_id===o.id))
    .map(o=>`<option value="${E(o.id)}">${E(o.order_number)} – ${E(o.total_amount)} TND</option>`)
    .join('');

  el('cloudInvoices').innerHTML=invoices.map(i=>
    `<option value="${E(i.id)}">${E(i.invoice_number)}</option>`
  ).join('');

  el('cloudPayments').innerHTML=payments
    .filter(p=>!reversals.some(r=>r.payment_id===p.id))
    .map(p=>`<option value="${E(p.id)}">${E(p.amount)} TND – ${E(p.created_at)}</option>`)
    .join('');

  el('cloudRows').innerHTML=
    '<h3>Bestellungen / Commandes</h3>'+
    orders.map(o=>
      `<p>#${E(o.order_number)} · ${E(customers.find(c=>c.id===o.customer_id)?.full_name)} · ${E(o.description)} · ${E(o.total_amount)} TND · ${E(o.status)}</p>`
    ).join('')+

    '<h3>Rechnungen / Factures</h3>'+
    invoices.map(i=>
      `<p>#${E(i.invoice_number)} · ${E(i.total_amount)} TND</p><pre style="white-space:pre-wrap">${E(JSON.stringify(balances.find(b=>b.invoice_id===i.id)||{},null,2))}</pre>`
    ).join('')+

    '<h3>Zahlungen / Paiements</h3>'+
    payments.map(p=>
      `<p>${E(p.amount)} TND · ${E(p.created_at)} ${reversals.some(r=>r.payment_id===p.id)?'— Storniert / Annulé':''}</p>`
    ).join('');

  msg('');
}

function bind(id,fn){
  el(id).onclick=()=>run(fn);
}

// Anmeldung
bind('cloudSignIn',async()=>{
  check(await db.auth.signInWithPassword({
    email:val('cloudEmail'),
    password:el('cloudPassword').value
  }));

  el('cloudPassword').value='';
  await refresh();
});

// Abmeldung
bind('cloudLogout',async()=>{
  check(await db.auth.signOut());

  user=null;
  admin=false;
  recovery=false;

  el('cloudRows').innerHTML='';
  el('cloudData').hidden=true;
  el('cloudAdmin').hidden=true;
  el('cloudLogin').hidden=false;
  el('cloudLogout').hidden=true;
  el('cloudChangePassword').hidden=true;
  el('cloudReset').hidden=true;

  msg('');
});

// Daten speichern
const insert=async(t,v)=>{
  if(!admin)throw Error('Admin required');

  check(await db.from(t).insert(v));
  await refresh();
};

// Kunden anlegen
bind('cloudAddCustomer',()=>insert('customers',{
  full_name:val('cloudName'),
  user_id:val('cloudUid')||null,
  phone:val('cloudPhone')||null
}));

// Bestellungen anlegen
bind('cloudAddOrder',()=>insert('orders',{
  customer_id:val('cloudCustomers'),
  description:val('cloudDescription'),
  total_amount:val('cloudTotal')
}));

// Rechnungen erstellen
bind('cloudAddInvoice',async()=>{
  const o=check(await db.from('orders')
    .select('id,total_amount')
    .eq('id',val('cloudOrders'))
    .single());

  await insert('invoices',{
    order_id:o.id,
    total_amount:o.total_amount
  });
});

// Zahlungen speichern
bind('cloudAddPayment',()=>insert('payments',{
  invoice_id:val('cloudInvoices'),
  amount:val('cloudAmount'),
  note:val('cloudNote')||null
}));

// Zahlungen stornieren
bind('cloudReverse',()=>insert('payment_reversals',{
  payment_id:val('cloudPayments'),
  reason:val('cloudReason')
}));

// Aktualisieren
bind('cloudReload',refresh);

el('cloudSignIn').disabled=false;
msg('Bitte mit E-Mail und Passwort anmelden.');

const oldShow=window.show;

window.show=function(id){
  oldShow(id==='account'||id==='admin'?'account':id);

  el('account').hidden=true;
  el('admin').hidden=true;

  root.hidden=!['account','admin'].includes(id);

  if(!root.hidden)run(async()=>{
    const s=check(await db.auth.getSession());

    if(s.session){
      await refresh();
    }else{
      el('cloudLogin').hidden=false;
      el('cloudData').hidden=true;
      el('cloudAdmin').hidden=true;
    }
  });
};

el('form').onsubmit=e=>{
  e.preventDefault();

  alert('Online-Bestellung noch nicht aktiviert / Commande en ligne pas encore activée.');
};

// Passwortformular öffnen
function openReset(){
  root.hidden=false;

  el('account').hidden=true;
  el('admin').hidden=true;
  el('shop').hidden=true;
  el('academy').hidden=true;

  el('cloudLogin').hidden=true;
  el('cloudData').hidden=true;
  el('cloudAdmin').hidden=true;

  el('cloudReset').hidden=false;
  el('cloudChangePassword').hidden=true;
  el('cloudLogout').hidden=false;

  msg('Bitte ein neues Passwort festlegen.');
}

// Passwort vergessen
bind('cloudForgot',async()=>{
  const email=val('cloudEmail');

  if(!email||!el('cloudEmail').checkValidity()){
    throw Error('Bitte gültige E-Mail-Adresse eingeben.');
  }

  check(await db.auth.resetPasswordForEmail(email,{
    redirectTo:'https://omezzincoffee.github.io/om-e-zzin-co-ffee/'
  }));

  msg('Falls das Konto existiert, wurde eine E-Mail angefordert. Bitte den neuesten Link öffnen.');
});

// Passwort ändern ohne E-Mail
bind('cloudChangePassword',async()=>{
  const session=check(await db.auth.getSession()).session;

  if(!session){
    throw Error('Bitte zuerst anmelden.');
  }

  el('cloudNewPassword').value='';
  el('cloudRepeatPassword').value='';

  openReset();
});

// Neues Passwort speichern
bind('cloudSetPassword',async()=>{
  const p=el('cloudNewPassword').value;

  if(p.length<12){
    throw Error('Mindestens 12 Zeichen verwenden.');
  }

  if(p!==el('cloudRepeatPassword').value){
    throw Error('Passwörter stimmen nicht überein.');
  }

  check(await db.auth.updateUser({
    password:p
  }));

  el('cloudNewPassword').value='';
  el('cloudRepeatPassword').value='';

  recovery=false;

  await refresh();

  msg('Passwort erfolgreich gespeichert.');
});

// Passwort-Recovery erkennen
db.auth.onAuthStateChange((event)=>{
  if(event==='PASSWORD_RECOVERY'){
    recovery=true;
    setTimeout(openReset,0);
  }
});

// Initialisierung
(async()=>{
  try{
    const session=check(await db.auth.getSession()).session;

    if(linkError){
      window.show('account');

      msg('E-Mail-Link ungültig oder abgelaufen. Bitte neuen Link anfordern.');

      return;
    }

    if(recovery){
      if(session){
        openReset();
      }else{
        recovery=false;

        window.show('account');

        msg('Link ungültig oder abgelaufen. Bitte neuen Link anfordern.');
      }
    }
  }catch(e){
    msg(e.message);
  }
})();

})();
