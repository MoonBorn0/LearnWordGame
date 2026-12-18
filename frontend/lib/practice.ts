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
];
