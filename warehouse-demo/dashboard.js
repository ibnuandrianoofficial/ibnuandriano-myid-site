'use strict';
(() => {
  const $=id=>document.getElementById(id), key='export-scanner-ui-demo-v1';
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const seed=()=>({ships:[
    {id:'s1',container:'CONT-DEMO-001',customer:'Customer A',country:'Japan',port:'Tokyo',date:'2026-12-20',status:'OPEN'},
    {id:'s2',container:'CONT-DEMO-002',customer:'Customer B',country:'Singapore',port:'Singapore',date:'2026-12-22',status:'LOADING'}],
    scans:[],doubles:0});
  let state;try{state=JSON.parse(sessionStorage.getItem(key));}catch{}
  if(!state||!Array.isArray(state.ships)||!Array.isArray(state.scans))state=seed();
  let view='dashboard',sid=state.ships[0]?.id,editing='',camera=null,timer=null;
  const statuses={OPEN:'Dibuka',LOADING:'Loading',CLOSED:'Ditutup'};
  const save=()=>{try{sessionStorage.setItem(key,JSON.stringify(state));}catch{}};
  const time=t=>new Date(t).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
  const date=t=>new Date(t).toLocaleDateString('id-ID');
  const ship=id=>state.ships.find(s=>s.id===id);
  const rows=arr=>arr.length?arr.map(r=>'<tr><td class="mono">'+esc(r.code)+'</td><td>Petugas Demo</td><td>'+esc(time(r.at))+'</td><td>'+esc(ship(r.sid)?.container||'—')+'</td></tr>').join(''):'<tr><td colspan="4">Belum ada scan. Mulai dari menu Scan.</td></tr>';
  const table=(heads,body)=>'<div class="table-wrap"><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>';
  const scanTable=arr=>table(['Barcode','User','Jam','Shipment'],rows(arr));
  const panel=(title,body,extra='')=>'<section class="panel"><div class="panel-head"><h2>'+title+'</h2>'+extra+'</div>'+body+'</section>';
  const heading=t=>'<h1>'+t+'</h1>';
  function stop(){if(timer)clearInterval(timer);timer=null;if(camera)camera.getTracks().forEach(t=>t.stop());camera=null;}
  function go(v){stop();view=v;editing='';render();}
  function render(){
    document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-current',b.dataset.view===view?'page':'false'));
    const today=new Date().toDateString(),count=state.scans.filter(s=>new Date(s.at).toDateString()===today).length;
    if(view==='dashboard'){
      const stats=[['Scan hari ini',count],['Pengiriman aktif',state.ships.filter(s=>s.status!=='CLOSED').length],['Double scan hari ini',state.doubles],['User online',1]];
      $('content').innerHTML=heading('Dashboard')+'<div class="cards">'+stats.map(([l,v])=>'<div class="card"><span>'+l+'</span><strong>'+v+'</strong></div>').join('')+'</div>'+
        panel('Riwayat scan terbaru',scanTable(state.scans.slice(0,8)),'<span class="tag">Realtime · lokal</span>')+
        '<button class="primary" data-go="scan">Buka Scan →</button> <button data-reset>Reset demo</button>';
    } else if(view==='scan'){
      const active=state.ships.filter(s=>s.status!=='CLOSED');
      if(!active.some(s=>s.id===sid))sid=active[0]?.id;
      $('content').innerHTML=heading('Scan barang')+'<div class="scan-box">'+
        (active.length?'<section class="panel pad"><label class="field">Kontainer<select id="sid">'+active.map(s=>'<option value="'+esc(s.id)+'" '+(s.id===sid?'selected':'')+'>'+esc(s.container+' — '+s.customer)+'</option>').join('')+'</select></label>'+
        '<div class="counter"><span>Terscan di '+esc(ship(sid).container)+'</span><strong>'+state.scans.filter(s=>s.sid===sid).length+'</strong></div>'+
        '<form class="scan-form" id="scanForm"><label class="field">Barcode<input id="code" required autocomplete="off" maxlength="128" placeholder="Ketik atau gunakan scanner USB/Bluetooth"></label><button class="primary">Simpan</button></form>'+
        '<button class="full" id="cam">Scan dengan kamera HP</button><video id="video" hidden playsinline muted style="width:100%;max-height:220px;margin-top:10px"></video><p id="feedback" class="feedback" role="status"></p></section>'+
        panel('Scan terakhir',scanTable(state.scans.filter(s=>s.sid===sid).slice(0,8))):'<p>Tidak ada pengiriman aktif. Buka menu Pengiriman.</p>')+'</div>';
      if(active.length){
        $('sid').onchange=e=>{stop();sid=e.target.value;render();$('code').focus();};
        $('scanForm').onsubmit=e=>{e.preventDefault();scan($('code').value);$('code').value='';$('code').focus();};
        $('cam').onclick=cameraToggle;
      }
    } else if(view==='shipments'){
      const cur=ship(editing)||{};
      const form='<form id="shipForm" class="pad"><div class="fields">'+
        [['container','Nomor kontainer'],['customer','Nama customer'],['country','Negara tujuan'],['port','Pelabuhan tujuan'],['date','Tanggal pengiriman']].map(([k,l])=>'<label class="field">'+l+'<input name="'+k+'" type="'+(k==='date'?'date':'text')+'" required maxlength="80" value="'+esc(cur[k]||'')+'"></label>').join('')+
        '</div><p style="margin-top:12px"><button class="primary">'+(editing?'Simpan perubahan':'Buat pengiriman')+'</button> '+(editing?'<button type="button" data-cancel>Batal</button>':'')+'</p></form>';
      const list=state.ships.map(s=>'<tr><td class="mono">'+esc(s.container)+'</td><td>'+esc(s.customer)+'</td><td>'+esc(s.port+', '+s.country)+'</td><td>'+esc(s.date)+'</td><td>'+state.scans.filter(x=>x.sid===s.id).length+'</td><td><select aria-label="Status '+esc(s.container)+'" data-status="'+esc(s.id)+'">'+Object.entries(statuses).map(([k,v])=>'<option value="'+k+'" '+(s.status===k?'selected':'')+'>'+v+'</option>').join('')+'</select></td><td><button data-edit="'+esc(s.id)+'">Edit</button> <button data-delete="'+esc(s.id)+'">Hapus</button></td></tr>').join('');
      $('content').innerHTML=heading('Pengiriman')+panel(editing?'Edit pengiriman':'Pengiriman baru',form)+panel('Daftar pengiriman',table(['Kontainer','Customer','Tujuan','Tanggal','Scan','Status','Aksi'],list||'<tr><td colspan="7">Belum ada pengiriman.</td></tr>'));
      $('shipForm').onsubmit=e=>{
        e.preventDefault();const f=Object.fromEntries(new FormData(e.target));Object.keys(f).forEach(k=>f[k]=String(f[k]).trim());
        if(Object.values(f).some(v=>!v)||state.ships.some(s=>s.id!==editing&&s.container.toLowerCase()===f.container.toLowerCase())){alert('Isi semua kolom dan gunakan nomor kontainer unik.');return;}
        if(editing)Object.assign(ship(editing),f);else state.ships.push({...f,id:'s'+Date.now(),status:'OPEN'});
        editing='';save();render();
      };
    } else {
      $('content').innerHTML=heading('Riwayat scan')+panel('Filter riwayat','<div class="pad"><label class="field">Cari barcode atau kontainer<input id="historySearch" placeholder="Cari barcode"></label><button id="csvExport" style="margin-top:12px">Ekspor CSV</button></div>')+
        panel('Hasil scan','<div id="historyTable">'+scanTable(state.scans)+'</div>');
      $('historySearch').oninput=()=>{$('historyTable').innerHTML=scanTable(filtered());};
      $('csvExport').onclick=exportCsv;
    }
    save();
  }
  function filtered(){const q=($('historySearch')?.value||'').toLowerCase();return state.scans.filter(s=>(s.code+' '+(ship(s.sid)?.container||'')).toLowerCase().includes(q));}
  function exportCsv(){
    const q=v=>'"'+String(v).replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"';
    const csv=[['Barcode','User','Waktu','Kontainer'],...filtered().map(s=>[s.code,'Petugas Demo',s.at,ship(s.sid)?.container||''])].map(r=>r.map(q).join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='riwayat-scan-demo.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  let successTimer;
  function scan(raw){
    const code=raw.trim();if(!code||!ship(sid)||ship(sid).status==='CLOSED')return;
    const previous=state.scans.find(s=>s.sid===sid&&s.code===code);
    if(previous){state.doubles++;save();$('alertText').textContent='Barcode: '+code+' · Sudah discan oleh Petugas Demo · '+date(previous.at)+' '+time(previous.at);$('overlay').hidden=false;$('dismiss').focus();stop();if($('cam'))$('cam').textContent='Scan dengan kamera HP';return;}
    state.scans.unshift({code,sid,at:new Date().toISOString()});stop();render();
    $('success').textContent='SCAN BERHASIL · '+code;$('success').hidden=false;clearTimeout(successTimer);successTimer=setTimeout(()=>$('success').hidden=true,1200);
  }
  async function cameraToggle(){
    if(camera){stop();$('video').hidden=true;$('cam').textContent='Scan dengan kamera HP';return;}
    if(!('BarcodeDetector'in window)||!navigator.mediaDevices?.getUserMedia){$('feedback').textContent='Kamera barcode tidak didukung browser ini. Gunakan input manual.';return;}
    try{
      const detector=new BarcodeDetector();camera=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
      $('video').srcObject=camera;$('video').hidden=false;await $('video').play();$('cam').textContent='Matikan kamera';
      timer=setInterval(async()=>{if(!camera||!$('video'))return;try{const c=(await detector.detect($('video')))[0];if(c)scan(c.rawValue);}catch{}},450);
    }catch{stop();$('feedback').textContent='Kamera tidak dapat diakses.';}
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.view||b.dataset.go)go(b.dataset.view||b.dataset.go);
    else if(b.dataset.edit){editing=b.dataset.edit;render();}
    else if(b.hasAttribute('data-cancel')){editing='';render();}
    else if(b.dataset.delete&&confirm('Hapus pengiriman dan seluruh scan demo terkait?')){
      state.ships=state.ships.filter(s=>s.id!==b.dataset.delete);state.scans=state.scans.filter(s=>s.sid!==b.dataset.delete);editing='';render();
    } else if(b.hasAttribute('data-reset')&&confirm('Reset data demo sesi ini?')){state=seed();sid='s1';render();}
  });
  document.addEventListener('change',e=>{const id=e.target.dataset.status;if(id&&ship(id)&&e.target.value in statuses){ship(id).status=e.target.value;save();}});
  $('dismiss').onclick=()=>{$('overlay').hidden=true;$('code')?.focus();};
  window.addEventListener('pagehide',stop);render();
})();
