const TEXT = {
en: {
  title: "Flight delay", head: "Will the flight be late?", close: "Close", more: "Details", from: "From", to: "To", airline: "Airline", days: "Mon Tue Wed Thu Fri Sat Sun", board: "Same flight at another hour. Tap to choose:",
  say: "chance to land 15 minutes late or more.", low: "Lower than usual.", usual: "About usual.", high: "Higher than usual.",
  line: "LightGBM, tested on {test} US flights of July–September 2026: AUC {auc:1} (the airline's own average: {base_auc:1}). Flights it called calmest: {calm}% late, riskiest: {worst}%.",
  notes: [
    ["The problem", "<p>You buy a ticket weeks ahead. Nobody knows the weather yet, but some things are known: the airport, the airline, the day and the hour. How much do they already say about a delay?</p><p>In aviation a flight is “late” when it lands 15 minutes or more after the plan.</p>"],
    ["Data", "<p><a href='https://www.transtats.bts.gov/'>On-Time Performance</a>, US Bureau of Transportation Statistics, public domain: every flight of the large US airlines from October 2025 to September 2026. {flights} flights, {airports} airports, {airlines} airlines.</p>"],
    ["How it works", "<p>LightGBM gets five things: hour, weekday, airline, from, to. I gave it only what you know when you buy the ticket. The table also has the departure delay, and with it the answer is easy, but at that moment you already sit in the plane.</p><p>Delays pile up during the day: a plane that is late in the morning is late on every next flight. In the test {morning}% of flights at 5–8 in the morning were late, and {evening}% at 18–21 in the evening. So the simplest advice is: fly early.</p>"],
    ["Results", "<p>AUC is the chance that the model gives a late flight a higher risk than a flight that was on time. 50 is a coin.</p><table><tr><th></th><th>AUC</th></tr><tr><td>Average of the airline</td><td>{base_auc:1}</td></tr><tr><td>Average of the hour</td><td>{hour_auc:1}</td></tr><tr><td>LightGBM</td><td>{auc:1}</td></tr></table><p>I sorted the test flights by risk. In the calmest tenth {calm}% were late, in the riskiest tenth {worst}%.</p>"],
    ["Mistakes and limits", "<ul><li>The summer was worse than the year before it: {late}% of the test flights were late, the model expected {said}%. So on bad summer days the real risk is higher than the page says.</li><li>Weather decides a lot, and weeks ahead nobody knows it.</li><li>Cancelled flights ({cancelled:1}%) are not counted as late.</li><li>Only flights inside the USA.</li></ul>"],
  ],
},
ru: {
  title: "Задержка рейса", head: "Рейс опоздает?", close: "Закрыть", more: "Подробнее", from: "Откуда", to: "Куда", airline: "Авиакомпания", days: "Пн Вт Ср Чт Пт Сб Вс", board: "Этот же рейс в другой час. Нажмите:",
  say: "шанс сесть с опозданием от 15 минут.", low: "Ниже обычного.", usual: "Как обычно.", high: "Выше обычного.",
  line: "LightGBM, проверка на {test} рейсах США за июль–сентябрь 2026: AUC {auc:1} (среднее авиакомпании: {base_auc:1}). Среди самых спокойных опоздало {calm}%, среди самых рискованных {worst}%.",
  notes: [
    ["Задача", "<p>Билет покупают за недели. Погоды ещё никто не знает, но кое-что известно: аэропорт, компания, день и час. Много ли они уже говорят о задержке?</p><p>В авиации рейс «опоздал», если сел на 15 минут позже плана или больше.</p>"],
    ["Данные", "<p><a href='https://www.transtats.bts.gov/'>On-Time Performance</a>, Бюро транспортной статистики США, открытые данные: все рейсы крупных компаний США с октября 2025 по сентябрь 2026. {flights} рейсов, {airports} аэропортов, {airlines} компаний.</p>"],
    ["Как это работает", "<p>LightGBM получает пять вещей: час, день недели, компания, откуда, куда. Я дал только то, что известно при покупке билета. В таблице есть и задержка вылета, с ней ответ лёгкий, но в этот момент вы уже сидите в самолёте.</p><p>Задержки копятся за день: самолёт, опоздавший утром, опаздывает и дальше. В проверке из рейсов в 5–8 утра опоздало {morning}%, а в 18–21 вечера {evening}%. Поэтому самый простой совет: летите рано.</p>"],
    ["Результаты", "<p>AUC — шанс, что опоздавшему рейсу модель даст риск выше, чем рейсу вовремя. 50 — это монетка.</p><table><tr><th></th><th>AUC</th></tr><tr><td>Среднее авиакомпании</td><td>{base_auc:1}</td></tr><tr><td>Среднее этого часа</td><td>{hour_auc:1}</td></tr><tr><td>LightGBM</td><td>{auc:1}</td></tr></table><p>Я расставил рейсы по риску. В самой спокойной десятой части опоздало {calm}%, в самой рискованной {worst}%.</p>"],
    ["Ошибки и границы", "<ul><li>Лето было хуже, чем время до него: опоздало {late}% рейсов проверки, а модель ждала {said}%. Поэтому в плохие летние дни риск выше, чем на странице.</li><li>Многое решает погода, а за недели её никто не знает.</li><li>Отменённые рейсы ({cancelled:1}%) опоздавшими не считаются.</li><li>Только рейсы внутри США.</li></ul>"],
  ],
},
uz: {
  title: "Reys kechikishi", head: "Reys kechikadimi?", close: "Yopish", more: "Batafsil ma'lumot", from: "Qayerdan", to: "Qayerga", airline: "Aviakompaniya", days: "Du Se Ch Pa Ju Sh Ya", board: "Shu reys boshqa soatda. Bosib tanlang:",
  say: "15 daqiqa va undan ko'p kechikish ehtimoli.", low: "Odatdagidan past.", usual: "Odatdagidek.", high: "Odatdagidan yuqori.",
  line: "LightGBM, 2026-yil iyul–sentabrdagi {test} ta AQSh reysida sinaldi: AUC {auc:1} (aviakompaniya o'rtachasi: {base_auc:1}). Eng tinch deganlaridan {calm}% kechikdi, eng xavfli deganlaridan {worst}%.",
  notes: [
    ["Muammo", "<p>Chipta haftalar oldin olinadi. Ob-havoni hali hech kim bilmaydi, lekin ba'zi narsa ma'lum: aeroport, kompaniya, kun va soat. Ular kechikish haqida qancha narsa aytadi?</p><p>Aviatsiyada reys rejadan 15 daqiqa yoki undan kech qo'nsa, «kechikkan» bo'ladi.</p>"],
    ["Ma'lumot", "<p><a href='https://www.transtats.bts.gov/'>On-Time Performance</a>, AQSh Transport statistikasi byurosi, ochiq ma'lumot: yirik AQSh kompaniyalarining 2025-yil oktabrdan 2026-yil sentabrgacha barcha reyslari. {flights} ta reys, {airports} ta aeroport, {airlines} ta kompaniya.</p>"],
    ["Qanday ishlaydi", "<p>LightGBM besh narsani oladi: soat, hafta kuni, kompaniya, qayerdan, qayerga. Faqat chipta olayotganda ma'lum narsalarni berdim. Jadvalda uchishdagi kechikish ham bor, u bilan javob oson, lekin bu paytda siz samolyotda o'tirgan bo'lasiz.</p><p>Kechikish kun bo'yi yig'iladi: ertalab kechikkan samolyot keyingi reyslarda ham kechikadi. Sinovda ertalab 5–8 dagi reyslarning {morning}% kechikdi, kechqurun 18–21 dagisining {evening}%. Eng oddiy maslahat: erta uching.</p>"],
    ["Natija", "<p>AUC — kechikkan reysga model o'z vaqtida kelganidan yuqoriroq xavf berish ehtimoli. 50 — tanga tashlash.</p><table><tr><th></th><th>AUC</th></tr><tr><td>Kompaniya o'rtachasi</td><td>{base_auc:1}</td></tr><tr><td>Shu soat o'rtachasi</td><td>{hour_auc:1}</td></tr><tr><td>LightGBM</td><td>{auc:1}</td></tr></table><p>Sinov reyslarini xavf bo'yicha tizdim. Eng tinch o'ndan birida {calm}% kechikdi, eng xavflisida {worst}%.</p>"],
    ["Xatolar va chegaralar", "<ul><li>Yoz undan oldingi davrdan yomonroq keldi: sinovdagi reyslarning {late}% kechikdi, model esa {said}% kutgan. Demak yozning yomon kunlarida haqiqiy xavf sahifadagidan yuqori.</li><li>Ko'p narsani ob-havo hal qiladi, uni haftalar oldin hech kim bilmaydi.</li><li>Bekor qilingan reyslar ({cancelled:1}%) kechikkan deb sanalmaydi.</li><li>Faqat AQSh ichidagi reyslar.</li></ul>"],
  ],
},
};
