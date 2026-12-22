(()=>{
'use strict';

const el=id=>document.getElementById(id);
const msg=s=>el('cloudMessage').textContent=s;

if(!window.supabase){
  msg('Bibliothèque indisponible / المكتبة غير متاحة');
  return;
}

const URL_SITE='https://omezzincoffee.github.io/om-e-zzin-co-ffee/';
const URL_DB='https://amixzpaqxqjcphcnvkme.supabase.co';
const KEY='sb_publishable_N_asUTH_lP2AWqcF9V-7iw_8JADsXYg';

const db=supabase.createClient(URL_DB,KEY);
const root=el('cloudPortal');
const form=el('form');

let user=null;
let admin=false;
let myProfile=null;
let profileVersion=0;

const initialUrl=new URL(location.href);
const hashParams=new URLSearchParams(initialUrl.hash.slice(1));
const linkType=hashParams.get('type')||
initialUrl.searchParams.get('type');

let recovery=['recovery','invite'].includes(linkType);

const linkError=hashParams.get('error_description')||
initialUrl.searchParams.get('error_description');

const E=s=>String(s??'').replace(/[&<>"']/g,c=>({
  '&':'&amp;',
  '<':'&lt;',
  '>':'&gt;',
  '"':'&quot;',
  "'":'&#39;'
}[c]));

const val=id=>el(id).value.trim();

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

function bind(id,fn){
  if(el(id))el(id).onclick=()=>run(fn);
}

const bi=(fr,ar)=>
`<span lang="fr">${E(fr)}</span> /
<span lang="ar" dir="rtl">${E(ar)}</span>`;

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

/* =====================================
   DESIGN
===================================== */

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
#myCustomerProfile,
#registrationFields{
  background:#10293c;
  border:1px solid #d4b46c;
  border-radius:12px;
  padding:16px;
  margin:15px 0;
}
#myCustomerProfile label,
#registrationFields label{
  display:block;
  color:#e7d4ac;
  margin:14px 0 7px;
}
#myCustomerProfile input,
#myCustomerProfile textarea,
#myCustomerProfile select,
#registrationFields input,
#registrationFields textarea,
#registrationFields select{
  display:block;
  width:100%;
  padding:12px;
  background:#fff;
  color:#172b3b;
  border:1px solid #d4b46c;
  border-radius:8px;
  box-sizing:border-box;
  font-size:16px;
}
#myCustomerProfile textarea,
#registrationFields textarea{
  min-height:80px;
}
#myCustomerProfile button,
#registrationFields button{
  display:block;
  width:100%;
  background:#d4b46c;
  color:#10293c;
  padding:14px;
  margin-top:20px;
  border:0;
  border-radius:8px;
  font-size:16px;
  font-weight:bold;
  cursor:pointer;
}
#shopProfileNotice{
  background:#163b26;
  color:#86efac;
  border:1px solid #47845b;
  padding:14px;
  border-radius:8px;
  margin-bottom:15px;
}
#shopProfileNotice[hidden],
#registrationFields[hidden]{
  display:none!important;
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

/* =====================================
   PROFIL CLIENT PERMANENT
===================================== */

function cleanName(name){
  return name==='Neuer Kunde'?'':name||'';
}

function validType(type){
  return ['private','business'].includes(type);
}

function completeProfile(p){
  return !!(
    p &&
    cleanName(p.full_name).trim() &&
    String(p.phone||'').trim() &&
    String(p.address||'').trim() &&
    validType(p.customer_type)
  );
}

function typeOptions(){
  return `
    <option value="">Choisir / اختر</option>
    <option value="private">
      Particulier / فرد
    </option>
    <option value="business">
      Professionnel / مهني
    </option>
  `;
}

function profileFields(prefix){
  return `
    <label for="${prefix}Name">
      Nom complet / الاسم الكامل
    </label>
    <input id="${prefix}Name"
      type="text"
      autocomplete="name"
      maxlength="150">

    <label for="${prefix}Type">
      Type de client / نوع الحريف
    </label>
    <select id="${prefix}Type">
      ${typeOptions()}
    </select>

    <label for="${prefix}Company">
      Entreprise (facultatif) / الشركة (اختياري)
    </label>
    <input id="${prefix}Company"
      type="text"
      autocomplete="organization"
      maxlength="150">

    <label for="${prefix}Phone">
      Téléphone / الهاتف
    </label>
    <input id="${prefix}Phone"
      type="tel"
      autocomplete="tel"
      maxlength="40">

    <label for="${prefix}Address">
      Adresse / العنوان
    </label>
    <textarea id="${prefix}Address"
      autocomplete="street-address"
      maxlength="500"></textarea>
  `;
}

function readProfile(prefix){
  return {
    full_name:val(prefix+'Name'),
    customer_type:val(prefix+'Type'),
    company_name:val(prefix+'Company'),
    phone:val(prefix+'Phone'),
    address:val(prefix+'Address')
  };
}

function validateProfile(p){
  if(!cleanName(p.full_name).trim()){
    throw Error('Nom obligatoire / الاسم إجباري');
  }

  if(!p.phone){
    throw Error('Téléphone obligatoire / الهاتف إجباري');
  }

  if(!p.address){
    throw Error('Adresse obligatoire / العنوان إجباري');
  }

  if(!validType(p.customer_type)){
    throw Error('Choisissez le type de client / اختر نوع الحريف');
  }
}

async function saveProfile(p){
  validateProfile(p);

  check(await db.rpc('update_my_profile',{
    p_full_name:p.full_name,
    p_phone:p.phone,
    p_address:p.address,
    p_company_name:p.company_name||'',
    p_customer_type:p.customer_type
  }));
}

function shopNotice(text){
  let notice=el('shopProfileNotice');

  if(!notice){
    notice=document.createElement('div');
    notice.id='shopProfileNotice';
    notice.setAttribute('role','status');
    form.prepend(notice);
  }

  notice.textContent=text;
  notice.hidden=!text;
}

function lockShopProfile(locked){
  for(const id of [
    'customer',
    'phone',
    'address',
    'onlineEmail'
  ]){
    if(el(id))el(id).readOnly=locked;
  }

  if(el('type'))el('type').disabled=locked;
}

function fillShopProfile(){
  if(!myProfile)return;

  const fields={
    customer:cleanName(myProfile.full_name),
    phone:myProfile.phone,
    address:myProfile.address,
    onlineEmail:myProfile.email
  };

  for(const [id,value] of Object.entries(fields)){
    if(el(id))el(id).value=value||'';
  }

  if(validType(myProfile.customer_type)){
    el('type').value=myProfile.customer_type;
  }

  const complete=completeProfile(myProfile);

  lockShopProfile(complete);

  if(complete){
    shopNotice(
      '✓ Client connecté — Données enregistrées. Modification dans votre profil. / الحريف متصل — البيانات محفوظة. يمكنك تعديلها في ملفك الشخصي.'
    );
  }else{
    shopNotice(
      'Complétez vos données une seule fois / أكمل بياناتك مرة واحدة'
    );
  }
}

function clearShopProfile(){
  profileVersion++;
  myProfile=null;

  lockShopProfile(false);

  for(const id of [
    'customer',
    'phone',
    'address',
    'onlineEmail'
  ]){
    if(el(id))el(id).value='';
  }

  if(el('type'))el('type').selectedIndex=0;

  shopNotice('');
  el('myCustomerProfile')?.remove();
}

async function fetchCustomer(account){
  return check(
    await db.from('customers')
      .select(
        'full_name,company_name,phone,email,address,customer_type'
      )
      .eq('user_id',account.id)
      .maybeSingle()
  );
}

async function loadMyProfile(){
  const version=++profileVersion;

  const session=check(
    await db.auth.getSession()
  ).session;

  if(version!==profileVersion)return;

  if(!session){
    clearShopProfile();
    return;
  }

  const account=check(
    await db.auth.getUser()
  ).user;

  if(version!==profileVersion||!account)return;

  let profile=await fetchCustomer(account);

  if(version!==profileVersion)return;

  if(profile&&!completeProfile(profile)){
    const metadata=account.user_metadata?.registration_profile;

    if(metadata){
      const combined={
        full_name:
          cleanName(profile.full_name)||
          metadata.full_name||'',

        phone:
          profile.phone||
          metadata.phone||'',

        address:
          profile.address||
          metadata.address||'',

        company_name:
          profile.company_name||
          metadata.company_name||'',

        customer_type:
          profile.customer_type||
          metadata.customer_type||''
      };

      if(completeProfile(combined)){
        await saveProfile(combined);
        profile=await fetchCustomer(account);
      }
    }
  }

  if(version!==profileVersion)return;

  myProfile=profile?{
    ...profile,
    email:account.email
  }:null;

  if(myProfile){
    fillShopProfile();
  }else{
    clearShopProfile();

    shopNotice(
      'Profil client indisponible / الملف الشخصي غير متاح'
    );
  }
}

function renderMyProfile(){
  el('myCustomerProfile')?.remove();

  if(!user)return;

  const panel=document.createElement('section');

  panel.id='myCustomerProfile';
  panel.className='oc-card';

  if(!myProfile){
    panel.textContent=
      'Profil client indisponible. Contactez-nous. / الملف الشخصي غير متاح. اتصل بنا.';

    el('cloudRows').prepend(panel);
    return;
  }

  panel.innerHTML=`
    <div class="oc-brand">OM EZZIN COFFEE</div>

    <h3>Mon profil / ملفي الشخصي</h3>

    <p>
      Vos données sont enregistrées pour vos prochaines commandes.
      / بياناتك محفوظة للطلبات القادمة.
    </p>

    ${profileFields('profile')}

    <label for="profileEmail">
      E-mail / البريد الإلكتروني
    </label>

    <input id="profileEmail"
      type="email"
      readonly>

    <button id="profileSave" type="button">
      Enregistrer / حفظ البيانات
    </button>

    <p id="profileMessage" role="status"></p>
  `;

  el('cloudRows').prepend(panel);

  el('profileName').value=
    cleanName(myProfile.full_name);

  el('profileCompany').value=
    myProfile.company_name||'';

  el('profilePhone').value=
    myProfile.phone||'';

  el('profileAddress').value=
    myProfile.address||'';

  el('profileType').value=
    myProfile.customer_type||'';

  el('profileEmail').value=
    myProfile.email||'';

  el('profileSave').onclick=()=>run(async()=>{
    const button=el('profileSave');
    const message=el('profileMessage');

    button.disabled=true;

    try{
      const data=readProfile('profile');

      await saveProfile(data);
      await loadMyProfile();

      message.style.color='#86efac';

      message.textContent=
        '✓ Profil enregistré / تم حفظ البيانات';

    }catch(e){
      message.style.color='#fca5a5';

      message.textContent=
        'Erreur / خطأ : '+e.message;

    }finally{
      button.disabled=false;
    }
  });
}

/* =====================================
   COMMANDES ET FACTURES
===================================== */

function statusBadge(status){
  const states={
    paid:['Payée','مدفوعة','paid'],
    unpaid:['Impayée','غير مدفوعة','unpaid'],
    partial:[
      'Partiellement payée',
      'مدفوعة جزئيا',
      'partial'
    ],
    partially_paid:[
      'Partiellement payée',
      'مدفوعة جزئيا',
      'partial'
    ]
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
    delivered:['Livrée','تم التسليم'],
    rejected:['Refusée','مرفوضة']
  };

  return bi(...(
    states[status]||
    ['Statut inconnu','حالة غير معروفة']
  ));
}

function card(title,body){
  return `<div class="oc-card">
    <div class="oc-brand">OM EZZIN COFFEE</div>
    <div class="oc-title">${title}</div>
    ${body}
    <div class="oc-footer">
      OM EZZIN COFFEE · TUNISIE
    </div>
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
  if(!orders.length){
    return bi('Aucune commande','لا توجد طلبات');
  }

  return orders.map(o=>{
    const c=customers.find(c=>c.id===o.customer_id);

    return card(
      bi('Commande','طلب')+' #'+E(o.order_number),

      meta('Client','الحريف',c?.full_name||'—')+
      meta('Date','التاريخ',date(o.created_at))+
      meta('Description','التفاصيل',o.description)+

      `<div class="oc-meta">
        ${orderStatus(o.status)}
      </div>`+

      amount(
        'Total','المجموع',
        o.total_amount,
        '#d4b46c',
        o.currency||'TND'
      )
    );
  }).join('');
}

function renderInvoices(
  invoices,balances,orders,customers
){
  if(!invoices.length){
    return bi('Aucune facture','لا توجد فواتير');
  }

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

        ${amount(
          'Total','المجموع',
          b?.total_amount??i.total_amount,
          '#d4b46c',currency
        )}

        ${amount(
          'Montant payé','المبلغ المدفوع',
          b?.paid_amount,
          '#86efac',currency
        )}

        ${amount(
          'Reste à payer','المبلغ المتبقي',
          b?.remaining_amount,
          Number(b?.remaining_amount)>0
            ?'#fca5a5':'#d4b46c',
          currency
        )}

      </div>`
    );
  }).join('');
}

function renderPayments(payments,reversals,invoices){
  if(!payments.length){
    return bi('Aucun paiement','لا توجد دفوعات');
  }

  return payments.map(p=>{
    const r=reversals.find(r=>r.payment_id===p.id);
    const i=invoices.find(i=>i.id===p.invoice_id);

    return card(
      bi('Paiement','دفعة'),

      meta('Facture','الفاتورة',i?.invoice_number??'—')+
      meta('Date','التاريخ',date(p.created_at))+

      amount(
        'Montant','المبلغ',
        p.amount,'#d4b46c',
        p.currency||i?.currency||'TND'
      )+

      `<div class="oc-status ${r?'oc-unpaid':'oc-paid'}">
        ${r
          ?bi('Annulé','ملغى')
          :bi('Enregistré','تم التسجيل')}
      </div>`+

      (p.note?meta('Note','ملاحظة',p.note):'')+
      (r?meta('Motif','سبب الإلغاء',r.reason):'')
    );
  }).join('');
}

/* =====================================
   ESPACE CLIENT
===================================== */

async function refresh(){
  if(recovery){
    openReset();
    return;
  }

  const session=check(
    await db.auth.getSession()
  ).session;

  user=session
    ?check(await db.auth.getUser()).user
    :null;

  admin=user
    ?check(await db.rpc('is_admin'))===true
    :false;

  el('cloudLogin').hidden=!!user;
  el('cloudData').hidden=!user;
  el('cloudAdmin').hidden=!admin;
  el('cloudLogout').hidden=!user;
  el('cloudChangePassword').hidden=!user;
  el('cloudReset').hidden=true;
  el('cloudRows').innerHTML='';

  if(!user){
    clearShopProfile();
    return;
  }

  try{
    await loadMyProfile();
    renderMyProfile();

  }catch(e){
    clearShopProfile();
    renderMyProfile();

    msg(
      'Profil indisponible / الملف الشخصي غير متاح'
    );
  }

  const [
    customers,
    orders,
    invoices,
    balances,
    payments,
    reversals
  ]=await Promise.all(
    [
      'customers',
      'orders',
      'invoices',
      'invoice_balances',
      'payments',
      'payment_reversals'
    ].map(async t=>
      check(await db.from(t).select('*'))
    )
  );

  const ownCustomers=admin
    ?customers
    :customers.filter(c=>c.user_id===user.id);

  const ownOrders=admin
    ?orders
    :orders.filter(o=>
      ownCustomers.some(c=>c.id===o.customer_id)
    );

  const ownInvoices=admin
    ?invoices
    :invoices.filter(i=>
      ownOrders.some(o=>o.id===i.order_id)
    );

  const ownBalances=admin
    ?balances
    :balances.filter(b=>
      ownInvoices.some(i=>i.id===b.invoice_id)
    );

  const ownPayments=admin
    ?payments
    :payments.filter(p=>
      ownInvoices.some(i=>i.id===p.invoice_id)
    );

  const ownReversals=admin
    ?reversals
    :reversals.filter(r=>
      ownPayments.some(p=>p.id===r.payment_id)
    );

  el('cloudCustomers').innerHTML=admin
    ?customers.map(c=>
      `<option value="${E(c.id)}">
        ${E(c.full_name)}
      </option>`
    ).join('')
    :'';

  el('cloudOrders').innerHTML=admin
    ?orders
      .filter(o=>!invoices.some(i=>i.order_id===o.id))
      .map(o=>`<option value="${E(o.id)}">
        #${E(o.order_number)} –
        ${E(money(o.total_amount,o.currency||'TND'))}
      </option>`).join('')
    :'';

  el('cloudInvoices').innerHTML=admin
    ?invoices.map(i=>
      `<option value="${E(i.id)}">
        #${E(i.invoice_number)} –
        ${E(money(i.total_amount,i.currency||'TND'))}
      </option>`
    ).join('')
    :'';

  el('cloudPayments').innerHTML=admin
    ?payments
      .filter(p=>!reversals.some(r=>r.payment_id===p.id))
      .map(p=>{
        const i=invoices.find(i=>i.id===p.invoice_id);

        return `<option value="${E(p.id)}">
          #${E(i?.invoice_number??'—')} –
          ${E(money(p.amount,p.currency||i?.currency||'TND'))} –
          ${E(date(p.created_at))}
        </option>`;
      }).join('')
    :'';

  el('cloudRows').insertAdjacentHTML(
    'beforeend',

    `<h3>${bi('Commandes','الطلبات')}</h3>`+

    renderOrders(ownOrders,ownCustomers)+

    `<h3>${bi('Factures','الفواتير')}</h3>`+

    renderInvoices(
      ownInvoices,
      ownBalances,
      ownOrders,
      ownCustomers
    )+

    `<h3>${bi('Paiements','الدفوعات')}</h3>`+

    renderPayments(
      ownPayments,
      ownReversals,
      ownInvoices
    )
  );

  try{
    const requests=check(
      await db.from('online_order_requests')
        .select('*')
        .order('created_at',{ascending:false})
    );

    const visibleRequests=admin
      ?requests
      :requests.filter(r=>
        r.user_id===user.id ||
        ownCustomers.some(c=>c.id===r.customer_id)
      );

    const section=document.createElement('section');

    section.innerHTML=
      `<h3>${bi(
        'Demandes en ligne',
        'طلبات الإنترنت'
      )}</h3>`;

    for(const r of visibleRequests){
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

        `<div class="oc-meta">
          ${orderStatus(r.status)}
        </div>`
      );

      if(admin&&r.status==='pending'){
        for(const [status,label] of [
          ['confirmed','Confirmer / تأكيد'],
          ['rejected','Refuser / رفض']
        ]){
          const button=document.createElement('button');

          button.type='button';
          button.textContent=label;

          button.onclick=()=>run(async()=>{
            if(!admin)return;
            if(!confirm(label+' ?'))return;

            check(await db.from('online_order_requests')
              .update({status})
              .eq('id',r.id)
              .eq('status','pending')
              .select('id')
              .single());

            await refresh();
          });

          item.appendChild(button);
        }
      }

      section.appendChild(item);
    }

    el('cloudRows').appendChild(section);

  }catch(e){
    msg(
      'Demandes en ligne indisponibles / طلبات الإنترنت غير متاحة'
    );
  }
}

/* =====================================
   CONNEXION
===================================== */

bind('cloudSignIn',async()=>{
  check(await db.auth.signInWithPassword({
    email:val('cloudEmail'),
    password:el('cloudPassword').value
  }));

  el('cloudPassword').value='';

  if(el('registrationFields')){
    el('registrationFields').hidden=true;
  }

  await refresh();

  msg(
    'Connexion réussie / تم تسجيل الدخول بنجاح'
  );
});

/* =====================================
   INSCRIPTION COMPLETE
===================================== */

const registration=document.createElement('div');

registration.id='registrationFields';
registration.hidden=true;

registration.innerHTML=`
  <h3>Créer un compte / إنشاء حساب</h3>

  <p>
    Remplissez vos données une seule fois.
    / أدخل بياناتك مرة واحدة فقط.
  </p>

  ${profileFields('reg')}

  <button id="registerConfirm" type="button">
    Créer mon compte / إنشاء حسابي
  </button>

  <button id="registerCancel" type="button">
    Annuler / إلغاء
  </button>
`;

el('cloudLogin').appendChild(registration);

bind('cloudSignUp',async()=>{
  registration.hidden=false;

  msg(
    'Complétez vos informations / أكمل بياناتك'
  );

  el('regName').focus();
});

bind('registerCancel',async()=>{
  registration.hidden=true;
});

bind('registerConfirm',async()=>{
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

  const profile=readProfile('reg');

  validateProfile(profile);

  const data=check(await db.auth.signUp({
    email,
    password,
    options:{
      emailRedirectTo:URL_SITE,
      data:{
        registration_profile:profile
      }
    }
  }));

  el('cloudPassword').value='';

  registration.hidden=true;

  for(const id of [
    'regName',
    'regCompany',
    'regPhone',
    'regAddress',
    'regType'
  ]){
    el(id).value='';
  }

  if(data.session){
    await refresh();

    msg(
      completeProfile(myProfile)
        ?'Compte créé. Données enregistrées. / تم إنشاء الحساب وحفظ البيانات'
        :'Compte créé. Vérifiez votre profil. / تم إنشاء الحساب. تحقق من ملفك الشخصي'
    );

  }else{
    msg(
      'Vérifiez votre boîte e-mail pour confirmer votre inscription / تحقق من بريدك الإلكتروني لتأكيد التسجيل'
    );
  }
});

/* =====================================
   DECONNEXION
===================================== */

function resetAccountUI(){
  user=null;
  admin=false;
  recovery=false;

  clearShopProfile();

  el('cloudRows').innerHTML='';
  el('cloudData').hidden=true;
  el('cloudAdmin').hidden=true;
  el('cloudLogin').hidden=false;
  el('cloudLogout').hidden=true;
  el('cloudChangePassword').hidden=true;
  el('cloudReset').hidden=true;

  registration.hidden=true;

  for(const id of [
    'regName',
    'regCompany',
    'regPhone',
    'regAddress',
    'regType',
    'cloudPassword'
  ]){
    if(el(id))el(id).value='';
  }

  for(const id of [
    'cloudCustomers',
    'cloudOrders',
    'cloudInvoices',
    'cloudPayments'
  ]){
    if(el(id))el(id).innerHTML='';
  }
}

bind('cloudLogout',async()=>{
  check(await db.auth.signOut());

  resetAccountUI();

  msg(
    'Déconnexion réussie / تم تسجيل الخروج'
  );
});

/* =====================================
   ADMINISTRATION
===================================== */

const insert=async(t,v,success)=>{
  if(!admin){
    throw Error(
      'Accès administrateur requis / يلزم تصريح المسؤول'
    );
  }

  check(await db.from(t).insert(v));

  try{
    await refresh();
  }catch(e){
    msg(
      success+
      ' — Affichage non actualisé / لم يتم تحديث العرض : '+
      e.message
    );

    return;
  }

  msg(success);
};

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
  if(!admin)return;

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
  if(!admin)return;

  const payment=val('cloudPayments');
  const reason=val('cloudReason');

  if(!payment){
    throw Error(
      'Sélectionnez un paiement / اختر الدفعة'
    );
  }

  if(!reason){
    throw Error(
      'Indiquez le motif / أدخل سبب الإلغاء'
    );
  }

  if(!confirm(
    'Confirmer l’annulation du paiement ? / هل تريد تأكيد إلغاء الدفعة؟'
  ))return;

  await insert('payment_reversals',{
    payment_id:payment,
    reason:reason
  },'Paiement annulé / تم إلغاء الدفعة');
});

bind('cloudReload',async()=>{
  await refresh();

  msg(
    'Données actualisées / تم تحديث البيانات'
  );
});

/* =====================================
   NAVIGATION
===================================== */

const oldShow=window.show;

window.show=function(id){
  oldShow(
    id==='account'||id==='admin'
      ?'account':id
  );

  el('account').hidden=true;
  el('admin').hidden=true;

  root.hidden=!['account','admin'].includes(id);

  if(!root.hidden){
    run(refresh);
  }

  if(id==='shop'&&!recovery){
    loadMyProfile().catch(()=>{
      clearShopProfile();

      shopNotice(
        'Profil indisponible / الملف الشخصي غير متاح'
      );
    });
  }
};

/* =====================================
   BOUTIQUE
===================================== */

const submit=form.querySelector('button');
const notice=el('onlineNotice');

let widget=null;
let sending=false;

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

ts.src=
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

ts.async=true;
ts.onload=mountCaptcha;

ts.onerror=()=>report(
  'Vérification indisponible',
  'التحقق غير متاح'
);

document.head.appendChild(ts);

/* =====================================
   COMMANDE AVEC PROFIL PERMANENT
===================================== */

form.onsubmit=async e=>{
  e.preventDefault();

  if(sending)return;

  if(recovery){
    report(
      'Terminez la modification du mot de passe.',
      'أكمل تغيير كلمة المرور'
    );
    return;
  }

  sending=true;
  submit.disabled=true;

  let orderSent=false;

  try{
    const session=check(
      await db.auth.getSession()
    ).session;

    if(!session){
      report(
        'Connectez-vous ou créez un compte pour commander.',
        'سجل الدخول أو أنشئ حسابا للطلب'
      );

      window.show('account');
      return;
    }

    const account=check(
      await db.auth.getUser()
    ).user;

    if(!account){
      throw Error(
        'Connexion requise / تسجيل الدخول إجباري'
      );
    }

    let profile=await fetchCustomer(account);

    if(!profile){
      throw Error(
        'Profil client introuvable / الملف الشخصي غير موجود'
      );
    }

    if(!completeProfile(profile)){
      const data={
        full_name:
          cleanName(profile.full_name)||
          val('customer'),

        phone:
          profile.phone||
          val('phone'),

        address:
          profile.address||
          val('address'),

        company_name:
          profile.company_name||'',

        customer_type:
          validType(profile.customer_type)
            ?profile.customer_type
            :val('type')
      };

      await saveProfile(data);

      profile=await fetchCustomer(account);
    }

    if(!completeProfile(profile)){
      throw Error(
        'Complétez votre profil / أكمل ملفك الشخصي'
      );
    }

    myProfile={
      ...profile,
      email:account.email
    };

    fillShopProfile();

    const token=widget===null
      ?''
      :turnstile.getResponse(widget);

    if(!token){
      report(
        'Veuillez terminer la vérification',
        'يرجى إكمال التحقق'
      );

      return;
    }

    const quantity=Number(val('qty'));

    if(!Number.isFinite(quantity)||quantity<=0){
      throw Error(
        'Quantité invalide / كمية غير صالحة'
      );
    }

    const delivery=val('handover');

    const currentSession=check(
      await db.auth.getSession()
    ).session;

    if(
      !currentSession||
      currentSession.user.id!==account.id
    ){
      throw Error(
        'Reconnectez-vous / سجل الدخول من جديد'
      );
    }

    const headers={
      'Content-Type':'application/json',
      'apikey':KEY,
      'Authorization':
        'Bearer '+currentSession.access_token
    };

    const response=await fetch(
      URL_DB+'/functions/v1/submit-order',
      {
        method:'POST',
        headers,
        body:JSON.stringify({

          full_name:profile.full_name,

          phone:profile.phone,

          email:account.email,

          delivery_method:delivery,

          address:profile.address,

          description:
            'OM EZZIN INTENSE · 1 kg · '+
            profile.customer_type,

          quantity:quantity,

          turnstile_token:token

        })
      }
    );

    const result=await response.json();

    if(response.status!==201||result.success!==true){
      throw Error('HTTP '+response.status);
    }

    orderSent=true;

    form.reset();

    el('address').required=
      el('handover').value==='delivery';

    fillShopProfile();

    el('qty').dispatchEvent(new Event('input'));

    report(
      '✓ Demande reçue. Vos données restent enregistrées.',
      'تم استلام الطلب. بياناتك محفوظة للطلبات القادمة'
    );

  }catch(e){
    if(orderSent){
      report(
        'Commande reçue. Actualisez la page.',
        'تم استلام الطلب. قم بتحديث الصفحة'
      );
    }else{
      report(
        'Envoi non confirmé : '+e.message,
        'لم يتم تأكيد الإرسال. تحقق من البيانات قبل إعادة المحاولة'
      );
    }

  }finally{
    sending=false;
    submit.disabled=false;

    if(widget!==null){
      turnstile.reset(widget);
    }
  }
};

/* =====================================
   MOT DE PASSE
===================================== */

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

  msg(
    'Choisissez un nouveau mot de passe / اختر كلمة مرور جديدة'
  );
}

bind('cloudForgot',async()=>{
  const email=val('cloudEmail');

  if(!email||!el('cloudEmail').checkValidity()){
    throw Error(
      'Adresse e-mail invalide / البريد الإلكتروني غير صالح'
    );
  }

  check(await db.auth.resetPasswordForEmail(email,{
    redirectTo:URL_SITE
  }));

  msg(
    'Si le compte existe, ouvrez le lien reçu par e-mail. / إذا كان الحساب موجودا افتح الرابط المرسل بالبريد الإلكتروني'
  );
});

bind('cloudChangePassword',async()=>{
  const session=check(
    await db.auth.getSession()
  ).session;

  if(!session){
    throw Error(
      'Connectez-vous d’abord / سجل الدخول أولا'
    );
  }

  el('cloudNewPassword').value='';
  el('cloudRepeatPassword').value='';

  openReset();
});

bind('cloudSetPassword',async()=>{
  const p=el('cloudNewPassword').value;

  if(p.length<12){
    throw Error(
      'Minimum 12 caractères / 12 حرفا على الأقل'
    );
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

  msg(
    'Mot de passe enregistré / تم حفظ كلمة المرور'
  );
});

/* =====================================
   SESSION
===================================== */

db.auth.onAuthStateChange(event=>{
  if(event==='PASSWORD_RECOVERY'){
    recovery=true;
    setTimeout(openReset,0);
  }

  if(event==='SIGNED_OUT'){
    resetAccountUI();
  }
});

/* =====================================
   INITIALISATION
===================================== */

el('cloudSignIn').disabled=false;

msg(
  'Connectez-vous avec votre e-mail et mot de passe / سجل الدخول بالبريد الإلكتروني وكلمة المرور'
);

(async()=>{
  try{
    const session=check(
      await db.auth.getSession()
    ).session;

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

      return;
    }

    if(session){
      await loadMyProfile();

      if(!root.hidden){
        await refresh();
      }
    }

  }catch(e){
    msg('Erreur / خطأ : '+e.message);
  }
})();

})();
