import {Speak,Lens,Dictate} from './media'
import {Mic,Camera,MessagesSquare,X,ChevronRight,AudioLines} from 'lucide-react'
import {converse,type Exchange} from './study'
import {units,lessons} from './course'
import {Read,ai,correct} from './study'
import {titles,styles,vocab} from './styles'
let sessionKey=''
import variants from './variants'
import React,{useState as state,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Home,Languages,Layers,Bookmark,Settings,Volume2,Turtle,ArrowRight,ArrowLeftRight,Trash2,Plus,Check,BookOpen} from 'lucide-react'
import data from './data.json'
const names=['영어','일본어','중국어','스페인어'],codes=['en-US','ja-JP','zh-CN','es-ES'],days=[1,3,7,14,30]
const tabs=['홈','번역','복습','보관함','설정'],icons=[Home,Languages,Layers,Bookmark,Settings]
type Card={l:number,k:string,f:string,d:number,n:number,m:number,word?:boolean,star?:boolean,wrong?:boolean}
const make=(l:number,k:string,f:string):Card=>({l,k,f,d:0,n:0,m:0})
const seed=names.flatMap((_,i)=>data.map(r=>make(i,r[0],r[i+1])))
const init={edition:7,previousCourses:[] as Progress[],courses:names.map(()=>({unit:0,best:[]} as Progress)),goal:5,speed:1,remember:true,history:[] as Card[],events:[] as EventRow[],cards:seed.slice().filter(c=>data.slice(0,5).some(r=>r[0]===c.k)),lang:0,dark:matchMedia('(prefers-color-scheme: dark)').matches,log:[] as number[]}
type Model=typeof init
const date=(n:number)=>new Date(n).toLocaleDateString('ko-KR')
const norm=(s:string)=>s.trim().toLowerCase().replace(/[\s.?!。！？]+$/g,'')
let db:IDBDatabase
const root=createRoot(document.getElementById('root')!)
const req=indexedDB.open('flow-v1',1)
req.onupgradeneeded=()=>req.result.createObjectStore('store')
const fail=()=>alert('저장 공간을 확인하세요. 변경사항이 저장되지 않을 수 있습니다.')
req.onerror=fail
req.onsuccess=()=>{db=req.result;const read=db.transaction('store').objectStore('store').get('state');read.onerror=fail;read.onsuccess=()=>root.render(<App initial={read.result||init}/>)}
function upgrade(x:Partial<Model>){
 const base={...init,...x}
 if(x.edition===7||!x.courses)return base
 return {...base,edition:7,previousCourses:x.courses,courses:x.courses.map(p=>({unit:p.unit,best:p.best.map((v,i)=>i===1||i>=6?0:v)} as Progress))}
}
function App({initial}:{initial:Model}){
const [s,set]=state(()=>upgrade(initial)),[tab,page]=state(0),[q,search]=state(''),[show,reveal]=state(false),[now,tick]=state(Date.now()),[offline,ready]=state(false)
useEffect(()=>{document.body.className=s.dark?'dark':'';const t=db.transaction('store','readwrite');t.onabort=fail;t.objectStore('store').put(s,'state')},[s])
useEffect(()=>{const t=setInterval(()=>tick(Date.now()),15000);if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>ready(true)).catch(()=>{});return()=>clearInterval(t)},[])
const l=s.lang,name=names[l],deck=s.cards.filter(c=>c.l===l),due=deck.filter(c=>c.d<=now).sort((a,b)=>a.d-b.d),item=due[0],today=s.log.filter(t=>date(t)===date(now)).length,example=data[Math.floor(now/86400000)%data.length]
const [quiz,launch]=state(''),[filter,choose]=state('전체')
const progress=s.courses[l]
const [practice,showPractice]=state<Card|null>(null)
const media={api:()=>sessionKey,update:(v:string)=>{sessionKey=v;window.dispatchEvent(new Event('keychange'))},lang:name}
function rehearse(c:Card){window.speechSynthesis?.cancel();showPractice(c)}
const [scene,selectScene]=state(-1)
function talk(n=-1){selectScene(n);go(6)}
function go(i:number){launch('');choose('전체');page(i);reveal(false);search('');tick(Date.now());window.scrollTo(0,0)}
function same(c:Card,b:Card){return c.l===b.l&&c.k===b.k&&c.f===b.f}
function save(c:Card){set(old=>old.cards.some(b=>same(b,c))?old:{...old,cards:[c,...old.cards]})}
function star(c:Card){set(old=>({...old,cards:old.cards.some(b=>same(b,c))?old.cards.map(b=>same(b,c)?{...b,star:!b.star}:b):[{...c,star:true},...old.cards]}))}
function remember(c:Card){set(old=>old.remember?{...old,history:[c,...old.history.filter(b=>!same(b,c))].slice(0,50)}:old)}
function mark(item:Card,ok:boolean,ms:number,mode:string){
 const t=Date.now();set(old=>({...old,events:[...old.events,{t,l:item.l,ok,ms,mode}],log:[...old.log,t],cards:old.cards.map(c=>same(c,item)?{...c,wrong:!ok,n:ok?Math.min(4,c.n+1):0,d:t+(ok?days[c.n]*86400000:600000),m:c.m+Number(!ok)}:c)}));tick(t)
}
function start(scope='전체'){go(2);launch(scope)}
function grade(ok:boolean){const t=Date.now();set({...s,cards:s.cards.map(c=>c===item?{...c,wrong:!ok,n:ok?Math.min(4,c.n+1):0,d:t+(ok?days[c.n]*86400000:600000),m:c.m+Number(!ok)}:c),log:[...s.log,t]});reveal(false);tick(t)}
function audio(c:Card,rate:number){
 if(!window.speechSynthesis)return alert('이 브라우저에서 음성을 지원하지 않습니다.')
 speechSynthesis.cancel()
 const lang=codes[c.l]
 const text=c.l===1?c.f.replace(/(明後日|明明日|明日香|明日葉)|明日/gu,(match)=>match==='明日'?'あした':match):c.f
 const voices=speechSynthesis.getVoices()
 const voice=voices.find(v=>v.lang.replace('_','-').toLowerCase()===lang.toLowerCase())||voices.find(v=>v.lang.split(/[-_]/)[0].toLowerCase()===lang.slice(0,2))
 if(c.l===1&&voices.length&&!voice)return alert('일본어 음성을 찾지 못했어요. 기기 음성 합성 설정에서 일본어 음성을 설치한 뒤 다시 열어 주세요.')
 const u=new SpeechSynthesisUtterance(text)
 if(voice)u.voice=voice
 u.lang=lang;u.rate=rate*s.speed;u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))alert('언어 음성과 음량을 확인하세요.')};speechSynthesis.speak(u)
}
function buttons(c:Card,add=false){const has=s.cards.find(b=>same(b,c));return <div className="actions"><button aria-label="즐겨찾기" aria-pressed={!!has?.star} onClick={()=>star(c)}>{has?.star?"★":"☆"}</button><button onClick={()=>audio(c,1)}><Volume2/>듣기</button><button onClick={()=>audio(c,.65)}><Turtle/>느리게</button><button onClick={()=>rehearse(c)}><Mic/>따라 말하기</button>{add&&<button disabled={!!has} onClick={()=>save(c)}>{has?<Check/>:<Plus/>}{has?'저장됨':'저장'}</button>}</div>}
function backup(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));a.download='FlowNote-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
async function restore(file:File){try{
const raw=JSON.parse(await file.text())
const b:Model={...init,...raw}
if(!Array.isArray(b.courses)||b.courses.length!==4||!b.courses.every(p=>p&&Number.isInteger(p.unit)&&p.unit>=0&&p.unit<10&&Array.isArray(p.best)&&p.best.length<=10&&p.best.every(v=>Number.isInteger(v)&&v>=0&&v<=4)&&(p.level==null||Number.isInteger(p.level))))throw Error()
if(!Array.isArray(raw.cards)||!Array.isArray(raw.log)||!Array.isArray(b.events)||!b.events.every(r=>r&&Number.isFinite(r.ms)&&Number.isFinite(r.t))||!Array.isArray(b.history)||!b.history.every(c=>c&&typeof c.k==='string'&&typeof c.f==='string'&&names[c.l])||![3,5,10,15,20,30].includes(b.goal)||![.6,.8,1,1.2,1.5].includes(b.speed))throw Error()
if(!Number.isInteger(b.lang)||!names[b.lang]||typeof b.dark!=='boolean'||!Array.isArray(b.log)||!b.log.every(Number.isFinite)||!Array.isArray(b.cards)||!b.cards.every(c=>Number.isInteger(c.l)&&names[c.l]&&typeof c.k==='string'&&typeof c.f==='string'&&Number.isFinite(c.d)&&Number.isInteger(c.n)&&days[c.n]&&Number.isInteger(c.m)))throw Error()
if(confirm('기존 기록 전체를 백업의 '+b.cards.length+'개 카드와 학습 기록으로 교체할까요?')){set(upgrade(raw));go(0)}
}catch{alert('FlowNote 웹앱에서 저장한 백업인지 확인하세요.')}}
return <main><header><b><img src="./180.png" alt=""/>FlowNote</b><select aria-label="학습 언어" value={l} onChange={e=>{set({...s,lang:+e.target.value});go(tab)}}>{names.map((n,i)=><option key={n} value={i}>{n}</option>)}</select></header>
{tab===7&&<><div className="row"><h1>사진 번역</h1><button onClick={()=>go(1)}>텍스트 번역</button></div><Lens key={l} {...media} actions={(k,f)=><><Copy value={f}/>{buttons(make(l,k,f),true)}</>}/></>}
{tab===6&&<Talk l={l} key={l} scene={scene} back={()=>go(0)} buttons={buttons}/>}
{tab===5&&<Course talk={talk} key={l} l={l} p={progress} update={p=>set(old=>({...old,courses:old.courses.map((v,i)=>i===l?p:v)}))} buttons={buttons} save={save} mark={mark} play={c=>audio(c,1)} exit={()=>go(0)}/>}
{tab===0&&<>
<h1>오늘의 {name} 공부</h1>
<section className="hero"><small>오늘의 목표 · 전체 언어</small><h3>{today} / {s.goal}회</h3><div className="ring" style={{background:'conic-gradient(#cefc84 '+Math.min(100,today*100/s.goal)+'%,#ffffff33 0)'}}><b>{Math.min(100,today*100/s.goal)}%</b></div>
<button onClick={()=>go(item?2:1)}>{item?'복습 시작 · '+due.length+'개':'새 문장 번역'}<ArrowRight/></button></section>
<div className="shortcuts">
<button onClick={()=>go(1)}><Languages/>바로 번역</button>
<button onClick={()=>go(7)}><Camera/>사진 번역</button>
<button onClick={()=>rehearse(item||deck[0]||make(l,example[0],example[l+1]))}><AudioLines/>말하기</button>
<button onClick={()=>talk()}><MessagesSquare/>AI 회화</button></div>
<h2>학습 이어가기</h2>
<section className="paths">
<button onClick={()=>go(5)}><BookOpen/><span>단계별 학습 · {progress.best.filter(x=>x>=3).length}/10<small>{progress.unit+1}강 · {units[progress.unit][0]}</small></span><ChevronRight/></button>
<button onClick={()=>start()}><Layers/><span>맞춤 퀴즈 시작<small>듣기부터 문장 배열까지 5가지 유형</small></span><ChevronRight/></button>
<button onClick={()=>go(3)}><Bookmark/><span>보관함 · {deck.length}개<small>저장한 표현과 오답 노트</small></span><ChevronRight/></button>
</section><h2>오늘의 표현</h2><section><span className="pill">{name} · 매일 한 표현</span><h3>{example[l+1]}</h3><p>{example[0]}</p>{buttons(make(l,example[0],example[l+1]),true)}</section>
<small>누적 학습 {s.log.length}회 · 학습한 날 {new Set(s.log.map(date)).size}일</small><Stats s={s}/></>}
{tab===1&&<Translate camera={()=>go(7)} switchTo={n=>set({...s,lang:n})} {...{l,deck,buttons,save,remember}} history={s.history.filter(c=>c.l===l)} remove={c=>set({...s,history:s.history.filter(b=>b!==c)})} autoSave={s.remember}/>}
{tab===2&&quiz&&<Quiz deck={deck} first={quiz} mark={mark} play={c=>audio(c,1)} exit={()=>go(2)}/>}{tab===2&&!quiz&&<><h1>오늘의 복습</h1><button className="primary" onClick={()=>start()}>맞춤 퀴즈 시작</button><div className="actions"><button onClick={()=>start("오답 노트")}>오답 노트 풀기</button></div><section className="center">{item?<><span className="pill">{name} · {due.length}개 남음</span><h3>{item.k}</h3>{show?<><hr/><h3 className="blue">{item.f}</h3>{buttons(item)}<button className="primary" onClick={()=>grade(true)}>기억했어요 · {days[item.n]}일 뒤</button><div className="actions"><button onClick={()=>grade(false)}>다시 연습 · 10분 뒤</button></div></>:<><p>{name}로 먼저 말해 보세요.</p><button className="primary" onClick={()=>reveal(true)}>정답 확인</button></>}</>:<><Check/><h3>지금 복습할 카드가 없어요</h3>{deck.length>0&&<p>다음 복습 · {new Date(Math.min(...deck.map(c=>c.d))).toLocaleString('ko-KR')}</p>}<button className="primary" onClick={()=>go(1)}>표현 추가하기</button></>}</section></>}
{tab===3&&<><h1>보관함 · {deck.length}</h1><div className="actions">{['전체','단어장','문장함','즐겨찾기','오답 노트'].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>choose(f)}>{f}</button>)}</div><button className="primary" style={{marginBottom:14}} onClick={()=>start(filter)}>{filter} 퀴즈</button><input placeholder="단어 또는 문장 검색"  value={q} onChange={e=>search(e.target.value)}/>{deck.filter(c=>filter==="전체"||(filter==="단어장"?c.word:filter==="문장함"?!c.word:filter==="즐겨찾기"?c.star:c.wrong)).filter(c=>(c.k+' '+c.f).toLowerCase().includes(q.toLowerCase())).map((c,i)=><section key={i}><div className="row"><small>{c.d<=now?'복습 가능':date(c.d)+' 복습'} · 다시 연습 {c.m}회</small><button aria-label="카드 삭제" onClick={()=>confirm('이 카드를 삭제할까요?')&&set({...s,cards:s.cards.filter(x=>x!==c)})}><Trash2/></button></div><h3>{c.f}</h3><p>{c.k}</p>{buttons(c)}<div className="actions"><button onClick={()=>{set({...s,cards:s.cards.map(x=>x===c?{...x,d:-Date.now()}:x)});go(2)}}>지금 복습</button></div></section>)}{!deck.length&&<button className="primary" onClick={()=>go(1)}>첫 표현 추가</button>}</>}
{tab===4&&<><h1>설정</h1><section><b>FlowNote 1.0.1 · 학습 설정</b>
<label className="row">하루 목표<select value={s.goal} onChange={e=>set({...s,goal:+e.target.value})}>{[3,5,10,15,20,30].map(n=><option key={n} value={n}>{n}회</option>)}</select></label>
<label className="row">발음 속도<select value={s.speed} onChange={e=>set({...s,speed:+e.target.value})}>{[.6,.8,1,1.2,1.5].map(n=><option key={n} value={n}>{n}배</option>)}</select></label>
<label><input type="checkbox" style={{width:20}} checked={s.remember} onChange={e=>set({...s,remember:e.target.checked})}/> 번역 기록 자동 저장</label>
<small>대표 결과 50개까지 이 기기에 남고 백업에도 포함됩니다.</small><button className="choice" onClick={()=>confirm('모든 언어의 번역 기록만 지울까요?')&&set({...s,history:[]})}>번역 기록 전체 삭제</button>
<button className="choice" onClick={()=>{sessionKey='';alert('메모리에서 API 키를 지웠어요.')}}>AI 키 지우기</button></section><section><div className="row">다크 모드<button className="sub" style={{flex:'none'}} onClick={()=>set({...s,dark:!s.dark})}>{s.dark?'켜짐':'꺼짐'}</button></div><hr/><b>오프라인 학습 · {offline?'준비됨':'준비 상태 확인 중'}</b><p>기본 표현과 저장한 카드로 공부할 수 있어요. 외부 번역에는 인터넷이 필요합니다.</p></section><section><b>기록 백업 및 복원</b><p>기록은 이 브라우저에만 저장됩니다. 홈 화면 앱과 Safari의 기록은 분리될 수 있어요. 앱 삭제 전 백업하세요. JSON 파일은 암호화되지 않습니다.</p><button className="primary" onClick={backup}>전체 백업 다운로드</button><label>백업 파일로 복원<input type="file" accept=".json,application/json" onChange={e=>{const f=e.target.files?.[0];if(f)restore(f);e.target.value=''}}/></label></section><section><b>iPhone 홈 화면에 추가</b><p>Safari에서 공유 → 홈 화면에 추가 → 웹 앱으로 열기 → 추가를 선택하세요. 먼저 홈 화면에서 앱을 열고 학습을 시작하세요.</p></section></>}
<nav>{tabs.map((t,i)=>{const Icon=icons[i];return <button key={t} className={tab===i?'blue':''} onClick={()=>go(i)}><Icon/>{t}</button>})}</nav>
{practice&&<dialog className="practice" aria-label="따라 말하기" ref={el=>{if(el&&!el.open)el.showModal()}} onClose={()=>{window.speechSynthesis?.cancel();showPractice(null)}}>
<div className="row"><b>따라 말하기 · {name}</b><button aria-label="닫기" onClick={e=>e.currentTarget.closest('dialog')?.close()}><X/></button></div>
<h3>{practice.f}</h3><small>{practice.k}</small><Speak {...media} target={practice.f} code={codes[l]} play={r=>audio(practice,r)}/></dialog>}
</main>
}
type Choice={title:string,c:Card,why?:string,hint?:string}
function Gloss({l,text,words,save,deck}:{save:(c:Card)=>void,deck:Card[],l:number,text:string,words:string[][]}){
 const [word,pick]=state(''),[answer,explain]=state('')
 const [meaning,define]=state('')
 function add(w:string,d:string){const saved=deck.some(c=>c.f===w&&c.k===d);return <button disabled={saved||!w||!d} className="choice" onClick={()=>save({...make(l,d,w),word:true})}>{saved?'저장됨':'단어장에 저장 · '+w}</button>}
 const lex=words.length?words:vocab.filter(([w])=>text.toLowerCase().includes(w)).slice(0,5)
 async function find(){
 const term=word.trim()
 if(!term)return
 explain('찾는 중…')
 try{const r=await fetch('https://api.mymemory.translated.net/get?'+new URLSearchParams({q:term,langpair:codes[l]+'|ko-KR'}),{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(12000)})
 const o=await r.json(); if(Number(o.responseStatus)!==200||typeof o.responseData?.translatedText!=='string')throw Error()
 define(o.responseData.translatedText);explain(term+' · '+o.responseData.translatedText)}catch{explain('뜻을 찾을 수 없어요.')}
 }
 let tokens:string[]=[]
 try{tokens=Array.from(new Intl.Segmenter(codes[l],{granularity:'word'}).segment(text)).filter(a=>a.isWordLike).map(a=>a.segment)}catch{tokens=text.split(' ')}
 return <section><b>단어와 숙어</b>{lex.map(([w,d],i)=><p key={i}><strong className="blue">{w}</strong> · {d}{add(w,d)}</p>)}
 <p>단어를 눌러 추가하거나 숙어를 입력하세요.</p><div className="actions">{Array.from(new Set(tokens)).slice(0,18).map(w=><button key={w} disabled={answer==='찾는 중…'} onClick={()=>{pick((word+(l===1||l===2?'':' ')+w).trim());define('');explain('')}}>{w}</button>)}</div>
 <input style={{marginTop:12}} value={word} placeholder="뜻이 궁금한 표현" disabled={answer==="찾는 중…"} onChange={e=>{pick(e.target.value);define("");explain("")}}/><button className="primary" disabled={!word.trim()||answer==='찾는 중…'} onClick={find}>뜻 찾기</button><small>선택한 표현만 MyMemory로 전송해요.</small><p>{answer}</p>{word&&<><input placeholder="한국어 뜻 직접 입력 또는 수정" value={meaning} onChange={e=>define(e.target.value)}/>{add(word.trim(),meaning.trim())}</>}</section>
}
function Translate({l,deck,buttons,save,remember,history,remove,autoSave,switchTo,camera}:{camera:()=>void,switchTo:(n:number)=>void,autoSave:boolean,history:Card[],remove:(c:Card)=>void,save:(c:Card)=>void,remember:(c:Card)=>void,l:number,deck:Card[],buttons:(c:Card,b:boolean)=>React.ReactNode}){
 const [rev,flip]=state(false),[q,input]=state(''),[rows,setRows]=state<Choice[]>([]),[note,msg]=state(''),[busy,wait]=state(false),[manual,edit]=state('')
 const [key,setKey]=state(sessionKey),[words,learn]=state<string[][]>([])
 useEffect(()=>{const sync=()=>setKey(sessionKey);window.addEventListener('keychange',sync);return()=>window.removeEventListener('keychange',sync)},[])
 const [tip,tutor]=state<any>(null)
 async function feedback(){
 change(v);wait(true);flip(true)
 try{const r=await correct(key,v,names[l]);tutor(r);setRows([{title:'문법 교정',c:make(l,r.meaning,r.corrected),why:r.why},...(r.natural!==r.corrected?[{title:'자연스러운 표현',c:make(l,r.meaning,r.natural)}]:[])])}
 catch{msg('교정 요청 실패 · 언어, 키와 사용 한도를 확인해 주세요.')}
 finally{wait(false)}
 }
 const [auto,detect]=state(true)
 const suggested=/[가-힣]/.test(q)?l:/[ぁ-ヿ]/.test(q)?1:/[¿¡ñáéíóú]|\b(hola|gracias|quiero|cómo|usted)\b/i.test(q)?3:/[一-龯]/.test(q)?(l===1?1:2):/\b(hello|where|please|thank|what|you|how|are|can)\b/i.test(q)?0:l
 useEffect(()=>{if(rows.length&&rows[0].c.l===l)remember(rows[0].c)},[rows])
 function typed(x:string){
 if(auto&&x.trim()){
 const ko=/[가-힣]/.test(x),foreign=/[a-zA-Zぁ-ヿ一-龯áéíóúñ]/.test(x)
 if(ko||foreign)flip(!ko)
 }
 change(x)
 }
 useEffect(()=>{change(q);if(auto&&q)flip(!/[가-힣]/.test(q))},[l])
 const a=rev?names[l]:'한국어',b=rev?'한국어':names[l],v=q.trim()
 function change(x:string){tutor(null);learn([]);input(x);setRows([]);msg('');edit('')}
 const from=(c:Card)=>rev?c.f:c.k,to=(c:Card)=>rev?c.k:c.f
 function lookup(x:string){
 const key=(t:string)=>norm(t).replace(/\s/g,'')
 const matches=(c:Card)=>!!key(x)&&key(from(c))===key(x)
 const list:Choice[]=[]
 const add=(title:string,c:Card)=>{if(!list.some(y=>norm(to(y.c))===norm(to(c))))list.push({title,c})}
 const i=[...data,...variants].findIndex(r=>matches(make(l,r[0],r[l+1])))
 if(i>=0){
 const j=i%22
 const labels=['기본 표현',j>=16?'활용 예문 1':[3,4,15].includes(j)?'가게에서':j===5?'정중한 부탁':'편한 말투',j>=16?'활용 예문 2':['정중한 부탁','정중한 부탁','길을 물을 때','신용카드로 결제할 때','메뉴 추천을 받을 때','짧게 주문할 때','정중한 초대','촬영 가능 여부','대기 시간','따로 결제할 때','안부까지 물을 때','감사를 강조할 때','잠들기 전 인사','하루를 응원할 때','격식 있는 인사','정중한 질문'][j]]
 const group=[data[j],variants[j],variants[j+22]]
 const first=Math.floor(i/22)
 for(const p of [first,0,1,2]){const r=group[p];add(labels[p],make(l,r[0],r[l+1]))}
 }
 deck.filter(matches).forEach(c=>add('내 보관함',c))
 return list
 }
 function expand(base:Choice[]){
 const main=base[0];if(!main)return []
 const target=to(main.c)
 const out=[main]
 const exists=(t:string)=>out.some(r=>norm(to(r.c))===norm(t))
 for(const o of styles(target,rev?4:l)){
 if(!exists(o.text))out.push({title:o.title,why:o.why,c:make(l,rev?o.text:main.c.k,rev?main.c.f:o.text)})
 }
 for(const c of base.slice(1))if(!exists(to(c.c))&&out.length<6)out.push(c)
 return out
 }
 async function run(x:string){
 change(x)
 if(key.trim()){
 wait(true)
 try{
 const obj=await ai(key.trim(),x,a,b)
 const used=new Set<string>(),cards:Choice[]=[]
 obj.rows.forEach((o:any,i:number)=>{if(!used.has(norm(o.text))){used.add(norm(o.text));cards.push({title:titles[i],why:o.why,hint:o.sound,c:make(l,rev?o.text:x,rev?x:o.text)})}})
 setRows(cards);learn(obj.words.filter((w:any)=>typeof w.term==='string'&&typeof w.meaning==='string').map((w:any)=>[w.term,w.meaning]))
 msg('AI 번역 · 중복된 표현은 한 번만 표시합니다.')
 }catch{msg('AI 응답을 받지 못했어요. 키와 무료 한도를 확인하거나 AI 모드를 끄고 다시 시도하세요.')}
 finally{wait(false)}
 return
 }
 const local=lookup(x)
 if(local.length>1){setRows(local);return}
 if(local.length){setRows(expand(local));return}
 if(new TextEncoder().encode(x).length>500)return msg('문장을 더 짧게 나눠 주세요.')
 const pair=rev?[codes[l],'ko-KR']:['ko-KR',codes[l]]
 wait(true);const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),13000)
 try{const response=await fetch('https://api.mymemory.translated.net/get?'+new URLSearchParams({q:x,langpair:pair.join('|')}),{referrerPolicy:'no-referrer',credentials:'omit',cache:'no-store',signal:ctrl.signal})
 const obj=await response.json();if(!response.ok||Number(obj.responseStatus)!==200||!obj.responseData?.translatedText||obj.quotaFinished)throw Error()
 const candidates=[obj.responseData.translatedText,...(obj.matches||[]).filter((m:any)=>typeof m.segment==='string'&&norm(m.segment)===norm(x)).map((m:any)=>m.translation)]
 const seen=new Set<string>(),out:Choice[]=[]
 for(const t of candidates){if(typeof t!=='string'||!norm(t)||seen.has(norm(t)))continue;seen.add(norm(t));out.push({title:out.length?'다른 번역 후보':'추천 번역',c:make(l,rev?t:x,rev?x:t)})}
 setRows(expand(out));msg(out.length?'기본 번역과 상황별 연습 예시입니다.':'일치하는 번역이 없어요.')
 }catch{msg('번역에 연결할 수 없어요. 인터넷이나 무료 사용 한도를 확인하고 다시 시도하세요.')}finally{clearTimeout(timer);wait(false)}}
 return <><div className="row"><h1>번역</h1><button disabled={busy} onClick={camera}><Camera/>사진 번역</button></div><section><div className="row"><b>{a}</b><button className="sub" style={{flex:'none'}} aria-label="번역 방향 전환" disabled={busy} onClick={()=>{detect(false);flip(!rev);change(rows.length?to(rows[0].c):'')}}><ArrowLeftRight/></button><b>{b}</b></div>
 <label><input type="checkbox" style={{width:20}} disabled={busy} checked={auto} onChange={e=>{detect(e.target.checked);if(e.target.checked&&q)flip(!/[가-힣]/.test(q))}}/>한국어 ↔ {names[l]} 방향 자동 감지</label><textarea value={q} disabled={busy} placeholder={a+' 단어나 문장을 입력하세요'} onChange={e=>typed(e.target.value)}/><Dictate lang={rev?codes[l]:"ko-KR"} disabled={busy} write={typed}/>
  {auto&&suggested!==l&&<button className="choice" disabled={busy} onClick={()=>switchTo(suggested)}>{names[suggested]}로 감지했어요 · 전환하기</button>}
 <small>{autoSave?'대표 결과는 기기에 저장돼요. 설정에서 끌 수 있어요. ':''}{key?'AI 모드 · Google Gemini에 입력 문장을 전송해요.':'기본 모드 · 기기에 없는 문장은 MyMemory에 전송해요.'} 민감한 내용은 입력하지 마세요.</small>
 <button className="primary" disabled={!v||busy} onClick={()=>run(v)}>{busy?'번역 중…':'번역하기'}</button>
  {key&&<div className="actions"><button disabled={!v||busy} onClick={feedback}>내 {names[l]} 문장 교정하기</button></div>}
 <details><summary>{key?'AI 번역 켜짐 · 연결 관리':'AI로 5가지 말투 비교하기 · 문장 교정'}</summary><p>직역, 자연스러운 표현, 친구, 정중, 업무용으로 번역하고 어휘를 설명해요. 본인의 <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Google AI Studio</a> 무료 등급 전용 키를 입력하세요. 유료 프로젝트 키는 비용이 발생할 수 있어요. 무료 등급은 입력 자료가 제품 개선에 사용될 수 있습니다.</p>
 <input type="password" autoComplete="off" placeholder="Gemini API 키" disabled={busy} value={key} onChange={e=>{sessionKey=e.target.value.trim();setKey(sessionKey);change(q)}}/>
 <small>이 앱의 메모리에만 유지되며 새로고침하면 지워집니다. 번역할 때 Google에 직접 보냅니다.</small>
 {key&&<button className="primary" disabled={busy} onClick={()=>{sessionKey='';setKey('');change(q)}}>키 지우고 기본 모드 사용</button>}</details></section>
 <div aria-live="polite">{note&&<small>{note}</small>}{rows.map(({title,c,why,hint},i)=><section key={i}><span className="pill">{title}</span><h3>{to(c)}</h3><Copy value={to(c)}/><Read text={c.f} l={l} hint={hint}/><p>{from(c)}</p>{why&&<small>{why}</small>}{buttons(c,true)}</section>)}</div>
 {tip&&<section><b>문법 포인트</b><p>{tip.grammar}</p><b>직접 써 보세요</b><p>{tip.task}</p><details><summary>예시 답안</summary><h3>{tip.answer}</h3>{buttons(make(l,tip.task,tip.answer),true)}</details></section>}
 {rows.length>0&&<Gloss key={rows[0].c.f} l={l} text={rows[0].c.f} words={words} save={save} deck={deck}/>}
 {v&&!busy&&<details><summary onClick={()=>{if(!manual&&rows.length)edit(to(rows[0].c))}}>직접 수정해서 저장</summary><textarea value={manual} placeholder={b+' 표현 입력'} onChange={e=>edit(e.target.value)}/>{manual.trim()&&buttons(make(l,rev?manual.trim():v,rev?v:manual.trim()),true)}</details>}
 {!busy&&!rows.length&&<>{history.length>0&&<details><summary>최근 번역 · {history.length}개</summary>{history.map((c,i)=><section key={i}><b>{c.f}</b><p>{c.k}</p>{buttons(c,true)}<div className="actions"><button onClick={()=>{flip(false);input(c.k);setRows([{title:'최근 번역',c}]);window.scrollTo(0,0)}}>다시 보기</button><button onClick={()=>remove(c)}>기록 삭제</button></div></section>)}</details>}<h2>말투 비교해 보기</h2><small>예문을 누르면 상황별 표현을 듣고 저장할 수 있어요.</small>
 {[6,11,9].map(i=><button key={i} className="row" style={{width:'100%',marginTop:8,textAlign:'left'}} onClick={()=>run(data[i][rev?l+1:0])}>{data[i][rev?l+1:0]}<ArrowRight/></button>)}
 <details><summary>오프라인 연습용 예문 더 보기</summary>{data.map(row=><button key={row[0]} onClick={()=>{run(row[rev?l+1:0]);window.scrollTo(0,0)}}>{row[rev?l+1:0]}</button>)}</details></>}</>
}
type EventRow={t:number,l:number,ok:boolean,ms:number,mode:string}
const shuffle=<T,>(xs:T[])=>{const arr=xs.slice();for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
function tokens(c:Card){
 try{return [...new Intl.Segmenter(codes[c.l],{granularity:'word'}).segment(c.f)].filter(x=>x.isWordLike).map(x=>x.segment)}
 catch{return c.l===1||c.l===2?Array.from(c.f):c.f.split(/\s+/)}
}
const modes=['직접 입력','4지선다','빈칸 채우기','문장 배열','듣기 평가']
function Quiz({deck,mark,play,exit,first}:{deck:Card[],mark:(c:Card,ok:boolean,ms:number,m:string)=>void,play:(c:Card)=>void,exit:()=>void,first:string}){
 const [mode,choose]=state(-1),[scope,filter]=state(first),[list,queue]=state<Card[]>([]),[idx,step]=state(0),[score,count]=state(0)
 const pool=deck.filter(c=>scope==='전체'||(scope==='오답 노트'?c.wrong:scope==='즐겨찾기'?c.star:scope==='단어장'?c.word:!c.word))
 const rows=pool.filter(c=>![2,3].includes(mode)||tokens(c).length>=2)
 function start(){queue(shuffle(rows).sort((a,b)=>Number(!!b.wrong)-Number(!!a.wrong)||a.n-b.n).slice(0,10));step(0);count(0)}
 return <><div className="row"><h1>맞춤 퀴즈</h1><button onClick={exit}>복습으로</button></div>
 {!list.length?<><div className="actions">{['전체','단어장','문장함','즐겨찾기','오답 노트'].map(f=><button key={f} aria-pressed={scope===f} onClick={()=>filter(f)}>{f}</button>)}</div>
 <section><b>문제 유형 선택</b>{modes.map((m,i)=><button key={i} className="choice" aria-pressed={mode===i} onClick={()=>choose(i)}>{m}</button>)}
 <p>{[2,3].includes(mode)?'두 단어 이상인 카드만 출제해요. ':''}선택한 카드 {rows.length}개 · 최대 10문제 · 오답과 덜 익힌 카드 우선</p>
 <button className="primary" disabled={mode<0||!rows.length} onClick={start}>문제 풀기</button></section></>:idx===list.length?<section><h3>{list.length}문제 중 {score}개 정답</h3><p>틀린 카드는 오답 노트에 모았어요. 다시 맞히면 목록에서 빠집니다.</p><button className="primary" onClick={()=>queue([])}>다른 유형 선택</button></section>:<>
 <p>{modes[mode]} · {idx+1} / {list.length}</p>
 <Question key={idx} {...{mode,deck,play}} c={list[idx]} done={(ok,ms)=>{if(ok)count(score+1);mark(list[idx],ok,ms,modes[mode])}} next={()=>step(idx+1)}/></>}</>
}
function Question({c,mode,deck,play,done,next}:{c:Card,mode:number,deck:Card[],play:(c:Card)=>void,done:(ok:boolean,ms:number)=>void,next:()=>void}){
 const [start]=state(Date.now),[answer,type]=state(''),[ok,result]=state<boolean|null>(null),[order,arrange]=state<number[]>([])
 const [parts]=state(()=>tokens(c)),[missing]=state(()=>Math.floor(Math.random()*parts.length))
 const [mixed]=state(()=>{let a=shuffle(parts);if(a.join()===parts.join())a.push(a.shift()!);return a})
 const [opts]=state(()=>shuffle([c.f,...shuffle([...new Set([...deck,...seed.filter(x=>x.l===c.l)].filter(x=>x.k!==c.k&&norm(x.f)!==norm(c.f)).map(x=>x.f))]).slice(0,3)]))
 const target=mode===2?parts[missing]:mode===3?parts.join(' '):c.f
 const clean=(t:string)=>t.normalize('NFKC').toLowerCase().replace(/[.,!?。，！？¿¡;:“”‘’'"]/gu,'').trim().replace(/\s+/g,c.l===1||c.l===2?'':' ')
 function check(t:string){if(ok!==null)return;const right=clean(t)===clean(target);result(right);done(right,Math.min(300000,Date.now()-start))}
 return <section>{mode===4?<button className="primary" onClick={()=>play(c)}><Volume2/>문제 듣기</button>:<h3>{c.k}</h3>}
 {mode===2&&<p>{parts.map((w,i)=>i===missing?'_____':w).join(' ')}</p>}
 {ok===null?<>{mode===1?opts.map(w=><button className="choice" key={w} onClick={()=>{type(w);check(w)}}>{w}</button>):<>
 {mode===3?<><div className="actions">{order.map((j,i)=><button key={j} onClick={()=>arrange(order.filter((_,k)=>i!==k))}>{mixed[j]} ×</button>)}</div><hr/><div className="actions">{mixed.map((w,j)=><button key={j} disabled={order.includes(j)} onClick={()=>arrange([...order,j])}>{w}</button>)}</div></>:<input autoComplete="off" placeholder={mode===2?'빈칸에 들어갈 단어':'외국어로 입력하세요'} value={answer} onChange={e=>type(e.target.value)}/>}
 <button className="primary" disabled={mode===3?order.length!==parts.length:!answer.trim()} onClick={()=>check(mode===3?order.map(i=>mixed[i]).join(' '):answer)}>채점하기</button></>}<small>저장된 표현 기준으로 채점해요. 다른 정답도 가능해요.</small></>:<>
 <h2>{ok?'정답이에요!':'다시 연습해 보세요'}</h2>{!ok&&<p>내 답 · {mode===3?order.map(j=>mixed[j]).join(' '):answer}</p>}<h3>{c.f}</h3><p>{c.k}</p><button onClick={()=>play(c)}>정답 듣기</button><button className="primary" onClick={next}>다음</button></>}</section>
}
function Stats({s}:{s:Model}){
 const daysSeen=new Set(s.log.map(date)),d=new Date()
 if(!daysSeen.has(date(+d)))d.setDate(d.getDate()-1)
 let streak=0;while(daysSeen.has(date(+d))){streak++;d.setDate(d.getDate()-1)}
 const rate=(rows:EventRow[])=>rows.length?Math.round(100*rows.filter(r=>r.ok).length/rows.length)+'%':'—'
 return <section><b>연속 {streak}일 · 누적 퀴즈 {Math.floor(s.events.reduce((a,r)=>a+r.ms,0)/60000)}분</b>
 <small style={{display:'block'}}>문제당 최대 5분 · 채점한 시간 기준</small>
 {names.map((n,i)=>{const r=s.events.filter(x=>x.l===i);return <p key={n}>{n} · {r.length}문제 · 정답률 {rate(r)}</p>})}
 {[7,30].map(n=>{const x=new Date();x.setHours(0,0,0,0);x.setDate(x.getDate()-n+1);return <p key={n}>최근 {n}일 · 학습 {s.log.filter(t=>t>=+x).length}회 · 퀴즈 {rate(s.events.filter(t=>t.t>=+x))}</p>})}</section>
}
function Copy({value}:{value:string}){
 const [label,set]=state('복사')
 return <button onClick={async()=>{try{await navigator.clipboard.writeText(value);set('복사 완료');setTimeout(()=>set('복사'),1400)}catch{prompt('길게 눌러 복사하세요',value)}}}>{label}</button>
}
type Progress={unit:number,best:number[],level?:number}
function Course({talk,l,p,update,buttons,play,mark,save,exit}:{talk:(i:number)=>void,l:number,p:Progress,update:(a:Progress)=>void,buttons:(c:Card,a:boolean)=>React.ReactNode,play:(c:Card)=>void,mark:(c:Card,o:boolean,n:number,m:string)=>void,save:(c:Card)=>void,exit:()=>void}){
 const [phase,view]=state('menu'),[idx,step]=state(0),[hits,score]=state(0),[pick,select]=state(-1),[started,clock]=state(Date.now),[reco,suggest]=state(0)
 const cards=React.useMemo(()=>lessons.map(row=>make(l,row[0],row[l+1])),[l])
 const num=p.unit,unit=units[num],part=cards.slice(num*4,num*4+4)
 const placement=phase==='level',ids=placement?[1,6,11,15,18,23,26,31,34,38]:[0,1,2,3].map(i=>num*4+i)
 const id=ids[idx]??0,current=cards[id],backwards=placement||idx%2===1
 const choices=React.useMemo(()=>shuffle([0,1,2,3].map(i=>Math.floor(id/4)*4+i)),[id,phase])
 function open(n:number){update({...p,unit:n});view('learn');window.scrollTo(0,0)}
 function begin(test:boolean){if(!test)part.forEach(save);step(0);select(-1);score(0);clock(Date.now());view(test?'level':'check');window.scrollTo(0,0)}
 function answer(j:number){
 if(pick!==-1)return
 select(j);if(j===id)score(h=>h+1)
 if(!placement)mark(current,j===id,Math.min(300000,Date.now()-started),'단계 평가')
 }
 function next(){
 if(idx<ids.length-1){step(idx+1);select(-1);clock(Date.now());return}
 if(placement){const n=hits<3?0:hits<5?2:hits<7?4:hits<9?6:8;suggest(n);update({...p,level:hits})}
 else{const best=units.map((_,i)=>i===num?Math.max(p.best[i]||0,hits):p.best[i]||0);update({...p,best})}
 view(placement?'recommended':'result');window.scrollTo(0,0)
 }
 const done=p.best.filter(x=>x>=3).length
 return <><div className="row"><h1>{names[l]} 코스</h1><button onClick={()=>phase==='menu'?exit():view('menu')}>{phase==='menu'?'홈으로':'목록'}</button></div>
 {phase==='menu'&&<>
 <section className="hero"><small>수업 {done} / 10 완료</small><h3>{num+1}강 · {unit[0]}</h3><button onClick={()=>open(num)}>수업 열기 <ArrowRight/></button></section>
 <section><b>어디서 시작할까요?</b><p>10문제로 시작할 수업을 추천해요. 진단은 학습 통계와 오답에 포함되지 않아요.</p>{p.level!=null&&<p>최근 진단 · {p.level} / 10</p>}<button className="choice" onClick={()=>begin(true)}>실력 진단 시작</button></section>
 {units.map(([title],i)=><React.Fragment key={i}>{[0,3,6,8].includes(i)&&<h2>{i===0?'기초 표현':i===3?'생활 회화':i===6?'공항과 숙소':'쇼핑과 여행 이야기'}</h2>}<button className="choice row" onClick={()=>open(i)}><span>{i+1}강 · {title}</span><small>{p.best[i]>=3?'✓ 완료':p.best[i]?'최고 '+p.best[i]+'/4':'시작'}</small></button></React.Fragment>)}</>}
 {phase==='learn'&&<><span className="pill">{num+1}강 · {unit[0]}</span><h2>{unit[1]}</h2><p>{unit[2]}</p>{part.map((c,i)=><section key={i}><small>표현 {i+1} / 4</small><h3>{c.f}</h3><Read l={l} text={c.f}/><p>{c.k}</p>{buttons(c,true)}</section>)}
 <small>평가를 시작하면 네 표현이 문장함에 저장돼요. 4문제 중 3개 이상 맞히면 완료입니다.</small><button className="primary" onClick={()=>begin(false)}>수업 평가 시작</button><button className="choice" onClick={()=>talk([7,7,0,4,5,7,1,2,3,6][num])}>이 상황으로 AI 회화</button></>}
 {(placement||phase==='check')&&<section><small>{placement?'실력 진단':unit[0]} · {idx+1} / {ids.length}</small><h3>{backwards?current.f:current.k}</h3><p>{backwards?'한국어 뜻을 고르세요.':'뜻이 맞는 표현을 고르세요.'}</p>
 {choices.map(j=><button key={j} disabled={pick!==-1} className="choice" aria-pressed={pick!==-1&&j===id} onClick={()=>answer(j)}>{backwards?cards[j].k:cards[j].f}</button>)}
 {pick===-1?<button className="choice" onClick={()=>answer(-2)}>모르겠어요</button>:<><b>{pick===id?'정답이에요!':'정답을 확인하세요.'}</b><p>{current.f} · {current.k}</p><button onClick={()=>play(current)}>발음 듣기</button><button className="primary" onClick={next}>{idx+1===ids.length?'결과 보기':'다음 문제'}</button></>}</section>}
 {phase==='recommended'&&<section><small>진단 결과 · {hits} / 10</small><h3>추천 수업 · {reco+1}강</h3><p>{units[reco][0]}부터 시작해 보세요. 이 결과는 코스 안에서의 참고용입니다.</p><button className="primary" onClick={()=>open(reco)}>추천 수업 시작</button></section>}
 {phase==='result'&&<section><h3>{hits>=3?'수업 완료!':'한 번 더 연습해 보세요'}</h3><p>이번 평가 {hits} / 4 · 최고 {p.best[num]} / 4</p><p>틀린 표현은 보관함의 오답 노트에서 연습할 수 있어요.</p>
 {hits>=3&&num<9&&<button className="primary" onClick={()=>open(num+1)}>다음 수업</button>}<button className="choice" onClick={()=>open(num)}>다시 공부하기</button><button className="choice" onClick={()=>view('menu')}>코스 목록</button></section>}
 </>
}

function Talk({l,scene,back,buttons}:{l:number,scene:number,back:()=>void,buttons:(c:Card,a:boolean)=>React.ReactNode}){
 const [topic,pick]=state(scene),[level,difficulty]=state('초급'),[key,enter]=state(sessionKey),[past,history]=state<Exchange[]>([]),[draft,type]=state(''),[busy,wait]=state(false),[error,notify]=state(''),[end,finish]=state(false)
 useEffect(()=>{const sync=()=>enter(sessionKey);window.addEventListener('keychange',sync);return()=>window.removeEventListener('keychange',sync)},[])
 const anchor=React.useRef<HTMLDivElement>(null)
 const options=['식당에서 주문','공항 체크인','호텔 체크인','쇼핑과 교환','길 찾기','친구와 약속','여행 경험','자유 대화']
 const openings=[
 '무엇을 주문하시겠어요?|What would you like to order?|ご注文は何になさいますか？|您想点什么？|¿Qué desea pedir?',
 '부칠 짐이 있으세요?|Do you have any bags to check?|お預けになる荷物はありますか？|您有行李要托运吗？|¿Tiene equipaje para facturar?',
 '예약하셨나요?|Do you have a reservation?|ご予約はございますか？|您预订了吗？|¿Tiene reserva?',
 '어떤 옷을 찾으세요?|What kind of clothes are you looking for?|どんな服をお探しですか？|您想找什么样的衣服？|¿Qué tipo de ropa busca?',
 '어디로 가고 싶으세요?|Where would you like to go?|どちらに行きたいですか？|您想去哪儿？|¿Adónde quiere ir?',
 '주말에 시간 있어?|Are you free this weekend?|今週末、暇？|这周末有空吗？|¿Tienes tiempo este fin de semana?',
 '최근 여행은 어땠어요?|How was your last trip?|この前の旅行はどうでしたか？|你上次旅行怎么样？|¿Cómo fue tu último viaje?',
 '오늘은 어떤 얘기를 할까요?|What would you like to talk about today?|今日は何について話しましょうか？|今天想聊些什么？|¿De qué te gustaría hablar hoy?']
 const opening=openings[topic]?.split('|')
 useEffect(()=>{if(past.length||error||end)anchor.current?.scrollIntoView({block:'start'})},[past,error,end])
 function reset(){pick(-1);history([]);finish(false);type('');notify('');window.scrollTo(0,0)}
 async function send(){
 const me=draft.trim();if(!key||!me||busy)return
 wait(true);notify('')
 try{const turn=await converse(key,names[l],options[topic],level,past,me,opening[l+1]);history([...past,turn]);type('')}
 catch{notify('답변을 받지 못했어요. 인터넷 연결, 키와 사용 한도를 확인하고 다시 보내세요.')}
 finally{wait(false)}
 }
 function partner(f:string,k:string){return <section><span className="pill">대화 상대</span><h3>{f}</h3><details><summary>뜻 보기</summary>{k}</details>{buttons(make(l,k,f),true)}</section>}
 return <><div className="row"><h1>{names[l]} AI 회화</h1><button disabled={busy} onClick={()=>topic<0?back():reset()}>{topic<0?'홈으로':'상황 선택'}</button></div>
 {topic<0?<><p>상황을 고르고 외국어로 답해 보세요. 한국어로 쓰면 외국어 표현으로 바꿔 줍니다.</p><div className="scenes">{options.map((o,i)=><button key={i} onClick={()=>{pick(i);window.scrollTo(0,0)}}>{o}<ArrowRight/></button>)}</div></>:<>
 <div className="row"><b>{options[topic]}</b><select aria-label="회화 난이도" value={level} disabled={busy} onChange={e=>difficulty(e.target.value)}>{['초급','중급','고급'].map(x=><option key={x}>{x}</option>)}</select></div>
 <small>화면을 떠나면 대화가 사라집니다. 필요한 표현은 저장하세요.</small>
 {!end&&<details open={!key||undefined}><summary>{key?'Gemini 연결 설정':'Gemini 키 입력하기'}</summary><p>번역과 같은 키를 사용해요. 새로고침하면 키가 지워집니다. 유료 프로젝트는 비용이 발생할 수 있어요.</p><input type="password" autoComplete="off" placeholder="Gemini API 키" disabled={busy} key={key} defaultValue={key}/><button className="choice" disabled={busy} onClick={e=>{const input=e.currentTarget.previousElementSibling as HTMLInputElement;sessionKey=input.value.trim();enter(sessionKey);e.currentTarget.closest('details')!.open=false}}>적용</button></details>}
 {partner(opening[l+1],opening[0])}
 {past.map((t,i)=><div key={i} ref={i===past.length-1?anchor:null}><div className="mine">{t.me}</div><section><span className="pill">{t.me===t.corrected?'잘 쓴 표현':'추천 표현'}</span><h3>{t.corrected}</h3><p>{t.translation}</p><small>{t.tip}</small>{buttons(make(l,t.translation,t.corrected),true)}</section>{partner(t.reply,t.meaning)}</div>)}
 {end?<section><h3>대화 완료 · {past.length}회</h3>{past.map((t,i)=><p key={i}>{t.corrected}<br/>{t.tip}</p>)}<button className="primary" onClick={reset}>다른 상황 연습하기</button></section>:<>
 {past.length>0&&<details key={past.length}><summary>다음 답변 힌트</summary>{past[past.length-1].hint}</details>}
 <textarea placeholder={names[l]+'로 답해 보세요'} maxLength={600} disabled={busy} value={draft} onChange={e=>type(e.target.value)}/><Dictate lang={codes[l]} disabled={busy} write={type}/>
 <small>보내면 입력문과 최근 대화 최대 5회가 Google Gemini에 전송돼요. 가명을 사용하고 개인정보는 제외하세요.</small>
 <p role="status">{error}</p>
 <button className="primary" disabled={busy||!draft.trim()||!key} onClick={send}>{busy?'답변 준비 중…':key?'보내기':'상단에서 Gemini 키를 입력하세요'}</button>
 {past.length>0&&<button className="choice" disabled={busy} onClick={()=>{finish(true);window.scrollTo(0,document.body.scrollHeight)}}>대화 마치고 복습</button>}</>}</>}</>
}

