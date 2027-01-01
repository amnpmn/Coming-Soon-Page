(() => {
  const {pages, records}=window.siteCopy;
  const sections=document.querySelector('#section');
  const fields=document.querySelector('#fields');
  const status=document.querySelector('#status');
  const save=document.querySelector('#save');
  const groups=[];
  const add=(name,list)=>{
    sections.add(new Option(name,groups.length));
    groups.push(list);
  };
  function field(label,value,write,limit){
    return {label,value,initial:value,write,limit};
  }
  const order=['Home','About','Finance summary','PRAXIS Labs','Stage'];
  const rank=name=>order.indexOf(name.split(' · ')[0]);
  for(const group of Object.keys(pages).sort((a,b)=>rank(a)-rank(b))){
    add(group,Object.entries(pages[group]).map(([key,v])=>{
      let limit;
      if(group==='Stage')limit=20;
      if(/^Metric \d( unit)?$/.test(key))limit=5;
      return field(key,v,text=>pages[group][key]=text,limit);
    }));
  }
  // Keep overrides by record id so sorting and inserting items preserve edits.
  function collection(group,name,items){
    for(const item of items){
      const id=item.id || item.youtube || item.file || item.title;
      const edits=records[group]?.[id] || {};
      const list=[];
      for(const key of ['title','meta','summary','intro','result','heading','paragraphs','detail','duration']){
        const val=item[key];
        if(typeof val!=='string' && !Array.isArray(val)) continue;
        const multiple=Array.isArray(val);
        (multiple?val:[val]).forEach((original,i)=>{
          const label=multiple?(key==='result'?['Result','Result caption'][i]:'Paragraph '+(i+1)):key[0].toUpperCase()+key.slice(1);
          const current=multiple?edits[key]?.[i]:edits[key];
          list.push(field(label,current??original,text=>{
            const row=(records[group]??={})[id]??={};
            if(multiple){
              if(text===original) {
                if(row[key])delete row[key][i];
              } else (row[key]??={})[i]=text;
            }else if(text===original)delete row[key];
            else row[key]=text;
          },group==='awards' && ['title','result'].includes(key)?30:undefined));
        });
      }
      add(name+' · '+(edits.title||item.title),list);
    }
  }
  collection('projects','Projects',window.portfolio);
  collection('awards','Awards',awards);
  collection('videos','Videos',window.praxisVideos);
  const all=groups.flat();
  let dirty=false;
  function update(){
    const count=all.filter(f=>f.value!==f.initial).length;
    dirty=count>0;
    status.textContent=count?count+' unsaved '+(count===1?'change':'changes'):'No pending changes';
  }
  function render(){
    fields.replaceChildren();
    for(const f of groups[sections.selectedIndex]){
      const label=document.createElement('label');
      label.textContent=f.label;
      const input=document.createElement(f.initial.length>65?'textarea':'input');
      if(f.limit) input.maxLength=f.limit;
      input.required=true;
      input.value=f.value;
      input.oninput=()=>{
        f.value=input.value;
        input.setCustomValidity('');
        update();
      };
      label.append(input);
      fields.append(label);
    }
  }
  sections.onchange=render;
  document.querySelector('#reset').onclick=()=>{
    for(const f of groups[sections.selectedIndex]) f.value=f.initial;
    render();
    update();
  };
  save.onclick=()=>{
    for(const [i,group] of groups.entries()){
      const j=group.findIndex(f=>!f.value.trim());
      if(j===-1)continue;
      sections.selectedIndex=i;
      render();
      const empty=fields.children[j].lastChild;
      empty.setCustomValidity('Enter text or use Undo section to restore this section.');
      empty.reportValidity();
      return;
    }
    for(const f of all)if(f.value!==f.initial)f.write(f.value.trim());
    const source='window.siteCopy = '+JSON.stringify({pages,records},null,2)+';\n';
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([source],{type:'text/javascript;charset=utf-8'}));
    link.download='content.js';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    for(const f of all)f.initial=f.value=f.value.trim();
    dirty=false;
    status.textContent='Replace content.js in your site folder with the download, then refresh both tabs.';
    render();
  };
  window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}});
  render();
  update();
  save.disabled=false;
})();
