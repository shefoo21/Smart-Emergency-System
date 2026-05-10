export const ZONES = ['Madinat Nasr', 'El Maadi', 'El Zamalek', 'El Tagammu', 'El Dokki', 'El Mohandessin', 'Helwan', 'October City', 'Shubra', 'Sheikh Zayed', 'Downtown Cairo', 'El Obour'];

export const INCIDENT_TYPES = [
  { id: 'fire', label: 'Fire', emoji: '🔥', color: '#EF4444' },
  { id: 'accident', label: 'Accident', emoji: '🚑', color: '#F97316' },
  { id: 'flood', label: 'Flood', emoji: '🌊', color: '#3B82F6' },
  { id: 'electrical', label: 'Electrical', emoji: '⚡', color: '#FACC15' },
  { id: 'collapse', label: 'Building Collapse', emoji: '🏢', color: '#8B5CF6' },
];

export const safetyInstructions: Record<string, { en: string[], ar: string[] }> = {
  fire: {
    en: [
      'Get out NOW — every second counts, do not grab belongings',
      'Cover your nose and mouth with any wet cloth immediately',
      'Stay low and crawl — smoke rises, clean air is near the floor',
      'Feel the door before opening — if hot, find another exit',
      'Never use elevators — take the stairs and close doors behind you',
      'Once outside, move far away and NEVER go back in',
    ],
    ar: [
      'اطلع فورًا من المبنى — كل ثانية بتفرق، ماتاخدش حاجة معاك',
      'غطي مناخيرك وبقك بأي قطعة قماش مبللة على طول',
      'انزل قريب من الأرض وكِن — الدخان بيطلع فوق والهوا النضيف تحت',
      'جرّب الباب قبل ما تفتحه — لو سخن دور على مخرج تاني',
      'ابعد فورًا عن الأسانسير نهائي — نزل الدرج وسيب الأبواب مسكرة',
      'لما تطلع برا ابعد جامد وماترجعش تاني مهما حصل',
    ],
  },
  accident: {
    en: [
      'Do NOT move anyone who is injured — you could cause spinal damage',
      'Put on your hazard lights and set up warning triangles immediately',
      'Apply firm pressure on any bleeding wound with a clean cloth',
      'Keep the injured person warm and talking — do not let them sleep',
      'Clear bystanders away — crowds slow down emergency responders',
      'Turn off vehicle engines to prevent fire risk',
    ],
    ar: [
      'ماتحركش أي مصاب أبدًا — ممكن تخلي الحالة أسوأ',
      'شغّل أضواء الطوارئ وحط المثلثات بسرعة عشان تنبه العربيات',
      'اضغط بقوة على أي جرح بينزف بقطعة قماش نضيف',
      'افضل قريب من المصاب وكلمه — ماتسيبهوش ينام',
      'بعّد المتفرجين من المكان — الزحمة بتعيق الإسعاف',
      'أقفل المحركات فورًا عشان تمنع الحريق',
    ],
  },
  flood: {
    en: [
      'Move to higher ground RIGHT NOW — do not wait to see how bad it gets',
      'Never walk through flood water — 15cm of moving water can knock you down',
      'Stay away from all electrical panels and equipment immediately',
      'Disconnect your electricity from the main switch if safe to do so',
      'Do NOT attempt to drive through flooded roads — cars get swept away',
      'Signal from a high point — roof or upper floor — so rescuers can find you',
    ],
    ar: [
      'روح لمكان عالي دلوقتي — ماتستناش تشوف السيل هيتعمل إيه',
      'ماتمشيش في مياه الفيضان أبدًا — متر وربع ممكن يوقّعك',
      'ابعد فورًا عن أي لوحة كهرباء أو عدة كهربائية',
      'افصل الكهرباء من الكنتر الرئيسي لو الوضع آمن',
      'ماتقودش عربية في شارع مغروق — السيارات بتتجرف بسهولة',
      'اعمل إشارة من فوق — السطوح أو الطابق العالي — عشان الإنقاذ يلاقيك',
    ],
  },
  electrical: {
    en: [
      'Do NOT touch any electrical equipment or exposed wires — ever',
      'Stay at least 10 meters away from downed power lines on the street',
      'Turn off the main electricity switch from the outside of the building',
      'Never use water near an electrical fire — use dry sand or CO2 extinguisher',
      'If someone is electrocuted, do NOT touch them — cut the power first',
      'Wait for the certified electrician — do not try to fix it yourself',
    ],
    ar: [
      'ماتلمسش أي أجهزة كهربائية أو أسلاك ظاهرة نهائي',
      'ابعد على الأقل 10 متر عن أي أسلاك طايحة في الشارع',
      'أوقف الكهرباء من الكنتر الرئيسي من برا المبنى',
      'ماترشش مياه على حريق كهربائي أبدًا — استخدم رمل ناشف أو طفاية CO2',
      'لو حد اتصعق ماتلمسوش — اقطع الكهرباء الأول',
      'استنى الكهربائي المتخصص — ماتحاولش تصلحه بنفسك',
    ],
  },
  collapse: {
    en: [
      'Evacuate the building IMMEDIATELY — take the nearest exit right now',
      'Do NOT use elevators — use stairs only and avoid weakened walls',
      'Stay far away from the collapse zone — there may be more falling debris',
      'If trapped, cover your mouth and tap on pipes or walls to signal rescuers',
      'Do NOT enter damaged areas to rescue others — wait for the rescue team',
      'Follow rescue team instructions exactly — they know the safest path',
    ],
    ar: [
      'اخلِ المبنى فورًا — خد أقرب مخرج دلوقتي بدون تأخير',
      'ابعد عن الأسانسير نهائي — استخدم السلم بس وتجنب الحيطان المتشققة',
      'ابعد جامد عن منطقة الانهيار — في حجارة ممكن تكمل تطلع',
      'لو محاصر، غطي بقك واطق على المواسير أو الحيطان عشان الإنقاذ يلاقيك',
      'ماتدخلش مناطق متضررة تنقذ حد — استنى فرقة الإنقاذ',
      'اتبع تعليمات فريق الإنقاذ بالظبط — هما عارفين أأمن طريق',
    ],
  },
};
