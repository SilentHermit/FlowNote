export const titles=['직역','자연스러운 표현','친구 사이','정중한 표현','비즈니스']
const table=[
 ['Hey, ','Excuse me, ','Hello, '],
 ['ねえ、','すみません、','お世話になっております。'],
 ['嗨，','不好意思，','您好，'],
 ['Oye, ','Disculpe, ','Buenos días. '],
 ['저기, ','실례지만, ','안녕하세요. ']
]
export function styles(t:string,l:number){
 let s=t.trim(),v=table[l].map((p,i)=>p+(l===0&&i!==2?s.replace(/^(Can|Could|Would|Is|Are|Do|What|How|Will|Where|When|Why|Please)\b/,w=>w.toLowerCase()):s))
 let note=['친구에게 말을 거는 도입부','양해를 구하며 말을 거는 도입부','업무 대화의 첫인사']
 const rule=(re:RegExp,forms:string[])=>{if(!re.test(s))return false
 v=forms.map(f=>s.replace(re,f));note=['가까운 사이에서 쓰는 말투','공손하게 전달하는 말투','업무에서 사용하는 말투'];return true}
 if(l===0){
 rule(/^(?:Can|Could|Would) you (?:please )?(.+?)[?.!]*$/i,['Hey, can you $1?','Could you please $1?','Would you be able to $1?'])||
 rule(/^Please (.+?)[.!]*$/i,['Hey, can you $1?','Could you please $1?','Would you be able to $1?'])||
 rule(/^(?:I want to|I would like to|I'd like to) (.+?)[.!]*$/i,['I want to $1.',"I'd like to $1.",'I would like to $1.'])||
 rule(/^(?:I am|I'm) (.+?)[.!]*$/i,["I'm $1.","I am $1.","I wanted to let you know that I am $1."])||
 rule(/^(?:Where is|Where's) (.+?)\??$/i,["Where's $1?",'Could you tell me where $1 is?','Could you let me know the location of $1?'])||
 rule(/^(?:Do you want to|Would you like to) (.+?)\??$/i,['Want to $1?','Would you like to $1?','Would it be convenient for you to $1?'])||
 rule(/^(?:I will|I'll) (.+?)[.!]*$/i,["I'll $1.","I will $1.","I'm writing to let you know that I will $1."])||
 rule(/^(?:I cannot|I can’t|I can't) (.+?)[.!]*$/i,["I can't $1.","I'm afraid I can't $1.","Unfortunately, I am unable to $1."])||
 rule(/^(?:I have to|I need to) (.+?)[.!]*$/i,["I've got to $1.","I need to $1.","It is necessary for me to $1."])||
 rule(/^What time (does|do|will|can) (.+?)\??$/i,["What time $1 $2?","May I ask what time $1 $2?","Could you confirm the time? What time $1 $2?"])||
 rule(/^Thank you for (.+?)[.!]*$/i,['Thanks for $1!','Thank you very much for $1.','Many thanks for $1.'])
 }else if(l===1){
 rule(/てください[。！]?$/,['てくれる？','ていただけますか？','ていただけますでしょうか。'])||
 rule(/ですか[？。]?$/,['？','ですか？','でしょうか。'])
 }else if(l===2){
 rule(/^请(?:你|您)?(.+?)[。！]?$/,['麻烦你$1。','请您$1。','烦请您$1，谢谢。'])||
 rule(/^你能(.+?)吗[？?]?$/,['你能$1吗？','请问您能$1吗？','请问您是否方便$1？'])
 }else if(l===3){
 rule(/^¿?(?:Puedes|Puede|Podría) (.+?)\??$/i,['¿Puedes $1?','¿Podría $1, por favor?','¿Sería tan amable de $1?'])
 }else{
 rule(/해 주세요[.!]?$/,['해 줘.','해 주시겠어요?','해 주시면 감사하겠습니다.'])||
 rule(/합니다[.!]?$/,['해.','합니다.','합니다. 감사합니다.'])
 }
 return v.map((text,i)=>({text,title:note[i].includes('도입부')||note[i].includes('첫인사')?['친구에게 말 걸기','양해 구하기','업무 인사'][i]:titles[i+2],why:note[i]+(note[i].includes('말투')?' · 규칙 기반 예시':' · 원문 앞에 인사를 추가한 예시입니다.')}))
}
export const vocab=[
'look forward to|~을 기대하다 · 뒤에 명사나 동명사를 써요','get back to|다시 연락하다, 회신하다','would you mind|~해 주시겠어요? · 뒤에 동명사를 써요','could you|~해 주시겠어요? · 정중한 부탁','would you like|~하시겠어요? · 제안이나 권유','want to|~하고 싶다','have to|~해야 한다','let me know|알려 주세요','as soon as possible|가능한 한 빨리','thank you|감사합니다','how about|~은 어때요?','after work|퇴근 후','grab dinner|가볍게 저녁을 먹다','take care of|~을 돌보다, 처리하다','please|부탁을 부드럽게 하는 말','meeting|회의, 만남','tomorrow|내일','today|오늘','send|보내다','check|확인하다','ください|~해 주세요','いただけますか|~해 주실 수 있나요?','ですか|~인가요?','明日|내일','今日|오늘','一緒に|함께','お願いします|부탁드립니다','谢谢|감사합니다','请问|실례지만 · 질문을 시작할 때','可以|가능하다, ~해도 된다','明天|내일','por favor|부탁합니다','gracias|감사합니다','podría|~해 주실 수 있나요?','mañana|내일 또는 아침'].map(t=>t.split('|'))
