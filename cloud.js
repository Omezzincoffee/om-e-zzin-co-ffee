/* =========================================
   OM EZZIN COFFEE
   DASHBOARD PROFESSIONNEL
========================================= */

const dashboardStates = {
  pending: ['En attente', 'قيد الانتظار'],
  confirmed: ['Confirmées', 'مؤكدة'],
  preparing: ['En préparation', 'قيد التحضير'],
  ready_for_pickup: ['Prêtes à retirer', 'جاهزة للاستلام'],
  out_for_delivery: ['En livraison', 'قيد التوصيل'],
  picked_up: ['Retirées', 'تم الاستلام'],
  delivered: ['Livrées', 'تم التوصيل'],
  cancelled: ['Annulées', 'ملغاة'],
  rejected: ['Refusées', 'مرفوضة']
};

const dashboardStyle = document.createElement('style');

dashboardStyle.textContent = `
#omDashboard {
  background: #080808;
  color: #f5f5f5;
  border: 1px solid #806b3b;
  border-radius: 16px;
  padding: 20px;
  margin: 20px 0;
  box-sizing: border-box;
}

#omDashboard * {
  box-sizing: border-box;
}

#omDashboard .dash-header {
  text-align: center;
  padding: 24px 10px;
  border-bottom: 1px solid #806b3b;
}

#omDashboard .dash-brand {
  color: #d4b46c;
  font-size: 24px;
  font-weight: bold;
  letter-spacing: 3px;
}

#omDashboard .dash-subtitle {
  color: #bbb;
  margin-top: 12px;
}

#omDashboard .dash-grid {
  display: grid;
  grid-template-columns:
    repeat(auto-fit,minmax(160px,1fr));
  gap: 12px;
  margin: 20px 0;
}

#omDashboard .dash-tile {
  background: #151515;
  border: 1px solid #55472c;
  border-radius: 12px;
  padding: 18px;
  min-width: 0;
  color: #fff;
  text-align: left;
}

#omDashboard .dash-number {
  color: #d4b46c;
  font-size: 25px;
  font-weight: bold;
  margin-top: 12px;
  overflow-wrap: anywhere;
}

#omDashboard .dash-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 18px 0;
}

#omDashboard button {
  background: #d4b46c;
  color: #111;
  border: 0;
  border-radius: 8px;
  padding: 12px 15px;
  cursor: pointer;
  font-weight: bold;
  white-space: normal;
}

#omDashboard button.dash-secondary {
  background: #202020;
  border: 1px solid #806b3b;
  color: #d4b46c;
}

#omDashboard button.dash-active {
  background: #d4b46c;
  color: #111;
}

#omDashboard button.dash-danger {
  background: #642929;
  color: #fff;
}

#omDashboard input,
#omDashboard select {
  width: 100%;
  padding: 13px;
  border: 1px solid #806b3b;
  border-radius: 8px;
  background: #181818;
  color: #fff;
  font-size: 16px;
  margin: 8px 0;
}

#omDashboard .dash-item {
  background: #141414;
  border: 1px solid #55472c;
  border-radius: 12px;
  padding: 18px;
  margin: 12px 0;
  overflow-wrap: anywhere;
}

#omDashboard .dash-title {
  color: #d4b46c;
  font-size: 19px;
  font-weight: bold;
  margin-bottom: 12px;
}

#omDashboard .dash-info {
  color: #ddd;
  font-size: 14px;
  line-height: 1.8;
}

#omDashboard .dash-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}

#omDashboard .dash-green {
  color: #86efac;
}

#omDashboard .dash-red {
  color: #fca5a5;
}

#omDashboard .dash-orange {
  color: #fdba74;
}

#omDashboard .dash-empty {
  padding: 30px 10px;
  color: #aaa;
  text-align: center;
}

@media(max-width:600px) {
  #omDashboard {
    padding: 10px;
  }

  #omDashboard .dash-grid {
    grid-template-columns:
      repeat(2,minmax(0,1fr));
    gap: 8px;
  }

  #omDashboard .dash-tile {
    padding: 12px;
    font-size: 12px;
  }

  #omDashboard .dash-number {
    font-size: 17px;
  }

  #omDashboard .dash-brand {
    font-size: 20px;
  }

  #omDashboard .dash-actions button {
    width: 100%;
  }

  #omDashboard .dash-item {
    padding: 12px;
  }
}
`;

document.head.appendChild(dashboardStyle);

let dashTab = 'orders';
let dashFilter = 'all';
let dashSearch = '';

function dashLabel(status) {
  const s = dashboardStates[status];

  return s
    ? bi(s[0],s[1])
    : E(status || '—');
}

async function dashFetch(table, key = 'id') {
  const rows = [];
  let offset = 0;

  while(true) {
    const page = check(
      await db.from(table)
        .select('*')
        .order(key,{ascending:true})
        .range(offset,offset+499)
    );

    rows.push(...page);

    if(page.length < 500) break;

    offset += 500;
  }

  return rows;
}

function dashInfo(fr,ar,value) {
  return `
    <div class="dash-info">
      ${bi(fr,ar)} : ${E(value ?? '—')}
    </div>
  `;
}

function dashTile(fr,ar,value) {
  return `
    <div class="dash-tile">
      ${bi(fr,ar)}
      <div class="dash-number">
        ${E(value)}
      </div>
    </div>
  `;
}

function dashMethod(method) {
  if(method === 'pickup') {
    return 'Retrait / استلام';
  }

  if(method === 'delivery') {
    return 'Livraison / توصيل';
  }

  return '—';
}

function dashPaymentStatus(invoice,totals) {
  const total = Math.round(
    Number(invoice.total_amount)*1000
  );

  const paid = Math.round(
    Number(
      totals.find(
        t=>t.invoice_id===invoice.id
      )?.paid_amount || 0
    )*1000
  );

  return {
    total: total/1000,
    paid: paid/1000,
    remaining: Math.max(0,total-paid)/1000,
    status:
      paid>=total ? 'paid' :
      paid>0 ? 'partial' :
      'unpaid'
  };
}

function dashPaymentLabel(status) {
  if(status==='paid') {
    return bi('Payée','مدفوعة');
  }

  if(status==='partial') {
    return bi(
      'Partiellement payée',
      'مدفوعة جزئيا'
    );
  }

  return bi('Impayée','غير مدفوعة');
}

function dashNext(order) {
  if(order.status==='pending') {
    return ['confirmed'];
  }

  if(order.status==='confirmed') {
    return ['preparing'];
  }

  if(order.status==='preparing') {
    if(order.delivery_method==='pickup') {
      return ['ready_for_pickup'];
    }

    if(order.delivery_method==='delivery') {
      return ['out_for_delivery'];
    }

    return [
      'ready_for_pickup',
      'out_for_delivery'
    ];
  }

  if(order.status==='ready_for_pickup') {
    return ['picked_up'];
  }

  if(order.status==='out_for_delivery') {
    return ['delivered'];
  }

  return [];
}

async function dashConfirmRequest(request) {
  if(!admin) return;

  const input = prompt(
    'Montant total en TND / المبلغ الجملي بالدينار'
  );

  if(input===null) return;

  const total = Number(
    input.trim().replace(',','.')
  );

  if(
    !Number.isFinite(total) ||
    total<=0 ||
    Math.abs(total*1000-Math.round(total*1000))>0.000001
  ) {
    throw Error(
      'Montant invalide / مبلغ غير صالح'
    );
  }

  if(!confirm(
    'Confirmer la commande et créer la facture ? / تأكيد الطلب وإنشاء الفاتورة؟'
  )) return;

  check(
    await db.rpc('confirm_online_order',{
      p_request_id:request.id,
      p_total_amount:total,
      p_due_date:null
    })
  );

  await refresh();

  msg(
    'Commande confirmée et facture créée / تم تأكيد الطلب وإنشاء الفاتورة'
  );
}

async function dashRejectRequest(request) {
  if(!admin) return;

  if(!confirm(
    'Refuser cette demande ? / رفض هذا الطلب؟'
  )) return;

  check(
    await db.from('online_order_requests')
      .update({status:'rejected'})
      .eq('id',request.id)
      .eq('status','pending')
      .select('id')
      .single()
  );

  await refresh();
}

async function dashChangeOrder(order,status) {
  if(!admin) return;

  if(!dashNext(order).includes(status)) {
    throw Error(
      'Transition invalide / تغيير غير صالح'
    );
  }

  if(!confirm(
    'Modifier le statut ? / تغيير حالة الطلب؟'
  )) return;

  const values = {status};

  if(status==='ready_for_pickup') {
    values.delivery_method='pickup';
  }

  if(status==='out_for_delivery') {
    values.delivery_method='delivery';
  }

  if(
    status==='picked_up' ||
    status==='delivered'
  ) {
    values.completed_at =
      new Date().toISOString();
  }

  check(
    await db.from('orders')
      .update(values)
      .eq('id',order.id)
      .eq('status',order.status)
      .select('id')
      .single()
  );

  await refresh();

  msg(
    'Statut actualisé / تم تحديث حالة الطلب'
  );
}

function dashPrintInvoice(
  invoice,order,customer,payment
) {
  const win = window.open(
    '',
    '_blank',
    'width=850,height=900'
  );

  if(!win) {
    msg(
      'Autorisez les fenêtres pop-up / اسمح بالنوافذ المنبثقة'
    );

    return;
  }

  win.opener=null;

  win.document.write(`
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <title>Facture ${E(invoice.invoice_number)}</title>

      <style>
        body {
          font-family:Arial,Tahoma,sans-serif;
          color:#222;
          padding:35px;
          max-width:800px;
          margin:auto;
        }

        h1 {
          color:#927335;
          letter-spacing:3px;
        }

        .header {
          border-bottom:3px solid #927335;
          padding-bottom:20px;
        }

        .section {
          margin:25px 0;
          line-height:1.8;
        }

        table {
          width:100%;
          border-collapse:collapse;
        }

        th,td {
          padding:15px;
          border:1px solid #ccc;
          text-align:left;
        }

        th {
          background:#eee;
        }

        .total {
          font-size:20px;
          font-weight:bold;
        }

        button {
          padding:15px;
          cursor:pointer;
        }

        @media print {
          button {display:none;}
          body {padding:0;}
        }
      </style>
    </head>

    <body>
      <div class="header">
        <h1>OM EZZIN COFFEE</h1>
        <p>TUNISIE / تونس</p>
        <h2>
          Facture / فاتورة
          #${E(invoice.invoice_number)}
        </h2>
      </div>

      <div class="section">
        <b>Date / التاريخ :</b>
        ${E(date(invoice.issued_at))}
        <br>

        <b>Client / الحريف :</b>
        ${E(customer?.full_name || '—')}
        <br>

        <b>Entreprise / الشركة :</b>
        ${E(customer?.company_name || '—')}
        <br>

        <b>Adresse / العنوان :</b>
        ${E(customer?.address || '—')}
        <br>

        <b>Téléphone / الهاتف :</b>
        ${E(customer?.phone || '—')}
      </div>

      <table>
        <tr>
          <th>Description / التفاصيل</th>
          <th>Montant / المبلغ</th>
        </tr>

        <tr>
          <td>${E(order?.description || '—')}</td>
          <td>${E(money(payment.total,invoice.currency))}</td>
        </tr>
      </table>

      <div class="section total">
        Total / المجموع :
        ${E(money(payment.total,invoice.currency))}
      </div>

      <div class="section">
        Payé / المدفوع :
        ${E(money(payment.paid,invoice.currency))}
        <br>

        Reste / المتبقي :
        ${E(money(payment.remaining,invoice.currency))}
      </div>

      <p>
        Merci pour votre confiance.
        / شكرا على ثقتكم
      </p>

      <button onclick="window.print()">
        Imprimer / PDF / طباعة
      </button>
    </body>
    </html>
  `);

  win.document.close();
}

function dashExport(invoices,orders,customers,totals) {
  if(!admin) return;

  const csvCell = value => {
    let text=String(value??'');

    if(/^[\s]*[=+\-@]/.test(text)) {
      text="'"+text;
    }

    return '"'+text.replace(/"/g,'""')+'"';
  };

  const rows = [[
    'Facture',
    'Commande',
    'Client',
    'Date',
    'Total TND',
    'Paye TND',
    'Reste TND',
    'Statut'
  ]];

  for(const i of invoices) {
    const o=orders.find(
      o=>o.id===i.order_id
    );

    const c=customers.find(
      c=>c.id===o?.customer_id
    );

    const p=dashPaymentStatus(i,totals);

    rows.push([
      i.invoice_number,
      o?.order_number,
      c?.full_name,
      date(i.issued_at),
      p.total.toFixed(3).replace('.',','),
      p.paid.toFixed(3).replace('.',','),
      p.remaining.toFixed(3).replace('.',','),
      p.status==='paid'?'Payee':
      p.status==='partial'?'Partielle':'Impayee'
    ]);
  }

  const csv='\uFEFF'+rows.map(
    r=>r.map(csvCell).join(';')
  ).join('\r\n');

  const blob=new Blob(
    [csv],
    {type:'text/csv;charset=utf-8'}
  );

  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');

  a.href=url;
  a.download='OM_EZZIN_FACTURES.csv';

  document.body.appendChild(a);
  a.click();
  a.remove();

  setTimeout(
    ()=>URL.revokeObjectURL(url),
    1000
  );
}

/* =========================================
   ACTUALISATION DU DASHBOARD
========================================= */

refresh = async function() {
  if(recovery) {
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

  if(!user) {
    clearShopProfile();
    return;
  }

  const accountId=user.id;

  try {
    await loadMyProfile();
  } catch(e) {
    clearShopProfile();
  }

  const [
    customers,
    orders,
    invoices,
    totals,
    payments,
    reversals,
    requests
  ]=await Promise.all([
    dashFetch('customers'),
    dashFetch('orders'),
    dashFetch('invoices'),
    dashFetch('payment_totals','invoice_id'),
    dashFetch('payments'),
    dashFetch('payment_reversals'),
    dashFetch('online_order_requests')
  ]);

  const currentSession=check(
    await db.auth.getSession()
  ).session;

  if(
    !currentSession ||
    currentSession.user.id!==accountId
  ) return;

  const C=admin
    ?customers
    :customers.filter(
      c=>c.user_id===accountId
    );

  const O=admin
    ?orders
    :orders.filter(
      o=>C.some(c=>c.id===o.customer_id)
    );

  const I=admin
    ?invoices
    :invoices.filter(
      i=>O.some(o=>o.id===i.order_id)
    );

  const T=totals.filter(
    t=>I.some(i=>i.id===t.invoice_id)
  );

  const P=payments.filter(
    p=>I.some(i=>i.id===p.invoice_id)
  );

  const R=reversals.filter(
    r=>P.some(p=>p.id===r.payment_id)
  );

  const Q=admin
    ?requests
    :requests.filter(
      r=>r.user_id===accountId
    );

  const newest=(a,b)=>
    new Date(b.created_at||b.issued_at||0)-
    new Date(a.created_at||a.issued_at||0);

  O.sort(newest);
  I.sort(newest);
  Q.sort(newest);
  P.sort(newest);

  renderMyProfile();

  function options(id,rows,label) {
    el(id).innerHTML=admin
      ?rows.map(r=>`
        <option value="${E(r.id)}">
          ${E(label(r))}
        </option>
      `).join('')
      :'';
  }

  options(
    'cloudCustomers',
    C,
    c=>c.full_name
  );

  options(
    'cloudOrders',
    O.filter(
      o=>!I.some(i=>i.order_id===o.id)
      &&o.status!=='cancelled'
    ),
    o=>'#'+o.order_number+' — '+money(o.total_amount)
  );

  options(
    'cloudInvoices',
    I.filter(
      i=>dashPaymentStatus(i,T).remaining>0
    ),
    i=>'#'+i.invoice_number+' — '+money(
      dashPaymentStatus(i,T).remaining
    )
  );

  options(
    'cloudPayments',
    P.filter(
      p=>!R.some(r=>r.payment_id===p.id)
    ),
    p=>money(p.amount)+' — '+date(p.created_at)
  );

  const dashboard=document.createElement('section');

  dashboard.id='omDashboard';

  el('cloudRows').appendChild(dashboard);

  const financial=I.map(
    i=>dashPaymentStatus(i,T)
  );

  const sum=key=>financial.reduce(
    (n,p)=>n+p[key],0
  );

  dashboard.innerHTML=`
    <div class="dash-header">
      <div class="dash-brand">
        OM EZZIN COFFEE
      </div>

      <div class="dash-subtitle">
        ${admin
          ?bi('Administration','الإدارة')
          :bi('Espace client','فضاء الحريف')}
      </div>
    </div>

    <div class="dash-grid">

      ${dashTile(
        'Nouvelles demandes',
        'طلبات جديدة',
        Q.filter(r=>r.status==='pending').length
      )}

      ${dashTile(
        'Commandes',
        'الطلبات',
        O.length
      )}

      ${dashTile(
        'Total facturé',
        'مجموع الفواتير',
        money(sum('total'))
      )}

      ${dashTile(
        'Montant encaissé',
        'المبلغ المقبوض',
        money(sum('paid'))
      )}

      ${dashTile(
        'Reste à payer',
        'المبلغ المتبقي',
        money(sum('remaining'))
      )}

      ${dashTile(
        'Factures payées',
        'الفواتير المدفوعة',
        financial.filter(
          p=>p.status==='paid'
        ).length
      )}

    </div>

    <div class="dash-nav" id="dashTabs"></div>

    <input
      id="dashSearch"
      type="search"
      placeholder="Rechercher / البحث"
      value="${E(dashSearch)}"
    >

    <div class="dash-nav" id="dashFilters"></div>

    <div id="dashContent"></div>
  `;

  const tabs=[
    ['requests','Demandes','الطلبات الجديدة'],
    ['orders','Commandes','الطلبات'],
    ['invoices','Factures','الفواتير'],
    ['payments','Paiements','الدفوعات']
  ];

  if(admin) {
    tabs.push(
      ['customers','Clients','الحرفاء']
    );
  }

  if(!tabs.some(t=>t[0]===dashTab)) {
    dashTab='orders';
    dashFilter='all';
  }

  function button(
    parent,label,handler,cls='dash-secondary'
  ) {
    const b=document.createElement('button');

    b.type='button';
    b.className=cls;
    b.innerHTML=label;
    b.onclick=handler;

    parent.appendChild(b);

    return b;
  }

  function matches(...values) {
    const q=dashSearch.trim().toLowerCase();

    return !q||values.some(
      v=>String(v??'')
        .toLowerCase()
        .includes(q)
    );
  }

  function item(title,body) {
    const node=document.createElement('article');

    node.className='dash-item';

    node.innerHTML=`
      <div class="dash-title">${title}</div>
      ${body}
      <div class="dash-actions"></div>
    `;

    el('dashContent').appendChild(node);

    return node.querySelector('.dash-actions');
  }

  function filterButtons(values) {
    const parent=el('dashFilters');

    parent.innerHTML='';

    for(const [key,fr,ar,count] of values) {
      button(
        parent,
        bi(fr,ar)+
          (count==null?'':' ('+count+')'),
        ()=>{
          dashFilter=key;
          render();
        },
        dashFilter===key
          ?'dash-active'
          :'dash-secondary'
      );
    }
  }

  function render() {
    el('dashTabs').innerHTML='';
    el('dashContent').innerHTML='';
    el('dashFilters').innerHTML='';

    for(const [key,fr,ar] of tabs) {
      button(
        el('dashTabs'),
        bi(fr,ar),
        ()=>{
          dashTab=key;
          dashFilter='all';
          render();
        },
        dashTab===key
          ?'dash-active'
          :'dash-secondary'
      );
    }

    if(dashTab==='requests') {
      filterButtons([
        ['all','Toutes','الكل',Q.length],
        ...['pending','confirmed','rejected']
          .map(s=>[
            s,
            ...dashboardStates[s],
            Q.filter(r=>r.status===s).length
          ])
      ]);

      for(const r of Q) {
        if(
          dashFilter!=='all' &&
          r.status!==dashFilter
        ) continue;

        if(!matches(
          r.full_name,
          r.phone,
          r.email,
          r.description
        )) continue;

        const actions=item(
          E(r.full_name),
          dashInfo('Téléphone','الهاتف',r.phone)+
          dashInfo('E-mail','البريد',r.email)+
          dashInfo('Adresse','العنوان',r.address)+
          dashInfo(
            'Mode','طريقة التسليم',
            dashMethod(r.delivery_method)
          )+
          dashInfo(
            'Quantité (kg)','الكمية',
            r.quantity
          )+
          dashInfo(
            'Description','التفاصيل',
            r.description
          )+
          dashInfo(
            'Date','التاريخ',
            date(r.created_at)
          )+
          `<p>${dashLabel(r.status)}</p>`
        );

        if(admin&&r.status==='pending') {
          button(
            actions,
            bi(
              'Confirmer et facturer',
              'تأكيد وإنشاء فاتورة'
            ),
            ()=>run(()=>dashConfirmRequest(r)),
            'dash-active'
          );

          button(
            actions,
            bi('Refuser','رفض'),
            ()=>run(()=>dashRejectRequest(r)),
            'dash-danger'
          );
        }
      }
    }

    if(dashTab==='orders') {
      filterButtons([
        ['all','Toutes','الكل',O.length],
        ...Object.entries(dashboardStates)
          .filter(([s])=>s!=='rejected')
          .map(([s,labels])=>[
            s,
            ...labels,
            O.filter(o=>o.status===s).length
          ])
      ]);

      for(const o of O) {
        if(
          dashFilter!=='all' &&
          o.status!==dashFilter
        ) continue;

        const c=C.find(
          c=>c.id===o.customer_id
        );

        if(!matches(
          o.order_number,
          c?.full_name,
          c?.phone,
          o.description
        )) continue;

        const actions=item(
          bi('Commande','طلب')+
            ' #'+E(o.order_number),

          dashInfo(
            'Client','الحريف',
            c?.full_name
          )+
          dashInfo(
            'Téléphone','الهاتف',
            c?.phone
          )+
          dashInfo(
            'Description','التفاصيل',
            o.description
          )+
          dashInfo(
            'Date','التاريخ',
            date(o.created_at)
          )+
          dashInfo(
            'Mode','طريقة التسليم',
            dashMethod(o.delivery_method)
          )+
          dashInfo(
            'Adresse','العنوان',
            o.delivery_address
          )+
          dashInfo(
            'Total','المجموع',
            money(o.total_amount,o.currency)
          )+
          `<p>${dashLabel(o.status)}</p>`+
          (o.completed_at
            ?dashInfo(
              'Terminé le','تاريخ الإتمام',
              date(o.completed_at)
            )
            :'')
        );

        if(admin) {
          for(const next of dashNext(o)) {
            button(
              actions,
              dashLabel(next),
              ()=>run(
                ()=>dashChangeOrder(o,next)
              ),
              'dash-active'
            );
          }
        }
      }
    }

    if(dashTab==='invoices') {
      filterButtons([
        ['all','Toutes','الكل',I.length],
        [
          'unpaid','Impayées','غير مدفوعة',
          financial.filter(
            p=>p.status==='unpaid'
          ).length
        ],
        [
          'partial','Partielles','مدفوعة جزئيا',
          financial.filter(
            p=>p.status==='partial'
          ).length
        ],
        [
          'paid','Payées','مدفوعة',
          financial.filter(
            p=>p.status==='paid'
          ).length
        ]
      ]);

      if(admin) {
        button(
          el('dashFilters'),
          bi('Exporter Excel','تصدير إكسل'),
          ()=>dashExport(I,O,C,T)
        );
      }

      for(const i of I) {
        const p=dashPaymentStatus(i,T);

        if(
          dashFilter!=='all' &&
          p.status!==dashFilter
        ) continue;

        const o=O.find(
          o=>o.id===i.order_id
        );

        const c=C.find(
          c=>c.id===o?.customer_id
        );

        if(!matches(
          i.invoice_number,
          o?.order_number,
          c?.full_name
        )) continue;

        const color=
          p.status==='paid'?'dash-green':
          p.status==='partial'?'dash-orange':
          'dash-red';

        const actions=item(
          bi('Facture','فاتورة')+
            ' #'+E(i.invoice_number),

          dashInfo(
            'Client','الحريف',
            c?.full_name
          )+
          dashInfo(
            'Commande','الطلب',
            o?.order_number
          )+
          dashInfo(
            'Date','التاريخ',
            date(i.issued_at)
          )+
          dashInfo(
            'Total','المجموع',
            money(p.total,i.currency)
          )+
          dashInfo(
            'Payé','المدفوع',
            money(p.paid,i.currency)
          )+
          dashInfo(
            'Reste','المتبقي',
            money(p.remaining,i.currency)
          )+
          `<p class="${color}">
            ${dashPaymentLabel(p.status)}
          </p>`
        );

        button(
          actions,
          bi('Imprimer / PDF','طباعة'),
          ()=>dashPrintInvoice(i,o,c,p)
        );

        if(admin&&p.remaining>0) {
          button(
            actions,
            bi(
              'Enregistrer un paiement',
              'تسجيل دفعة'
            ),
            ()=>run(async()=>{
              const input=prompt(
                'Montant TND / المبلغ بالدينار'
              );

              if(input===null) return;

              const value=Number(
                input.trim().replace(',','.')
              );

              if(
                !Number.isFinite(value) ||
                value<=0 ||
                value>p.remaining ||
                Math.abs(value*1000-Math.round(value*1000))>0.000001
              ) {
                throw Error(
                  'Montant invalide / مبلغ غير صالح'
                );
              }

              if(!confirm(
                'Enregistrer le paiement ? / تسجيل الدفعة؟'
              )) return;

              await insert('payments',{
                invoice_id:i.id,
                amount:value
              },
              'Paiement enregistré / تم تسجيل الدفعة');
            }),
            'dash-active'
          );
        }
      }
    }

    if(dashTab==='payments') {
      filterButtons([
        ['all','Tous','الكل',P.length],
        [
          'active','Enregistrés','مسجلة',
          P.filter(
            p=>!R.some(r=>r.payment_id===p.id)
          ).length
        ],
        [
          'reversed','Annulés','ملغاة',
          P.filter(
            p=>R.some(r=>r.payment_id===p.id)
          ).length
        ]
      ]);

      for(const p of P) {
        const r=R.find(
          r=>r.payment_id===p.id
        );

        if(dashFilter==='active'&&r) continue;
        if(dashFilter==='reversed'&&!r) continue;

        const i=I.find(
          i=>i.id===p.invoice_id
        );

        const o=O.find(
          o=>o.id===i?.order_id
        );

        const c=C.find(
          c=>c.id===o?.customer_id
        );

        if(!matches(
          i?.invoice_number,
          c?.full_name,
          p.note
        )) continue;

        const actions=item(
          bi('Paiement','دفعة'),

          dashInfo(
            'Client','الحريف',
            c?.full_name
          )+
          dashInfo(
            'Facture','الفاتورة',
            i?.invoice_number
          )+
          dashInfo(
            'Date','التاريخ',
            date(p.created_at)
          )+
          dashInfo(
            'Montant','المبلغ',
            money(p.amount,p.currency)
          )+
          (r
            ?`<p class="dash-red">
              ${bi('Annulé','ملغى')}
            </p>`+
            dashInfo(
              'Motif','السبب',r.reason
            )
            :`<p class="dash-green">
              ${bi('Enregistré','مسجل')}
            </p>`)
        );

        if(admin&&!r) {
          button(
            actions,
            bi(
              'Annuler le paiement',
              'إلغاء الدفعة'
            ),
            ()=>run(async()=>{
              const reason=prompt(
                'Motif / سبب الإلغاء'
              );

              if(!reason?.trim()) return;

              if(!confirm(
                'Confirmer ? / تأكيد؟'
              )) return;

              await insert(
                'payment_reversals',
                {
                  payment_id:p.id,
                  reason:reason.trim()
                },
                'Paiement annulé / تم إلغاء الدفعة'
              );
            }),
            'dash-danger'
          );
        }
      }
    }

    if(dashTab==='customers'&&admin) {
      for(const c of C) {
        if(!matches(
          c.full_name,
          c.phone,
          c.email,
          c.company_name
        )) continue;

        const orders=O.filter(
          o=>o.customer_id===c.id
        );

        const invoices=I.filter(
          i=>orders.some(
            o=>o.id===i.order_id
          )
        );

        const remaining=invoices.reduce(
          (sum,i)=>sum+
            dashPaymentStatus(i,T).remaining,
          0
        );

        item(
          E(c.full_name),

          dashInfo(
            'Entreprise','الشركة',
            c.company_name
          )+
          dashInfo(
            'Téléphone','الهاتف',
            c.phone
          )+
          dashInfo(
            'E-mail','البريد',
            c.email
          )+
          dashInfo(
            'Adresse','العنوان',
            c.address
          )+
          dashInfo(
            'Commandes','الطلبات',
            orders.length
          )+
          dashInfo(
            'Factures','الفواتير',
            invoices.length
          )+
          dashInfo(
            'Reste à payer','المتبقي',
            money(remaining)
          )
        );
      }
    }

    if(!el('dashContent').children.length) {
      el('dashContent').innerHTML=`
        <div class="dash-empty">
          Aucun résultat / لا توجد نتائج
        </div>
      `;
    }
  }

  el('dashSearch').oninput=e=>{
    dashSearch=e.target.value;
    render();
  };

  render();
};

/* FIN DU DASHBOARD PROFESSIONNEL */

})();
