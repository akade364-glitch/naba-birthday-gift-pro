/**
 * Trilingual dictionary (ar / ckb / en) for "هدية نبأ ١/١"
 * - Strict ISO 639-3 code: ckb (Central Kurdish / Sorani)
 * - Zero forbidden Sorani chars (no ك ي ى ة ـ)
 * - Consistent numerals: Eastern Arabic-Indic (٠-٩) for ar/ckb, Western (0-9) for en
 * - Clean human tone without AI filler or emoji clutter
 */

const EASTERN_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function fmtDigits(val, lang = 'ar') {
  const s = String(val);
  if (lang === 'en') return s;
  return s.replace(/[0-9]/g, (d) => EASTERN_DIGITS[Number(d)]);
}

/**
 * Formats a fraction such as 0 / 5 inside LTR isolation so RTL BiDi
 * never visually flips it into 5 / 0.
 */
export function formatRatio(cur, max, lang = 'ar') {
  if (lang === 'en') return `${cur} / ${max}`;
  const sep = lang === 'ckb' ? 'لە' : 'من';
  return `${fmtDigits(cur, lang)} ${sep} ${fmtDigits(max, lang)}`;
}

export const TRACK_META = {
  warm: { isLtr: false },
  joy: { isLtr: false },
  midnight: { isLtr: false },
  kurdish: { isLtr: true },
  english: { isLtr: true }
};

export const I18N = {
  ar: {
    dir: 'rtl',
    langCode: 'ar',
    langChip: 'عربي',
    pageTitle: 'هدية نبأ — ١/١',
    back: 'رجوع',
    dateBadge: '١ / ١',
    hintTitle: 'قبل أن نبدأ',
    hint: 'اضغطي على اسمكِ للدخول. يمكنكِ سحب القطة لأي مكان، أو مسح رأسها للتدليل، أو الضغط على الفراشة للعب معها.',
    hintOk: 'هيا نبدأ',
    welcomeDate: '١ / ١ — عام جديد وميلاد نبأ',
    welcomeSub: 'مساء هادئ أُعدّ لأجلكِ',
    name: 'نبأ',
    introTapSub: 'اضغطي على اسمكِ للدخول',
    roomBanner: '١/١ — العالم يستقبل عاماً جديداً، ونحن نحتفي بكِ',
    micBlow: 'انفخي بالميكروفون',
    micListening: 'انفخي بلطف نحو الميكروفون',
    tapBlow: 'أطفئي الشموع باللمس',
    knifeHint: 'حرّكي السكين عبر الكعكة أو اضغطي عليها لقطع قطعة',
    feedKitten: 'أطعمي القطة قطعة كيك',
    toTable: 'إلى الطاولة والرسالة',
    relight: 'إشعال الشموع مجدداً',
    tabLetter: 'الرسالة',
    tabJar: 'جرة السعادة',
    tabGift: 'هديتكِ',
    envelopeLabel: 'افتحي رسالة المعايدة',
    cardTitle: 'رسالة معايدة',
    cardBody: `عيد ميلاد مبارك نبأ،
كل عام وأنتِ بألف خير،
كل عام وأنتِ موجودة معنا، ومبتسمة دائماً،
وكل عام وأنتِ تعيشين أجمل لحظات حياتكِ.
عيد ميلاد سعيد، وعمر طويل،
وأتمنى لكِ عاماً جميلاً وسعيداً يشبهكِ.`,
    closeCard: 'الانتقال إلى هديتكِ',
    jarHint: 'اضغطي على الجرة لسحب عبارة جديدة',
    jarNotes: [
      'أتمنى أن يحمل لكِ هذا العام أياماً هادئة تشبه لطف قلبكِ',
      'ابتسامتكِ تجعل أبسط اللحظات أجمل، لا تغيبيها أبداً',
      'في بداية كل عام (١/١)، أنتِ أجمل ما يُحتفى به',
      'هدوؤكِ وصوتكِ الجميل نعمة لكل من حولكِ',
      'تستحقين راحة البال، وكل الدلال، وأجمل المفاجآت السعيدة',
      'ليكن عامكِ الجديد مليئاً بالطمأنينة، والضحك الصادق، والأمنيات المحققة',
      'أنتِ نادرة بلطفكِ وحضوركِ، كل عام وأنتِ بخير يا نبأ'
    ],
    giftLabel: 'افتحي هديتكِ',
    tulipsTapPrompt: 'اضغطي على كل زهرة توليب لتقرئي سرّها',
    becauseTitle: 'لأنكِ نبأ',
    becauseLines: [
      'رقتكِ وأصالتكِ الكردية لا تشبه أحداً',
      'دفء قلبكِ يسبقكِ إلى كل مكان',
      'حضوركِ وحده يضيء المكان',
      'هادئة، لكن صوتكِ يترك أثراً لطيفاً لا يُنسى',
      'تستحقين كل الدلال والاهتمام، اليوم وكل يوم'
    ],
    revealAll: 'اقرئيها جميعاً',
    toFinale: 'إلى حقل التوليب والفوانيس',
    tableCakeBadge: 'شاركي القطة قطعة كيك',
    finaleTitle: 'أطلقي أمنية ١/١ في السماء',
    wishLabel: 'اكتبي أمنيتكِ لهذا العام',
    wishPlaceholder: 'اكتبي أمنيتكِ هنا',
    launchLantern: 'أطلقي الفانوس',
    openWishBtn: 'أطلقي أمنية',
    playButterflies: 'العبي',
    saveKeepsake: 'بطاقة ذكرى',
    enterPartyGame: 'مغامرة تجهيز الحفلة مع القطة',
    playlistHeader: 'قائمة الموسيقى',
    autoMode: 'تلقائي',
    shortTracks: {
      warm: 'هادئة',
      joy: 'احتفال',
      midnight: 'ليلة نبأ',
      kurdish: 'Pûş û Pelaş',
      english: 'Sweater Weather'
    },
    tracks: {
      warm: 'لحن هادئ ليلي',
      joy: 'موسيقى الاحتفال',
      midnight: 'فرح منتصف الليل (أصلي)',
      kurdish: 'Pûş û Pelaş (كردي)',
      english: 'Sweater Weather (إنجليزي)'
    },
    kittenTalk: {
      2: [
        'مياو، أهلاً بكِ يا نبأ في حقل التوليب',
        'اسحبيني لأي مكان أو امسحي رأسي',
        'كل عام وأنتِ بخير يا نبأ'
      ],
      3: [
        'تمنّي أمنية لعامكِ الجديد ثم انفخي الشموع',
        'ما أجمل هذه الكعكة، أنتظر قطعتي'
      ],
      4: [
        'افتحي الرسالة وجرّبي جرة السعادة',
        'كل زهرة توليب تخبّئ كلمة جميلة لكِ'
      ],
      5: [
        'انظري إلى السماء، أطلقي فانوس أمنيتكِ',
        'الفراشات تطير حولنا تحت القمر'
      ],
      eat: [
        'لذيذة جداً، أطيب كيك يا نبأ',
        'شكراً لأنكِ شاركتِني كعكتكِ',
        'عامكِ حلو مثل هذه القطعة'
      ],
      butterfly: [
        'الفراشة تدغدغ أنفي',
        'طيري يا فراشتي الصغيرة',
        'ما أجمل اللعب تحت القمر'
      ],
      drag: [
        'أنا أطير معكِ يا نبأ',
        'ضعيني بجانب التوليب'
      ],
      blowSuccess: [
        'تمنّيتُ لكِ أيضاً أجمل عام يا نبأ'
      ]
    },
    toastKeepsake: 'تم حفظ بطاقة الذكرى بنجاح',
    toastMicDenied: 'الميكروفون غير متاح — استخدمي زر اللمس',
    defaultWish: 'عام سعيد ومليء بالطمأنينة يا نبأ',
    keepsakePrefix: 'لأجل',
    a11y: {
      navStages: 'مراحل الهدية',
      stageLabels: { 2: 'حقل التوليب', 3: 'غرفة الكعكة', 4: 'الطاولة', 5: 'الفوانيس', 6: 'مغامرة الحفلة' },
      back: 'الرجوع للخطوة السابقة',
      lang: 'تغيير اللغة',
      mute: 'كتم أو تشغيل الصوت',
      playPause: 'تشغيل أو إيقاف الموسيقى',
      playlist: 'فتح قائمة الموسيقى',
      close: 'إغلاق',
      butterflyBtn: 'اللعب مع الفراشة',
      cakeHit: 'اضغطي لقطع قطعة من الكعكة',
      knife: 'اسحبي السكين لقطع الكعكة',
      envelope: 'افتحي ظرف رسالة المعايدة',
      jar: 'اضغطي لسحب رسالة من جرة السعادة',
      gift: 'افتحي صندوق الهدية',
      tulip: (n) => `زهرة توليب ${fmtDigits(n, 'ar')}`,
      tableTabs: 'أقسام الطاولة',
      altKitten: 'قطة مرافقة بوشاح وردي',
      altCake: 'كعكة عيد ميلاد فاخرة بخمس شموع',
      altEnvelope: 'ظرف مخملي كحلي بختم شمعي',
      altJar: 'جرة كريستال تتوهج بداخلها رسائل',
      altGift: 'صندوق هدية مخملي بشريطة حريرية',
      altTulip: 'زهرة توليب زرقاء مخملية',
      altVase: 'مزهرية كريستال بأزهار التوليب',
      butterflyCanvas: 'ساحة اصطياد الفراشات تحت القمر',
      mixingBowl: 'وعاء خلط العجينة',
      customCake: 'كعكة الحفلة المزينة'
    }
  },
  ckb: {
    dir: 'rtl',
    langCode: 'ckb',
    langChip: 'کوردی',
    pageTitle: 'دیاری نەبە — ١/١',
    back: 'گەڕانەوە',
    dateBadge: '١ / ١',
    hintTitle: 'پێش ئەوەی دەست پێ بکەین',
    hint: 'پەنجە بنێ بە ناوەکەت بۆ چوونە ژوورەوە. دەتوانیت پشیلەکە ڕابکێشیت، سەری بشێلیت یان دەست لە پەپوولەکە بدەیت.',
    hintOk: 'با دەست پێ بکەین',
    welcomeDate: '١ / ١ — ساڵی نوێ و ڕۆژبوونی نەبە',
    welcomeSub: 'شەوێکی ئارام کە بۆ تۆ ئامادە کراوە',
    name: 'نەبە',
    introTapSub: 'پەنجە بنێ بە ناوەکەت بۆ چوونە ژوورەوە',
    roomBanner: '١/١ — جیهان پێشوازی لە ساڵی نوێ دەکات، ئێمەش ئاهەنگی تۆ دەگێڕین',
    micBlow: 'بە مایکرۆفۆن فوو بکە',
    micListening: 'بە نەرمی فوو لە مایکرۆفۆنەکە بکە',
    tapBlow: 'مۆمەکان بە دەست بکوژێنەوە',
    knifeHint: 'چەقۆکە بەسەر کێکەکەدا ببە یان دەستی لێ بدە بۆ بڕینی پارچەیەک',
    feedKitten: 'پارچەیەک کێک بدە بە پشیلەکە',
    toTable: 'بۆ لای مێزەکە و نامەکە',
    relight: 'داگیرساندنەوەی مۆمەکان',
    tabLetter: 'نامە',
    tabJar: 'شووشەی خۆشی',
    tabGift: 'دیاری',
    envelopeLabel: 'نامەی پیرۆزبایی بکەرەوە',
    cardTitle: 'نامەی پیرۆزبایی',
    cardBody: `ڕۆژبوونت پیرۆز بێت نەبە،
هەموو ساڵێکت بە خێر و خۆشی بێت،
هەموو ساڵێک لەگەڵمان بیت و هەمیشە دەم بە خەندە بیت،
هەموو ساڵێک جوانترین ساتەکانی ژیانت بژیت.
ڕۆژبوونت پیرۆز و تەمەن درێژ بیت،
هیوای ساڵێکی جوان و خۆشت بۆ دەخوازم کە لە خۆت بچێت.`,
    closeCard: 'بەرەو دیارییەکەت',
    jarHint: 'دەست لە شووشەکە بدە بۆ دەرکردنی نامەیەکی نوێ',
    jarNotes: [
      'هیوادارم ئەم ساڵە ڕۆژانی ئارامت بۆ بهێنێت وەک میهرەبانی دڵت',
      'خەندەکەت سادەترین ساتەکان جوانتر دەکات، هەرگیز بێبەشمان مەکە لێی',
      'لە سەرەتای هەموو ساڵێکدا (١/١)، تۆ جوانترین هۆکاری ئاهەنگگێڕانیت',
      'ئارامی و دەنگە خۆشەکەت نیعمەتێکە بۆ هەموو دەوروبەرت',
      'تۆ شایەنی ئاسوودەیی، ناز و جوانترین سوپرایزەکانی ژیانیت',
      'ساڵی نوێت پڕ بێت لە ئارامی، پێکەنینی ڕاستەقینە و بەدیهاتنی خۆزگەکانت',
      'تۆ بە میهرەبانی و بوونت زۆر تایبەتیت، ڕۆژبوونت پیرۆز بێت نەبە'
    ],
    giftLabel: 'دیارییەکەت بکەرەوە',
    tulipsTapPrompt: 'پەنجە بنێ بە هەر گوڵی تولیپێک بۆ خوێندنەوەی نهێنییەکەی',
    becauseTitle: 'چونکە تۆ نەبەیت',
    becauseLines: [
      'ناسکی و ڕەسەنایەتی کوردیت لە کەس ناچێت',
      'گەرمی دڵت لە هەموو شوێنێک پێش خۆت دەگات',
      'تەنها ئامادەبوونت شوێنەکە ڕووناک دەکاتەوە',
      'هێمنیت، بەڵام دەنگت شوێنپەنجەیەکی جوان جێ دەهێڵێت',
      'شایەنی هەموو ناز و گرنگیپێدانێکیت، ئەمڕۆ و هەموو ڕۆژێک'
    ],
    revealAll: 'هەموویان بخوێنەرەوە',
    toFinale: 'بەرەو کێڵگەی تولیپ و فانۆسەکان',
    tableCakeBadge: 'کێک بدە بە پشیلەکە',
    finaleTitle: 'خۆزگەی ١/١ هەڵبدە بۆ ئاسمان',
    wishLabel: 'خۆزگەکەت بۆ ئەم ساڵە بنووسە',
    wishPlaceholder: 'خۆزگەکەت لێرە بنووسە',
    launchLantern: 'فانۆس هەڵبدە',
    openWishBtn: 'خۆزگەیەک',
    playButterflies: 'یاری',
    saveKeepsake: 'کارتی یادگاری',
    enterPartyGame: 'سەرکێشی ئاهەنگ لەگەڵ پشیلەکە',
    playlistHeader: 'لیستی مۆسیقا',
    autoMode: 'خۆکار',
    shortTracks: {
      warm: 'هێمن',
      joy: 'ئاهەنگ',
      midnight: 'شەوی نەبە',
      kurdish: 'Pûş û Pelaş',
      english: 'Sweater Weather'
    },
    tracks: {
      warm: 'ئاوازی هێمن و ئارام',
      joy: 'مۆسیقای ئاهەنگ و خۆشی',
      midnight: 'خۆشی نیوەشەو (بنەڕەتی)',
      kurdish: 'Pûş û Pelaş (کوردی)',
      english: 'Sweater Weather (ئینگلیزی)'
    },
    kittenTalk: {
      2: [
        'میاو، بەخێربێیت نەبە بۆ کێڵگەی تولیپ',
        'بۆ هەر شوێنێک ڕامبکێشە یان سەرم بشێلە',
        'ڕۆژبوونت پیرۆز بێت نەبە'
      ],
      3: [
        'خۆزگەیەک بخوازە و مۆمەکان بکوژێنەوە',
        'ئەم کێکە زۆر جوانە، چاوەڕێی پارچەکەمم'
      ],
      4: [
        'نامەکە بکەرەوە و کاغەزێک لە شووشەی خۆشی دەربهێنە',
        'هەر گوڵی تولیپێک وشەیەکی جوانی تێدایە'
      ],
      5: [
        'سەیری ئاسمان بکە، فانۆسی خۆزگەکەت هەڵبدە',
        'پەپوولەکان لەژێر مانگدا دەفڕن'
      ],
      eat: [
        'زۆر بەتامە، خۆشترین کێکە نەبە',
        'سوپاس کە کێکەکەت لەگەڵم بەش کرد',
        'هەموو ساڵێکت وەک ئەم پارچەیە شیرین بێت'
      ],
      butterfly: [
        'پەپوولەکە لووتم ختوکە دەدات',
        'بفڕە پەپوولە بچکۆلانەکەم',
        'چەند خۆشە یاریکردن لەژێر مانگدا'
      ],
      drag: [
        'لەگەڵ تۆ دەفڕم نەبە',
        'بمخە لای گوڵی تولیپەکان'
      ],
      blowSuccess: [
        'منیش جوانترین ساڵم بۆ تۆ خواست نەبە'
      ]
    },
    toastKeepsake: 'کارتی یادگارییەکە پاشەکەوت کرا',
    toastMicDenied: 'مایکرۆفۆن کارا نەبوو — دوگمەی دەست بەکاربهێنە',
    defaultWish: 'ساڵێکی پڕ لە خۆشی و ئارامی بۆ تۆ نەبە',
    keepsakePrefix: 'بۆ',
    a11y: {
      navStages: 'قۆناغەکانی دیارییەکە',
      stageLabels: { 2: 'کێڵگەی تولیپ', 3: 'ژووری کێک', 4: 'مێزەکە', 5: 'فانۆسەکان', 6: 'سەرکێشی ئاهەنگ' },
      back: 'گەڕانەوە بۆ هەنگاوی پێشوو',
      lang: 'گۆڕینی زمان',
      mute: 'بێدەنگکردن یان کردنەوەی دەنگ',
      playPause: 'لێدان یان ڕاگرتنی مۆسیقا',
      playlist: 'کردنەوەی لیستی مۆسیقا',
      close: 'داخستن',
      butterflyBtn: 'یاری لەگەڵ پەپوولەکە',
      cakeHit: 'دەست لێ بدە بۆ بڕینی پارچەیەک کێک',
      knife: 'چەقۆکە ڕابکێشە بۆ بڕینی کێکەکە',
      envelope: 'زەرفی نامەی پیرۆزبایی بکەرەوە',
      jar: 'دەست لێ بدە بۆ دەرکردنی نامەیەک لە شووشەی خۆشی',
      gift: 'سندوقی دیارییەکە بکەرەوە',
      tulip: (n) => `گوڵی تولیپ ${fmtDigits(n, 'ckb')}`,
      tableTabs: 'بەشەکانی مێزەکە',
      altKitten: 'پشیلەی هاوڕێ بە شالێکی پەمەییەوە',
      altCake: 'کێکی ڕۆژبوون بە پێنج مۆمەوە',
      altEnvelope: 'زەرفی مەخمەلی شینی تاریک بە مۆری مۆمەوە',
      altJar: 'شووشەی کریستاڵ پڕ لە نامە و ڕووناکی',
      altGift: 'سندوقی دیاری مەخمەلی بە قردێلەی حەریری',
      altTulip: 'گوڵی تولیپی شینی مەخمەلی',
      altVase: 'گوڵدانی کریستاڵ بە گوڵی تولیپەوە',
      butterflyCanvas: 'مەیدانی گرتنی پەپوولە لەژێر مانگدا',
      mixingBowl: 'قاپی تێکەڵکردنی هەویر',
      customCake: 'کێکی ڕازاوەی ئاهەنگ'
    }
  },
  en: {
    dir: 'ltr',
    langCode: 'en',
    langChip: 'EN',
    pageTitle: 'Naba’s Gift — 1/1',
    back: 'Back',
    dateBadge: '1 / 1',
    hintTitle: 'Before we begin',
    hint: 'Tap your name to enter. You can drag the kitten anywhere, pet her head, or tap her butterfly to play.',
    hintOk: 'Let us begin',
    welcomeDate: '1 / 1 — New Year and Naba’s birthday',
    welcomeSub: 'A quiet evening made for you',
    name: 'Naba',
    introTapSub: 'Tap your name to enter',
    roomBanner: '1/1 — The world welcomes a new year, and we celebrate you',
    micBlow: 'Blow into mic',
    micListening: 'Blow gently toward your microphone',
    tapBlow: 'Tap to blow candles',
    knifeHint: 'Slide the knife across the cake or tap it to cut a slice',
    feedKitten: 'Share a slice with kitten',
    toTable: 'Go to the table & letter',
    relight: 'Relight the candles',
    tabLetter: 'Letter',
    tabJar: 'Joy Jar',
    tabGift: 'Your Gift',
    envelopeLabel: 'Open your birthday card',
    cardTitle: 'Birthday Card',
    cardBody: `Happy Birthday, Naba,
Wishing you a wonderful year ahead,
May you always be with us, smiling brightly,
And living the most beautiful moments of your life.
Happy birthday and a long, joyful life,
I wish you a year as lovely and bright as you are.`,
    closeCard: 'Continue to your gift',
    jarHint: 'Tap the jar to pull a fresh note',
    jarNotes: [
      'May this year bring you calm days as warm as your heart',
      'Your smile turns quiet moments into the best memories',
      'Every January 1, you are the best reason to celebrate',
      'Your calm spirit and kind voice bring ease to everyone around you',
      'You deserve peace of mind, gentle care, and happy surprises',
      'May the new year bring genuine laughter and fulfilled wishes',
      'So rare in grace and warmth — happy birthday, Naba'
    ],
    giftLabel: 'Open your gift',
    tulipsTapPrompt: 'Tap each tulip to read its note',
    becauseTitle: 'Because you are Naba',
    becauseLines: [
      'Your Kurdish grace and warmth are unlike anyone else',
      'Your kindness reaches every room before you speak',
      'Your presence alone brightens the evening',
      'Quiet by nature, yet your voice leaves a lasting mark',
      'You deserve care and affection, today and every day'
    ],
    revealAll: 'Read all notes',
    toFinale: 'To the tulip field & lanterns',
    tableCakeBadge: 'Share cake with kitten',
    finaleTitle: 'Release your 1/1 wish',
    wishLabel: 'Write your wish for the new year',
    wishPlaceholder: 'Write your wish here',
    launchLantern: 'Launch lantern',
    openWishBtn: 'Make a wish',
    playButterflies: 'Play',
    saveKeepsake: 'Keepsake',
    enterPartyGame: 'Party Adventure with Kitten',
    playlistHeader: 'Music playlist',
    autoMode: 'Auto',
    shortTracks: {
      warm: 'Quiet',
      joy: 'Party',
      midnight: 'Naba Night',
      kurdish: 'Pûş û Pelaş',
      english: 'Sweater Weather'
    },
    tracks: {
      warm: 'Quiet night melody',
      joy: 'Birthday celebration',
      midnight: 'Midnight Joy (Original)',
      kurdish: 'Pûş û Pelaş (Kurdish)',
      english: 'Sweater Weather (English)'
    },
    kittenTalk: {
      2: [
        'Meow, welcome to the tulip field, Naba',
        'Drag me anywhere or stroke my head',
        'Happy birthday, Naba'
      ],
      3: [
        'Make a wish, then blow out the candles',
        'That cake looks lovely — saving me a slice?'
      ],
      4: [
        'Open your letter and try the Joy Jar',
        'Each tulip holds a note written for you'
      ],
      5: [
        'Look up at the sky and release your lantern',
        'Butterflies are dancing under the moon'
      ],
      eat: [
        'So tasty, the best cake ever, Naba',
        'Thank you for sharing a slice with me',
        'May your year be just as sweet'
      ],
      butterfly: [
        'That butterfly tickled my nose',
        'Fly away, little friend',
        'Moonlit play is my favorite'
      ],
      drag: [
        'Flying across the room with you',
        'Set me down near the tulips'
      ],
      blowSuccess: [
        'I wished a gentle, happy year for you too, Naba'
      ]
    },
    toastKeepsake: 'Keepsake card saved',
    toastMicDenied: 'Microphone unavailable — use the touch button',
    defaultWish: 'Wishing you a calm, happy year, Naba',
    keepsakePrefix: 'For',
    a11y: {
      navStages: 'Gift chapters',
      stageLabels: { 2: 'Tulip Field', 3: 'Cake Room', 4: 'Table', 5: 'Lanterns', 6: 'Party Adventure' },
      back: 'Go back',
      lang: 'Change language',
      mute: 'Mute or unmute sound',
      playPause: 'Play or pause music',
      playlist: 'Open music playlist',
      close: 'Close',
      butterflyBtn: 'Play with butterfly',
      cakeHit: 'Tap to slice the cake',
      knife: 'Drag the knife to slice the cake',
      envelope: 'Open birthday card envelope',
      jar: 'Tap to draw a note from the Joy Jar',
      gift: 'Open gift box',
      tulip: (n) => `Tulip ${n}`,
      tableTabs: 'Table sections',
      altKitten: 'Companion kitten wearing a pink scarf',
      altCake: 'Two-tier birthday cake with five candles',
      altEnvelope: 'Navy velvet envelope with wax seal',
      altJar: 'Crystal jar glowing with paper notes',
      altGift: 'Velvet gift box with silk ribbon',
      altTulip: 'Deep blue velvet tulip',
      altVase: 'Crystal vase holding tulips',
      butterflyCanvas: 'Moonlit butterfly catching field',
      mixingBowl: 'Cake batter mixing bowl',
      customCake: 'Decorated party cake'
    }
  }
};

export const KITTEN_EXPRESSIONS = {
  ar: {
    cakeSurprised: [
      'ما أجمل هذه الكعكة يا نبأ، أطفئي الشموع وأعطيني أول قطعة',
      'أنتظر قطعتي الأولى من هذه الكعكة يا نبأ'
    ],
    windBlow: [
      'نفختكِ القوية طيّرت وشاحي، لنقطع الكعكة الآن',
      'هبت ريح قوية من أمنيتكِ، حان وقت الكيك'
    ],
    cakeSliced: [
      'أخيراً تقطعت الكعكة، هل لي بقطعة صغيرة يا نبأ؟'
    ],
    eatMore: [
      'ألذ كيك فراولة، هل أخذ قطعة أخرى يا نبأ؟',
      'لذيذة جداً، شكراً على هذا الدلال'
    ],
    jealousLetter: [
      'رسالة جميلة لنبأ، لكن لا تنسي تدليلي أنا أيضاً',
      'أغار قليلاً من هذه الرسالة، امسحي رأسي الآن'
    ],
    happyJar: [
      'كلمات دافئة تملأ القلب سعادة',
      'كل هذه العبارات اللطيفة لكِ وحدكِ، تستحقينها'
    ],
    giftSurprised: [
      'أزهار توليب سرّية تضيء لأجلكِ'
    ],
    jumpLantern: [
      'انتظر يا فانوس، أريد أن أرافق أمنية نبأ إلى القمر',
      'حلّق عالياً أيها الفانوس بأمنية ١/١'
    ],
    balloonPop: [
      'أحب فرقعة البالونات',
      'بالونة أخرى من فضلكِ يا نبأ'
    ]
  },
  ckb: {
    cakeSurprised: [
      'ئەم کێکە چەند جوانە نەبە، مۆمەکان بکوژێنەوە و پارچەیەکم پێ بدە',
      'چاوەڕێی یەکەم پارچەی ئەم کێکەم نەبە'
    ],
    windBlow: [
      'ئۆۆۆه! فووەکەت زۆر بەهێز بوو، منیش فڕیم، کوا پارچە کێکەکەم؟'
    ],
    cakeSliced: [
      'کێکەکە بڕدرا، من ئامادەم، پارچەیەکی خۆشم پێ بدە نەبە'
    ],
    eatMore: [
      'زۆر بەتامە، تکایە پارچەیەکی تریشم پێ بدە نەبە'
    ],
    jealousLetter: [
      'نامەیەکی زۆر جوانە بۆ نەبە، بەڵام منیش لەبیر مەکە'
    ],
    happyJar: [
      'وشەی شیرینن، کەمێک ئیرەیی دەبەم',
      'هەموو ئەم وشە جوانانە شایەنی تۆن نەبە'
    ],
    giftSurprised: [
      'گوڵی تولیپە نهێنییەکان بۆ تۆ دەدرەوشێنەوە'
    ],
    jumpLantern: [
      'بوەستە فانۆس، دەمەوێت لەگەڵ خۆزگەی نەبە تا مانگ بفڕم'
    ],
    balloonPop: [
      'حەزم لە تەقاندنی باڵۆنەکانە'
    ]
  },
  en: {
    cakeSurprised: [
      'That cake looks lovely, Naba — blow out the candles and save me a slice',
      'Waiting patiently for the very first slice'
    ],
    windBlow: [
      'That birthday blow nearly lifted my scarf — time to slice the cake'
    ],
    cakeSliced: [
      'It is sliced — may I have a strawberry piece, Naba?'
    ],
    eatMore: [
      'Best strawberry cake — could I have one tiny bite more?'
    ],
    jealousLetter: [
      'Such a sweet letter for Naba — do not forget to pet me too'
    ],
    happyJar: [
      'Warm words — I am only a tiny bit jealous'
    ],
    giftSurprised: [
      'Secret tulips glowing just for you'
    ],
    jumpLantern: [
      'Wait up, lantern — take Naba’s wish all the way to the moon'
    ],
    balloonPop: [
      'Pop! Party balloons are my favorite'
    ]
  }
};

export const KITTEN_UI_STRINGS = {
  ar: {
    dragDrop: 'وصلت بأمان، هيا نكمل',
    tapPrompt: 'مياو، امسحي رأسي لأخرخر لكِ',
    pettingLine: 'خُرخر... شكراً على التدليل يا نبأ',
    actorAria: 'القطة المرافقة التفاعلية',
    bodyAria: 'اسحبي القطة أو اضغطي عليها للتفاعل',
    petAria: 'امسحي رأس القطة للتدليل والخُرخُرة',
    srMoved: 'انتقلت القطة إلى موضع جديد',
    srPetted: 'القطة سعيدة وتُخرخر'
  },
  ckb: {
    dragDrop: 'بە سەلامەتی گەیشتم، با بەردەوام بین',
    tapPrompt: 'میاو، سەرم بشێلە بۆ ئەوەی بخڕێنم',
    pettingLine: 'خڕڕ... سوپاس بۆ نازی تۆ نەبە',
    actorAria: 'پشیلەی هاوڕێی کارلێککار',
    bodyAria: 'پشیلەکە ڕابکێشە یان دەستی لێ بدە',
    petAria: 'سەری پشیلەکە بشێلە بۆ ناز و خڕەخڕ',
    srMoved: 'پشیلەکە چووە شوێنێکی نوێ',
    srPetted: 'پشیلەکە دڵخۆشە و دەخڕێنێت'
  },
  en: {
    dragDrop: 'Landed safely — ready to keep going',
    tapPrompt: 'Meow, stroke my head to hear me purr',
    pettingLine: 'Purr... thank you for the pets, Naba',
    actorAria: 'Interactive companion kitten',
    bodyAria: 'Drag or tap the kitten to interact',
    petAria: 'Stroke the kitten’s head to pet and purr',
    srMoved: 'Kitten moved to a new spot',
    srPetted: 'Kitten is happy and purring'
  }
};

export const GAME_I18N = {
  ar: {
    stepLabels: {
      1: 'المتجر',
      2: 'المطبخ',
      3: 'التزيين',
      4: 'الحقل',
      5: 'الحفلة',
      6: 'الفراشات'
    },
    guides: {
      1: 'اختاري مكونات الكعكة وزينة الحفلة وما يليق بالقطة',
      2: 'أضيفي المكونات للوعاء، ثم اخلطي العجينة واخبزيها',
      3: 'زيّني الكعكة بالنكهة والإضافات وشموع المتجر',
      4: 'اقطفي ٥ زهرات توليب لمزهرية الحفلة',
      5: 'المائدة جاهزة، انفخي البالونات واحتفلي معنا',
      6: 'المسي الشاشة لتقفز القطة وتصطاد الفراشات'
    },
    kittenQuips: {
      1: 'التاج يناسبني أكثر، ما رأيكِ؟',
      2: 'لا تنسي سكب المكونات الثلاثة أولاً',
      3: 'فراولة أم لافندر؟ كلهما شهي',
      4: 'اختاري أجمل خمس زهرات من الحقل',
      5: 'المكان صار دافئاً وجاهزاً للحفلة'
    },
    shop: {
      flour: 'دقيق وبيض',
      cream: 'فراولة وكريمة',
      vanilla: 'فانيليا وسكر',
      balloonsLbl: 'البالونات:',
      balloonRose: 'وردي وذهبي',
      balloonLavender: 'لافندر',
      balloonPeach: 'خوخي',
      candlesLbl: 'الشموع:',
      candleGold: 'ذهبية',
      candlePink: 'وردية',
      candlePastel: 'ملوّنة',
      outfitLbl: 'للقطة:',
      accCrown: 'تاج',
      accBow: 'فيونكة',
      accHat: 'قبعة',
      basketPrefix: 'السلة:',
      basketSuffix: 'مكونات',
      needIngredients: 'اختاري المكونات الثلاثة من المتجر أولاً'
    },
    kitchen: {
      pourFlour: 'أضيفي الدقيق',
      pourCream: 'أضيفي الكريمة',
      pourVanilla: 'أضيفي الفانيليا',
      stirBtn: 'اخلطي واعجني',
      bakeBtn: 'اخبزي الكعكة',
      mixPrompt: 'حرّكي إصبعكِ داخل الوعاء أو اضغطي للخلط',
      mixDone: 'العجينة متماسكة وجاهزة للفرن',
      bakingText: 'الكعكة في الفرن، لحظات وتجهز',
      bakedReady: 'الكعكة جاهزة للتزيين الآن',
      needPour: 'أضيفي المكونات الثلاثة للوعاء أولاً'
    },
    decorate: {
      flavorPink: 'فراولة',
      flavorVanilla: 'فانيليا',
      flavorLavender: 'لافندر',
      flavorChoco: 'شوكولاتة',
      topStrawberries: 'فراولة',
      topMacarons: 'ماكرون',
      topFlowers: 'ورد',
      topGold: 'ذهب',
      topCandles: 'شموع المتجر'
    },
    meadow: {
      pickedLbl: 'المقطوفة:',
      needTulips: 'اقطفي الزهرات الخمس جميعها قبل العودة'
    },
    party: {
      inflatePrefix: 'انفخي بالونة',
      cheerBtn: 'احتفلي وأطعمي القطة'
    },
    next1: 'إلى المطبخ',
    next2: 'لنزيّن الكعكة',
    next3: 'إلى حقل التوليب',
    next4: 'العودة لغرفة الحفلة',
    next5: 'ساحة اصطياد الفراشات',
    timerUnit: 'ث',
    winTitle: 'أحسنتِ يا نبأ',
    winSub: (n) => `اصطدنا ${fmtDigits(n, 'ar')} فراشة معاً تحت القمر. كل عام وأنتِ بخير.`,
    replayBtn: 'العبي مرة أخرى',
    finishBtn: 'العودة لحقل التوليب'
  },
  ckb: {
    stepLabels: {
      1: 'دووکان',
      2: 'چێشتخانە',
      3: 'ڕازاندنەوە',
      4: 'کێڵگە',
      5: 'ئاهەنگ',
      6: 'پەپوولەکان'
    },
    guides: {
      1: 'کەرەستەی کێک و ڕازاندنەوەی ئاهەنگ و شتی پشیلەکە هەڵبژێرە',
      2: 'کەرەستەکان بکەرە قاپەکە، پاشان تێکەڵی بکە و بیخەرە فڕنەوە',
      3: 'کێکەکەت بە تام و شتە زیادەکان و مۆمەکانی دووکان بڕازێنەوە',
      4: '٥ گوڵی تولیپ بچنە بۆ گوڵدانی ئاهەنگەکە',
      5: 'مێزەکە ئامادەیە، باڵۆنەکان هەڵبفوێنە و ئاهەنگ بگێڕە',
      6: 'دەست لە شاشەکە بدە با پشیلەکە باز بدات و پەپوولەکان بگرێت'
    },
    kittenQuips: {
      1: 'تاجەکە زۆر لێم دێت، ڕات چییە؟',
      2: 'سەرەتا هەر سێ کەرەستەکە تێبکە',
      3: 'شلیک یان لاڤێندەر؟ هەردووکیان بەتامن',
      4: 'پێنج جوانترین گوڵی تولیپ هەڵبژێرە',
      5: 'ژوورەکە بۆ ئاهەنگ ئامادە بوو'
    },
    shop: {
      flour: 'ئارد و هێلکە',
      cream: 'شلیک و کرێم',
      vanilla: 'ڤانێلا و شەکر',
      balloonsLbl: 'باڵۆنەکان:',
      balloonRose: 'پەمەیی و زێڕین',
      balloonLavender: 'لاڤێندەر',
      balloonPeach: 'خۆخی',
      candlesLbl: 'مۆمەکان:',
      candleGold: 'زێڕین',
      candlePink: 'پەمەیی',
      candlePastel: 'ڕەنگاوڕەنگ',
      outfitLbl: 'بۆ پشیلەکە:',
      accCrown: 'تاج',
      accBow: 'پاپییۆن',
      accHat: 'کڵاو',
      basketPrefix: 'سەبەتە:',
      basketSuffix: 'کەرەستە',
      needIngredients: 'سەرەتا هەر سێ کەرەستەکە لە دووکان هەڵبژێرە'
    },
    kitchen: {
      pourFlour: 'ئاردەکە تێبکە',
      pourCream: 'کرێمەکە تێبکە',
      pourVanilla: 'ڤانێلاکە تێبکە',
      stirBtn: 'تێکەڵی بکە',
      bakeBtn: 'بیخەرە فڕنەوە',
      mixPrompt: 'پەنجەت لە قاپەکەدا بسووڕێنە یان دوگمەکە دابگرە',
      mixDone: 'هەویرەکە ئامادەیە بۆ فڕن',
      bakingText: 'کێکەکە لە فڕندایە، چەند ساتێکی ماوە',
      bakedReady: 'کێکەکە ئامادەیە بۆ ڕازاندنەوە',
      needPour: 'سەرەتا هەر سێ کەرەستەکە بکەرە قاپەکە'
    },
    decorate: {
      flavorPink: 'شلیک',
      flavorVanilla: 'ڤانێلا',
      flavorLavender: 'لاڤێندەر',
      flavorChoco: 'شۆکۆلاتە',
      topStrawberries: 'شلیک',
      topMacarons: 'ماکرۆن',
      topFlowers: 'گوڵ',
      topGold: 'زێڕ',
      topCandles: 'مۆمەکانی دووکان'
    },
    meadow: {
      pickedLbl: 'چنراو:',
      needTulips: 'پێش گەڕانەوە هەر پێنج گوڵی تولیپەکە بچنە'
    },
    party: {
      inflatePrefix: 'باڵۆنێک هەڵبفوێنە',
      cheerBtn: 'کێک بدە بە پشیلەکە'
    },
    next1: 'بۆ چێشتخانە',
    next2: 'با کێکەکە بڕازێنینەوە',
    next3: 'بۆ کێڵگەی تولیپ',
    next4: 'گەڕانەوە بۆ ژووری ئاهەنگ',
    next5: 'مەیدانی گرتنی پەپوولە',
    timerUnit: 'چ',
    winTitle: 'ئافەرین نەبە',
    winSub: (n) => `پێکەوە ${fmtDigits(n, 'ckb')} پەپوولەمان لەژێر مانگدا گرت. ڕۆژبوونت پیرۆز بێت.`,
    replayBtn: 'جارێکی تر یاری بکە',
    finishBtn: 'گەڕانەوە بۆ کێڵگەی تولیپ'
  },
  en: {
    stepLabels: {
      1: 'Shop',
      2: 'Kitchen',
      3: 'Decorate',
      4: 'Meadow',
      5: 'Party',
      6: 'Butterflies'
    },
    guides: {
      1: 'Pick cake ingredients, party decor, and an outfit for the kitten',
      2: 'Pour the ingredients into the bowl, mix the batter, and bake it',
      3: 'Decorate your cake with a flavor, toppings, and shop candles',
      4: 'Pick 5 tulips for the party vase',
      5: 'The table is ready — inflate balloons and celebrate',
      6: 'Tap anywhere so the kitten leaps to catch butterflies'
    },
    kittenQuips: {
      1: 'The crown suits me best, right?',
      2: 'Pour all three ingredients in first',
      3: 'Strawberry or lavender? Both look good',
      4: 'Let us pick the five brightest tulips',
      5: 'Everything is set for the party'
    },
    shop: {
      flour: 'Flour & eggs',
      cream: 'Cream & berries',
      vanilla: 'Vanilla & sugar',
      balloonsLbl: 'Balloons:',
      balloonRose: 'Rose & gold',
      balloonLavender: 'Lavender',
      balloonPeach: 'Peach',
      candlesLbl: 'Candles:',
      candleGold: 'Gold',
      candlePink: 'Pink',
      candlePastel: 'Pastel',
      outfitLbl: 'Kitten:',
      accCrown: 'Crown',
      accBow: 'Bow',
      accHat: 'Hat',
      basketPrefix: 'Basket:',
      basketSuffix: 'items',
      needIngredients: 'Pick all three ingredients from the shop first'
    },
    kitchen: {
      pourFlour: 'Add flour',
      pourCream: 'Add cream',
      pourVanilla: 'Add vanilla',
      stirBtn: 'Mix batter',
      bakeBtn: 'Bake cake',
      mixPrompt: 'Swirl inside the bowl or tap to mix',
      mixDone: 'Batter is smooth and ready for the oven',
      bakingText: 'Baking in the oven, almost ready',
      bakedReady: 'Your cake is ready to decorate',
      needPour: 'Pour all three ingredients into the bowl first'
    },
    decorate: {
      flavorPink: 'Strawberry',
      flavorVanilla: 'Vanilla',
      flavorLavender: 'Lavender',
      flavorChoco: 'Chocolate',
      topStrawberries: 'Berries',
      topMacarons: 'Macarons',
      topFlowers: 'Flowers',
      topGold: 'Gold leaf',
      topCandles: 'Shop candles'
    },
    meadow: {
      pickedLbl: 'Picked:',
      needTulips: 'Pick all 5 tulips before heading back'
    },
    party: {
      inflatePrefix: 'Inflate balloon',
      cheerBtn: 'Share cake & celebrate'
    },
    next1: 'To the kitchen',
    next2: 'Decorate cake',
    next3: 'Pick tulips',
    next4: 'Back to party room',
    next5: 'Catch butterflies',
    timerUnit: 's',
    winTitle: 'Well done, Naba',
    winSub: (n) => `We caught ${n} butterflies together under the moon. Happy birthday.`,
    replayBtn: 'Play again',
    finishBtn: 'Back to tulip field'
  }
};
