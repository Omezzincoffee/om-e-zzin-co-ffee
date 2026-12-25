(()=>{
'use strict';

const el=id=>document.getElementById(id);
const msg=(s,success=false)=>{
  const m=el('cloudMessage');
  m.textContent=s;
  m.classList.toggle('om-registration-success',success);
};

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
    day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',numberingSystem:'latn',
    timeZone:'Africa/Tunis'
  }).format(d);
}
   /* =====================================
   DESIGN
===================================== */

const style=document.createElement('style');

style.textContent=`
#cloudMessage.om-registration-success{
  color:#86efac!important;
  background:#163b26;
  border:1px solid #47845b;
  border-radius:10px;
  padding:16px;
  font-weight:bold;
}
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
  background:#10293c;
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
  background:#0b2031;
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

      meta('Matricule fiscal','المعرف الجبائي','1839957 N/N/C/000')+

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

let basePrice=34500;
function applyPrice(millimes){
  basePrice=millimes;
  price=millimes/1000;
  render();
  el('qty').dispatchEvent(new Event('input',{bubbles:true}));
}
async function loadPrice(){
  const {data,error}=await db.from('shop_settings').select('price_millimes').eq('id',1).maybeSingle();
  if(!error&&data)applyPrice(data.price_millimes);
}
function orderPrice(quantity){
  const q=Number(quantity);
  if(!Number.isInteger(q)||q<1||q>10000)return null;
  const unit=q>=51?Math.round(basePrice*0.9):basePrice;
  return {q,unit:unit/1000,total:q*unit/1000,
    discount:q>=51?10:0,saving:q*(basePrice-unit)/1000};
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
    d.style.cssText='background:#10293c;color:#fff;border:1px solid #d4b46c;border-radius:18px;padding:24px;width:min(440px,90vw);max-height:85vh;overflow:auto;box-sizing:border-box;font:16px Arial,sans-serif;box-shadow:0 0 0 100vmax #0009';
    const row=(fr,ar,value)=>`<div style="padding:12px 0;border-bottom:1px solid #403728;display:flex;justify-content:space-between;gap:12px;align-items:center"><div><div lang="fr">${E(fr)}</div><div lang="ar" dir="rtl" style="color:#ccc;text-align:left">${E(ar)}</div></div><strong style="color:#d4b46c;text-align:right">${E(value)}</strong></div>`;
    d.innerHTML=`<div style="color:#d4b46c;letter-spacing:3px;font-size:12px">OM EZZIN COFFEE</div>
      <h2 id="omConfirmTitle" style="font-size:22px;color:#d4b46c">Confirmer la commande<br><span lang="ar" dir="rtl">تأكيد الطلب</span></h2>
      ${row('Quantité','الكمية',p.q+' kg')}
      ${row('Prix/kg','سعر الكيلو',money(p.unit))}
      ${row('Remise','التخفيض',p.discount+' % ('+money(p.saving)+')')}
      ${row('Livraison','التوصيل','Gratuite / مجاني')}
      ${row('Total','المجموع',money(p.total))}
      <p>Créer la facture ?<br><span lang="ar" dir="rtl">إنشاء الفاتورة؟</span></p>
      <div style="display:flex;flex-wrap:wrap;gap:10px"><button type="button" data-cancel autofocus style="flex:1;padding:12px;border:1px solid #d4b46c;border-radius:8px;background:#17364c;color:white;cursor:pointer">Annuler<br>إلغاء</button><button type="button" data-confirm style="flex:1;padding:12px;border:0;border-radius:8px;background:#d4b46c;color:#111;font-weight:bold;cursor:pointer">Confirmer<br>تأكيد</button></div>`;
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
    d.style.cssText='background:#10293c;color:#fff;border:1px solid #d4b46c;border-radius:18px;padding:24px;width:min(440px,90vw);box-sizing:border-box;font:16px Arial,sans-serif;box-shadow:0 0 0 100vmax #0009';
    d.innerHTML=`<div style="color:#d4b46c;letter-spacing:3px;font-size:12px">OM EZZIN COFFEE</div>
      <h2 id="omRejectTitle" style="color:#d4b46c">Refuser la demande<br><span lang="ar" dir="rtl">رفض الطلب</span></h2>
      <p>Voulez-vous vraiment refuser cette demande ?<br><span lang="ar" dir="rtl">هل تريد حقًا رفض هذا الطلب؟</span></p>
      <div style="display:flex;flex-wrap:wrap;gap:10px"><button type="button" data-cancel autofocus style="flex:1;padding:12px;border:1px solid #d4b46c;border-radius:8px;background:#17364c;color:white;cursor:pointer">Annuler<br>إلغاء</button><button type="button" data-confirm style="flex:1;padding:12px;border:0;border-radius:8px;background:#d4b46c;color:#111;font-weight:bold;cursor:pointer">Refuser<br>رفض</button></div>`;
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
      d.style.cssText='background:#10293c;color:white;border:1px solid #d4b46c;border-radius:16px;padding:24px;width:440px;max-width:90vw;max-height:85vh;overflow:auto;box-sizing:border-box';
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
      <button type="button" data-cancel style="width:100%;padding:12px;margin-top:10px;background:#23445a;color:white;border:0;border-radius:8px">Annuler / إلغاء</button>`;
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
        '✓ Compte créé avec succès / تم إنشاء الحساب بنجاح',true
      );

    }else{

      msg(
        '✓ Demande d’inscription reçue. Confirmez votre adresse e-mail / تم استلام طلب التسجيل. يرجى تأكيد بريدك الإلكتروني',true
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
  background:#0b2031;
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
  background:linear-gradient(145deg,#17364c,#10293c);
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
  background:#10293c;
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
  background:#10293c;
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

function omPrintDay(v){return v ? v.split('-').reverse().join('/') : '—';}
function omInvoiceRef(v){const n=String(v??'').trim();return n ? (/^\d+$/.test(n)?n.padStart(6,'0'):n) : '—';}
function omRefDigest(value){
  let a=2166136261,b=0x9e3779b9;
  for(let i=0;i<value.length;i++){const k=value.charCodeAt(i);a=Math.imul(a^k,16777619);b=Math.imul(b^k,2246822519);}
  return ((a>>>0).toString(36).padStart(7,'0')+(b>>>0).toString(36).padStart(7,'0')).toUpperCase();
}
function printCustomerStatement(c){
  if(omFrom&&omTo&&omFrom>omTo)throw Error('Période invalide / الفترة غير صالحة');
  const ref='REL-'+String(c?.id??'')+'-'+(omFrom||'DEBUT')+'-'+(omTo||'FIN');
  const shortRef='REL-'+(omFrom||omTo||'ALL').slice(0,7)+'-'+omRefDigest(ref);
  if(!admin||!c)throw Error('Accès interdit / الدخول ممنوع');
  const orders=new Map(dashboardData.orders.filter(o=>o.customer_id===c.id).map(o=>[o.id,o]));
  const invoices=dashboardData.invoices.filter(i=>orders.has(i.order_id)&&omDateMatch(i.issued_at));
  const sums=new Map(); let kg=0, missing=0; const seen=new Set();
  const rows=invoices.map(i=>{
    const o=orders.get(i.order_id), r=dashboardData.requests.find(r=>r.id===o.online_request_id);
    const q=Number(r?.quantity), known=Number.isFinite(q)&&q>0;
    const cur=i.currency||'TND', t=Math.round(Number(i.total_amount)*1000);
    const raw=dashboardData.balances.find(b=>b.invoice_id===i.id)?.paid_amount;
    const paid=raw!=null&&Number.isFinite(Number(raw))?Math.round(Number(raw)*1000):null;
    const rest=paid===null?null:Math.max(0,t-paid);
    const a=sums.get(cur)||{t:0,p:0,r:0,unknown:0}; a.t+=t;if(paid===null)a.unknown++;else{a.p+=paid;a.r+=rest;}sums.set(cur,a);
    if(!seen.has(o.id)){seen.add(o.id);if(known)kg+=q;else missing++;}
    const unit=known?t/1000/q:null;
    const discount=r?.discount_percent??r?.discount_percentage??null;
    const cell=v=>`<td>${E(v??'—')}</td>`;
    return `<tr>${cell(omInvoiceRef(i.invoice_number))}${cell(date(i.issued_at))}${cell(r?.description||o.description)}${cell(known?q:'—')}${cell(money(unit,cur))}${cell(discount==null?'—':discount+' %')}${cell(money(t/1000,cur))}${cell(money(paid===null?null:paid/1000,cur))}${cell(money(rest===null?null:rest/1000,cur))}</tr>`;
  }).join('');
  const totals=Array.from(sums,([cur,a])=>`<section class="totals"><div>Total / المجموع <strong>${E(money(a.t/1000,cur))}</strong></div><div>Payé / المدفوع <strong>${E(a.unknown?'—':money(a.p/1000,cur))}</strong></div><div>Reste / الباقي <strong>${E(a.unknown?'—':money(a.r/1000,cur))}</strong></div></section>`).join('');
  const w=window.open('','_blank');if(!w)throw Error('Autorisez les fenêtres / اسمح بالنوافذ');w.opener=null;
  w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Relevé client ${E(shortRef)}</title><style>@page{size:A4;margin:12mm}*{box-sizing:border-box}body{font:13px Arial,Tahoma,sans-serif;color:#222;margin:0;padding:18px}header{display:flex;align-items:center;gap:18px;border-bottom:2px solid #a58a4b;padding-bottom:12px}header img{width:90px;height:auto}h1{color:#806b3b;font-size:22px;margin:0}h2{font-size:18px}p{margin:5px 0;overflow-wrap:anywhere}.details{border-bottom:1px solid #a58a4b;padding-bottom:12px;margin-bottom:14px}table{width:100%;border-collapse:collapse;font-size:11px;table-layout:fixed}th,td{padding:6px 3px;border-bottom:1px solid #ccc;text-align:left;overflow-wrap:anywhere}th{color:#806b3b;border-bottom:2px solid #a58a4b}th:nth-child(3){width:22%}thead{display:table-header-group}tr,.totals{break-inside:avoid}.totals{display:flex;gap:12px;border-top:2px solid #a58a4b;margin-top:16px;padding-top:10px}.totals div{flex:1}.totals strong{display:block;font-size:15px;margin-top:5px}button{margin-top:18px;padding:10px}@media print{button{display:none}body{padding:0}}</style></head><body><header><img src="data:image/webp;base64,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" alt="OM EZZIN COFFEE"><div><h1>OM EZZIN COFFEE</h1><p>TUNISIE / تونس</p></div></header><h2>Relevé client / كشف حساب الحريف</h2><p><strong>Référence / مرجع : <bdi dir="ltr">${E(shortRef)}</bdi></strong></p><div class="details"><p>Client / الحريف : ${E(c.full_name||'—')}</p><p>Entreprise / الشركة : ${E(c.company_name||'—')}</p><p>Adresse / العنوان : ${E(c.address||'—')}</p><p>Téléphone / الهاتف : ${E(c.phone||'—')}</p><p>E-mail / البريد الإلكتروني : ${E(c.email||'—')}</p><p>Période / الفترة : <bdi dir="ltr">${E(omPrintDay(omFrom))} → ${E(omPrintDay(omTo))}</bdi></p></div><p>Factures de la période, paiements cumulés actuels / فواتير الفترة والدفوعات الحالية</p><table><thead><tr><th>Facture / فاتورة</th><th>Date / تاريخ</th><th>Café / القهوة</th><th>kg / كغ</th><th>Prix net/kg / سعر الكغ</th><th>Remise / تخفيض</th><th>Total / المجموع</th><th>Payé / المدفوع</th><th>Reste / الباقي</th></tr></thead><tbody>${rows||'<tr><td colspan="9">Aucune facture / لا توجد فواتير</td></tr>'}</tbody></table><p><strong>Quantité connue / الكمية المعروفة : ${E(kg)} kg</strong>${missing?' · Quantités manquantes / كميات غير متوفرة : '+missing:''}</p>${totals}<p>— : donnée indisponible / بيانات غير متوفرة. Prix net/kg = total facturé ÷ quantité connue / السعر الصافي = المبلغ ÷ الكمية.</p><button onclick="window.print()">Imprimer / PDF / طباعة</button></body></html>`);w.document.close();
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

<title>Facture ${E(omInvoiceRef(invoice.invoice_number))}</title>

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
  background:#fff;
  color:#806b3b;
  padding:12px 8px;
  text-align:center;
  border-bottom:1px solid #d4b46c;
}

.brand{
  font-size:22px;
  font-weight:bold;
  letter-spacing:2px;
}

.subtitle{
  margin-top:5px;
  color:#555;
  font-size:13px;
}

@media(max-width:600px){
  .info{grid-template-columns:minmax(0,1fr)!important;}
  body{padding:12px;}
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

<div class="header"><img src="data:image/webp;base64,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" alt="OM EZZIN COFFEE" style="display:block;width:82px;height:auto;margin:0 auto 6px">

  <div class="brand">
    OM EZZIN COFFEE
  </div>

  <div class="subtitle">
    TUNISIE · تونس
  </div>
  <p>Matricule fiscal / المعرف الجبائي : <bdi dir="ltr">1839957 N/N/C/000</bdi></p>

</div>

<h1>
  Facture / فاتورة
  <bdi dir="ltr">N° ${E(omInvoiceRef(invoice.invoice_number))}</bdi>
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

function priceBox(){
  let box=el('priceBox');
  if(!admin){if(box)box.remove();return;}
  if(!box){
    box=document.createElement('div');
    box.id='priceBox';
    box.className='panel';
    box.innerHTML='<label for="newPrice">Prix par kg (TND) / سعر الكيلو</label><input id="newPrice" type="number" min="1" step="0.001"> <button type="button">Enregistrer / حفظ</button><p role="status"></p>';
    el('cloudAdmin').before(box);
    box.querySelector('button').onclick=async()=>{
      const status=box.querySelector('p');
      const value=Math.round(Number(el('newPrice').value)*1000);
      if(!(value>=1000&&value<=1000000)){status.textContent='Prix invalide / سعر غير صالح';return;}
      if(!confirm('Nouveau prix : '+(value/1000).toFixed(3)+' TND / kg ?'))return;
      const {error}=await db.from('shop_settings').update({price_millimes:value}).eq('id',1).select('id').single();
      if(!error)applyPrice(value);
      status.textContent=error?'Erreur : prix non enregistré / لم يتم الحفظ':'Prix enregistré / تم الحفظ';
    };
  }
  el('newPrice').value=(basePrice/1000).toFixed(3);
}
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
  await loadPrice();
  priceBox();
  document.body.classList.toggle('is-admin',admin);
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
  priceBox.style.cssText='white-space:pre-line;background:#10293c;color:#e7d4ac;border:1px solid #806b3b;border-radius:10px;padding:14px;margin:12px 0;line-height:1.7';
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
      document.body.classList.remove('is-admin');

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

loadPrice().catch(()=>{});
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
