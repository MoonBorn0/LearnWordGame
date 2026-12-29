export type Question = {
  id: string;
  topic: string;
  prompt: string;
  choices: string[];
  explanation: string;
  context?: string;
};

// The first choice is correct. Shuffle only the presentation order.
export function group(topic: string, prefix: string, rows: string[][], context?: string): Question[] {
  return rows.map(([prompt, explanation, ...choices], i) => ({
    id: prefix + i, topic, prompt, explanation, choices, context,
  }));
}

export const english = [
  ...group('Dil bilgisi', 'g', [
    ['If I ___ the deadline yesterday, I would have applied.', 'Geçmişte gerçekleşmeyen bir koşul için if + past perfect kullanılır.', 'had known', 'knew', 'would know', 'have known'],
    ['By the time we arrived, the lecture ___.', 'Dersin başlaması varıştan önce tamamlanmıştı. İki geçmiş olaydan önceki için past perfect kullanılır.', 'had already started', 'starts', 'has already started', 'will start'],
    ['The tutor ___ advice helped me teaches physics.', 'Advice kelimesi hocaya ait olduğu için iyelik bildiren whose gerekir.', 'whose', 'who', 'whom', 'which'],
    ['I look forward to ___ your team.', 'Look forward to kalıbındaki to edattır. Ardından isim veya -ing biçimi gelir.', 'joining', 'join', 'joined', 'have joined'],
    ['Neither of the two courses ___ available this term.', 'Neither of resmî İngilizcede tekil fiille kullanılır.', 'is', 'have', 'being', 'be'],
    ['The results ___ online next Friday.', 'Sonuçlar yayımlanacak. Gelecek zamanda edilgen yapı will be + V3 ile kurulur.', 'will be published', 'have published', 'published', 'are publishing'],
    ['She has lived here ___ she started university.', 'Since başlangıç anını, for ise süreyi belirtir.', 'since', 'for', 'during', 'until'],
    ['I wish I ___ more time to explore the city now.', 'Şimdiki zamana ilişkin gerçekleşmeyen dilekte wish + past simple kullanılır.', 'had', 'have', 'will have', 'am having'],
  ]),
  ...group('Akademik kelime', 'v', [
    ['Only students who meet the requirements are ___ for the grant.', 'Eligible for bir hak veya fırsat için gerekli koşulları taşımak demektir.', 'eligible', 'aware', 'capable', 'dependent'],
    ['Please ___ your application before the deadline.', 'Submit an application başvuruyu teslim etmek anlamına gelir.', 'submit', 'achieve', 'attend', 'borrow'],
    ['The data are insufficient to ___ a firm conclusion.', 'Draw a conclusion kanıtlardan sonuç çıkarmaktır.', 'draw', 'do', 'pay', 'carry'],
    ['The university will ___ a survey to assess student satisfaction.', 'Conduct a survey anket yürütmek demektir.', 'conduct', 'attend', 'solve', 'perform in'],
    ['Attendance is compulsory. What does compulsory mean?', 'Compulsory ve mandatory zorunlu anlamına gelir.', 'Required', 'Optional', 'Temporary', 'Free of charge'],
    ['The committee postponed the meeting. What changed?', 'Postpone bir etkinliği ileri bir tarihe ertelemektir.', 'It will take place later.', 'It was cancelled permanently.', 'It ended early.', 'It became mandatory.'],
    ['The new policy aims to ___ the gap between rural and urban schools.', 'Narrow the gap iki grup arasındaki farkı azaltmak demektir.', 'narrow', 'prevent from', 'rise', 'grow up'],
    ['The findings are consistent with earlier studies. They ___ earlier results.', 'Consistent with önceki bulgularla uyumu ifade eder.', 'agree with', 'contradict', 'rule out', 'ignore'],
  ]),
  ...group('Bağlaçlar', 'l', [
    ['___ the heavy rain, the field trip went ahead.', 'Despite isim grubuyla kullanılır. Although sonrasında özne ve fiil beklenir.', 'Despite', 'Although', 'Because', 'Even though'],
    ['The library was closed. ___, we had to study elsewhere.', 'İkinci cümle sonuç bildiriyor. Therefore bu yüzden anlamındadır.', 'Therefore', 'Nevertheless', 'Similarly', 'Instead of'],
    ['You cannot enrol ___ you provide a transcript.', 'Unless burada if you do not anlamı verir. Kayıt için belge şart.', 'unless', 'whereas', 'even though', 'as if'],
    ['I wrote down the address ___ I would not forget it.', 'Amaç bildiren so that sonrasında tam cümle gelir.', 'so that', 'in spite of', 'due to', 'in order to'],
    ['___ the rent was high, we decided to stay because the flat was close to campus.', 'Yüksek kiraya rağmen kalmak zıtlık bildirir. Although tam cümleyle kullanılır.', 'Although', 'Despite', 'In case of', 'As a result of'],
    ['The course covers both theory ___ practice.', 'Both … and iki eş değer ögeyi bağlar.', 'and', 'or', 'nor', 'but also'],
  ]),
  ...group('Okuma', 'r', [
    ['Why did the university change the schedule?', 'Öğrenciler akşam derslerinden sonra son otobüsü kaçırıyordu.', 'To help students get home after class', 'To reduce tuition fees', 'To shorten lectures', 'To close the library earlier'],
    ['What does “it” refer to?', 'Kalıcı hale getirilmesi düşünülen şey deneme amaçlı yeni seferdir.', 'The later service', 'The survey', 'The lecture', 'The library'],
    ['Which conclusion is supported?', 'Kullanım artışı olumlu olsa da bütçe kararı bekleniyor.', 'Funding could affect the final decision.', 'The service is already permanent.', 'All students use the bus.', 'The trial reduced passenger numbers.'],
  ], 'A survey showed that many students missed the last bus after evening lectures. The university tested a later service for six weeks. Passenger numbers doubled during the trial. Before making it permanent, however, the university must review the cost.'),
  ...group('Okuma', 's', [
    ['What was the main purpose of the experiment?', 'Metin iki çalışma yönteminin bir hafta sonra hatırlamaya etkisini karşılaştırıyor.', 'To compare study methods', 'To rank teachers', 'To test reading speed', 'To select scholarship recipients'],
    ['What was kept equal?', 'Both groups studied for an hour ifadesi toplam sürenin aynı olduğunu gösterir.', 'Total study time', 'Number of sessions', 'Final scores', 'Break length'],
    ['Why should the results be interpreted cautiously?', 'Tek bölümden küçük bir örneklem tüm öğrencilere genellemeyi zorlaştırır.', 'The sample was small and narrow.', 'There was no test.', 'The groups studied different lists.', 'The study lasted several years.'],
  ], 'Twenty volunteers from one department learned the same list of words. Both groups studied for an hour in total. One group studied in a single session, while the other used four shorter sessions over four days. A week later, the second group recalled more words.'),
  ...group('Dil bilgisi', 'gx', [
    ['The library ___ at eight every weekday.', 'Düzenli bir program için geniş zaman kullanılır. Tekil özne opens alır.', 'opens', 'open', 'opening', 'has open'],
    ['There ___ two seats left on the bus.', 'Two seats çoğul olduğu için are gerekir.', 'are', 'is', 'has', 'being'],
    ['You ___ show your student card. It is a university rule.', 'Kural gereği zorunluluk must ile ifade edilir.', 'must', 'might', 'would rather', 'need not'],
    ['Not until the results arrived ___ the error.', 'Not until ile başlayan cümlede ana cümlenin yardımcı fiili özneden önce gelir.', 'did we notice', 'we noticed', 'we did notice', 'noticed we'],
  ]),
  ...group('Akademik kelime', 'vx', [
    ['I need to ___ a book from the library and return it next week.', 'Borrow ödünç almak, lend ödünç vermek demektir.', 'borrow', 'lend', 'sell', 'donate'],
    ['The course fee includes lunch. What is covered?', 'Includes, öğle yemeğinin ücrete dahil olduğunu belirtir.', 'A midday meal', 'A textbook', 'A train ticket', 'A room'],
    ['Check the timetable to see ___ the seminar starts.', 'Timetable derslerin saatlerini gösterir. Zaman sorusu when ile kurulur.', 'when', 'who', 'whose', 'which'],
    ['The authors acknowledge a limitation. What do they do?', 'Acknowledge bir durumu kabul etmek anlamına gelir.', 'Admit a weakness', 'Deny a problem', 'Withdraw the paper', 'Repeat a trial'],
  ]),
  ...group('Bağlaçlar', 'lx', [
    ['Take a coat ___ it is cold outside.', 'Soğuk hava önerinin sebebidir. Because neden bildirir.', 'because', 'but', 'unless', 'despite'],
    ['Would you prefer tea ___ coffee?', 'İki seçenek arasında tercih sorarken or kullanılır.', 'or', 'so', 'because', 'yet'],
    ['Wait here ___ the coordinator arrives. Then you can leave.', 'Until bir eylemin hangi ana kadar süreceğini belirtir.', 'until', 'although', 'whereas', 'despite'],
    ['The first group studied alone, ___ the second worked in pairs.', 'Whereas iki grubun farklı yöntemlerini karşılaştırır.', 'whereas', 'in spite of', 'because of', 'so as to'],
    ['The sample was small. ___, the results were statistically significant.', 'Beklenmedik sonucu nevertheless ile bağlarız.', 'Nevertheless', 'Consequently', 'For instance', 'In other words'],
    ['The grant will be renewed provided that your grades improve. What is required?', 'Provided that bir koşul bildirir. Yenileme notların yükselmesine bağlıdır.', 'Better grades', 'An earlier departure', 'A new supervisor', 'Lower tuition fees'],
  ]),
  ...group('Okuma', 'campus', [
    ['When does the tour start?', 'Turun başlangıç saati on olarak verilmiş.', 'At ten', 'At nine', 'At noon', 'At eleven'],
    ['Where should students meet?', 'Meet outside ifadesi buluşmanın bina dışında olduğunu gösterir.', 'Outside the library', 'In the cafeteria', 'At the station', 'Inside the library'],
    ['What should students bring?', 'Bring your student card ifadesi öğrenci kartını getirmeyi ister.', 'A student card', 'A map', 'A laptop', 'A passport'],
  ], 'Welcome to campus! Our tour starts at ten on Friday. Meet outside the library and bring your student card. The tour ends at noon.'),
  ...group('Okuma', 'policy', [
    ['Why might the increase be misleading?', 'Kayıt sayısındaki artış, yeni sayım yöntemiyle de açıklanabilir.', 'The counting method changed.', 'The programme closed.', 'Fees doubled.', 'The survey was anonymous.'],
    ['What does “these” refer to?', 'These, önceki cümledeki kısa süreli ziyaretlere gönderme yapar.', 'Short visits', 'Previous reports', 'Departments', 'Annual targets'],
    ['Which comparison would best test the claim?', 'Aynı ölçütü iki yıla uygulamak sayım yönteminden doğan farkı azaltır.', 'Recount both years using one definition.', 'Compare two different countries.', 'Count only this year’s visits.', 'Ask staff to predict next year’s figures.'],
  ], 'The university reported a rise in student mobility and credited its new grant scheme. Unlike earlier reports, this year’s figures included short visits. Since these accounted for much of the increase, the effect of the grants remains uncertain.'),
  ...group('Dil bilgisi', 'advG', [
    ['Had I known about the fee, I ___ sooner.', 'Had I known, if I had known yerine kullanılır. Geçmişteki olası sonuç would have + V3 alır.', 'would have paid', 'will pay', 'had paid', 'would paying'],
    ['The board insisted that the report ___ revised.', 'Resmî talep bildiren insist sonrasında yalın fiille edilgen yapı kurulur.', 'be', 'being', 'to be', 'has'],
    ['___ the data twice, she finally submitted the paper.', 'Daha önce tamamlanan eylem için having + V3 gerekir.', 'Having checked', 'To checking', 'Being checked', 'Has checked'],
    ['Rarely ___ so much evidence been overlooked.', 'Olumsuzluk anlamlı zarf başa geldiğinde yardımcı fiil özneden önce gelir. Evidence sayılamaz.', 'has', 'have', 'does', 'is'],
    ['Were the grant ___ withdrawn, the project would stall.', 'Varsayımsal devrik koşul were + özne + to be + V3 şeklinde kurulur.', 'to be', 'being', 'been', 'to have'],
    ['The study, the findings of ___ remain disputed, was replicated.', 'Of which cansız bir öncüle ait bulguları bağlar.', 'which', 'that', 'whom', 'what'],
  ]),
  ...group('Akademik kelime', 'advV', [
    ['The evidence is tentative. How certain is it?', 'Tentative, yeni verilerle değişebilecek geçici bir yargıdır.', 'Provisional', 'Conclusive', 'Fabricated', 'Irrelevant'],
    ['New records corroborate the claim. They ___ it.', 'Corroborate bağımsız kanıtla desteklemektir.', 'support', 'undermine', 'replace', 'ignore'],
    ['The authors sought to mitigate bias. What was their aim?', 'Mitigate bir etkinin şiddetini azaltmaktır.', 'Reduce bias', 'Measure cost', 'Reinforce bias', 'Hide data'],
    ['The finding is at odds with previous work. It ___ it.', 'At odds with bir sonuçla çelişmek demektir.', 'contradicts', 'confirms', 'duplicates', 'summarises'],
    ['Her caveat concerned the sample size. What did she express?', 'Caveat bir sonucun nasıl yorumlanması gerektiğine dair çekincedir.', 'A qualification', 'An endorsement', 'An obligation', 'A prediction'],
    ['The distinction is negligible. How should we interpret it?', 'Negligible, dikkate alınmayacak kadar küçük anlamındadır.', 'Too small to matter', 'Impossible to observe', 'Central to the argument', 'Likely to increase'],
  ]),
  ...group('Bağlaçlar', 'advL', [
    ['___ the evidence is limited, a cautious conclusion is justified.', 'Given that gerekçe sunan bir cümleyi başlatır.', 'Given that', 'Despite', 'Owing to', 'In spite of'],
    ['The method is cheap. ___, it is easy to reproduce.', 'Moreover aynı yönde ek gerekçe sunar.', 'Moreover', 'Conversely', 'Nonetheless', 'Otherwise'],
    ['___ the cost, the scheme has few drawbacks.', 'Apart from bir istisnayı işaret eder.', 'Apart from', 'Even if', 'Unless', 'Whereas'],
    ['The data were anonymised lest participants ___ identified.', 'Lest istenmeyen sonucu önlemeyi belirtir, yalın be ile kullanılabilir.', 'be', 'are being', 'to be', 'being'],
    ['The policy is effective only insofar as it is enforced. What limits its effect?', 'Insofar as, uygulandığı ölçüde anlamı taşır.', 'The extent of enforcement', 'Its publication date', 'Its popularity', 'Its length'],
    ['The claim is plausible, albeit unproven. What does albeit signal?', 'Albeit, kabul edilen bir sınırlamayı although gibi ifade eder.', 'Concession', 'Cause', 'Sequence', 'Purpose'],
  ]),
  ...group('Okuma', 'advR', [
    ['What does the headline fail to distinguish?', 'Başvurmak ve programı tamamlamak farklı sonuçlardır.', 'Interest and completion', 'Fees and grants', 'Local and foreign staff', 'Two course formats'],
    ['Which figure is missing?', 'İlk yılı bitirenlere dair sayı verilmemiştir.', 'How many finished year one', 'The increase in applications', 'The number of places', 'The year of the reform'],
    ['Which conclusion is defensible?', 'Talep artmış olsa da kalıcılık hakkında veri yok.', 'Demand rose but retention is unknown.', 'Every applicant enrolled.', 'Dropout fell.', 'Capacity doubled.'],
  ], 'After a 2024 reform, applications rose by 30% while places remained fixed at 200. A headline hailed the reform as a cure for dropout. Yet the report stops at admission, offering no follow-up on students at the end of their first year.'),
  ...group('Okuma', 'crit', [
    ['What assumption underpins the committee’s verdict?', 'Komite ödünç alma sayısını kullanımın tamamıyla eş tutuyor.', 'Loans adequately represent library use.', 'All books are free.', 'Opening hours stayed fixed.', 'Students prefer print.'],
    ['Why mention the seminars?', 'Seminerler kayıtlarda görünmeyen kullanıma örnektir.', 'To expose a blind spot in the metric', 'To argue for higher fees', 'To dispute attendance records', 'To explain falling enrolment'],
    ['Which evidence would most directly test the verdict?', 'Tüm kullanım türlerini iki dönem için karşılaştırmak gerekir.', 'Comparable visits and digital usage across both periods', 'A list of new books', 'Last year’s electricity bill', 'A single student’s preference'],
  ], 'The committee inferred dwindling use of the library from a dip in loans. Its ledger, meticulous though it was, recorded neither access to the new digital collection nor the seminars now held in former stack rooms. A quieter circulation desk might, paradoxically, coexist with a busier library.'),
];
