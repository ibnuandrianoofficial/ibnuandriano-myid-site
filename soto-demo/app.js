'use strict';
const menu = [
  {name:'Soto ayam', note:'Kuah kuning, ayam, dan pelengkap', price:18000},
  {name:'Soto ayam + nasi', note:'Soto dengan nasi satu porsi', price:23000},
  {name:'Soto telur', note:'Soto dengan tambahan telur', price:21000},
  {name:'Teh hangat', note:'Minuman pendamping', price:5000}
];
const qty = menu.map(()=>0);
const rupiah = n => n.toLocaleString('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0});
const $ = id => document.getElementById(id);
function render() {
  $('menu').innerHTML=menu.map((m,i)=>`<article class="dish"><h3>${m.name}</h3><p>${m.note}</p><span class="price">${rupiah(m.price)}</span><button type="button" data-add="${i}">Tambah</button></article>`).join('');
  $('items').innerHTML=qty.some(Boolean) ? menu.map((m,i)=>qty[i] ? `<div class="row"><span>${m.name}<br>${rupiah(m.price*qty[i])}</span><span class="qty"><button class="secondary" data-change="${i}" data-delta="-1" aria-label="Kurangi ${m.name}">−</button>${qty[i]}<button class="secondary" data-change="${i}" data-delta="1" aria-label="Tambah ${m.name}">+</button></span></div>` : '').join('') : '<p>Keranjang masih kosong.</p>';
  $('total').textContent=rupiah(menu.reduce((n,m,i)=>n+m.price*qty[i],0));
  $('submit').disabled=!qty.some(Boolean);
}
document.addEventListener('click',e=>{
  const add=e.target.closest('[data-add]'), change=e.target.closest('[data-change]');
  if(add)qty[Number(add.dataset.add)]++;
  else if(change){const i=Number(change.dataset.change);qty[i]=Math.max(0,qty[i]+Number(change.dataset.delta));}
  else return;
  $('result').textContent=''; render();
});
$('submit').onclick=()=>{
  if(!qty.some(Boolean))return;
  $('result').textContent='Pesanan simulasi tercatat · '+$('type').value+' · '+$('total').textContent+'. Status: diterima.';
  qty.fill(0); render();
};
$('reset').onclick=()=>{qty.fill(0);$('type').selectedIndex=0;$('result').textContent='';render();};
render();
