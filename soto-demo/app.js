'use strict';
(() => {
  const $=id=>document.getElementById(id), catalog=window.demoCatalog, bag=new Map();
  const labels={all:'Semua','daftar-menu':'Menu utama','menu-special':'Soto spesial',toping:'Topping',minuman:'Minuman'};
  const money=n=>'Rp '+n.toLocaleString('id-ID');
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
  const button=(text,fn)=>{const b=el('button',text);b.type='button';b.onclick=fn;return b;};
  let category='all', last=null;
  try { last=JSON.parse(sessionStorage.getItem('cj-demo-receipt')||'null'); } catch {}
  const total=()=>[...bag.values()].reduce((n,i)=>n+i.price*i.qty,0);
  const count=()=>[...bag.values()].reduce((n,i)=>n+i.qty,0);
  function categories(){
    $('categories').replaceChildren(...Object.entries(labels).map(([key,name])=>{
      const b=button(name,()=>{category=key;categories();renderMenu();});
      b.setAttribute('aria-pressed',String(key===category));return b;
    }));
  }
  function renderMenu(){
    const q=$('search').value.trim().toLowerCase();
    const rows=catalog.filter(m=>(category==='all'||category===m.category)&&(m.name+' '+m.description).toLowerCase().includes(q));
    $('menu').replaceChildren(...rows.map(m=>{
      const card=el('article',undefined,'dish'),photo=el('div',undefined,'photo'),img=el('img');
      img.src=m.photo;img.alt=m.name;img.loading='lazy';photo.append(img);
      if(m.fav)photo.append(el('span','Favorit','fav'));
      const body=el('div',undefined,'dish-body'),foot=el('div',undefined,'dish-foot');
      foot.append(el('strong',money(m.price)),button('＋ Tambah',()=>{adjust(m,1);openCart();}));
      body.append(el('h3',m.name),el('p',m.description),foot);card.append(photo,body);return card;
    }));
    $('empty').hidden=rows.length>0;
  }
  function adjust(m,delta){
    const qty=Math.max(0,Math.min(99,(bag.get(m.id)?.qty||0)+delta));
    if(qty)bag.set(m.id,{...m,qty});else bag.delete(m.id);
    renderCart();
  }
  function renderCart(){
    $('count').textContent=count();$('cartTotal').textContent=money(total());
    $('checkoutBtn').disabled=!bag.size;
    const rows=[...bag.values()].map(m=>{
      const row=el('div',undefined,'cart-row'),img=el('img'),info=el('div'),controls=el('span',undefined,'counter');
      img.src=m.photo;img.alt='';info.append(el('b',m.name),el('div',money(m.price*m.qty)));
      const minus=button('−',()=>adjust(m,-1)),plus=button('+',()=>adjust(m,1));
      minus.setAttribute('aria-label','Kurangi '+m.name);plus.setAttribute('aria-label','Tambah '+m.name);plus.disabled=m.qty>=99;
      controls.append(minus,el('span',m.qty),plus);row.append(img,info,controls);return row;
    });
    $('cartItems').replaceChildren(...(rows.length?rows:[el('p','Keranjang masih kosong.')]));
  }
  function openCart(){renderCart();if(!$('cart').open)$('cart').showModal();}
  $('openCart').onclick=openCart;$('closeCart').onclick=()=>$('cart').close();
  $('checkoutBtn').onclick=()=>{if(!bag.size)return;$('cart').close();$('checkoutTotal').textContent=money(total());$('checkout').showModal();};
  $('closeCheckout').onclick=()=>$('checkout').close();
  $('service').onchange=()=>{$('seatField').hidden=$('service').value!=='Makan di tempat';$('addressField').hidden=$('service').value!=='Diantar';};
  function showReceipt(order){
    const body=$('receiptBody');body.replaceChildren(el('h3',order.code),el('p',order.service+' · '+order.at));
    order.items.forEach(i=>body.append(el('p',i.qty+' × '+i.name+' · '+money(i.qty*i.price))));
    body.append(el('strong','Total '+money(order.total)),el('p','Status: diterima (simulasi)'));
    $('receipt').showModal();
  }
  $('orderForm').onsubmit=e=>{
    e.preventDefault();if(!bag.size)return;
    last={code:'CJ-DEMO-'+Math.random().toString(36).slice(2,8).toUpperCase(),service:$('service').value,
      at:new Date().toLocaleString('id-ID'),items:[...bag.values()].map(({name,price,qty})=>({name,price,qty})),total:total()};
    try{sessionStorage.setItem('cj-demo-receipt',JSON.stringify(last));}catch{}
    bag.clear();renderCart();$('checkout').close();showReceipt(last);
  };
  $('closeReceipt').onclick=()=>$('receipt').close();
  $('trackReceipt').onclick=()=>{$('receipt').close();$('trackCode').value=last.code;location.hash='lacak';};
  $('trackForm').onsubmit=e=>{e.preventDefault();$('trackResult').textContent=last&&$('trackCode').value.trim().toUpperCase()===last.code?'Status: diterima (simulasi) · '+money(last.total):'Kode tidak ditemukan pada sesi ini.';};
  $('search').oninput=renderMenu;categories();renderMenu();renderCart();
})();
