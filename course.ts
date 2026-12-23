import data from './data.json'
export const units=[
 ['첫인사','아침에 처음 만난 사람에게 인사하고 헤어질 때 감사 인사를 해 보세요.','시간에 맞는 인사와 처음 만났을 때 쓰는 인사를 구분해 보세요.'],
 ['자기소개','여행지에서 만난 사람에게 이름과 사는 곳, 취미을 소개하세요.','이름과 도시를 본인에게 맞게 바꿔 두 문장을 이어 말해 보세요.'],
 ['카페에서 주문하기','메뉴를 추천받고 주문한 뒤 결제하세요.','먼저 원하는 것을 말한 다음 가격과 결제 방법을 물어보세요.'],
 ['여행과 길 찾기','낯선 도시에서 역을 찾아 공항으로 이동하세요.','위치를 묻는 말과 소요 시간을 묻는 말에 어떤 차이가 있는지 찾아보세요.'],
 ['약속 잡기','퇴근 후 저녁을 제안하고 시간과 장소를 정하세요.','상대방이 바쁠 때는 가능한 날짜를 먼저 확인해 보세요.'],
 ['대화 이어가기','잘 못 들은 부분을 다시 묻고 이해한 내용을 확인하세요.','말이 빠른 경우와 단어의 뜻을 모르는 경우를 구분해 요청하세요.'],
 ['공항 체크인','짐을 부치고 원하는 좌석과 탑승구를 확인하세요.','수하물 개수와 좌석 위치를 바꿔 가며 말해 보세요.'],
 ['호텔에서 묵기','체크인한 뒤 조식과 체크아웃 시간을 확인하세요.','예약자 이름은 가명을 쓰고, 짐을 맡기는 부탁까지 이어 보세요.'],
 ['쇼핑과 교환','옷을 입어 보고 크기가 맞지 않으면 교환을 요청하세요.','색상이나 크기처럼 원하는 조건을 구체적으로 말해 보세요.'],
 ['여행 경험 나누기','기억에 남은 순간과 이유를 설명하고 상대의 경험도 물어보세요.','과거에 있었던 일과 다음에 해 보고 싶은 일을 구분해서 말해 보세요.']
]
export const lessons=`10
13
14
11
제 이름은 민수입니다.|My name is Minsu.|ミンスと申します。|我叫敏洙。|Me llamo Minsu.
저는 서울에 살아요.|I live in Seoul.|ソウルに住んでいます。|我住在首尔。|Vivo en Seúl.
저는 사진 찍는 걸 좋아해요.|I love taking photos.|写真を撮るのが好きです。|我喜欢拍照。|Me encanta hacer fotos.
어디에서 오셨어요?|Where are you from?|ご出身はどちらですか？|您来自哪里？|¿De dónde es usted?
4
5
15
3
2
공항에 가려면 어떤 기차를 타야 하나요?|Which train should I take to the airport?|空港へ行くにはどの電車に乗ればいいですか？|去机场应该坐哪趟列车？|¿Qué tren debo tomar para ir al aeropuerto?
여기서 갈아타야 하나요?|Do I need to change trains here?|ここで乗り換える必要がありますか？|我需要在这里换乘吗？|¿Tengo que hacer transbordo aquí?
공항까지 얼마나 걸리나요?|How long does it take to get to the airport?|空港までどのくらいかかりますか？|到机场要多久？|¿Cuánto se tarda en llegar al aeropuerto?
6
내일 저녁은 어때요?|How about tomorrow evening?|明日の夜はどうですか？|明天晚上怎么样？|¿Qué tal mañana por la noche?
일곱 시에 만날까요?|Shall we meet at seven?|七時に会いましょうか？|我们七点见面好吗？|¿Quedamos a las siete?
역 앞에서 만나요.|Let's meet in front of the station.|駅の前で会いましょう。|我们在车站门口见吧。|Quedemos delante de la estación.
0
1
이 단어는 무슨 뜻인가요?|What does this word mean?|この言葉はどういう意味ですか？|这个词是什么意思？|¿Qué significa esta palabra?
제가 제대로 이해했나요?|Did I understand that correctly?|私の理解で合っていますか？|我理解得对吗？|¿Lo he entendido bien?
체크인하고 싶어요.|I'd like to check in.|チェックインをお願いします。|我想办理登机手续。|Quisiera facturar.
부칠 가방이 하나 있어요.|I have one bag to check.|預ける荷物が一つあります。|我有一件行李要托运。|Tengo una maleta para facturar.
창가 좌석으로 부탁드려도 될까요?|Could I have a window seat?|窓側の席をお願いできますか？|可以给我一个靠窗的座位吗？|¿Podría darme un asiento de ventanilla?
탑승구가 몇 번인가요?|What's the gate number?|搭乗口は何番ですか？|登机口是几号？|¿Cuál es el número de la puerta de embarque?
김이라는 이름으로 예약했어요.|I have a reservation under Kim.|キムという名前で予約しています。|我用金这个姓预订了房间。|Tengo una reserva a nombre de Kim.
조식이 포함되어 있나요?|Is breakfast included?|朝食は付いていますか？|包含早餐吗？|¿Está incluido el desayuno?
몇 시까지 체크아웃해야 하나요?|What time do I need to check out by?|チェックアウトは何時までですか？|最晚几点退房？|¿A qué hora tengo que dejar la habitación?
오후까지 짐을 맡길 수 있을까요?|Could I leave my luggage here until this afternoon?|午後まで荷物を預かっていただけますか？|可以把行李寄存到下午吗？|¿Puedo dejar aquí el equipaje hasta esta tarde?
이 옷을 입어 봐도 될까요?|Could I try this on?|これを試着してもいいですか？|我可以试穿这件衣服吗？|¿Puedo probarme esto?
한 사이즈 큰 게 있나요?|Do you have this one size up?|これの一つ上のサイズはありますか？|这件有大一码的吗？|¿Lo tiene en una talla más?
다른 색으로 교환하고 싶어요.|I'd like to exchange this for a different color.|別の色に交換したいです。|我想换个颜色。|Quisiera cambiarlo por otro color.
영수증을 가져오면 교환할 수 있나요?|Can I exchange it if I bring the receipt?|レシートを持ってくれば交換できますか？|带上小票就能换货吗？|¿Puedo cambiarlo si traigo el recibo?
지난 주말에 바닷가에 다녀왔어요.|I went to the beach last weekend.|先週末、海に行ってきました。|上周末我去了海边。|El fin de semana pasado fui a la playa.
노을이 아름다워서 오래 기억에 남을 것 같아요.|The sunset was so beautiful that I'll remember it for a long time.|夕日がとてもきれいで、ずっと心に残りそうです。|晚霞太美了，我想我会记得很久。|El atardecer fue tan bonito que lo recordaré durante mucho tiempo.
다음에는 자전거로 해안을 따라 달려 보고 싶어요.|Next time, I'd like to cycle along the coast.|次は自転車で海沿いを走ってみたいです。|下次我想沿着海岸骑自行车。|La próxima vez me gustaría recorrer la costa en bicicleta.
여행 중 가장 기억에 남는 순간은 언제였어요?|What was the most memorable moment of your trip?|旅行で一番印象に残ったのはどんな瞬間でしたか？|旅行中最难忘的时刻是什么时候？|¿Cuál fue el momento más memorable de tu viaje?`.split('\n').map(s=>s.includes('|')?s.split('|'):data[Number(s)])
