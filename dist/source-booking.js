import {HOTELS,FLIGHTS,costs,rub,snapshot} from './booking.js';
// Bind state and hit targets to the original Figma layers; no replacement UI.
export function sourceBooking({s,root,els,lookup,state,hit,onText,go,pending,render,toast,start}){
 const stage=state.screen,shown=['approved','trip'].includes(stage)?{...state,...state.approved}:state,c=costs(shown),h=HOTELS[shown.hotel];
 const text=(n,value)=>{const e=els.get(n.id);if(e)e.textContent=value;};
 const set=(original,value)=>s.nodes.filter(n=>n.text===original).forEach(n=>text(n,value));
 const photo=s.nodes.filter(n=>n.w>200&&n.fills?.some(f=>f.type==='IMAGE'&&f.visible!==false&&f.imageHash==='fbc2013d6e98a7b813eec2bf91fdf4c764147483'));
 for(const n of photo){const e=els.get(n.id);e.style.backgroundImage=`url('${h.photo}')`;e.style.backgroundSize='cover';e.style.backgroundPosition='center';}
 if(['hotel','mapFocus'].includes(stage)){
 set('Отель «Островок»','Отель «'+shown.hotel+'»');set('7 200 ₽ / ночь',rub(h.night)+' / ночь');set('14 400 ₽ за поездку',rub(c.hotel)+' за поездку');set('2',h.rating.replace('.0',''));set('Завтрак и отмена включены',h.note);set('Придется пояснять',c.over?'Придётся пояснить: +'+rub(c.over):'Билеты и отель в лимите');
 set('Лимит 6 000 ₽       +1 200 ₽ / ночь','Билеты + отель: '+rub(c.total)+' / 25 000 ₽');set('+20% · нужно пояснить',c.over?'+'+rub(c.over)+' · нужно пояснить':'Осталось '+rub(c.remaining));
 if(stage==='mapFocus'){set('Островок',shown.hotel);set('Не в лимите',c.over?'Не в лимите':'В лимите');const badge=s.nodes.find(n=>n.text==='Не в лимите');els.get(badge.parent).style.background=c.over?'#ffbcc1':'#c6ead4';return false;}
 const bar=els.get('161:86390'),excess=els.get('161:86391');if(bar&&excess){const used=Math.min(298,298*c.total/25000);bar.style.width=used+'px';excess.style.left=Math.min(298,used+4)+'px';excess.style.width=Math.max(0,294-used)+'px';if(c.over){bar.style.width=(298*25000/c.total-4)+'px';excess.style.left=(298*25000/c.total)+'px';excess.style.width=(298*c.over/c.total)+'px';}}
 for(const name of ['Татыржа','Рядовой','Манулы']){const n=s.nodes.find(n=>n.text===name),p=lookup.get(n.parent),card=p;hit('Другой отель '+name,card,()=>{state.hotel=name;state.noHotel=false;render()});const caption=s.nodes.find(n=>n.parent===p.id&&n.text!==name&&n.text);if(caption)text(caption,rub(HOTELS[name].night)+' / ночь');}
 onText('Выбрать','Подтвердить отель',()=>{state.noHotel=false;state.editReturn=false;go('review')});return true;
 }
 if(!['flights','review','approved','trip','result'].includes(stage))return false;
 const route=shown.route?'СПб — Москва':'СПб — Казань';
 for(const n of s.nodes){if(!n.text)continue;if(/Москва [→—-] Казань/.test(n.text))text(n,route);if(n.text==='12 800 ₽')text(n,rub(c.flight));if(n.text==='14 400 ₽')text(n,rub(c.hotel));if(['29 300 ₽','14 900 ₽','14 800 ₽'].includes(n.text))text(n,rub(c.trip));if(n.text==='«Рядом» · 2 ночи')text(n,shown.noHotel?'Своё проживание':'«'+shown.hotel+'» · 2 ночи');if(n.text.startsWith('7–9 декабря ·'))text(n,'7–9 декабря · '+rub(c.trip));}
 if(stage==='flights'){
 // A ticket is one card: inner sections must not cut rounded notches into its edges.
 for(const card of s.nodes.filter(n=>n.parent===s.id&&n.w>300&&n.h>300&&n.h<400)){
  const sections=s.nodes.filter(n=>n.parent===card.id&&n.w>300&&n.h>100).sort((a,b)=>a.y-b.y);
  if(sections.length===2){els.get(card.id).style.background='#202126';els.get(card.id).style.borderRadius='20px';els.get(card.id).style.overflow='hidden';els.get(sections[0].id).style.borderRadius='20px 20px 0 0';els.get(sections[1].id).style.borderRadius='0 0 20px 20px';}
 }
 const choices=s.nodes.filter(n=>n.text==='Выбрать').sort((a,b)=>a.y-b.y);
 choices.forEach((n,i)=>{const low=i?choices[i-1].y+30:120,high=n.y+40,price=costs({...state,flight:i});for(const t of s.nodes.filter(t=>t.text&&t.y>low&&t.y<high)){if(t.text==='12 800 ₽')text(t,rub(price.flight));if(t.text==='MOW')text(t,'LED');if(t.text==='KZN'){text(t,state.route?'MOW':'KZN');Object.assign(els.get(t.id).style,{left:'auto',right:'0px',width:'90px',textAlign:'right',whiteSpace:'nowrap'});}if(t.text==='В лимите'){text(t,price.over?'Не в лимите':'В лимите');Object.assign(els.get(t.id).style,{left:'auto',right:'0px',width:'90px',textAlign:'right',color:price.over?'#ffdd2d':'#9bc9ac'});}if(t.text.includes('Без пересадок'))text(t,FLIGHTS[i].note);}const p=lookup.get(n.parent);let card=p;while(lookup.has(card.parent)&&lookup.get(card.parent).h<500)card=lookup.get(card.parent);hit('Выбрать перелёт '+(i+1),{x:26,y:i?508:140,w:350,h:340},()=>{state.flight=i;const next=state.editReturn?'review':'map';state.editReturn=false;go(next)});});return true;
 }
 if(stage==='approved'){set('СОГЛАСОВАНО · ВЕРСИЯ 1','СОГЛАСОВАНО · ВЕРСИЯ '+state.version);onText('К поездке','Открыть согласованную поездку',()=>go('trip'));return true;}
 const edit=(next)=>{state.editReturn=stage==='review';if(stage==='trip'){state.mode='edit';Object.assign(state,state.approved);pending(next,'Проверяем право на изменение')}else go(next)};
 if(stage==='trip'||stage==='review'){
 s.nodes.filter(n=>n.text==='Изменить').sort((a,b)=>a.x-b.x).forEach((n,i)=>{let p=lookup.get(n.parent);while(lookup.has(p.parent)&&lookup.get(p.parent).w<200)p=lookup.get(p.parent);hit(i?'Изменить отель':'Изменить перелёт',p,()=>edit(i?'map':'flights'));});
 if(stage==='trip'){onText('ой-ой, я передумал','Изменить поездку',()=>edit('flights'));return true;}
 const n=s.nodes.find(n=>n.text==='Там сям туда-сюда');if(n){els.get(n.id).style.visibility='hidden';const field=document.createElement('textarea');field.className='source-field';field.setAttribute('aria-label','Причина изменения или превышения лимита');Object.assign(field.style,{left:n.x+'px',top:n.y+'px',width:n.w+'px',height:n.h+'px',fontSize:n.size+'px'});field.value=state.reason;field.oninput=()=>state.reason=field.value;root.append(field);}
 set('Причина превышения лимита',c.over?'Причина превышения лимита':state.mode==='edit'?'Причина изменения':'Комментарий к поездке');set('В лимите',c.over?'Лимит превышен на '+rub(c.over):'В лимите · осталось '+rub(c.remaining));
 onText('Отправить на согласование','Отправить на согласование',()=>{if((c.over||state.mode==='edit')&&!state.reason.trim()){toast('Добавь причину перед отправкой');return;}state.outcome=state.noHotel&&['Офис','Под мостом ночевать буду'].includes(state.stay)?'rejected':'approved';const old=state.version;state.log.push(`Версия ${state.mode==='create'?1:old+1}: ${rub(c.total)}; ${state.mode==='create'?'на согласовании':state.outcome}; ${state.reason}`);if(state.mode==='edit'&&state.outcome==='approved'){state.previousApproved=state.approved;state.approved=snapshot(state);state.version++;}pending('result',state.mode==='create'?'Отправляем заявку':'Повторное согласование версии '+(old+1));});return true;
 }
 if(stage==='result'){
 if(state.mode==='create'){set('Дарья проверит поездку и превышение\nлимита отеля на 2 400 ₽.',c.over?'Дарья проверит поездку и превышение\nобщего лимита на '+rub(c.over)+'.':'Дарья проверит поездку.\nБилеты и отель в лимите 25 000 ₽.');onText('Выбрать новую командировку','Новая командировка',()=>start(state.flow));}
 else {const denied=state.outcome==='rejected',old=state.previousApproved||state.approved;set('Изменения не согласованы',denied?'Изменения не согласованы':'Изменения согласованы');set('Версия 1 действует','Версия '+state.version+' действует');for(const n of s.nodes){if(n.text?.includes('ВЕРСИЯ 2'))text(n,(denied?'ОТКЛОНЕНО':'СОГЛАСОВАНО')+' · ВЕРСИЯ '+(denied?state.version+1:state.version));if(n.text?.startsWith('7–9 декабря ·')&&n.y>600)text(n,'7–9 декабря · '+rub(costs({...state,...old}).trip));if(n.text?.includes('Спасибо, что поддержали'))text(n,state.consent?'Спасибо, что поддержали Антонов!\nДарья Хохлова · 30 ноя, 12:20':'Своё проживание согласовано.\nДарья Хохлова · 30 ноя, 12:20');}onText('К поездке','Вернуться к поездке',()=>go('trip'));}return true;
 }
}
