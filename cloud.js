
(()=>{
if(!window.supabase){
  document.getElementById('cloudMessage').textContent=
    'Bibliothèque indisponible / المكتبة غير متاحة';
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
    msg('Erreur / خطأ : '+e.message);
  }finally{
    delete root.dataset.busy;
  }
};

const bi=(fr,ar)=>`<span lang="fr">${E(fr)}</span> / <span lang="ar" dir="rtl">${E(ar)}</span>`;

function money(v,currency='TND'){
  if(v==null||v==='')return '—';
  const n=Number(v);
  if(!Number.isFinite(n))return '—';
  return new Intl.NumberFormat('fr-TN',{
    minimumFractionDigits:3,
    maximumFractionDigits:3
  }).format(n)+' '+currency;
}

function date(v){
  if(!v)return '—';
  const d=new Date(v);
  if(Number.isNaN(d.getTime()))return '—';
  return new Intl.DateTimeFormat('fr-TN',{
    dateStyle:'medium',
    timeStyle:'short',
    timeZone:'Africa/Tunis'
  }).format(d);
}

const style=document.createElement('style');
style.textContent=`
#cloudRows{
  color:#f5f5f5;
  width:100%;
}
#cloudRows [lang="ar"]{
  direction:rtl;
  unicode-bidi:isolate;
  font-family:Tahoma,Arial,sans-serif;
}
#cloudRows h3{
  color:#d4b46c;
  margin:30px 0 15px;
  padding-bottom:12px;
  border-bottom:1px solid #806b3b;
}
#cloudRows .oc-card{
  background:#151515;
  color:#fff;
  border:1px solid #806b3b;
  border-radius:14px;
  padding:22px;
  margin:16px 0;
  box-sizing:border-box;
  overflow-wrap:anywhere;
}
#cloudRows .oc-brand{
  color:#d4b46c;
  font-size:13px;
  font-weight:bold;
  letter-spacing:3px;
  margin-bottom:16px;
}
#cloudRows .oc-title{
  font-size:23px;
  font-weight:bold;
  margin-bottom:14px;
}
#cloudRows .oc-meta{
  color:#ccc;
  font-size:14px;
  line-height:1.7;
  margin:7px 0;
}
#cloudRows .oc-status{
  display:inline-block;
  padding:9px 14px;
  border-radius:7px;
  font-weight:bold;
  margin:12px 0;
}
#cloudRows .oc-grid{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:12px;
  margin-top:18px;
}
#cloudRows .oc-amount{
  background:#090909;
  border:1px solid #403728;
  border-radius:9px;
  padding:15px;
}
#cloudRows .oc-label{
  color:#bbb;
  font-size:13px;
  margin-bottom:8px;
}
#cloudRows .oc-value{
  color:#d4b46c;
  font-size:21px;
  font-weight:bold;
}
#cloudRows .oc-paid{
  color:#86efac;
  background:#163b26;
}
#cloudRows .oc-unpaid{
  color:#fca5a5;
  background:#451d1d;
}
#cloudRows .oc-partial{
  color:#fdba74;
  background:#452d16;
}
#cloudRows .oc-unknown{
  color:#d4b46c;
  background:#30291d;
}
#cloudRows .oc-footer{
  text-align:center;
  color:#d4b46c;
  font-size:11px;
  letter-spacing:2px;
  margin-top:20px;
}
@media(max-width:600px){
  #cloudRows .oc-grid{
    grid-template-columns:1fr;
  }
  #cloudRows .oc-card{
    padding:15px;
  }
  #cloudRows .oc-title{
    font-size:19px;
  }
}
`;
document.head.appendChild(style);

function statusBadge(status){
  const states={
    paid:['Payée','مدفوعة','paid'],
    unpaid:['Impayée','غير مدفوعة','unpaid'],
    partial:['Partiellement payée','مدفوعة جزئيا','partial'],
    partially_paid:['Partiellement payée','مدفوعة جزئيا','partial']
  };

  const s=states[String(status||'').toLowerCase()]
    ||['Statut inconnu','حالة غير معروفة','unknown'];

  return `<div class="oc-status oc-${s[2]}">
    ${bi(s[0],s[1])}
  </div>`;
}

function orderStatus(status){
  const states={
    pending:['En attente','قيد الانتظار'],
    confirmed:['Confirmée','مؤكدة'],
    completed:['Terminée','مكتملة'],
    cancelled:['Annulée','ملغاة'],
    delivered:['Livrée','تم التسليم']
  };
  return bi(...(states[status]||['Statut inconnu','حالة غير معروفة']));
}

function card(title,body){
  return `<div class="oc-card">
    <div class="oc-brand">OMEZZIN COFFEE</div>
    <div class="oc-title">${title}</div>
    ${body}
    <div class="oc-footer">OMEZZIN COFFEE · TUNISIE</div>
  </div>`;
}

function meta(fr,ar,value){
  return `<div class="oc-meta">
    ${bi(fr,ar)} : ${E(value)}
  </div>`;
}

function amount(fr,ar,value,color,currency='TND'){
  return `<div class="oc-amount">
    <div class="oc-label">${bi(fr,ar)}</div>
    <div class="oc-value" style="color:${color}">
      ${E(money(value,currency))}
    </div>
  </div>`;
}

function renderOrders(orders,customers){
  if(!orders.length)return bi('Aucune commande','لا توجد طلبات');

  return orders.map(o=>{
    const c=customers.find(c=>c.id===o.customer_id);

    return card(
      bi('Commande','طلب')+' #'+E(o.order_number),
      meta('Client','الحريف',c?.full_name||'—')+
      meta('Date','التاريخ',date(o.created_at))+
      meta('Description','التفاصيل',o.description)+
      `<div class="oc-meta">${orderStatus(o.status)}</div>`+
      amount('Total','المجموع',o.total_amount,'#d4b46c',o.currency||'TND')
    );
  }).join('');
}

function renderInvoices(invoices,balances,orders,customers){
  if(!invoices.length)return bi('Aucune facture','لا توجد فواتير');

  return invoices.map(i=>{
    const b=balances.find(b=>b.invoice_id===i.id);
    const o=orders.find(o=>o.id===i.order_id);
    const c=customers.find(c=>c.id===o?.customer_id);
    const currency=b?.currency||i.currency||'TND';

    return card(
      bi('Facture','فاتورة')+' #'+E(i.invoice_number),

      meta('Client','الحريف',c?.full_name||'—')+
      meta('Date','التاريخ',date(i.created_at))+
      meta('Commande','الطلب',o?.order_number??'—')+
      meta('Description','التفاصيل',o?.description||'')+

      statusBadge(b?.payment_status)+

      `<div class="oc-grid">
        ${amount('Total','المجموع',
          b?.total_amount??i.total_amount,
          '#d4b46c',currency)}

        ${amount('Montant payé','المبلغ المدفوع',
          b?.paid_amount,
          '#86efac',currency)}

        ${amount('Reste à payer','المبلغ المتبقي',
          b?.remaining_amount,
          Number(b?.remaining_amount)>0?'#fca5a5':'#d4b46c',
          currency)}
      </div>`
    );
  }).join('');
}

function renderPayments(payments,reversals,invoices){
  if(!payments.length)return bi('Aucun paiement','لا توجد دفوعات');

  return payments.map(p=>{
    const r=reversals.find(r=>r.payment_id===p.id);
    const i=invoices.find(i=>i.id===p.invoice_id);

    return card(
      bi('Paiement','دفعة'),

      meta('Facture','الفاتورة',i?.invoice_number??'—')+
      meta('Date','التاريخ',date(p.created_at))+

      amount('Montant','المبلغ',p.amount,'#d4b46c',
        p.currency||i?.currency||'TND')+

      `<div class="oc-status ${r?'oc-unpaid':'oc-paid'}">
        ${r?bi('Annulé','ملغى'):bi('Enregistré','تم التسجيل')}
      </div>`+

      (p.note?meta('Note','ملاحظة',p.note):'')+
      (r?meta('Motif','سبب الإلغاء',r.reason):'')
    );
  }).join('');
}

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

  const [customers,orders,invoices,balances,payments,reversals]=
    await Promise.all(
      ['customers','orders','invoices','invoice_balances','payments','payment_reversals']
      .map(async t=>check(await db.from(t).select('*')))
    );

  el('cloudCustomers').innerHTML=customers.map(c=>
    `<option value="${E(c.id)}">${E(c.full_name)}</option>`
  ).join('');

  el('cloudOrders').innerHTML=orders
    .filter(o=>!invoices.some(i=>i.order_id===o.id))
    .map(o=>`<option value="${E(o.id)}">
      #${E(o.order_number)} – ${E(money(o.total_amount,o.currency||'TND'))}
    </option>`).join('');

  el('cloudInvoices').innerHTML=invoices.map(i=>
    `<option value="${E(i.id)}">
      #${E(i.invoice_number)} – ${E(money(i.total_amount,i.currency||'TND'))}
    </option>`
  ).join('');

  el('cloudPayments').innerHTML=payments
    .filter(p=>!reversals.some(r=>r.payment_id===p.id))
    .map(p=>{
      const i=invoices.find(i=>i.id===p.invoice_id);
      return `<option value="${E(p.id)}">
        #${E(i?.invoice_number??'—')} –
        ${E(money(p.amount,p.currency||i?.currency||'TND'))} –
        ${E(date(p.created_at))}
      </option>`;
    }).join('');

  el('cloudRows').innerHTML=
    `<h3>${bi('Commandes','الطلبات')}</h3>`+
    renderOrders(orders,customers)+
    `<h3>${bi('Factures','الفواتير')}</h3>`+
    renderInvoices(invoices,balances,orders,customers)+
    `<h3>${bi('Paiements','الدفوعات')}</h3>`+
    renderPayments(payments,reversals,invoices);

  msg('');

  try{
    const requests=check(
      await db.from('online_order_requests')
      .select('*')
      .order('created_at',{ascending:false})
    );

    const section=document.createElement('section');
    section.innerHTML=`<h3>${bi('Demandes en ligne','طلبات الإنترنت')}</h3>`;

    for(const r of requests){
      const item=document.createElement('div');

      item.innerHTML=card(
        bi('Demande','طلب')+' #'+E(r.id),
        meta('Client','الحريف',r.full_name)+
        meta('Téléphone','الهاتف',r.phone)+
        meta('E-mail','البريد',r.email)+
        meta('Adresse','العنوان',r.address)+
        meta('Mode','طريقة التسليم',r.delivery_method)+
        meta('Description','التفاصيل',r.description)+
        meta('Quantité (kg)','الكمية',r.quantity)+
        meta('Date','التاريخ',date(r.created_at))+
        meta('Statut','الحالة',r.status)
      );

      if(admin&&r.status==='pending'){
        for(const [status,label] of [
          ['confirmed','Confirmer / تأكيد'],
          ['rejected','Refuser / رفض']
        ]){
          const b=document.createElement('button');
          b.textContent=label;
          b.type='button';

          b.onclick=()=>run(async()=>{
            if(!confirm(label+' ?'))return;

            check(await db.from('online_order_requests')
              .update({status})
              .eq('id',r.id)
              .eq('status','pending')
              .select('id')
              .single());

            await refresh();
          });

          item.appendChild(b);
        }
      }

      section.appendChild(item);
    }

    el('cloudRows').prepend(section);

  }catch(e){
    msg('Demandes en ligne indisponibles / طلبات الإنترنت غير متاحة');
  }
}

function bind(id,fn){
  el(id).onclick=()=>run(fn);
}

bind('cloudSignIn',async()=>{
  check(await db.auth.signInWithPassword({
    email:val('cloudEmail'),
    password:el('cloudPassword').value
  }));

  el('cloudPassword').value='';
  await refresh();

  msg('Connexion réussie / تم تسجيل الدخول بنجاح');
});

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

  msg('Déconnexion réussie / تم تسجيل الخروج');
});

const insert=async(t,v,success)=>{
  if(!admin){
    throw Error('Accès administrateur requis / يلزم تصريح المسؤول');
  }

  check(await db.from(t).insert(v));

  try{
    await refresh();
  }catch(e){
    msg(success+' — Affichage non actualisé / لم يتم تحديث العرض : '+e.message);
    return;
  }

  msg(success);
};

bind('cloudSignUp',async()=>{
  const email=val('cloudEmail');
  const password=el('cloudPassword').value;

  if(!email||!el('cloudEmail').checkValidity()){
    throw Error(
      'Adresse e-mail invalide / البريد الإلكتروني غير صالح'
    );
  }

  if(password.length<12){
    throw Error(
      'Minimum 12 caractères / 12 حرفا على الأقل'
    );
  }

  const data=check(await db.auth.signUp({
    email,
    password,
    options:{
      emailRedirectTo:
        'https://omezzincoffee.github.io/om-e-zzin-co-ffee/'
    }
  }));

  el('cloudPassword').value='';

  if(data.session){
    await refresh();
    msg('Compte créé / تم إنشاء الحساب');
  }else{
    msg(
      'Vérifiez votre boîte e-mail pour confirmer votre inscription / تحقق من بريدك الإلكتروني لتأكيد التسجيل'
    );
  }
});

bind('cloudAddCustomer',()=>insert('customers',{
  full_name:val('cloudName'),
  user_id:val('cloudUid')||null,
  phone:val('cloudPhone')||null
},'Client enregistré / تم تسجيل الحريف'));

bind('cloudAddOrder',()=>insert('orders',{
  customer_id:val('cloudCustomers'),
  description:val('cloudDescription'),
  total_amount:val('cloudTotal')
},'Commande enregistrée / تم تسجيل الطلب'));

bind('cloudAddInvoice',async()=>{
  const o=check(await db.from('orders')
    .select('id,total_amount')
    .eq('id',val('cloudOrders'))
    .single());

  await insert('invoices',{
    order_id:o.id,
    total_amount:o.total_amount
  },'Facture créée / تم إنشاء الفاتورة');
});

bind('cloudAddPayment',()=>insert('payments',{
  invoice_id:val('cloudInvoices'),
  amount:val('cloudAmount'),
  note:val('cloudNote')||null
},'Paiement enregistré / تم تسجيل الدفعة'));

bind('cloudReverse',async()=>{
  const payment=val('cloudPayments');
  const reason=val('cloudReason');

  if(!payment){
    throw Error('Sélectionnez un paiement / اختر الدفعة');
  }

  if(!reason){
    throw Error('Indiquez le motif / أدخل سبب الإلغاء');
  }

  if(!window.confirm(
    'Confirmer l’annulation du paiement ? / هل تريد تأكيد إلغاء الدفعة؟'
  ))return;

  await insert('payment_reversals',{
    payment_id:payment,
    reason:reason
  },'Paiement annulé / تم إلغاء الدفعة');
});

bind('cloudReload',async()=>{
  await refresh();
  msg('Données actualisées / تم تحديث البيانات');
});

el('cloudSignIn').disabled=false;

msg('Connectez-vous avec votre e-mail et mot de passe / سجل الدخول بالبريد الإلكتروني وكلمة المرور');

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

const form=el('form');
const submit=form.querySelector('button');
const notice=el('onlineNotice');

let widget=null,sending=false;

function report(fr,ar){
  notice.textContent=fr+' / '+ar;
}

function mountCaptcha(){
  if(widget!==null||!window.turnstile)return;

  widget=turnstile.render('#onlineCaptcha',{
    sitekey:'0x4AAAAAAG7YcuVMKelHbtVA',
    action:'submit_order',
    theme:'dark',
    'error-callback':()=>report(
      'Vérification indisponible',
      'التحقق غير متاح'
    )
  });
}

const ts=document.createElement('script');

ts.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
ts.async=true;
ts.onload=mountCaptcha;
ts.onerror=()=>report(
  'Vérification indisponible',
  'التحقق غير متاح'
);

document.head.appendChild(ts);

form.onsubmit=async e=>{
  e.preventDefault();

  if(sending)return;

  const token=widget===null?'':turnstile.getResponse(widget);

  if(!token){
    report(
      'Veuillez terminer la vérification',
      'يرجى إكمال التحقق'
    );
    return;
  }

  sending=true;
  submit.disabled=true;

  try{
    const session=check(await db.auth.getSession()).session;

    const headers={
      'Content-Type':'application/json',
      'apikey':'sb_publishable_N_asUTH_lP2AWqcF9V-7iw_8JADsXYg'
    };

    if(session){
      headers.Authorization='Bearer '+session.access_token;
    }

    const response=await fetch(
      'https://amixzpaqxqjcphcnvkme.supabase.co/functions/v1/submit-order',
      {
        method:'POST',
        headers,
        body:JSON.stringify({
          full_name:val('customer'),
          phone:val('phone'),
          email:val('onlineEmail')||session?.user?.email||'',
          delivery_method:val('handover'),
          address:val('address'),
          description:'OM EZZIN INTENSE · 1 kg · '+val('type'),
          quantity:Number(val('qty')),
          turnstile_token:token
        })
      }
    );

    const result=await response.json();

    if(response.status!==201||result.success!==true){
      throw Error('HTTP '+response.status);
    }

    form.reset();

    el('address').required=
      el('handover').value==='delivery';

    el('qty').dispatchEvent(new Event('input'));

    report(
      'Demande reçue. En attente de confirmation.',
      'تم استلام الطلب، في انتظار التأكيد'
    );

  }catch(e){
    report(
      'Envoi non confirmé. Contactez-nous avant de réessayer. '+e.message,
      'لم يتم تأكيد الإرسال. اتصل بنا قبل إعادة المحاولة'
    );
  }finally{
    sending=false;
    submit.disabled=false;

    if(widget!==null){
      turnstile.reset(widget);
    }
  }
};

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

  msg('Choisissez un nouveau mot de passe / اختر كلمة مرور جديدة');
}

bind('cloudForgot',async()=>{
  const email=val('cloudEmail');

  if(!email||!el('cloudEmail').checkValidity()){
    throw Error(
      'Adresse e-mail invalide / البريد الإلكتروني غير صالح'
    );
  }

  check(await db.auth.resetPasswordForEmail(email,{
    redirectTo:'https://omezzincoffee.github.io/om-e-zzin-co-ffee/'
  }));

  msg(
    'Si le compte existe, ouvrez le lien reçu par e-mail. / إذا كان الحساب موجودا افتح الرابط المرسل بالبريد الإلكتروني'
  );
});

bind('cloudChangePassword',async()=>{
  const session=check(await db.auth.getSession()).session;

  if(!session){
    throw Error('Connectez-vous d’abord / سجل الدخول أولا');
  }

  el('cloudNewPassword').value='';
  el('cloudRepeatPassword').value='';

  openReset();
});

bind('cloudSetPassword',async()=>{
  const p=el('cloudNewPassword').value;

  if(p.length<12){
    throw Error('Minimum 12 caractères / 12 حرفا على الأقل');
  }

  if(p!==el('cloudRepeatPassword').value){
    throw Error(
      'Les mots de passe ne correspondent pas / كلمتا المرور غير متطابقتين'
    );
  }

  check(await db.auth.updateUser({
    password:p
  }));

  el('cloudNewPassword').value='';
  el('cloudRepeatPassword').value='';

  recovery=false;
  await refresh();

  msg('Mot de passe enregistré / تم حفظ كلمة المرور');
});

db.auth.onAuthStateChange(event=>{
  if(event==='PASSWORD_RECOVERY'){
    recovery=true;
    setTimeout(openReset,0);
  }
});

(async()=>{
  try{
    const session=check(await db.auth.getSession()).session;

    if(linkError){
      window.show('account');
      msg(
        'Lien invalide ou expiré / الرابط غير صالح أو منتهي الصلاحية'
      );
      return;
    }

    if(recovery){
      if(session){
        openReset();
      }else{
        recovery=false;
        window.show('account');
        msg(
          'Demandez un nouveau lien / اطلب رابطا جديدا'
        );
      }
    }

  }catch(e){
    msg('Erreur / خطأ : '+e.message);
  }
})();

})();
