'use strict';
(() => {
  const $=id=>document.getElementById(id), key='adis-scanner-zip-demo-v3';
  const paths={
    scan:'<path d="M3 7V5a2 2 0 0 1 2-2h2m10 0h2a2 2 0 0 1 2 2v2M3 17v2a2 2 0 0 0 2 2h2m10 0h2a2 2 0 0 0 2-2v-2M7 8v8m4-8v8m4-8v8m3-8v8"/>',
    dashboard:'<rect x="3" y="3" width="8" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="11" width="7" height="10" rx="1"/><rect x="3" y="15" width="8" height="6" rx="1"/>',
    container:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9v6m4-6v6m4-6v6m4-6v6"/>',
    history:'<path d="M3 12a9 9 0 1 0 3-7L3 8m0-5v5h5m4-1v5l4 2"/>',
    users:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m18 0v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/><circle cx="10" cy="7" r="4"/>',
    package:'<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 5v8l9 5 9-5V8m-9 5v8M7 5.8l9 5"/>',
    camera:'<path d="M4 7h4l2-3h4l2 3h4a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/>',
    upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
    arrow:'<path d="M7 17 17 7M7 7h10v10"/>'};
  const icon=(name,size=19)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||'')+'</svg>';
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const sample=[{no:'1',code:'001234567890',po:'PO-DEMO-01',item:'0010',style:'STYLE-001',size:'006',qty:1},{no:'2',code:'001234567891',po:'PO-DEMO-01',item:'0020',style:'STYLE-002',size:'007',qty:1},{no:'3',code:'001234567892',po:'PO-DEMO-02',item:'0010',style:'STYLE-003',size:'008',qty:1}];
  const seed=()=>({ships:[{id:'s1',container:'CONT-DEMO-001',customer:'Customer Demo',country:'Japan',port:'Tokyo',date:new Date().toISOString().slice(0,10),status:'OPEN',items:sample},{id:'s2',container:'CONT-DEMO-002',customer:'Customer Demo B',country:'Singapore',port:'Singapore',date:new Date().toISOString().slice(0,10),status:'LOADING',items:[]}],scans:[],doubles:0});
  let state;try{state=JSON.parse(sessionStorage.getItem(key));}catch{}if(!state||!Array.isArray(state.ships)||!Array.isArray(state.scans))state=seed();
  let view='scan',sid=state.ships[0]?.id||'',editing='',detail='',pending=null,camera=null,timer=null,successTimer;
  const labels={OPEN:'Dibuka',LOADING:'Sedang loading',COMPLETED:'Selesai',CANCELLED:'Dibatalkan'};
  const save=()=>{try{sessionStorage.setItem(key,JSON.stringify(state));}catch{}};
  const ship=id=>state.ships.find(s=>s.id===id), active=()=>state.ships.filter(s=>['OPEN','LOADING'].includes(s.status));
  const scans=id=>state.scans.filter(s=>s.sid===id);
  const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Jakarta'});
  const day=t=>new Date(t).toLocaleDateString('en-CA',{timeZone:'Asia/Jakarta'});
  const time=t=>new Date(t).toLocaleTimeString('id-ID',{timeZone:'Asia/Jakarta',hour12:false});
  const head=(title,sub='',actions='',scan=false)=>'<header class="page-head '+(scan?'scan-head':'')+'"><div><h1>'+title+'</h1>'+(sub?'<p class="sub">'+sub+'</p>':'')+'</div><div class="actions">'+actions+'</div></header>';
  const btn=(t,go,cls='')=>'<button class="'+cls+'" data-go="'+go+'">'+t+'</button>';
  const panel=(title,body,extra='')=>'<section class="panel"><div class="panel-head"><h2>'+title+'</h2>'+extra+'</div>'+body+'</section>';
  const table=(headers,rows)=>'<div class="table-wrap"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>';
  const empty=n=>'<tr><td class="empty" colspan="'+n+'">Belum ada data.</td></tr>';
  function scanRows(list,extended=false){
    return list.map(s=>{const c=ship(s.sid),item=c?.items.find(i=>i.code===s.code);return '<tr><td class="mono">'+esc(s.code)+'</td><td>Petugas Demo</td><td>'+time(s.at)+'</td><td>'+esc(c?.container||'—')+'</td>'+(extended?'<td>'+esc(item?.po||'—')+'</td><td>'+esc(c?.port+', '+c?.country)+'</td>':'')+'</tr>';}).join('')||empty(extended?6:4);
  }
  function stop(){if(timer)clearInterval(timer);timer=null;camera?.getTracks().forEach(t=>t.stop());camera=null;}
  function go(v){stop();view=v;editing='';detail='';pending=null;render();}
  function render(){
    const nav=[['dashboard','Dashboard','dashboard'],['scan','Scan','scan'],['ships','Pengiriman','container'],['history','Riwayat','history'],['account','Kelola akun','users']];
    $('nav').innerHTML=nav.map(([v,l,i])=>'<button data-go="'+v+'" aria-current="'+(view===v?'page':'false')+'">'+icon(i)+l+'</button>').join('');
    $('brandIcon').innerHTML=icon('scan',21);
    if(view==='dashboard'){
      const stats=[['Scan hari ini',state.scans.filter(s=>day(s.at)===today()).length],['Pengiriman aktif',active().length],['Double scan hari ini',state.doubles],['User online',1]];
      $('content').innerHTML=head('Dashboard Gudang','',btn('Buka packing list','ships')+btn('Mulai pemindaian','scan','primary'))+
        '<div class="cards">'+stats.map(([l,n],i)=>'<section class="card" '+(i===2&&n?'style="background:#fef2f2;border-color:#fecaca"':'')+'><span>'+l+'</span><strong>'+n+'</strong></section>').join('')+'</div>'+
        panel('Pantauan sepatu sebelum pre-order',table(['Barcode','User','Jam','Kontainer','PO','Tujuan'],scanRows(state.scans.slice(0,20),true)),'<span class="live"><i></i> Realtime · demo</span>');
    } else if(view==='scan')renderScan();
    else if(view==='ships')renderShips();
    else if(view==='detail')renderDetail();
    else if(view==='history'){
      $('content').innerHTML=head('Riwayat scan')+
        '<section class="panel pad stack"><div class="fields"><label class="field">Dari tanggal<input id="from" type="date"></label><label class="field">Sampai tanggal<input id="to" type="date"></label><label class="field">Shipment<select id="histShip"><option value="">Semua</option>'+state.ships.map(s=>'<option value="'+esc(s.id)+'">'+esc(s.container)+'</option>').join('')+'</select></label><label class="field">Barcode<input id="histCode" placeholder="Cari barcode"></label></div><div class="actions"><button class="navy" id="apply">Terapkan filter</button><button id="clearFilter">Reset</button><button id="exportHistory">'+icon('download',16)+' CSV</button></div></section>'+
        panel('Hasil scan','<div id="histRows">'+table(['Barcode','User','Jam','Kontainer'],scanRows(state.scans))+'</div>');
      $('apply').onclick=()=>{$('histRows').innerHTML=table(['Barcode','User','Jam','Kontainer'],scanRows(filtered()));};
      $('clearFilter').onclick=()=>{['from','to','histCode'].forEach(k=>$(k).value='');$('histShip').value='';$('apply').click();};
      $('exportHistory').onclick=()=>download('riwayat-demo.csv',[['Barcode','User','Waktu','Kontainer'],...filtered().map(s=>[s.code,'Petugas Demo',s.at,ship(s.sid)?.container||''])]);
    } else if(view==='account'){
      $('content').innerHTML=head('Kelola akun','Profil simulasi untuk tampilan portofolio.')+
        '<section class="panel pad stack"><h2>Profil akun</h2><label class="field">Nama<input id="accountName" value="'+esc(state.name||'Petugas Demo')+'" maxlength="60"></label><label class="field">Bagian<input id="department" value="'+esc(state.department||'Operasional Gudang')+'" maxlength="60"></label><button class="navy" id="saveAccount">Simpan perubahan</button><p id="accountMsg" role="status"></p></section>';
      $('saveAccount').onclick=()=>{if(!$('accountName').value.trim())return;state.name=$('accountName').value.trim();state.department=$('department').value.trim();save();$('accountMsg').textContent='Profil demo disimpan.';};
    }
    save();
  }
  function filtered(){const f=$('from').value,t=$('to').value,sid=$('histShip').value,q=$('histCode').value.toLowerCase();return state.scans.filter(s=>(!f||day(s.at)>=f)&&(!t||day(s.at)<=t)&&(!sid||s.sid===sid)&&s.code.toLowerCase().includes(q));}
  const field=(name,label,val='',type='text')=>'<label class="field">'+label+'<input name="'+name+'" type="'+type+'" value="'+esc(val)+'" required maxlength="120"></label>';
  const shipFields=s=>'<div class="fields">'+field('container','Nomor kontainer',s?.container)+field('customer','Nama customer',s?.customer)+field('country','Negara tujuan',s?.country)+field('port','Pelabuhan tujuan',s?.port)+field('date','Tanggal pengiriman',s?.date||new Date().toISOString().slice(0,10),'date')+'</div>';
  function renderScan(){
    if(!active().some(s=>s.id===sid))sid=active()[0]?.id||'';
    const c=ship(sid),registered=c?.items.length||0,scanned=scans(sid).length,remaining=Math.max(registered-scanned,0),percent=registered?Math.min(100,Math.round(scanned/registered*100)):0;
    $('content').innerHTML=head('Pemindaian barang','Siapkan packing list dan verifikasi barang untuk pengiriman.',btn('Daftar pengiriman ↗','ships'),true)+
      '<section class="panel pad scan-top"><div class="stack"><h2 class="row-title">'+icon('package')+' Kontainer pengiriman</h2><select id="sid" aria-label="Kontainer"><option value="">+ Kontainer baru</option>'+active().map(s=>'<option value="'+esc(s.id)+'" '+(s.id===sid?'selected':'')+'>'+esc(s.container+' · '+s.customer)+'</option>').join('')+'</select>'+
      (c?'<div class="actions"><button id="detailList" class="btn">Lihat daftar per PO</button><button id="exportCSV">'+icon('download',14)+' Ekspor CSV</button></div>':'<p class="muted">Isi informasi kontainer baru di bawah.</p>')+'</div>'+
      '<div class="progress-info"><div class="numbers">'+[['Terdaftar',registered],['Dipindai',scanned],['Sisa',remaining]].map(([l,n],i)=>'<div><small>'+l+'</small><b class="'+(i===1?'green':'')+'">'+n+'</b></div>').join('')+'</div><div class="progress-label"><span>Progres pemindaian</span><span>'+percent+'%</span></div><div class="track" role="progressbar" aria-label="Progres pemindaian" aria-valuenow="'+percent+'" aria-valuemin="0" aria-valuemax="100"><div class="fill" style="width:'+percent+'%"></div></div></div></section>'+
      '<div class="scan-grid"><section class="panel pad stack"><div><h2>Impor packing list</h2><p class="muted">Unggah file sumber untuk data barang yang akan dipindai.</p></div>'+
      '<div class="actions"><a class="btn" href="template-daftar-barang.xlsx" download>'+icon('download',14)+' Template Excel</a><a class="btn" href="template-daftar-barang.csv" download>'+icon('download',14)+' Template CSV</a></div>'+
      '<label class="file" for="file">'+icon('upload',26)+'<span id="fileName">Pilih file Excel atau CSV</span><small class="muted">Format .xlsx atau .csv</small><input id="file" type="file" accept=".xlsx,.csv"></label>'+
      '<div id="preview"></div>'+(!c?'<fieldset><legend>Informasi kontainer baru</legend><p class="muted">Isi informasi pengiriman untuk menyimpan packing list.</p><div style="margin-top:10px">'+shipFields()+'</div></fieldset>':'')+
      '<p class="muted">Periksa data sebelum menyimpan. Simpan QR CODE dan SIZE sebagai teks di Excel.</p><button id="importBtn" class="primary" disabled>Impor</button><p id="importMsg" role="status" hidden></p></section>'+
      '<section class="panel pad stack"><div><h2 class="row-title">'+icon('scan',20)+' Pemindaian barcode</h2><p class="sub">'+(c?scanned+' terscan di '+esc(c.container):'Kontainer baru')+'</p></div>'+
      '<div class="preview" id="cameraPreview">'+icon('camera',34)+'<p>Kamera belum diaktifkan</p><small>Aktifkan untuk membaca QR dan barcode.</small></div>'+
      '<button id="cam" class="navy wide">'+icon('camera',16)+' Pindai dengan kamera</button>'+
      '<form id="scanForm" class="stack"><div class="manual"><label class="field">Input Manual<input id="code" class="mono" placeholder="Ketik atau tempel barcode" maxlength="128" required autocomplete="off"></label><button class="navy">Pindai</button></div></form>'+
      '<p class="muted">Gunakan kamera, scanner USB/Bluetooth, atau masukkan barcode secara manual dan tekan Enter.</p><p class="muted">Barcode contoh: <button id="sampleCode" class="sample-code" type="button">Isi barcode pertama</button></p><p id="feedback" role="status" hidden></p></section></div>';
    $('sid').onchange=e=>{stop();sid=e.target.value;pending=null;render();};
    if($('detailList'))$('detailList').onclick=()=>{detail=sid;stop();view='detail';render();};
    if($('exportCSV'))$('exportCSV').onclick=()=>exportManifest(c);
    $('file').onchange=async e=>{
      pending=null;$('importBtn').disabled=true;$('preview').replaceChildren();const f=e.target.files[0];if(!f)return;
      $('fileName').textContent=f.name;
      try{pending=await ManifestReader.read(f);$('preview').innerHTML='<h3>Preview impor · '+pending.length+' barcode</h3>'+table(ManifestReader.columns,pending.slice(0,5).map(i=>'<tr>'+[i.no,i.code,i.po,i.item,i.style,i.size,i.qty].map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join(''));$('importBtn').disabled=false;notice('importMsg','File siap diimpor.');}
      catch(err){notice('importMsg',err.message,true);}
    };
    $('importBtn').onclick=()=>{
      if(!pending)return;
      let target=ship(sid);
      if(!target){
        const f=Object.fromEntries([...document.querySelectorAll('.scan-grid [name]')].map(n=>[n.name,n.value.trim()]));
        if(Object.values(f).some(v=>!v)||!f.container||state.ships.some(s=>s.container.toLowerCase()===f.container.toLowerCase()))return notice('importMsg','Isi informasi kontainer dengan nomor unik.',true);
        target={...f,id:'s'+Date.now(),status:'OPEN',items:[]};state.ships.push(target);sid=target.id;
      }
      if(scans(sid).some(s=>!pending.some(i=>i.code===s.code)))return notice('importMsg','File harus memuat semua barcode yang sudah dipindai.',true);
      target.items=pending;pending=null;save();render();notice('importMsg','Packing list berhasil diimpor.');
    };
    $('scanForm').onsubmit=e=>{e.preventDefault();const code=$('code').value.trim();$('code').value='';scan(code);};
    $('cam').onclick=toggleCamera;
    $('sampleCode').onclick=()=>{if(c?.items.length){$('code').value=c.items[0].code;$('code').focus();}else notice('feedback','Impor packing list terlebih dahulu.',true);};
  }
  function notice(id,t,error=false){const n=$(id);if(!n)return;n.hidden=false;n.className='notice'+(error?' error':'');n.textContent=t;}
  function scan(code){
    if(!code)return;const c=ship(sid);
    if(!c||!c.items.length)return notice('feedback','Impor packing list terlebih dahulu.',true);
    if(!c.items.some(i=>i.code===code))return alertScan('BARCODE TIDAK ADA DI DAFTAR','Barcode: '+code+' · Kontainer: '+c.container,true);
    const previous=scans(sid).find(s=>s.code===code);
    if(previous){state.doubles++;save();return alertScan('DOUBLE SCAN','Barcode: '+code+' · Sudah discan oleh Petugas Demo · '+time(previous.at));}
    state.scans.unshift({sid,code,at:new Date().toISOString()});stop();save();render();
    $('success').textContent='SCAN BERHASIL · '+code;$('success').hidden=false;clearTimeout(successTimer);successTimer=setTimeout(()=>$('success').hidden=true,1200);
  }
  function alertScan(title,text,unlisted=false){stop();$('alertTitle').textContent=title;$('alertText').textContent=text;$('overlay').classList.toggle('unlisted',unlisted);$('overlay').hidden=false;$('dismiss').focus();if($('cam'))$('cam').textContent='Pindai dengan kamera';}
  async function toggleCamera(){
    if(camera){stop();render();return;}
    if(!navigator.mediaDevices?.getUserMedia||!('BarcodeDetector'in window))return notice('feedback','Kamera barcode tidak didukung browser ini. Gunakan input manual.',true);
    try{camera=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});const video=document.createElement('video');video.playsInline=true;video.muted=true;video.srcObject=camera;$('cameraPreview').replaceChildren(video);await video.play();$('cam').textContent='Matikan kamera';const detector=new BarcodeDetector();timer=setInterval(async()=>{if(!camera)return;try{const r=(await detector.detect(video))[0];if(r){stop();scan(r.rawValue);}}catch{}},450);}
    catch{stop();notice('feedback','Kamera tidak dapat diakses. Gunakan input manual.',true);}
  }
  function download(name,rows){
    const q=v=>'"'+String(v??'').replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"';
    const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function exportManifest(c){download('packing-list-demo.csv',[ManifestReader.columns,...c.items.map(i=>[i.no,i.code,i.po,i.item,i.style,i.size,i.qty])]);}
  function renderShips(){
    const rows=state.ships.map(s=>'<tr><td class="mono">'+esc(s.container)+'</td><td>'+esc(s.customer)+'</td><td>'+esc(s.port+', '+s.country)+'</td><td>'+esc(s.date)+'</td><td>'+scans(s.id).length+'</td><td><select data-status="'+esc(s.id)+'">'+Object.entries(labels).map(([k,v])=>'<option value="'+k+'" '+(s.status===k?'selected':'')+'>'+v+'</option>').join('')+'</select></td><td><div class="actions"><button data-detail="'+esc(s.id)+'">Daftar</button>'+(['OPEN','LOADING'].includes(s.status)?'<button data-scan="'+esc(s.id)+'">Scan</button>':'')+'<button data-edit="'+esc(s.id)+'">Edit</button><button data-delete="'+esc(s.id)+'">Hapus</button></div></td></tr>').join('');
    $('content').innerHTML=head('Pengiriman')+'<section class="panel pad stack"><h2>'+(editing?'Edit pengiriman':'Pengiriman baru')+'</h2><form id="shipForm" class="stack">'+shipFields(ship(editing))+'<div class="actions"><button class="navy">'+(editing?'Simpan perubahan':'Buat pengiriman')+'</button><button type="button" id="cancelEdit">Batal</button></div></form></section>'+
      panel('Daftar pengiriman',table(['Kontainer','Customer','Tujuan','Tanggal','Scan','Status','Aksi'],rows||empty(7)));
    $('shipForm').onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));Object.keys(f).forEach(k=>f[k]=f[k].trim());if(Object.values(f).some(v=>!v)||state.ships.some(s=>s.id!==editing&&s.container.toLowerCase()===f.container.toLowerCase()))return alert('Gunakan nomor kontainer unik.');if(editing)Object.assign(ship(editing),f);else state.ships.push({...f,id:'s'+Date.now(),status:'OPEN',items:[]});editing='';render();};
    $('cancelEdit').onclick=()=>{editing='';render();};
  }
  function renderDetail(){
    const c=ship(detail);if(!c)return go('ships');
    const rows=c.items.map(i=>'<tr>'+[i.no,i.code,i.po,i.item,i.style,i.size,i.qty,scans(c.id).some(s=>s.code===i.code)?'Dipindai':'Terdaftar'].map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('');
    $('content').innerHTML=head('Daftar barang',esc(c.container),btn('Kembali','ships'))+panel('Packing list',table(['NO','QR CODE','PO NO','PO ITEM','STYLE CODE','SIZE','QUANTITY','Status'],rows||empty(8)),'<button id="detailExport">'+icon('download',14)+' CSV</button>');
    $('detailExport').onclick=()=>exportManifest(c);
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.go)return go(b.dataset.go);
    if(b.dataset.scan){sid=b.dataset.scan;return go('scan');}
    if(b.dataset.detail){detail=b.dataset.detail;view='detail';return render();}
    if(b.dataset.edit){editing=b.dataset.edit;return render();}
    if(b.dataset.delete&&confirm('Hapus pengiriman dan scan demo terkait?')){state.ships=state.ships.filter(s=>s.id!==b.dataset.delete);state.scans=state.scans.filter(s=>s.sid!==b.dataset.delete);render();}
  });
  document.addEventListener('change',e=>{if(e.target.dataset.status&&ship(e.target.dataset.status)&&e.target.value in labels){ship(e.target.dataset.status).status=e.target.value;save();}});
  $('dismiss').onclick=()=>{$('overlay').hidden=true;$('code')?.focus();};window.addEventListener('pagehide',stop);render();
})();

