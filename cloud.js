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
    preparing:['En préparation','قيد التحضير'],
    ready_for_pickup:['Prête à retirer','جاهزة للاستلام'],
    out_for_delivery:['En cours de livraison','قيد التوصيل'],
    picked_up:['Retirée','تم الاستلام'],
    delivered:['Livrée','تم التسليم'],
    cancelled:['Annulée','ملغاة'],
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
    const c=customers.find(
      c=>c.id===o.customer_id
    );

    return card(
      bi('Commande','طلب')+
      ' #'+E(o.order_number),

      meta('Client','الحريف',c?.full_name||'—')+

      meta('Date','التاريخ',date(o.created_at))+

      meta('Description','التفاصيل',o.description)+

      `<div class="oc-meta">
        ${orderStatus(o.status)}
      </div>`+

      meta(
        'Livraison',
        'طريقة التسليم',
        o.delivery_method==='delivery'
          ?'Livraison / توصيل'
          :o.delivery_method==='pickup'
          ?'Retrait / استلام'
          :'—'
      )+

      (
        o.delivery_address
          ?meta(
            'Adresse',
            'العنوان',
            o.delivery_address
          )
          :''
      )+

      amount(
        'Total',
        'المجموع',
        o.total_amount,
        '#d4b46c',
        o.currency||'TND'
      )
    );
  }).join('');
}

function renderInvoices(
  invoices,
  balances,
  orders,
  customers
){
  if(!invoices.length){
    return bi('Aucune facture','لا توجد فواتير');
  }

  return invoices.map(i=>{
    const b=balances.find(
      b=>b.invoice_id===i.id
    );

    const o=orders.find(
      o=>o.id===i.order_id
    );

    const c=customers.find(
      c=>c.id===o?.customer_id
    );

    const currency=i.currency||'TND';

    const total=Number(i.total_amount||0);
    const paid=Number(b?.paid_amount||0);
    const remaining=Math.max(0,total-paid);

    const paymentStatus=
      remaining<=0
        ?'paid'
        :paid>0
        ?'partial'
        :'unpaid';

    return card(
      bi('Facture','فاتورة')+
      ' #'+E(i.invoice_number),

      meta('Client','الحريف',c?.full_name||'—')+

      meta('Date','التاريخ',date(i.issued_at))+

      meta(
        'Commande',
        'الطلب',
        o?.order_number??'—'
      )+

      meta(
        'Description',
        'التفاصيل',
        o?.description||''
      )+

      statusBadge(paymentStatus)+

      `<div class="oc-grid">

        ${amount(
          'Total',
          'المجموع',
          total,
          '#d4b46c',
          currency
        )}

        ${amount(
          'Montant payé',
          'المبلغ المدفوع',
          paid,
          '#86efac',
          currency
        )}

        ${amount(
          'Reste à payer',
          'المبلغ المتبقي',
          remaining,
          remaining>0?'#fca5a5':'#86efac',
          currency
        )}

      </div>`
    );
  }).join('');
}

function renderPayments(
  payments,
  reversals,
  invoices
){
  if(!payments.length){
    return bi('Aucun paiement','لا توجد دفوعات');
  }

  return payments.map(p=>{
    const r=reversals.find(
      r=>r.payment_id===p.id
    );

    const i=invoices.find(
      i=>i.id===p.invoice_id
    );

    return card(
      bi('Paiement','دفعة'),

      meta(
        'Facture',
        'الفاتورة',
        i?.invoice_number??'—'
      )+

      meta(
        'Date',
        'التاريخ',
        date(p.created_at)
      )+

      amount(
        'Montant',
        'المبلغ',
        p.amount,
        '#d4b46c',
        p.currency||i?.currency||'TND'
      )+

      `<div class="oc-status ${
        r?'oc-unpaid':'oc-paid'
      }">

        ${
          r
          ?bi('Annulé','ملغى')
          :bi('Enregistré','تم التسجيل')
        }

      </div>`+

      (
        p.note
        ?meta('Note','ملاحظة',p.note)
        :''
      )+

      (
        r
        ?meta('Motif','سبب الإلغاء',r.reason)
        :''
      )
    );
  }).join('');
}

/* =====================================
   CHARGEMENT DES DONNÉES
===================================== */

async function fetchAll(table){
  const rows=[];
  const pageSize=500;

  for(let offset=0;;offset+=pageSize){

    const page=check(
      await db.from(table)
        .select('*')
        .order(
          table==='payment_totals'
          ?'invoice_id'
          :'id',
          {ascending:true}
        )
        .range(offset,offset+pageSize-1)
    );

    rows.push(...page);

    if(page.length<pageSize){
      break;
    }
  }

  return rows;
}

function orderPrice(quantity){
  const q=Number(quantity);
  if(!Number.isInteger(q)||q<1||q>10000)return null;
  const unit=q>=51?31050:34500;
  return {q,unit:unit/1000,total:q*unit/1000,
    discount:q>=51?10:0,saving:q*(34500-unit)/1000};
}

function priceDetails(p){
  return [
    'Quantité / الكمية : '+p.q+' kg',
    'Prix/kg / سعر الكيلو : '+money(p.unit),
    'Remise / التخفيض : '+p.discount+' % ('+money(p.saving)+')',
    'Livraison gratuite / التوصيل مجاني',
    'Total / المجموع : '+money(p.total)
  ].join(String.fromCharCode(10));
}

function confirmOrderDialog(p){
  return new Promise((resolve,reject)=>{
    const d=document.createElement('dialog');
    d.setAttribute('aria-labelledby','omConfirmTitle');
    d.style.cssText='background:#151515;color:#fff;border:1px solid #d4b46c;border-radius:18px;padding:24px;width:min(440px,90vw);max-height:85vh;overflow:auto;box-sizing:border-box;font:16px Arial,sans-serif;box-shadow:0 0 0 100vmax #0009';
    const row=(fr,ar,value)=>`<div style="padding:12px 0;border-bottom:1px solid #403728;display:flex;justify-content:space-between;gap:12px;align-items:center"><div><div lang="fr">${E(fr)}</div><div lang="ar" dir="rtl" style="color:#ccc;text-align:left">${E(ar)}</div></div><strong style="color:#d4b46c;text-align:right">${E(value)}</strong></div>`;
    d.innerHTML=`<div style="color:#d4b46c;letter-spacing:3px;font-size:12px">OM EZZIN COFFEE</div>
      <h2 id="omConfirmTitle" style="font-size:22px;color:#d4b46c">Confirmer la commande<br><span lang="ar" dir="rtl">تأكيد الطلب</span></h2>
      ${row('Quantité','الكمية',p.q+' kg')}
      ${row('Prix/kg','سعر الكيلو',money(p.unit))}
      ${row('Remise','التخفيض',p.discount+' % ('+money(p.saving)+')')}
      ${row('Livraison','التوصيل','Gratuite / مجاني')}
      ${row('Total','المجموع',money(p.total))}
      <p>Créer la facture ?<br><span lang="ar" dir="rtl">إنشاء الفاتورة؟</span></p>
      <div style="display:flex;flex-wrap:wrap;gap:10px"><button type="button" data-cancel autofocus style="flex:1;padding:12px;border:1px solid #d4b46c;border-radius:8px;background:#222;color:white;cursor:pointer">Annuler<br>إلغاء</button><button type="button" data-confirm style="flex:1;padding:12px;border:0;border-radius:8px;background:#d4b46c;color:#111;font-weight:bold;cursor:pointer">Confirmer<br>تأكيد</button></div>`;
    d.querySelector('[data-cancel]').onclick=()=>d.close('cancel');
    d.querySelector('[data-confirm]').onclick=()=>d.close('confirm');
    d.addEventListener('close',()=>{const ok=d.returnValue==='confirm';d.remove();resolve(ok);},{once:true});
    document.body.appendChild(d);
    try{d.showModal();}catch(e){d.remove();reject(e);}
  });
}

async function confirmOnlineOrder(request){
  if(!admin)throw Error('Accès interdit / الدخول ممنوع');
  const p=orderPrice(request.quantity);
  if(!p)throw Error('Quantité invalide / كمية غير صالحة');
  if(!await confirmOrderDialog(p))return;
  check(await db.rpc('confirm_online_order',{
    p_request_id:request.id,
    p_total_amount:p.total,
    p_due_date:null
  }));
  await refresh();
  msg('Commande confirmée et facture créée / تم تأكيد الطلب وإنشاء الفاتورة');
}

function rejectOrderDialog(){
  return new Promise((resolve,reject)=>{
    const d=document.createElement('dialog');
    d.setAttribute('aria-labelledby','omRejectTitle');
    d.style.cssText='background:#151515;color:#fff;border:1px solid #d4b46c;border-radius:18px;padding:24px;width:min(440px,90vw);box-sizing:border-box;font:16px Arial,sans-serif;box-shadow:0 0 0 100vmax #0009';
    d.innerHTML=`<div style="color:#d4b46c;letter-spacing:3px;font-size:12px">OM EZZIN COFFEE</div>
      <h2 id="omRejectTitle" style="color:#d4b46c">Refuser la demande<br><span lang="ar" dir="rtl">رفض الطلب</span></h2>
      <p>Voulez-vous vraiment refuser cette demande ?<br><span lang="ar" dir="rtl">هل تريد حقًا رفض هذا الطلب؟</span></p>
      <div style="display:flex;flex-wrap:wrap;gap:10px"><button type="button" data-cancel autofocus style="flex:1;padding:12px;border:1px solid #d4b46c;border-radius:8px;background:#222;color:white;cursor:pointer">Annuler<br>إلغاء</button><button type="button" data-confirm style="flex:1;padding:12px;border:0;border-radius:8px;background:#d4b46c;color:#111;font-weight:bold;cursor:pointer">Refuser<br>رفض</button></div>`;
    d.querySelector('[data-cancel]').onclick=()=>d.close('cancel');
    d.querySelector('[data-confirm]').onclick=()=>d.close('confirm');
    d.addEventListener('close',()=>{const ok=d.returnValue==='confirm';d.remove();resolve(ok);},{once:true});
    document.body.appendChild(d);
    try{d.showModal();}catch(e){d.remove();reject(e);}
  });
}

async function rejectOnlineOrder(request){

  if(!admin){
    throw Error(
      'Accès interdit / الدخول ممنوع'
    );
  }

  if(!await rejectOrderDialog())return;

  check(
    await db.from('online_order_requests')
      .update({status:'rejected'})
      .eq('id',request.id)
      .eq('status','pending')
      .select('id')
      .single()
  );

  await refresh();

  msg('Demande refusée / تم رفض الطلب');
}

function nextOrderStatus(order){

  switch(order.status){

    case 'confirmed':
      return 'preparing';

    case 'preparing':
      return order.delivery_method==='delivery'
        ?'out_for_delivery'
        :order.delivery_method==='pickup'
        ?'ready_for_pickup'
        :null;

    case 'ready_for_pickup':
      return 'picked_up';

    case 'out_for_delivery':
      return 'delivered';

    default:
      return null;
  }
}

async function changeOrderStatus(order,status){
  if(!admin) throw Error('Accès interdit / الدخول ممنوع');
  if(status!==nextOrderStatus(order)) throw Error('Transition invalide / تغيير الحالة غير صالح');
  if(['picked_up','delivered'].includes(status)){
    const invoice=check(await db.from('invoices').select('id,total_amount').eq('order_id',order.id).single());
    const balance=check(await db.from('payment_totals').select('paid_amount').eq('invoice_id',invoice.id).maybeSingle());
    const total=Math.round(Number(invoice.total_amount)*1000);
    const paid=Math.round(Number(balance?.paid_amount??0)*1000);
    const remaining=total-paid;
    if(!Number.isSafeInteger(total)||!Number.isSafeInteger(paid)||paid<0||remaining<0) throw Error('Solde invalide / رصيد غير صالح');
    const payment=await new Promise((resolve,reject)=>{
      const d=document.createElement('dialog');
      d.style.cssText='background:#151515;color:white;border:1px solid #d4b46c;border-radius:16px;padding:24px;width:440px;max-width:90vw;max-height:85vh;overflow:auto;box-sizing:border-box';
      d.innerHTML=`<h2 style="color:#d4b46c">OM EZZIN COFFEE</h2>
      <h3>Paiement à la remise / الدفع عند التسليم</h3>
      <p>Total / المجموع : <b>${E(money(total/1000))}</b></p>
      <p>Déjà payé / المدفوع : <b style="color:#86efac">${E(money(paid/1000))}</b></p>
      <p>Reste / المتبقي : <b style="color:#fdba74">${E(money(remaining/1000))}</b></p>
      <label for="handoverMode">Paiement en espèces / الدفع نقدًا</label>
      <select id="handoverMode" style="width:100%;padding:12px;margin:12px 0">
      <option value="">Choisir / اختر</option>
      ${remaining>0?'<option value="full">Paiement intégral / دفع كامل</option><option value="partial">Paiement partiel / دفع جزئي</option>':''}
      <option value="none">${remaining===0?'Déjà payé / مدفوع بالكامل':'Sans nouveau paiement / بدون دفعة جديدة'}</option></select>
      <input data-amount type="text" inputmode="decimal" aria-label="Montant / المبلغ" placeholder="Montant TND / المبلغ" style="width:100%;padding:12px;box-sizing:border-box" hidden>
      <p data-error role="alert" style="color:#fca5a5"></p>
      <button type="button" data-save style="width:100%;padding:14px;background:#d4b46c;color:#111;border:0;border-radius:8px">Confirmer la remise / تأكيد التسليم</button>
      <button type="button" data-cancel style="width:100%;padding:12px;margin-top:10px;background:#333;color:white;border:0;border-radius:8px">Annuler / إلغاء</button>`;
      const mode=d.querySelector('select'), input=d.querySelector('[data-amount]'), error=d.querySelector('[data-error]');
      let result=null;
      d.addEventListener('close',()=>{d.remove();resolve(result);},{once:true});
      mode.onchange=()=>{input.hidden=mode.value!=='partial';input.value='';error.textContent='';};
      d.querySelector('[data-cancel]').onclick=()=>d.close();
      d.querySelector('[data-save]').onclick=()=>{
        let n=0;
        if(mode.value==='full') n=remaining;
        else if(mode.value==='partial'){
          const raw=input.value.trim().replace(',','.');
          n=Math.round(Number(raw)*1000);
          if(!/^\d+(\.\d{1,3})?$/.test(raw)||!Number.isSafeInteger(n)||n<=0||n>=remaining){error.textContent='Montant partiel invalide / مبلغ جزئي غير صالح';return;}
        }else if(mode.value!=='none'){error.textContent='Choisissez une option / اختر خيارًا';return;}
        result=n/1000;d.close();
      };
      document.body.appendChild(d);
      try{d.showModal();}catch(e){d.remove();reject(e);}
    });
    if(payment===null)return;
    check(await db.rpc('complete_order_with_payment',{p_order_id:order.id,p_amount:payment,p_expected_paid:paid/1000}));
    await refresh();
    msg('Remise et paiement enregistrés / تم تسجيل التسليم والدفع');
    return;
  }
  check(await db.from('orders').update({status:status}).eq('id',order.id).eq('status',order.status).select('id').single());
  await refresh();
  msg('Statut actualisé / تم تحديث الحالة');
}
   /* =====================================
   INSCRIPTION ET CONNEXION
===================================== */

function mountRegistration(){

  if(el('registrationFields'))return;

  const panel=document.createElement('section');

  panel.id='registrationFields';
  panel.hidden=true;

  panel.innerHTML=`
    <h3>Créer un compte / إنشاء حساب</h3>

    ${profileFields('register')}

    <button id="registerConfirm" type="button">
      Créer mon compte / إنشاء حسابي
    </button>

    <button id="registerCancel" type="button">
      Retour / رجوع
    </button>
  `;

  el('cloudSignUp').insertAdjacentElement(
    'afterend',
    panel
  );

  bind('registerCancel',async()=>{
    panel.hidden=true;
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

    const profile=readProfile('register');

    validateProfile(profile);

    const data=check(
      await db.auth.signUp({
        email,
        password,
        options:{
          emailRedirectTo:URL_SITE,
          data:{
            registration_profile:profile
          }
        }
      })
    );

    el('cloudPassword').value='';
    panel.hidden=true;

    if(data.session){

      await saveProfile(profile);
      await loadMyProfile();
      await refresh();

      msg(
        'Compte créé / تم إنشاء الحساب'
      );

    }else{

      msg(
        'Vérifiez votre boîte e-mail pour confirmer votre inscription / تحقق من بريدك الإلكتروني لتأكيد التسجيل'
      );
    }
  });
}

mountRegistration();

bind('cloudSignUp',async()=>{

  el('registrationFields').hidden=false;

  msg(
    'Complétez vos informations / أكمل بياناتك'
  );
});

bind('cloudSignIn',async()=>{

  const email=val('cloudEmail');
  const password=el('cloudPassword').value;

  if(!email||!password){
    throw Error(
      'E-mail et mot de passe obligatoires / البريد الإلكتروني وكلمة المرور إجباريان'
    );
  }

  check(
    await db.auth.signInWithPassword({
      email,
      password
    })
  );

  el('cloudPassword').value='';
  el('registrationFields').hidden=true;

  await refresh();

  msg(
    'Connexion réussie / تم تسجيل الدخول بنجاح'
  );
});

bind('cloudLogout',async()=>{

  check(await db.auth.signOut());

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
  el('registrationFields').hidden=true;

  msg(
    'Déconnexion réussie / تم تسجيل الخروج'
  );
});

/* =====================================
   MOT DE PASSE
===================================== */

function openReset(){

  root.hidden=false;

  for(const id of [
    'account',
    'admin',
    'shop',
    'academy',
    'cloudLogin',
    'cloudData',
    'cloudAdmin',
    'cloudChangePassword'
  ]){
    if(el(id))el(id).hidden=true;
  }

  el('cloudReset').hidden=false;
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

  check(
    await db.auth.resetPasswordForEmail(
      email,
      {
        redirectTo:URL_SITE
      }
    )
  );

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

  const password=el('cloudNewPassword').value;

  if(password.length<12){
    throw Error(
      'Minimum 12 caractères / 12 حرفا على الأقل'
    );
  }

  if(password!==el('cloudRepeatPassword').value){
    throw Error(
      'Les mots de passe ne correspondent pas / كلمتا المرور غير متطابقتين'
    );
  }

  check(
    await db.auth.updateUser({
      password:password
    })
  );

  el('cloudNewPassword').value='';
  el('cloudRepeatPassword').value='';

  recovery=false;

  await refresh();

  msg(
    'Mot de passe enregistré / تم حفظ كلمة المرور'
  );
});

/* =====================================
   ADMINISTRATION
===================================== */

const insert=async(table,values,success)=>{

  if(!admin){
    throw Error(
      'Accès administrateur requis / يلزم تصريح المسؤول'
    );
  }

  check(
    await db.from(table).insert(values)
  );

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

bind('cloudAddCustomer',async()=>{

  const name=val('cloudName');

  if(!name){
    throw Error(
      'Nom obligatoire / الاسم إجباري'
    );
  }

  await insert(
    'customers',
    {
      full_name:name,
      user_id:val('cloudUid')||null,
      phone:val('cloudPhone')||null
    },
    'Client enregistré / تم تسجيل الحريف'
  );
});

bind('cloudAddOrder',async()=>{

  const customer=val('cloudCustomers');

  const description=val('cloudDescription');

  const total=Number(
    val('cloudTotal').replace(',','.')
  );

  if(!customer||!description){
    throw Error(
      'Informations obligatoires / البيانات إجبارية'
    );
  }

  if(!Number.isFinite(total)||total<=0){
    throw Error(
      'Montant invalide / مبلغ غير صالح'
    );
  }

  await insert(
    'orders',
    {
      customer_id:customer,
      description:description,
      total_amount:total,
      currency:'TND',
      status:'pending'
    },
    'Commande enregistrée / تم تسجيل الطلب'
  );
});

bind('cloudAddInvoice',async()=>{

  if(!admin){
    throw Error(
      'Accès interdit / الدخول ممنوع'
    );
  }

  const order=check(
    await db.from('orders')
      .select('id,total_amount,currency')
      .eq('id',val('cloudOrders'))
      .single()
  );

  await insert(
    'invoices',
    {
      order_id:order.id,
      total_amount:order.total_amount,
      currency:order.currency||'TND'
    },
    'Facture créée / تم إنشاء الفاتورة'
  );
});

bind('cloudAddPayment',async()=>{

  const invoice=val('cloudInvoices');

  const amount=Number(
    val('cloudAmount').replace(',','.')
  );

  if(!invoice){
    throw Error(
      'Sélectionnez une facture / اختر فاتورة'
    );
  }

  if(!Number.isFinite(amount)||amount<=0){
    throw Error(
      'Montant invalide / مبلغ غير صالح'
    );
  }

  await insert(
    'payments',
    {
      invoice_id:invoice,
      amount:amount,
      currency:'TND',
      payment_method:'cash',
      note:val('cloudNote')||null
    },
    'Paiement enregistré / تم تسجيل الدفعة'
  );
});

bind('cloudReverse',async()=>{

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

  if(!window.confirm(
    'Confirmer l’annulation du paiement ? / هل تريد تأكيد إلغاء الدفعة؟'
  )){
    return;
  }

  await insert(
    'payment_reversals',
    {
      payment_id:payment,
      reason:reason
    },
    'Paiement annulé / تم إلغاء الدفعة'
  );
});

bind('cloudReload',async()=>{

  await refresh();

  msg(
    'Données actualisées / تم تحديث البيانات'
  );
});
   /* =====================================
   DASHBOARD PROFESSIONNEL
   OM EZZIN COFFEE
===================================== */

const dashboardStyle=document.createElement('style');

dashboardStyle.textContent=`
#ocDashboard{
  background:#080808;
  color:#fff;
  padding:18px;
  border:1px solid #806b3b;
  border-radius:16px;
  margin:20px 0;
}
#ocDashboard .dash-header{
  padding:25px 10px;
  text-align:center;
}
#ocDashboard .dash-brand{
  color:#d4b46c;
  font-size:26px;
  font-weight:800;
  letter-spacing:4px;
}
#ocDashboard .dash-subtitle{
  color:#aaa;
  font-size:14px;
  margin-top:12px;
}
#ocDashboard .dash-grid{
  display:grid;
  grid-template-columns:repeat(auto-fit,minmax(150px,1fr));
  gap:12px;
  margin:20px 0;
}
#ocDashboard .dash-tile{
  background:linear-gradient(145deg,#191919,#101010);
  border:1px solid #403728;
  border-radius:12px;
  padding:18px;
}
#ocDashboard .dash-label{
  color:#bbb;
  font-size:13px;
  line-height:1.6;
}
#ocDashboard .dash-value{
  color:#d4b46c;
  font-size:25px;
  font-weight:800;
  margin-top:10px;
  overflow-wrap:anywhere;
}
#ocDashboard .dash-tabs{
  display:flex;
  flex-wrap:wrap;
  gap:8px;
  margin:20px 0;
}
#ocDashboard button{
  background:#171717;
  border:1px solid #806b3b;
  color:#e7d4ac;
  padding:12px 15px;
  border-radius:8px;
  cursor:pointer;
  font-size:14px;
  font-weight:600;
}
#ocDashboard button:hover,
#ocDashboard button.active{
  background:#d4b46c;
  color:#111;
}
#ocDashboard .dash-tools{
  display:flex;
  flex-wrap:wrap;
  gap:10px;
  margin:15px 0;
}
#ocDashboard input,
#ocDashboard select{
  flex:1;
  min-width:130px;
  background:#171717;
  color:#fff;
  border:1px solid #806b3b;
  border-radius:8px;
  padding:12px;
  font-size:16px;
  box-sizing:border-box;
}
#ocDashboard .dash-actions{
  display:flex;
  flex-wrap:wrap;
  gap:8px;
  margin:15px 0;
}
#ocDashboard .dash-empty{
  padding:35px 15px;
  text-align:center;
  color:#aaa;
}
#ocDashboard .dash-positive{
  color:#86efac;
}
#ocDashboard .dash-negative{
  color:#fca5a5;
}
#ocDashboard .dash-warning{
  color:#fdba74;
}
@media(max-width:600px){
  #ocDashboard{
    padding:10px;
  }
  #ocDashboard .dash-grid{
    grid-template-columns:repeat(2,minmax(0,1fr));
  }
  #ocDashboard .dash-value{
    font-size:18px;
  }
  #ocDashboard .dash-brand{
    font-size:20px;
    letter-spacing:2px;
  }
  #ocDashboard .dash-tile{
    padding:12px;
  }
  #ocDashboard .dash-tabs button{
    flex:1 1 40%;
  }
  #ocDashboard .dash-tools{
    flex-direction:column;
  }
}
`;

document.head.appendChild(dashboardStyle);

const dashboardStates={
  pending:['En attente','قيد الانتظار'],
  confirmed:['Confirmées','مؤكدة'],
  preparing:['En préparation','قيد التحضير'],
  ready_for_pickup:['Prêtes à retirer','جاهزة للاستلام'],
  out_for_delivery:['En livraison','قيد التوصيل'],
  picked_up:['Retirées','تم الاستلام'],
  delivered:['Livrées','تم التسليم'],
  cancelled:['Annulées','ملغاة'],
  rejected:['Refusées','مرفوضة']
};

let dashTab='requests';
let omFrom='',omTo='';
function omDateMatch(v){if(!omFrom&&!omTo)return true;if(!v)return false;const d=new Date(v);if(!Number.isFinite(d.getTime()))return false;const k=new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Tunis',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);return (!omFrom||k>=omFrom)&&(!omTo||k<=omTo);}
function omFilteredData(){const d=dashboardData;return {...d,requests:d.requests.filter(x=>omDateMatch(x.created_at)),orders:d.orders.filter(x=>omDateMatch(x.created_at)),invoices:d.invoices.filter(x=>omDateMatch(x.issued_at)),payments:d.payments.filter(x=>omDateMatch(x.created_at)),customers:d.customers};}

let dashFilter='all';
let dashSearch='';

let dashboardData={
  customers:[],
  orders:[],
  invoices:[],
  balances:[],
  payments:[],
  reversals:[],
  requests:[]
};

function dashTile(fr,ar,value,color=''){

  return `
    <div class="dash-tile">
      <div class="dash-label">
        ${bi(fr,ar)}
      </div>
      <div class="dash-value ${color}">
        ${E(value)}
      </div>
    </div>
  `;
}

function dashPaymentStatus(invoice){

  const balance=dashboardData.balances.find(
    b=>b.invoice_id===invoice.id
  );

  const total=Math.round(
    Number(invoice.total_amount||0)*1000
  );

  const paid=Math.round(
    Number(balance?.paid_amount||0)*1000
  );

  if(paid>=total)return 'paid';

  if(paid>0)return 'partial';

  return 'unpaid';
}

function dashMatches(...values){

  const search=dashSearch
    .trim()
    .toLowerCase();

  if(!search)return true;

  return values.some(value=>
    String(value??'')
      .toLowerCase()
      .includes(search)
  );
}

function dashEmpty(){

  return `
    <div class="dash-empty">
      Aucun résultat / لا توجد نتائج
    </div>
  `;
}

function dashSummary(){

  const {
    requests,
    orders,
    invoices,
    balances
  }=dashboardData;

  const pending=requests.filter(
    r=>r.status==='pending'
  ).length;

  const active=orders.filter(o=>
    [
      'confirmed',
      'preparing',
      'ready_for_pickup',
      'out_for_delivery'
    ].includes(o.status)
  ).length;

  const completed=orders.filter(o=>
    ['picked_up','delivered'].includes(o.status)
  ).length;

  let total=0;
  let paid=0;
  let remaining=0;

  for(const invoice of invoices){

    if((invoice.currency||'TND')!=='TND'){
      continue;
    }

    const balance=balances.find(
      b=>b.invoice_id===invoice.id
    );

    const t=Number(invoice.total_amount||0);
    const p=Number(balance?.paid_amount||0);

    total+=t;
    paid+=p;
    remaining+=Math.max(0,t-p);
  }

  return `
    <div class="dash-grid">

      ${dashTile(
        'Nouvelles demandes',
        'طلبات جديدة',
        pending,
        'dash-warning'
      )}

      ${dashTile(
        'Commandes actives',
        'طلبات جارية',
        active
      )}

      ${dashTile(
        'Commandes terminées',
        'طلبات مكتملة',
        completed,
        'dash-positive'
      )}

      ${dashTile(
        'Total facturé',
        'إجمالي الفواتير',
        money(total)
      )}

      ${dashTile(
        'Total encaissé',
        'المبالغ المقبوضة',
        money(paid),
        'dash-positive'
      )}

      ${dashTile(
        'Reste à encaisser',
        'المبالغ المتبقية',
        money(remaining),
        'dash-negative'
      )}

    </div>
  `;
}

function dashboardTabs(){

  const tabs=[
    ['requests','Demandes','الطلبات الجديدة'],
    ['orders','Commandes','الطلبات'],
    ['invoices','Factures','الفواتير'],
    ['payments','Paiements','الدفوعات']
  ];

  if(admin){
    tabs.push(
      ['customers','Clients','الحرفاء'], ['archive','Archives','الأرشيف']
    );
  }

  return tabs.map(([id,fr,ar])=>`

    <button
      type="button"
      data-dash-tab="${id}"
      class="${dashTab===id?'active':''}">

      ${bi(fr,ar)}

    </button>

  `).join('');
}

function dashboardFilters(){

  let options=[
    ['all','Tous','الكل']
  ];

  if(dashTab==='orders'){

    options.push(
      ...Object.entries(dashboardStates)
        .filter(([id])=>id!=='rejected')
        .map(([id,labels])=>[
          id,...labels
        ])
    );

  }else if(dashTab==='requests'){

    options.push(
      ['pending','En attente','قيد الانتظار'],
      ['confirmed','Confirmées','مؤكدة'],
      ['rejected','Refusées','مرفوضة']
    );

  }else if(dashTab==='invoices'){

    options.push(
      ['unpaid','Impayées','غير مدفوعة'],
      ['partial','Paiement partiel','مدفوعة جزئيا'],
      ['paid','Payées','مدفوعة']
    );

  }else if(dashTab==='payments'){

    options.push(
      ['active','Enregistrés','مسجلة'],
      ['reversed','Annulés','ملغاة']
    );
  }

  return options.map(([id,fr,ar])=>`

    <option
      value="${E(id)}"
      ${dashFilter===id?'selected':''}>

      ${E(fr)} / ${E(ar)}

    </option>

  `).join('');
}

function renderDashboard(){

  el('ocDashboard')?.remove();

  const panel=document.createElement('section');

  panel.id='ocDashboard';

  panel.innerHTML=`

    <div class="dash-header">

      <div class="dash-brand">
        OM EZZIN COFFEE
      </div>

      <div class="dash-subtitle">

        ${
          admin
          ?bi(
            'Tableau de bord professionnel',
            'لوحة التحكم الإدارية'
          )
          :bi(
            'Mon espace client',
            'فضاء الحريف'
          )
        }

      </div>

    </div>

    ${dashTab==='requests'?dashSummary():''}

    <div class="om-layout"><div class="dash-tabs">
      ${dashboardTabs()}
    </div>

    <div><div class="om-period"><label>Mois / الشهر<input id="omMonth" type="month"></label><label>Du / من<input id="omFrom" type="date" value="${E(omFrom)}"></label><label>Au / إلى<input id="omTo" type="date" value="${E(omTo)}"></label><button id="omClear" type="button">Tout / الكل</button></div><div class="dash-tools">

      <input
        id="dashSearch"
        type="search"
        placeholder="Rechercher / بحث"
        value="${E(dashSearch)}">

      <select id="dashFilter">
        ${dashboardFilters()}
      </select>

      ${
        admin&&dashTab!=='archive'
        ?`<button id="dashExport" type="button">
          Export Excel (CSV) / تصدير
        </button>`
        :''
      }

    </div>

    <div id="dashContent"></div></div></div>

  `;

  el('cloudRows').appendChild(panel);

  panel.querySelectorAll(
    '[data-dash-tab]'
  ).forEach(button=>{

    button.onclick=()=>{

      dashTab=button.dataset.dashTab;
      dashFilter='all';
      dashSearch='';

      renderDashboard();
    };
  });

  el('omMonth').onchange=e=>{const v=e.target.value;if(!v)return;const [y,m]=v.split('-').map(Number);omFrom=v+'-01';omTo=v+'-'+String(new Date(Date.UTC(y,m,0)).getUTCDate()).padStart(2,'0');renderDashboard();};
  el('omFrom').onchange=e=>{omFrom=e.target.value;renderDashboardContent();};
  el('omTo').onchange=e=>{omTo=e.target.value;renderDashboardContent();};
  el('omClear').onclick=()=>{omFrom=omTo='';renderDashboard();};
  el('dashSearch').oninput=e=>{

    dashSearch=e.target.value;

    renderDashboardContent();
  };

  el('dashFilter').onchange=e=>{

    dashFilter=e.target.value;

    renderDashboardContent();
  };

  if(el('dashExport')){

    el('dashExport').onclick=()=>run(async()=>{

      exportDashboard();
    });
  }

  if(admin){const forms=el('cloudAdmin');const idx={customers:0,orders:1,invoices:2,payments:3}[dashTab];Array.from(forms.querySelectorAll('.om-action')).forEach((n,i)=>{n.hidden=!(i===idx||(dashTab==='payments'&&i===4));});}
  renderDashboardContent();
}

function dashAction(container,label,handler){

  const button=document.createElement('button');

  button.type='button';
  button.textContent=label;

  button.onclick=()=>run(handler);

  container.appendChild(button);

  return button;
}

function renderDashboardContent(){

  const content=el('dashContent');

  if(!content)return;

  content.innerHTML='';

  const {
    customers,
    orders,
    invoices,
    balances,
    payments,
    reversals,
    requests
  }=omFilteredData();

  if(dashTab==='archive'&&admin){
    const entries=[];
    for(const o of dashboardData.orders){
      if(!['picked_up','delivered','cancelled'].includes(o.status))continue;
      const name=customers.find(c=>c.id===o.customer_id)?.full_name;
      if(!dashMatches(o.order_number,name))continue;
      const stamp=o.completed_at||null;
      if(stamp&&!omDateMatch(stamp))continue;
      entries.push({stamp,html:card(E('#'+o.order_number),meta('Client','الحريف',name)+meta('Date de clôture','تاريخ الإغلاق',stamp?date(stamp):'Inconnue / غير معروف')+'<div class="oc-meta">'+bi('Statut','الحالة')+' : '+orderStatus(o.status)+'</div>')});
    }
    for(const r of dashboardData.requests){
      if(r.status!=='rejected'||!dashMatches(r.full_name,r.phone,r.email,r.id))continue;
      entries.push({stamp:null,html:card(bi('Demande refusée','طلب مرفوض'),meta('Client','الحريف',r.full_name)+meta('Date de demande','تاريخ الطلب',date(r.created_at))+meta('Date de refus','تاريخ الرفض','Inconnue / غير معروف')+meta('Quantité (kg)','الكمية',r.quantity))});
    }
    const known=entries.filter(x=>x.stamp).sort((a,b)=>new Date(b.stamp)-new Date(a.stamp));
    const unknown=entries.filter(x=>!x.stamp);
    content.innerHTML=known.map(x=>x.html).join('')+(unknown.length?'<h3>'+bi('Date de clôture inconnue — hors filtre de période','تاريخ الإغلاق غير معروف — خارج تصفية الفترة')+'</h3>'+unknown.map(x=>x.html).join(''):'')||dashEmpty();
    return;
  }
  if(dashTab==='requests'){

    const filtered=requests.filter(r=>

      (dashFilter==='all'||r.status===dashFilter)

      &&dashMatches(
        r.full_name,
        r.phone,
        r.email,
        r.address,
        r.description,
        r.id
      )
    );

    if(!filtered.length){

      content.innerHTML=dashEmpty();
      return;
    }

    for(const request of filtered){

      const item=document.createElement('div');

      item.innerHTML=card(

        bi('Demande en ligne','طلب عبر الإنترنت'),

        meta('Client','الحريف',request.full_name)+

        meta('Téléphone','الهاتف',request.phone)+

        meta('E-mail','البريد',request.email)+

        meta('Adresse','العنوان',request.address)+

        meta(
          'Quantité (kg)',
          'الكمية',
          request.quantity
        )+

        meta(
          'Description',
          'التفاصيل',
          request.description
        )+

        meta(
          'Date',
          'التاريخ',
          date(request.created_at)
        )+

        `<div class="oc-status oc-unknown">
          ${orderStatus(request.status)}
        </div>`
      );

      if(admin&&request.status==='pending'){

        const actions=document.createElement('div');

        actions.className='dash-actions';

        dashAction(
          actions,
          'Confirmer / تأكيد',
          ()=>confirmOnlineOrder(request)
        );

        dashAction(
          actions,
          'Refuser / رفض',
          ()=>rejectOnlineOrder(request)
        );

        item.appendChild(actions);
      }

      content.appendChild(item);
    }

  }else if(dashTab==='orders'){

    const filtered=orders.filter(o=>{

      const customer=customers.find(
        c=>c.id===o.customer_id
      );

      return (

        (dashFilter==='all'||o.status===dashFilter)

        &&dashMatches(
          o.order_number,
          o.description,
          customer?.full_name,
          customer?.phone
        )
      );
    });

    if(!filtered.length){

      content.innerHTML=dashEmpty();
      return;
    }

    for(const order of filtered){

      const item=document.createElement('div');

      item.innerHTML=renderOrders(
        [order],
        customers
      );

      const next=nextOrderStatus(order);

      if(admin&&next){

        const actions=document.createElement('div');

        actions.className='dash-actions';

        const labels=dashboardStates[next];

        dashAction(
          actions,
          labels.join(' / '),
          ()=>changeOrderStatus(order,next)
        );

        item.appendChild(actions);
      }

      content.appendChild(item);
    }

  }else if(dashTab==='invoices'){

    const filtered=invoices.filter(i=>{

      const order=orders.find(
        o=>o.id===i.order_id
      );

      const customer=customers.find(
        c=>c.id===order?.customer_id
      );

      return (

        (
          dashFilter==='all'||
          dashPaymentStatus(i)===dashFilter
        )

        &&dashMatches(
          i.invoice_number,
          order?.order_number,
          customer?.full_name,
          order?.description
        )
      );
    });

    if(!filtered.length){

      content.innerHTML=dashEmpty();
      return;
    }

    for(const invoice of filtered){

      const item=document.createElement('div');

      item.innerHTML=renderInvoices(
        [invoice],
        balances,
        orders,
        customers
      );

      const actions=document.createElement('div');

      actions.className='dash-actions';

      dashAction(
        actions,
        'Imprimer / PDF / طباعة',
        async()=>printInvoice(invoice)
      );

      item.appendChild(actions);

      content.appendChild(item);
    }

  }else if(dashTab==='payments'){

    const filtered=payments.filter(p=>{

      const reversed=reversals.some(
        r=>r.payment_id===p.id
      );

      const invoice=invoices.find(
        i=>i.id===p.invoice_id
      );

      const status=reversed
        ?'reversed'
        :'active';

      return (

        (dashFilter==='all'||status===dashFilter)

        &&dashMatches(
          invoice?.invoice_number,
          p.amount,
          p.note
        )
      );
    });

    content.innerHTML=filtered.length

      ?renderPayments(
        filtered,
        reversals,
        invoices
      )

      :dashEmpty();

  }else if(dashTab==='customers'&&admin){

    const filtered=customers.filter(c=>

      dashMatches(
        c.full_name,
        c.company_name,
        c.phone,
        c.email,
        c.address
      )
    );

    if(!filtered.length){

      content.innerHTML=dashEmpty();
      return;
    }

    content.innerHTML=filtered.map(c=>card(

      E(c.full_name),

      meta(
        'Entreprise',
        'الشركة',
        c.company_name||'—'
      )+

      meta(
        'Téléphone',
        'الهاتف',
        c.phone||'—'
      )+

      meta(
        'E-mail',
        'البريد',
        c.email||'—'
      )+

      meta(
        'Adresse',
        'العنوان',
        c.address||'—'
      )

    )).join('');
    Array.from(content.children).forEach((node,i)=>dashAction(node,'Relevé client / كشف حساب',()=>printCustomerStatement(filtered[i])));
  }
}
   /* =====================================
   IMPRESSION FACTURE / PDF
===================================== */

function printCustomerStatement(c){
  if(!admin||!c)throw Error('Accès interdit / الدخول ممنوع');
  const ids=new Set(dashboardData.orders.filter(o=>o.customer_id===c.id).map(o=>o.id));
  const invoices=dashboardData.invoices.filter(i=>ids.has(i.order_id)&&omDateMatch(i.issued_at));
  const sums=new Map();
  const rows=invoices.map(i=>{
    const cur=i.currency||'TND', t=Math.round(Number(i.total_amount)*1000), p=Math.round(Number(dashboardData.balances.find(b=>b.invoice_id===i.id)?.paid_amount||0)*1000);
    const a=sums.get(cur)||[0,0,0]; a[0]+=t;a[1]+=p;a[2]+=Math.max(0,t-p);sums.set(cur,a);
    return `<tr><td>${E(i.invoice_number)}</td><td>${E(date(i.issued_at))}</td><td>${E(money(t/1000,cur))}</td><td>${E(money(p/1000,cur))}</td><td>${E(money(Math.max(0,t-p)/1000,cur))}</td></tr>`;
  }).join('');
  const w=window.open('','_blank');if(!w)throw Error('Autorisez les fenêtres / اسمح بالنوافذ');w.opener=null;
  w.document.write(`<!doctype html><html lang="fr"><meta charset="utf-8"><title>Relevé client</title><style>body{font:15px Arial,Tahoma,sans-serif;padding:24px;color:#222}h1{background:#171717;color:#d4b46c;padding:20px}table{width:100%;border-collapse:collapse}td,th{padding:10px;border-bottom:1px solid #ccc;text-align:left}th{background:#eee}@page{size:A4;margin:12mm}@media print{button{display:none}body{padding:0}tr{break-inside:avoid}}</style><h1>OM EZZIN COFFEE</h1><h2>Relevé client / كشف حساب الحريف</h2><p>${E(c.full_name)} · ${E(c.company_name||'')}</p><p>${E(omFrom||'Toutes dates')} — ${E(omTo||'Toutes dates')}</p><p>Factures de la période, paiements cumulés actuels / فواتير الفترة والدفوعات الحالية</p><table><thead><tr><th>Facture / فاتورة</th><th>Date / تاريخ</th><th>Total / المجموع</th><th>Payé / المدفوع</th><th>Reste / الباقي</th></tr></thead><tbody>${rows}</tbody></table>${Array.from(sums,([cur,a])=>`<p>Total / المجموع: ${E(money(a[0]/1000,cur))} · Payé / المدفوع: ${E(money(a[1]/1000,cur))} · Reste / الباقي: ${E(money(a[2]/1000,cur))}</p>`).join('')}<button onclick="window.print()">Imprimer / PDF / طباعة</button></html>`);w.document.close();
}

function printInvoice(invoice){

  const order=dashboardData.orders.find(
    o=>o.id===invoice.order_id
  );

  const customer=dashboardData.customers.find(
    c=>c.id===order?.customer_id
  );

  const balance=dashboardData.balances.find(
    b=>b.invoice_id===invoice.id
  );

  const currency=invoice.currency||'TND';

  const total=Number(invoice.total_amount||0);
  const paid=Number(balance?.paid_amount||0);
  const remaining=Math.max(0,total-paid);

  const popup=window.open(
    '',
    '_blank',
    'width=950,height=850'
  );

  if(!popup){
    throw Error(
      'Autorisez les fenêtres pop-up / اسمح بالنوافذ المنبثقة'
    );
  }

  popup.opener=null;

  popup.document.open();

  popup.document.write(`
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">

<title>Facture ${E(invoice.invoice_number)}</title>

<style>

@page{
  size:A4;
  margin:18mm;
}

*{
  box-sizing:border-box;
}

body{
  font-family:Arial,Tahoma,sans-serif;
  color:#171717;
  background:#fff;
  margin:0;
  padding:25px;
  font-size:14px;
}

.header{
  background:#101010;
  color:#d4b46c;
  padding:35px;
  text-align:center;
  border-bottom:5px solid #d4b46c;
}

.brand{
  font-size:29px;
  font-weight:bold;
  letter-spacing:4px;
}

.subtitle{
  margin-top:12px;
  color:#fff;
  font-size:13px;
}

h1{
  color:#806b3b;
  font-size:25px;
  margin:30px 0;
}

h2{
  color:#806b3b;
  font-size:17px;
  border-bottom:1px solid #d4b46c;
  padding-bottom:10px;
}

.info{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:20px;
  margin:25px 0;
}

.box{
  border:1px solid #ddd;
  border-radius:8px;
  padding:18px;
  overflow-wrap:anywhere;
}

p{
  line-height:1.7;
  margin:7px 0;
}

table{
  width:100%;
  border-collapse:collapse;
  margin:30px 0;
}

th{
  background:#171717;
  color:#d4b46c;
  padding:15px;
  text-align:left;
}

td{
  border-bottom:1px solid #ddd;
  padding:15px;
  overflow-wrap:anywhere;
}

.total{
  width:100%;
  max-width:420px;
  margin-left:auto;
  border:1px solid #d4b46c;
  padding:20px;
  border-radius:8px;
}

.total-row{
  display:flex;
  justify-content:space-between;
  gap:15px;
  padding:12px 0;
  border-bottom:1px solid #ddd;
}

.paid{
  color:#16723b;
  font-weight:bold;
}

.remaining{
  color:#a51d24;
  font-weight:bold;
}

.footer{
  margin-top:50px;
  padding-top:20px;
  text-align:center;
  border-top:2px solid #d4b46c;
  color:#806b3b;
}

.print-button{
  background:#d4b46c;
  color:#111;
  border:0;
  padding:15px 25px;
  border-radius:8px;
  font-size:16px;
  font-weight:bold;
  cursor:pointer;
  margin:25px 0;
}

[lang="ar"]{
  font-family:Tahoma,Arial,sans-serif;
  direction:rtl;
  unicode-bidi:isolate;
}

@media print{

  body{
    padding:0;
  }

  .print-button{
    display:none;
  }

  .header,
  th{
    print-color-adjust:exact;
    -webkit-print-color-adjust:exact;
  }

  .box,
  .total{
    break-inside:avoid;
  }
}

</style>
</head>

<body>

<div class="header">

  <div class="brand">
    OM EZZIN COFFEE
  </div>

  <div class="subtitle">
    TUNISIE · تونس
  </div>

</div>

<h1>
  Facture / فاتورة
  N° ${E(invoice.invoice_number)}
</h1>

<div class="info">

  <div class="box">

    <h2>Client / الحريف</h2>

    <p>
      <strong>${E(customer?.full_name||'—')}</strong>
    </p>

    <p>${E(customer?.company_name||'')}</p>

    <p>${E(customer?.address||'')}</p>

    <p>${E(customer?.phone||'')}</p>

    <p>${E(customer?.email||'')}</p>

  </div>

  <div class="box">

    <h2>Informations / المعلومات</h2>

    <p>
      Date / التاريخ :
      ${E(date(invoice.issued_at))}
    </p>

    <p>
      Commande / الطلب :
      #${E(order?.order_number??'—')}
    </p>

    <p>
      Échéance / تاريخ الاستحقاق :
      ${E(invoice.due_date||'—')}
    </p>

    <p>
      Devise / العملة :
      ${E(currency)}
    </p>

  </div>

</div>

<table>

  <thead>
    <tr>
      <th>Description / التفاصيل</th>
      <th>Montant / المبلغ</th>
    </tr>
  </thead>

  <tbody>
    <tr>
      <td>${E(order?.description||'—')}</td>
      <td>${E(money(total,currency))}</td>
    </tr>
  </tbody>

</table>

<div class="total">

  <div class="total-row">

    <strong>Total / المجموع</strong>

    <strong>${E(money(total,currency))}</strong>

  </div>

  <div class="total-row">

    <span>Payé / المدفوع</span>

    <span class="paid">
      ${E(money(paid,currency))}
    </span>

  </div>

  <div class="total-row">

    <span>Reste / المتبقي</span>

    <span class="${remaining>0?'remaining':'paid'}">
      ${E(money(remaining,currency))}
    </span>

  </div>

  <p>

    ${
      remaining<=0
      ?'PAYÉE / مدفوعة'
      :paid>0
      ?'PARTIELLEMENT PAYÉE / مدفوعة جزئيا'
      :'IMPAYÉE / غير مدفوعة'
    }

  </p>

</div>

<div class="footer">

  <p>
    Merci pour votre confiance
    / شكرا على ثقتكم
  </p>

  <strong>OM EZZIN COFFEE</strong>

</div>

<button
  class="print-button"
  onclick="window.print()">

  Imprimer / Enregistrer PDF / طباعة

</button>

</body>
</html>
  `);

  popup.document.close();
}

/* =====================================
   EXPORT EXCEL / CSV
===================================== */

function csvCell(value){

  let text=String(value??'');

  if(/^[\s\uFEFF]*[=+\-@]/.test(text)){
    text="'"+text;
  }

  return '"'+text.replace(/"/g,'""')+'"';
}

function csvMoney(value){

  const n=Number(value||0);

  return Number.isFinite(n)
    ?n.toFixed(3).replace('.',',')
    :'';
}

function exportDashboard(){

  if(!admin){
    throw Error(
      'Accès interdit / الدخول ممنوع'
    );
  }

  const {
    customers,
    orders,
    invoices,
    balances,
    payments,
    reversals,
    requests
  }=omFilteredData();

  let rows=[];
  let filename='';

  if(dashTab==='requests'){

    filename='Demandes';

    rows.push([
      'Identifiant',
      'Client',
      'Téléphone',
      'Email',
      'Adresse',
      'Livraison',
      'Description',
      'Quantité',
      'Statut',
      'Date'
    ]);

    for(const r of requests){

      rows.push([
        r.id,
        r.full_name,
        r.phone,
        r.email,
        r.address,
        r.delivery_method,
        r.description,
        r.quantity,
        dashboardStates[r.status]?.[0]||r.status,
        date(r.created_at)
      ]);
    }

  }else if(dashTab==='orders'){

    filename='Commandes';

    rows.push([
      'Commande',
      'Client',
      'Description',
      'Montant',
      'Devise',
      'Statut',
      'Livraison',
      'Adresse',
      'Date',
      'Date de clôture'
    ]);

    for(const o of orders){

      const c=customers.find(
        c=>c.id===o.customer_id
      );

      rows.push([
        o.order_number,
        c?.full_name,
        o.description,
        csvMoney(o.total_amount),
        o.currency,
        dashboardStates[o.status]?.[0]||o.status,
        o.delivery_method,
        o.delivery_address,
        date(o.created_at),
        date(o.completed_at)
      ]);
    }

  }else if(dashTab==='invoices'){

    filename='Factures';

    rows.push([
      'Facture',
      'Commande',
      'Client',
      'Total',
      'Payé',
      'Reste',
      'Devise',
      'Statut',
      'Date',
      'Échéance'
    ]);

    for(const i of invoices){

      const o=orders.find(
        o=>o.id===i.order_id
      );

      const c=customers.find(
        c=>c.id===o?.customer_id
      );

      const b=balances.find(
        b=>b.invoice_id===i.id
      );

      const total=Number(i.total_amount||0);
      const paid=Number(b?.paid_amount||0);
      const remaining=Math.max(0,total-paid);

      rows.push([
        i.invoice_number,
        o?.order_number,
        c?.full_name,
        csvMoney(total),
        csvMoney(paid),
        csvMoney(remaining),
        i.currency,
        remaining<=0
          ?'Payée'
          :paid>0
          ?'Partiellement payée'
          :'Impayée',
        date(i.issued_at),
        i.due_date
      ]);
    }

  }else if(dashTab==='payments'){

    filename='Paiements';

    rows.push([
      'Facture',
      'Montant',
      'Devise',
      'Mode de paiement',
      'Date',
      'Statut',
      'Note',
      'Motif annulation'
    ]);

    for(const p of payments){

      const i=invoices.find(
        i=>i.id===p.invoice_id
      );

      const r=reversals.find(
        r=>r.payment_id===p.id
      );

      rows.push([
        i?.invoice_number,
        csvMoney(p.amount),
        p.currency,
        p.payment_method,
        date(p.created_at),
        r?'Annulé':'Enregistré',
        p.note,
        r?.reason
      ]);
    }

  }else if(dashTab==='customers'){

    filename='Clients';

    rows.push([
      'Nom',
      'Entreprise',
      'Type de client',
      'Téléphone',
      'Email',
      'Adresse'
    ]);

    for(const c of customers){

      rows.push([
        c.full_name,
        c.company_name,
        c.customer_type,
        c.phone,
        c.email,
        c.address
      ]);
    }
  }

  if(!rows.length){
    throw Error(
      'Aucune donnée / لا توجد بيانات'
    );
  }

  const csv='\uFEFF'+rows
    .map(row=>row.map(csvCell).join(';'))
    .join('\r\n');

  const blob=new Blob(
    [csv],
    {
      type:'text/csv;charset=utf-8;'
    }
  );

  const url=URL.createObjectURL(blob);

  const link=document.createElement('a');

  const today=new Date()
    .toISOString()
    .slice(0,10);

  link.href=url;

  link.download=
    'OM_EZZIN_COFFEE_'+
    filename+'_'
    +today+'.csv';

  document.body.appendChild(link);

  link.click();

  link.remove();

  setTimeout(()=>{
    URL.revokeObjectURL(url);
  },1000);
}
   /* =====================================
   ACTUALISATION DES DONNÉES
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

  dashboardData={
    customers:[],
    orders:[],
    invoices:[],
    balances:[],
    payments:[],
    reversals:[],
    requests:[]
  };

  if(!user){

    clearShopProfile();

    dashTab='requests';
    dashFilter='all';
    dashSearch='';
    omFrom=omTo='';

    return;
  }

  const accountId=user.id;

  msg(
    'Chargement des données... / جاري تحميل البيانات'
  );

  const [
    customers,
    orders,
    invoices,
    balances,
    payments,
    reversals,
    requests
  ]=await Promise.all([

    fetchAll('customers'),

    fetchAll('orders'),

    fetchAll('invoices'),

    fetchAll('payment_totals'),

    fetchAll('payments'),

    fetchAll('payment_reversals'),

    fetchAll('online_order_requests')

  ]);

  const currentSession=check(
    await db.auth.getSession()
  ).session;

  if(currentSession?.user?.id!==accountId){
    return;
  }

  let visibleCustomers=customers;
  let visibleOrders=orders;
  let visibleInvoices=invoices;
  let visibleBalances=balances;
  let visiblePayments=payments;
  let visibleReversals=reversals;
  let visibleRequests=requests;

  if(!admin){

    visibleCustomers=customers.filter(
      c=>c.user_id===accountId
    );

    const customerIds=new Set(
      visibleCustomers.map(c=>c.id)
    );

    visibleOrders=orders.filter(
      o=>customerIds.has(o.customer_id)
    );

    const orderIds=new Set(
      visibleOrders.map(o=>o.id)
    );

    visibleInvoices=invoices.filter(
      i=>orderIds.has(i.order_id)
    );

    const invoiceIds=new Set(
      visibleInvoices.map(i=>i.id)
    );

    visibleBalances=balances.filter(
      b=>invoiceIds.has(b.invoice_id)
    );

    visiblePayments=payments.filter(
      p=>invoiceIds.has(p.invoice_id)
    );

    const paymentIds=new Set(
      visiblePayments.map(p=>p.id)
    );

    visibleReversals=reversals.filter(
      r=>paymentIds.has(r.payment_id)
    );

    visibleRequests=requests.filter(
      r=>r.user_id===accountId
    );

    if(['customers','archive'].includes(dashTab)){
      dashTab='requests';
      dashFilter='all';
      dashSearch='';
    }
  }

  const newestFirst=(a,b)=>{

    const first=new Date(
      a.created_at||a.issued_at||0
    ).getTime();

    const second=new Date(
      b.created_at||b.issued_at||0
    ).getTime();

    return second-first;
  };

  dashboardData={

    customers:visibleCustomers,

    orders:visibleOrders.sort(newestFirst),

    invoices:visibleInvoices.sort(newestFirst),

    balances:visibleBalances,

    payments:visiblePayments.sort(newestFirst),

    reversals:visibleReversals,

    requests:visibleRequests.sort(newestFirst)

  };

  if(admin){

    fillAdminFields();

  }else{

    try{

      await loadMyProfile();

    }catch(e){

      myProfile=null;

      shopNotice(
        'Profil indisponible / الملف الشخصي غير متاح'
      );
    }
  }

  const finalSession=check(
    await db.auth.getSession()
  ).session;

  if(finalSession?.user?.id!==accountId){
    return;
  }

  el('cloudRows').innerHTML='';

  if(!admin){
    renderMyProfile();
  }

  renderDashboard();

  msg('');
}

/* =====================================
   LISTES ADMINISTRATIVES
===================================== */

function fillAdminFields(){

  if(!admin)return;

  const {
    customers,
    orders,
    invoices,
    balances,
    payments,
    reversals
  }=dashboardData;

  function setOptions(id,options){

    const field=el(id);

    if(!field)return;

    const previous=field.value;

    field.innerHTML=options;

    if(
      Array.from(field.options).some(
        option=>option.value===previous
      )
    ){
      field.value=previous;
    }
  }

  setOptions(
    'cloudCustomers',

    `<option value="">
      Choisir un client / اختر الحريف
    </option>`+

    customers.map(c=>`

      <option value="${E(c.id)}">

        ${E(c.full_name)}

        ${
          c.company_name
          ?' — '+E(c.company_name)
          :''
        }

      </option>

    `).join('')
  );

  setOptions(
    'cloudOrders',

    `<option value="">
      Choisir une commande / اختر الطلب
    </option>`+

    orders

      .filter(o=>

        o.status!=='cancelled'&&

        !invoices.some(
          i=>i.order_id===o.id
        )
      )

      .map(o=>`

        <option value="${E(o.id)}">

          #${E(o.order_number)}

          — ${E(money(
            o.total_amount,
            o.currency||'TND'
          ))}

        </option>

      `).join('')
  );

  setOptions(
    'cloudInvoices',

    `<option value="">
      Choisir une facture / اختر الفاتورة
    </option>`+

    invoices

      .filter(i=>

        dashPaymentStatus(i)!=='paid'
      )

      .map(i=>{

        const balance=balances.find(
          b=>b.invoice_id===i.id
        );

        const remaining=Math.max(

          0,

          Number(i.total_amount||0)-

          Number(balance?.paid_amount||0)
        );

        return `

          <option value="${E(i.id)}">

            #${E(i.invoice_number)}

            — Reste / المتبقي :

            ${E(money(
              remaining,
              i.currency||'TND'
            ))}

          </option>

        `;
      }).join('')
  );

  setOptions(
    'cloudPayments',

    `<option value="">
      Choisir un paiement / اختر الدفعة
    </option>`+

    payments

      .filter(p=>

        !reversals.some(
          r=>r.payment_id===p.id
        )
      )

      .map(p=>{

        const invoice=invoices.find(
          i=>i.id===p.invoice_id
        );

        return `

          <option value="${E(p.id)}">

            #${E(
              invoice?.invoice_number??'—'
            )}

            — ${E(money(
              p.amount,
              p.currency||'TND'
            ))}

            — ${E(date(p.created_at))}

          </option>

        `;
      }).join('')
  );
}
   /* =====================================
   COMMANDES EN LIGNE
===================================== */

const submit=form.querySelector('button[type="submit"]')
  ||form.querySelector('button');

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

if(window.turnstile){

  mountCaptcha();

}else{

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
}

const qtyField=el('qty');
if(qtyField){
  qtyField.min='1';
  qtyField.max='10000';
  qtyField.step='1';
  const priceBox=document.createElement('div');
  priceBox.setAttribute('role','status');
  priceBox.style.cssText='white-space:pre-line;background:#151515;color:#e7d4ac;border:1px solid #806b3b;border-radius:10px;padding:14px;margin:12px 0;line-height:1.7';
  qtyField.insertAdjacentElement('afterend',priceBox);
  const updatePrice=()=>{
    const p=orderPrice(qtyField.value);
    priceBox.textContent=p?priceDetails(p):'Quantité entière de 1 à 10000 kg / كمية صحيحة من 1 إلى 10000 كغ';
  };
  qtyField.addEventListener('input',updatePrice);
  form.addEventListener('reset',()=>setTimeout(updatePrice,0));
  updatePrice();
}

form.onsubmit=async e=>{

  e.preventDefault();

  if(sending)return;

  sending=true;

  submit.disabled=true;

  try{

    const session=check(
      await db.auth.getSession()
    ).session;

    if(!session){

      report(
        'Connectez-vous avant de commander',
        'سجل الدخول قبل تقديم الطلب'
      );

      return;
    }

    await loadMyProfile();

    if(!myProfile){

      throw Error(
        'Profil client indisponible / الملف الشخصي غير متاح'
      );
    }

    if(!completeProfile(myProfile)){

      const profile={

        full_name:val('customer'),

        phone:val('phone'),

        address:val('address'),

        company_name:myProfile.company_name||'',

        customer_type:val('type')
      };

      await saveProfile(profile);

      await loadMyProfile();
    }

    if(!completeProfile(myProfile)){

      throw Error(
        'Profil incomplet / الملف الشخصي غير مكتمل'
      );
    }

    const quantity=Number(val('qty'));

    if(
      !Number.isInteger(quantity)||
      quantity<1||
      quantity>10000
    ){

      throw Error(
        'Quantité invalide / كمية غير صالحة'
      );
    }

    const delivery=val('handover');

    if(!['pickup','delivery'].includes(delivery)){

      throw Error(
        'Choisissez le mode de livraison / اختر طريقة التسليم'
      );
    }

    if(delivery==='delivery'&&!myProfile.address){

      throw Error(
        'Adresse obligatoire / العنوان إجباري'
      );
    }

    const token=

      widget===null||!window.turnstile

      ?''

      :turnstile.getResponse(widget);

    if(!token){

      report(
        'Veuillez terminer la vérification',
        'يرجى إكمال التحقق'
      );

      return;
    }

    const currentSession=check(
      await db.auth.getSession()
    ).session;

    if(
      !currentSession||
      currentSession.user.id!==session.user.id
    ){

      throw Error(
        'Session expirée / انتهت صلاحية الجلسة'
      );
    }

    const response=await fetch(

      URL_DB+'/functions/v1/submit-order',

      {

        method:'POST',

        headers:{

          'Content-Type':'application/json',

          'apikey':KEY,

          'Authorization':
            'Bearer '+currentSession.access_token
        },

        body:JSON.stringify({

          full_name:myProfile.full_name,

          phone:myProfile.phone,

          email:currentSession.user.email,

          delivery_method:delivery,

          address:myProfile.address,

          description:
            'OM EZZIN INTENSE · 1 kg · '+
            myProfile.customer_type,

          quantity:quantity,

          turnstile_token:token
        })
      }
    );

    const result=await response.json();

    if(
      response.status!==201||
      result.success!==true
    ){

      throw Error(
        'HTTP '+response.status
      );
    }

    form.reset();

    fillShopProfile();

    el('address').required=
      el('handover').value==='delivery';

    el('qty').dispatchEvent(
      new Event('input',{bubbles:true})
    );

    report(

      'Commande reçue. En attente de confirmation.',

      'تم استلام طلبك، في انتظار التأكيد'
    );

  }catch(e){

    report(

      'Envoi non confirmé. Contactez-nous avant de réessayer. '+e.message,

      'لم يتم تأكيد الإرسال. اتصل بنا قبل إعادة المحاولة'
    );

  }finally{

    sending=false;

    submit.disabled=false;

    if(widget!==null&&window.turnstile){

      turnstile.reset(widget);
    }
  }
};

/* =====================================
   NAVIGATION
===================================== */

const oldShow=window.show;

window.show=function(id){

  if(typeof oldShow==='function'){

    oldShow(
      id==='account'||id==='admin'
        ?'account'
        :id
    );
  }

  el('account').hidden=true;

  el('admin').hidden=true;

  root.hidden=![
    'account',
    'admin'
  ].includes(id);

  if(!root.hidden){

    run(async()=>{

      await refresh();
    });
  }

  if(id==='shop'){

    loadMyProfile().catch(()=>{

      shopNotice(

        'Profil indisponible / الملف الشخصي غير متاح'
      );
    });
  }
};

/* =====================================
   AUTHENTIFICATION
===================================== */

db.auth.onAuthStateChange(event=>{

  if(event==='PASSWORD_RECOVERY'){

    recovery=true;

    setTimeout(openReset,0);
  }

  if(event==='SIGNED_OUT'){

    setTimeout(()=>{

      user=null;

      admin=false;

      recovery=false;

      clearShopProfile();

      dashboardData={

        customers:[],

        orders:[],

        invoices:[],

        balances:[],

        payments:[],

        reversals:[],

        requests:[]
      };

      el('cloudRows').innerHTML='';

      el('cloudLogin').hidden=false;

      el('cloudData').hidden=true;

      el('cloudAdmin').hidden=true;

      el('cloudLogout').hidden=true;

      el('cloudChangePassword').hidden=true;

      el('cloudReset').hidden=true;

    },0);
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

    }else{

      clearShopProfile();
    }

  }catch(e){

    msg(

      'Erreur / خطأ : '+e.message
    );
  }

})();

/* =====================================
   OM EZZIN COFFEE
   FIN DU CODE
===================================== */

})();
