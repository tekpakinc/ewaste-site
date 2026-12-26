(async()=>{
  const hub='https://tek-pak-operations-hub.pitstop-pixie.chatgpt.site';
  const path=location.pathname.split('/').filter(Boolean),query=new URLSearchParams(location.search);
  const slug=path[1]==='team'?query.get('id'):path[1];
  const share=path[2]==='share'||query.get('share')==='1';
  const api=hub+'/api/public/card?id='+encodeURIComponent(slug);
  const $=s=>document.querySelector(s);
  const status=$('#loading');
  const blob=(data,type)=>URL.createObjectURL(new Blob([data],{type}));
  try{
    const response=await fetch(api,{cache:'no-store'});
    if(response.status===404){status.textContent='This business card is no longer available.';return}
    if(!response.ok)throw Error();
    const {name,title,email,photo}=await response.json();
    const url=location.origin+'/card/'+(path[1]==='team'?'team/?id='+encodeURIComponent(slug):slug+'/');
    const parts=name.trim().split(/\s+/),first=parts.shift(),last=parts.join(' ');
    document.title=name+' | NC Electronic Recycling';
    const show=()=>{status.remove();$('main').hidden=false};
    if(share){
      $("main").replaceWith($("#sharing").content.cloneNode(true));
      $('.eyebrow').textContent=name+' · '+title;
      $('.qr').src=api+'&format=qr';
      $('.qr').alt='QR code for '+name;
      $('.url').textContent=url.replace('https://','');
      $('#open').href=url;
      const link=$('#download');
      link.download=slug+'-QR.svg';
      link.href=api+'&format=qr';
      show();
      const svg=await fetch(link.href);
      if(svg.ok)link.href=URL.createObjectURL(await svg.blob());
      return;
    }
    $('h1').textContent=name;$('.intro').textContent=title;
    $('#mail').textContent='Email '+first;
    $('#address').textContent=email;
    $('#mail').href=$('#address').href='mailto:'+email;
    $('.share-link').href=url+(path[1]==='team'?'&share=1':'share/');
    const trigger=$('[data-contact-options]');
    trigger.hidden=true;trigger.style.display='none';
    let portrait='';
    if(photo){
      const image=$('#portrait');
      image.src=photo.startsWith('/business-cards/')?'/card/'+slug+'/photo.jpg':new URL(photo,hub).href;
      image.alt=name;image.style.display='block';
      image.onerror=()=>image.style.display='none';
    }
    show();
    if(photo)try{
      const r=await fetch($('#portrait').src);
      if(r.ok&&r.headers.get('content-type')?.startsWith('image/jpeg')){
        const file=await r.blob();const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)});
        portrait='PHOTO;ENCODING=b;TYPE=JPEG:'+data.split(',')[1];
      }
    }catch{}
    const esc=s=>s.replace(/\\/g,'\\\\').replace(/\r\n?|\n/g,'\\n').replace(/[,;]/g,'\\$&');
    const lines=['BEGIN:VCARD','VERSION:3.0','N:'+esc(last)+';'+esc(first)+';;;','FN:'+esc(name),'ORG:NC Electronic Recycling','TITLE:'+esc(title),'TEL;TYPE=WORK,VOICE:+13363551178','EMAIL;TYPE=INTERNET,WORK:'+esc(email),'URL:https://ncelectronicrecycling.com/','NOTE:A service of TEK-PAK Inc.',portrait,'END:VCARD'].filter(Boolean);
    trigger.href=blob(lines.map(l=>l.match(/.{1,74}/gu).join('\r\n ')).join('\r\n')+'\r\n','text/vcard;charset=utf-8');
    trigger.download=slug+'.vcf';
    const csv=[first,'',last,'NC Electronic Recycling',title,'336-355-1178',email,'SMTP',name,'https://ncelectronicrecycling.com/','A service of TEK-PAK Inc.'].map(v=>'"'+v.replace(/^\s*[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(',');
    trigger.dataset.csv=blob('\ufeffFirst Name,Middle Name,Last Name,Company,Job Title,Business Phone,E-mail Address,E-mail Type,E-mail Display Name,Web Page,Notes\r\n'+csv+'\r\n','text/csv;charset=utf-8');
    trigger.style.display='';trigger.hidden=false;
    const script=document.createElement('script');script.src='/card/contact-options.js?v=team2';document.head.append(script);
  }catch{status.textContent='Could not load this card. Please refresh to try again.'}
})();
