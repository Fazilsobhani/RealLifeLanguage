import React, { useMemo, useState } from 'react';
import {
  SafeAreaView, StatusBar, ScrollView, View, Text, Pressable,
  StyleSheet, TextInput, Platform,
} from 'react-native';
import Svg, { Rect, Circle, Path, Line, Polygon } from 'react-native-svg';

type LanguageId = 'en'|'it'|'ar'|'es'|'de'|'fa'|'fr'|'el'|'zh'|'hi';
type Screen = 'home'|'lesson'|'quiz';
type Phrase = { id: string; target: string; transliteration?: string; meaning: string; note: string };
type Language = { id: LanguageId; name: string; native: string; locale: string };

const LANGUAGES: Language[] = [
  { id:'en', name:'English', native:'English', locale:'United Kingdom' },
  { id:'it', name:'Italian', native:'Italiano', locale:'Italy' },
  { id:'ar', name:'Arabic', native:'العربية', locale:'Saudi Arabia' },
  { id:'es', name:'Spanish', native:'Español', locale:'Spain' },
  { id:'de', name:'German', native:'Deutsch', locale:'Germany' },
  { id:'fa', name:'Persian', native:'فارسی', locale:'Iran' },
  { id:'fr', name:'French', native:'Français', locale:'France' },
  { id:'el', name:'Greek', native:'Ελληνικά', locale:'Greece' },
  { id:'zh', name:'Chinese', native:'中文', locale:'China' },
  { id:'hi', name:'Hindi', native:'हिन्दी', locale:'India' },
];

const SITUATIONS = [
  { id:'restaurant', icon:'☕', title:'Restaurant & Café', desc:'Order food, ask questions and pay.', level:'A1', duration:'8 min' },
  { id:'shopping', icon:'🛍️', title:'Shopping', desc:'Find products, sizes and prices.', level:'A1', duration:'7 min' },
  { id:'work', icon:'💼', title:'At work', desc:'Talk with colleagues and customers.', level:'A2', duration:'9 min' },
  { id:'university', icon:'🎓', title:'University', desc:'Classes, professors and student services.', level:'A2', duration:'8 min' },
  { id:'travel', icon:'✈️', title:'Travel & transport', desc:'Tickets, directions and accommodation.', level:'A1', duration:'7 min' },
  { id:'social', icon:'🤝', title:'Social life', desc:'Meet people and keep conversations going.', level:'A2', duration:'8 min' },
  { id:'public', icon:'🏛️', title:'Public services', desc:'Appointments, forms and documents.', level:'B1', duration:'10 min' },
  { id:'health', icon:'🏥', title:'Health & pharmacy', desc:'Explain a problem and ask for help.', level:'A2', duration:'8 min' },
];

const UI: Record<LanguageId, Record<string,string>> = {
  en:{choose:'Choose your learning language',situations:'Learn through real life',start:'Start lesson',home:'Home',lesson:'Lesson',quiz:'Quick check',back:'Back',next:'Next phrase',finish:'Finish lesson',complete:'Lesson completed',progress:'Your progress',phrases:'Useful phrases',practice:'Practice what you learned',check:'Check answer',correct:'Correct!',incorrect:'Not quite. Try again.',meaning:'Meaning',note:'When to use it',select:'Choose the correct meaning',saved:'Saved phrases',save:'Save phrase',savedDone:'Saved',search:'Search situations',hero:'Speak naturally.',hero2:'Live confidently.',tagline:'Learn the language. Live the culture.',welcome:'Real language for real life',daily:'Today’s useful phrase',lessons:'Lessons',completed:'completed',all:'All situations',restart:'Try again',score:'Your score',continue:'Continue learning',tip:'Learning tip',finishText:'Small conversations create big confidence.'},
  it:{choose:'Scegli la lingua da imparare',situations:'Impara nella vita reale',start:'Inizia la lezione',home:'Home',lesson:'Lezione',quiz:'Verifica rapida',back:'Indietro',next:'Frase successiva',finish:'Termina lezione',complete:'Lezione completata',progress:'I tuoi progressi',phrases:'Frasi utili',practice:'Verifica ciò che hai imparato',check:'Controlla',correct:'Corretto!',incorrect:'Non proprio. Riprova.',meaning:'Significato',note:'Quando usarla',select:'Scegli il significato corretto',saved:'Frasi salvate',save:'Salva frase',savedDone:'Salvata',search:'Cerca situazioni',hero:'Parla naturalmente.',hero2:'Vivi con sicurezza.',tagline:'Impara la lingua. Vivi la cultura.',welcome:'Lingua reale per la vita reale',daily:'La frase utile di oggi',lessons:'Lezioni',completed:'completate',all:'Tutte le situazioni',restart:'Riprova',score:'Il tuo risultato',continue:'Continua a imparare',tip:'Consiglio',finishText:'Piccole conversazioni creano grande sicurezza.'},
  ar:{choose:'اختر اللغة التي تريد تعلمها',situations:'تعلّم من الحياة الواقعية',start:'ابدأ الدرس',home:'الرئيسية',lesson:'الدرس',quiz:'اختبار سريع',back:'رجوع',next:'العبارة التالية',finish:'إنهاء الدرس',complete:'اكتمل الدرس',progress:'تقدمك',phrases:'عبارات مفيدة',practice:'اختبر ما تعلمته',check:'تحقق من الإجابة',correct:'صحيح!',incorrect:'ليس تماماً. حاول مرة أخرى.',meaning:'المعنى',note:'متى تستخدمها',select:'اختر المعنى الصحيح',saved:'العبارات المحفوظة',save:'احفظ العبارة',savedDone:'تم الحفظ',search:'ابحث عن موقف',hero:'تحدث بطبيعية.',hero2:'عش بثقة.',tagline:'تعلّم اللغة. عش الثقافة.',welcome:'لغة حقيقية للحياة اليومية',daily:'عبارة اليوم',lessons:'الدروس',completed:'مكتملة',all:'كل المواقف',restart:'حاول مجدداً',score:'نتيجتك',continue:'تابع التعلم',tip:'نصيحة التعلم',finishText:'المحادثات الصغيرة تصنع ثقة كبيرة.'},
  es:{choose:'Elige el idioma que quieres aprender',situations:'Aprende en la vida real',start:'Empezar lección',home:'Inicio',lesson:'Lección',quiz:'Prueba rápida',back:'Volver',next:'Siguiente frase',finish:'Terminar lección',complete:'Lección completada',progress:'Tu progreso',phrases:'Frases útiles',practice:'Practica lo que has aprendido',check:'Comprobar',correct:'¡Correcto!',incorrect:'No exactamente. Inténtalo otra vez.',meaning:'Significado',note:'Cuándo usarla',select:'Elige el significado correcto',saved:'Frases guardadas',save:'Guardar frase',savedDone:'Guardada',search:'Buscar situaciones',hero:'Habla con naturalidad.',hero2:'Vive con confianza.',tagline:'Aprende el idioma. Vive la cultura.',welcome:'Idioma real para la vida real',daily:'Frase útil de hoy',lessons:'Lecciones',completed:'completadas',all:'Todas las situaciones',restart:'Intentar de nuevo',score:'Tu resultado',continue:'Seguir aprendiendo',tip:'Consejo',finishText:'Las pequeñas conversaciones crean una gran confianza.'},
  de:{choose:'Wähle deine Lernsprache',situations:'Lernen im echten Leben',start:'Lektion starten',home:'Start',lesson:'Lektion',quiz:'Kurzer Test',back:'Zurück',next:'Nächster Satz',finish:'Lektion beenden',complete:'Lektion abgeschlossen',progress:'Dein Fortschritt',phrases:'Nützliche Sätze',practice:'Übe, was du gelernt hast',check:'Antwort prüfen',correct:'Richtig!',incorrect:'Nicht ganz. Versuch es noch einmal.',meaning:'Bedeutung',note:'Wann man es benutzt',select:'Wähle die richtige Bedeutung',saved:'Gespeicherte Sätze',save:'Satz speichern',savedDone:'Gespeichert',search:'Situationen suchen',hero:'Sprich natürlich.',hero2:'Lebe selbstbewusst.',tagline:'Lerne die Sprache. Erlebe die Kultur.',welcome:'Echte Sprache für den Alltag',daily:'Nützlicher Satz des Tages',lessons:'Lektionen',completed:'abgeschlossen',all:'Alle Situationen',restart:'Noch einmal',score:'Dein Ergebnis',continue:'Weiterlernen',tip:'Lerntipp',finishText:'Kleine Gespräche schaffen großes Selbstvertrauen.'},
  fa:{choose:'زبان موردنظر برای یادگیری را انتخاب کن',situations:'یادگیری در موقعیت‌های واقعی',start:'شروع درس',home:'خانه',lesson:'درس',quiz:'آزمون کوتاه',back:'بازگشت',next:'عبارت بعدی',finish:'پایان درس',complete:'درس با موفقیت تمام شد',progress:'میزان پیشرفت',phrases:'عبارت‌های کاربردی',practice:'آموخته‌هایت را تمرین کن',check:'بررسی پاسخ',correct:'درست است!',incorrect:'نه کاملاً؛ دوباره تلاش کن.',meaning:'معنی',note:'زمان استفاده',select:'معنی درست را انتخاب کن',saved:'عبارت‌های ذخیره‌شده',save:'ذخیره عبارت',savedDone:'ذخیره شد',search:'جست‌وجوی موقعیت',hero:'طبیعی صحبت کن.',hero2:'با اعتمادبه‌نفس زندگی کن.',tagline:'زبان را بیاموز، فرهنگ را زندگی کن.',welcome:'زبان واقعی برای زندگی واقعی',daily:'عبارت کاربردی امروز',lessons:'درس‌ها',completed:'تکمیل‌شده',all:'همه موقعیت‌ها',restart:'دوباره تلاش کن',score:'نتیجه تو',continue:'ادامه یادگیری',tip:'نکته آموزشی',finishText:'گفت‌وگوهای کوچک، اعتمادبه‌نفس بزرگی می‌سازند.'},
  fr:{choose:'Choisissez votre langue',situations:'Apprendre dans la vie réelle',start:'Commencer la leçon',home:'Accueil',lesson:'Leçon',quiz:'Petit test',back:'Retour',next:'Phrase suivante',finish:'Terminer la leçon',complete:'Leçon terminée',progress:'Votre progression',phrases:'Expressions utiles',practice:'Pratiquez ce que vous avez appris',check:'Vérifier',correct:'Correct !',incorrect:'Pas tout à fait. Réessayez.',meaning:'Signification',note:'Quand l’utiliser',select:'Choisissez le bon sens',saved:'Expressions enregistrées',save:'Enregistrer',savedDone:'Enregistrée',search:'Rechercher',hero:'Parlez naturellement.',hero2:'Vivez avec confiance.',tagline:'Apprenez la langue. Vivez la culture.',welcome:'La langue réelle au quotidien',daily:'Expression du jour',lessons:'Leçons',completed:'terminées',all:'Toutes les situations',restart:'Réessayer',score:'Votre score',continue:'Continuer',tip:'Conseil',finishText:'Les petites conversations créent une grande confiance.'},
  el:{choose:'Επιλέξτε γλώσσα εκμάθησης',situations:'Μάθετε μέσα από την καθημερινή ζωή',start:'Έναρξη μαθήματος',home:'Αρχική',lesson:'Μάθημα',quiz:'Γρήγορο τεστ',back:'Πίσω',next:'Επόμενη φράση',finish:'Ολοκλήρωση',complete:'Το μάθημα ολοκληρώθηκε',progress:'Η πρόοδός σας',phrases:'Χρήσιμες φράσεις',practice:'Εξασκηθείτε',check:'Έλεγχος',correct:'Σωστά!',incorrect:'Όχι ακριβώς. Δοκιμάστε ξανά.',meaning:'Σημασία',note:'Πότε χρησιμοποιείται',select:'Επιλέξτε τη σωστή σημασία',saved:'Αποθηκευμένες φράσεις',save:'Αποθήκευση',savedDone:'Αποθηκεύτηκε',search:'Αναζήτηση',hero:'Μιλήστε φυσικά.',hero2:'Ζήστε με αυτοπεποίθηση.',tagline:'Μάθετε τη γλώσσα. Ζήστε τον πολιτισμό.',welcome:'Πραγματική γλώσσα για την καθημερινότητα',daily:'Η φράση της ημέρας',lessons:'Μαθήματα',completed:'ολοκληρώθηκαν',all:'Όλες οι καταστάσεις',restart:'Ξανά',score:'Η βαθμολογία σας',continue:'Συνεχίστε',tip:'Συμβουλή',finishText:'Οι μικρές συζητήσεις δημιουργούν μεγάλη αυτοπεποίθηση.'},
  zh:{choose:'选择你想学习的语言',situations:'在真实生活中学习',start:'开始课程',home:'首页',lesson:'课程',quiz:'快速测试',back:'返回',next:'下一句',finish:'完成课程',complete:'课程已完成',progress:'学习进度',phrases:'实用短语',practice:'练习所学内容',check:'检查答案',correct:'正确！',incorrect:'不完全正确，再试一次。',meaning:'意思',note:'使用场景',select:'选择正确的意思',saved:'已保存短语',save:'保存短语',savedDone:'已保存',search:'搜索场景',hero:'自然地交流。',hero2:'自信地生活。',tagline:'学习语言，体验文化。',welcome:'真实生活中的实用语言',daily:'今日实用短语',lessons:'课程',completed:'已完成',all:'所有场景',restart:'再试一次',score:'你的成绩',continue:'继续学习',tip:'学习提示',finishText:'小小的对话带来大大的自信。'},
  hi:{choose:'सीखने के लिए भाषा चुनें',situations:'वास्तविक जीवन से सीखें',start:'पाठ शुरू करें',home:'होम',lesson:'पाठ',quiz:'त्वरित अभ्यास',back:'वापस',next:'अगला वाक्य',finish:'पाठ समाप्त करें',complete:'पाठ पूरा हुआ',progress:'आपकी प्रगति',phrases:'उपयोगी वाक्य',practice:'सीखी हुई बातों का अभ्यास करें',check:'उत्तर जाँचें',correct:'सही!',incorrect:'पूरी तरह नहीं। फिर कोशिश करें।',meaning:'अर्थ',note:'कब उपयोग करें',select:'सही अर्थ चुनें',saved:'सहेजे गए वाक्य',save:'वाक्य सहेजें',savedDone:'सहेजा गया',search:'स्थिति खोजें',hero:'स्वाभाविक रूप से बोलें।',hero2:'आत्मविश्वास से जिएँ।',tagline:'भाषा सीखें। संस्कृति जिएँ।',welcome:'रोज़मर्रा के जीवन की असली भाषा',daily:'आज का उपयोगी वाक्य',lessons:'पाठ',completed:'पूरे हुए',all:'सभी स्थितियाँ',restart:'फिर कोशिश करें',score:'आपका स्कोर',continue:'सीखना जारी रखें',tip:'सीखने की सलाह',finishText:'छोटी बातचीत बड़ा आत्मविश्वास बनाती है।'},
};

const PHRASES: Record<LanguageId, Phrase[]> = {
 en:[
  {id:'p1',target:'Hello! Could I have a table for two, please?',meaning:'سلام! ممکن است یک میز برای دو نفر داشته باشم؟',note:'A polite way to ask for a table when you arrive.'},
  {id:'p2',target:'Could I see the menu, please?',meaning:'ممکن است منو را ببینم؟',note:'Use this before choosing food or drinks.'},
  {id:'p3',target:'What do you recommend?',meaning:'چه چیزی پیشنهاد می‌کنید؟',note:'A natural way to ask staff for a suggestion.'},
  {id:'p4',target:'Could I have the bill, please?',meaning:'ممکن است صورت‌حساب را بیاورید؟',note:'Use this when you are ready to pay.'},
  {id:'p5',target:'Everything was delicious. Thank you!',meaning:'همه‌چیز خوشمزه بود. ممنون!',note:'A warm and friendly way to thank the staff.'},
 ],
 it:[
  {id:'p1',target:'Buongiorno! Un tavolo per due, per favore.',transliteration:'bwon-JOR-no, oon TA-vo-lo per DOO-eh',meaning:'سلام! یک میز برای دو نفر لطفاً.',note:'در ایتالیا برای درخواست میز، این عبارت مؤدبانه و طبیعی است.'},
  {id:'p2',target:'Posso vedere il menù, per favore?',meaning:'ممکن است منو را ببینم؟',note:'قبل از انتخاب غذا یا نوشیدنی استفاده کن.'},
  {id:'p3',target:'Che cosa mi consiglia?',meaning:'چه چیزی پیشنهاد می‌کنید؟',note:'برای پرسیدن پیشنهاد از گارسون.'},
  {id:'p4',target:'Il conto, per favore.',meaning:'صورت‌حساب لطفاً.',note:'وقتی آماده پرداخت هستی؛ کوتاه و کاملاً رایج.'},
  {id:'p5',target:'Era tutto buonissimo, grazie!',meaning:'همه‌چیز عالی و خوشمزه بود، ممنون!',note:'یک تشکر گرم و طبیعی بعد از غذا.'},
 ],
 ar:[
  {id:'p1',target:'مرحباً! طاولة لشخصين من فضلك.',meaning:'سلام! یک میز برای دو نفر لطفاً.',note:'در بدو ورود برای درخواست میز.'},
  {id:'p2',target:'هل يمكنني رؤية قائمة الطعام؟',meaning:'ممکن است منو را ببینم؟',note:'پیش از انتخاب غذا.'},
  {id:'p3',target:'ماذا تنصحني؟',meaning:'چه چیزی پیشنهاد می‌کنید؟',note:'برای درخواست پیشنهاد از کارکنان.'},
  {id:'p4',target:'الحساب من فضلك.',meaning:'صورت‌حساب لطفاً.',note:'هنگام پرداخت.'},
  {id:'p5',target:'كان الطعام لذيذاً، شكراً!',meaning:'غذا خوشمزه بود، ممنون!',note:'برای تشکر پس از غذا.'},
 ],
 es:[
  {id:'p1',target:'¡Hola! Una mesa para dos, por favor.',meaning:'سلام! یک میز برای دو نفر لطفاً.',note:'برای درخواست میز هنگام ورود.'},
  {id:'p2',target:'¿Me trae la carta, por favor?',meaning:'ممکن است منو را بیاورید؟',note:'پیش از انتخاب غذا.'},
  {id:'p3',target:'¿Qué me recomienda?',meaning:'چه چیزی پیشنهاد می‌کنید؟',note:'برای پرسیدن پیشنهاد از کارکنان.'},
  {id:'p4',target:'¿Me trae la cuenta, por favor?',meaning:'ممکن است صورت‌حساب را بیاورید؟',note:'هنگام پرداخت.'},
  {id:'p5',target:'¡Estaba todo delicioso, gracias!',meaning:'همه‌چیز خوشمزه بود، ممنون!',note:'تشکر دوستانه بعد از غذا.'},
 ],
 de:[
  {id:'p1',target:'Guten Tag! Einen Tisch für zwei, bitte.',meaning:'سلام! یک میز برای دو نفر لطفاً.',note:'در بدو ورود برای درخواست میز.'},
  {id:'p2',target:'Kann ich bitte die Speisekarte haben?',meaning:'ممکن است منو را داشته باشم؟',note:'پیش از سفارش.'},
  {id:'p3',target:'Was können Sie empfehlen?',meaning:'چه چیزی پیشنهاد می‌کنید؟',note:'برای پرسیدن پیشنهاد.'},
  {id:'p4',target:'Die Rechnung, bitte.',meaning:'صورت‌حساب لطفاً.',note:'هنگام پرداخت.'},
  {id:'p5',target:'Es war alles sehr lecker. Vielen Dank!',meaning:'همه‌چیز بسیار خوشمزه بود. خیلی ممنون!',note:'تشکر پس از غذا.'},
 ],
 fa:[
  {id:'p1',target:'سلام! یک میز برای دو نفر لطفاً.',meaning:'Hello! A table for two, please.',note:'برای درخواست میز هنگام ورود.'},
  {id:'p2',target:'ممکن است منو را ببینم؟',meaning:'Could I see the menu, please?',note:'پیش از انتخاب غذا.'},
  {id:'p3',target:'چه چیزی پیشنهاد می‌کنید؟',meaning:'What do you recommend?',note:'برای پرسیدن پیشنهاد از کارکنان.'},
  {id:'p4',target:'صورت‌حساب لطفاً.',meaning:'Could I have the bill, please?',note:'هنگام پرداخت.'},
  {id:'p5',target:'همه‌چیز عالی بود، ممنون!',meaning:'Everything was delicious. Thank you!',note:'تشکر دوستانه بعد از غذا.'},
 ],
 fr:[
  {id:'p1',target:'Bonjour ! Une table pour deux, s’il vous plaît.',meaning:'سلام! یک میز برای دو نفر لطفاً.',note:'برای درخواست میز هنگام ورود.'},
  {id:'p2',target:'Je peux voir le menu, s’il vous plaît ?',meaning:'ممکن است منو را ببینم؟',note:'پیش از انتخاب غذا.'},
  {id:'p3',target:'Qu’est-ce que vous conseillez ?',meaning:'چه چیزی پیشنهاد می‌کنید؟',note:'برای درخواست پیشنهاد.'},
  {id:'p4',target:'L’addition, s’il vous plaît.',meaning:'صورت‌حساب لطفاً.',note:'هنگام پرداخت.'},
  {id:'p5',target:'Tout était délicieux. Merci !',meaning:'همه‌چیز خوشمزه بود. ممنون!',note:'تشکر پس از غذا.'},
 ],
 el:[
  {id:'p1',target:'Γεια σας! Ένα τραπέζι για δύο, παρακαλώ.',meaning:'سلام! یک میز برای دو نفر لطفاً.',note:'برای درخواست میز هنگام ورود.'},
  {id:'p2',target:'Μπορώ να δω το μενού, παρακαλώ;',meaning:'ممکن است منو را ببینم؟',note:'پیش از سفارش.'},
  {id:'p3',target:'Τι μου προτείνετε;',meaning:'چه چیزی پیشنهاد می‌کنید؟',note:'برای درخواست پیشنهاد.'},
  {id:'p4',target:'Τον λογαριασμό, παρακαλώ.',meaning:'صورت‌حساب لطفاً.',note:'هنگام پرداخت.'},
  {id:'p5',target:'Ήταν όλα υπέροχα. Ευχαριστώ!',meaning:'همه‌چیز عالی بود. ممنون!',note:'تشکر پس از غذا.'},
 ],
 zh:[
  {id:'p1',target:'你好！请给我们两个人安排一张桌子。',meaning:'سلام! یک میز برای دو نفر لطفاً.',note:'هنگام ورود و درخواست میز.'},
  {id:'p2',target:'请给我看一下菜单，好吗？',meaning:'ممکن است منو را ببینم؟',note:'پیش از انتخاب غذا.'},
  {id:'p3',target:'你有什么推荐吗？',meaning:'چه چیزی پیشنهاد می‌کنید؟',note:'برای پرسیدن پیشنهاد.'},
  {id:'p4',target:'请结账。',meaning:'لطفاً صورت‌حساب را بیاورید.',note:'هنگام پرداخت.'},
  {id:'p5',target:'一切都很好吃，谢谢！',meaning:'همه‌چیز خوشمزه بود، ممنون!',note:'تشکر پس از غذا.'},
 ],
 hi:[
  {id:'p1',target:'नमस्ते! दो लोगों के लिए एक मेज़, कृपया।',meaning:'سلام! یک میز برای دو نفر لطفاً.',note:'هنگام ورود برای درخواست میز.'},
  {id:'p2',target:'क्या मैं मेन्यू देख सकता हूँ?',meaning:'ممکن است منو را ببینم؟',note:'پیش از سفارش.'},
  {id:'p3',target:'आप क्या सुझाएँगे?',meaning:'چه چیزی پیشنهاد می‌کنید؟',note:'برای درخواست پیشنهاد.'},
  {id:'p4',target:'कृपया बिल दीजिए।',meaning:'صورت‌حساب لطفاً.',note:'هنگام پرداخت.'},
  {id:'p5',target:'सब कुछ बहुत स्वादिष्ट था, धन्यवाद!',meaning:'همه‌چیز بسیار خوشمزه بود، ممنون!',note:'تشکر پس از غذا.'},
 ],
};

function CountryFlag({id}:{id:LanguageId}) {
  const common = { width:52, height:35, viewBox:'0 0 60 40' };
  return <Svg {...common}>
    {id==='en' && <><Rect width="60" height="40" fill="#012169"/><Path d="M0 0L60 40M60 0L0 40" stroke="#fff" strokeWidth="9"/><Path d="M0 0L60 40M60 0L0 40" stroke="#C8102E" strokeWidth="3.5"/><Path d="M30 0V40M0 20H60" stroke="#fff" strokeWidth="13"/><Path d="M30 0V40M0 20H60" stroke="#C8102E" strokeWidth="7"/></>}
    {id==='it' && <><Rect width="20" height="40" fill="#009246"/><Rect x="20" width="20" height="40" fill="#fff"/><Rect x="40" width="20" height="40" fill="#CE2B37"/></>}
    {id==='ar' && <><Rect width="60" height="40" fill="#006C35"/><Path d="M12 25H48" stroke="#fff" strokeWidth="2.4" strokeLinecap="round"/><Path d="M17 15Q29 11 42 15" stroke="#fff" strokeWidth="1.5" fill="none"/></>}
    {id==='es' && <><Rect width="60" height="10" fill="#AA151B"/><Rect y="10" width="60" height="20" fill="#F1BF00"/><Rect y="30" width="60" height="10" fill="#AA151B"/><Rect x="15" y="15" width="5" height="10" fill="#AA151B"/></>}
    {id==='de' && <><Rect width="60" height="13.34" fill="#000"/><Rect y="13.33" width="60" height="13.34" fill="#DD0000"/><Rect y="26.66" width="60" height="13.34" fill="#FFCE00"/></>}
    {id==='fa' && <><Rect width="60" height="13.33" fill="#239F40"/><Rect y="13.33" width="60" height="13.34" fill="#fff"/><Rect y="26.67" width="60" height="13.33" fill="#DA0000"/>
      <Circle cx="37" cy="15.5" r="7.5" fill="#D6A43A"/>
      {Array.from({length:16},(_,i)=>{const a=i*Math.PI/8;return <Line key={i} x1={37+8*Math.cos(a)} y1={15.5+8*Math.sin(a)} x2={37+10*Math.cos(a)} y2={15.5+10*Math.sin(a)} stroke="#D6A43A" strokeWidth="1.1"/>})}
      <Path d="M8 27L13 23L20 23L24 19L29 20L33 23L30 26L26 25L24 31L21 31L20 27L17 32L14 31L14 27L10 29Z" fill="#D6A43A"/>
      <Path d="M22 21Q19 17 22 14Q26 10 29 15L31 19L28 22Z" fill="#D6A43A"/>
      <Path d="M8 13L8 30M5 18H11" stroke="#D6A43A" strokeWidth="1.7" fill="none"/>
    </>}
    {id==='fr' && <><Rect width="20" height="40" fill="#002395"/><Rect x="20" width="20" height="40" fill="#fff"/><Rect x="40" width="20" height="40" fill="#ED2939"/></>}
    {id==='el' && <><Rect width="60" height="40" fill="#fff"/>{[0,8,16,24,32].map(y=><Rect key={y} y={y} width="60" height="4" fill="#0D5EAF"/>)}<Rect width="22" height="22" fill="#0D5EAF"/><Path d="M11 0V22M0 11H22" stroke="#fff" strokeWidth="4"/></>}
    {id==='zh' && <><Rect width="60" height="40" fill="#DE2910"/><Polygon points="13,4 15,10 21,10 16,14 18,20 13,16 8,20 10,14 5,10 11,10" fill="#FFDE00"/><Circle cx="25" cy="8" r="1.5" fill="#FFDE00"/><Circle cx="29" cy="15" r="1.5" fill="#FFDE00"/><Circle cx="26" cy="24" r="1.5" fill="#FFDE00"/></>}
    {id==='hi' && <><Rect width="60" height="13.33" fill="#FF9933"/><Rect y="13.33" width="60" height="13.34" fill="#fff"/><Rect y="26.67" width="60" height="13.33" fill="#138808"/><Circle cx="30" cy="20" r="6" fill="none" stroke="#000080" strokeWidth="1.3"/>{Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return <Line key={i} x1={30+1*Math.cos(a)} y1={20+1*Math.sin(a)} x2={30+5.5*Math.cos(a)} y2={20+5.5*Math.sin(a)} stroke="#000080" strokeWidth=".65"/>})}</>}
  </Svg>;
}

function PrimaryButton({label,onPress,secondary=false}:{label:string;onPress:()=>void;secondary?:boolean}) {
  return <Pressable onPress={onPress} style={[styles.primaryButton,secondary&&styles.secondaryButton]} accessibilityRole="button"><Text style={[styles.primaryButtonText,secondary&&styles.secondaryButtonText]}>{label}</Text><Text style={[styles.buttonArrow,secondary&&styles.secondaryButtonText]}>→</Text></Pressable>;
}

export default function App() {
  const [language,setLanguage]=useState<LanguageId>('en');
  const [situation,setSituation]=useState('restaurant');
  const [screen,setScreen]=useState<Screen>('home');
  const [phraseIndex,setPhraseIndex]=useState(0);
  const [completed,setCompleted]=useState<string[]>([]);
  const [saved,setSaved]=useState<string[]>([]);
  const [answer,setAnswer]=useState<string|null>(null);
  const [checked,setChecked]=useState(false);
  const [query,setQuery]=useState('');
  const [showSaved,setShowSaved]=useState(false);

  const t=UI[language];
  const lang=LANGUAGES.find(x=>x.id===language)!;
  const activeSituation=SITUATIONS.find(x=>x.id===situation)!;
  const phrases=PHRASES[language];
  const phrase=phrases[phraseIndex];
  const filtered=SITUATIONS.filter(s=>(s.title+' '+s.desc).toLowerCase().includes(query.toLowerCase()));
  const savedPhrases=useMemo(()=>Object.entries(PHRASES).flatMap(([lang,list])=>list.filter(p=>saved.includes(`${lang}:${p.id}`))),[saved]);
  const quizOptions=[phrases[3].target,phrases[0].target,phrases[1].target,phrases[2].target];

  const openLesson=(id:string)=>{setSituation(id);setPhraseIndex(0);setScreen('lesson');};
  const completeLesson=()=>{setCompleted(prev=>prev.includes(situation)?prev:[...prev,situation]);setScreen('home');setPhraseIndex(0);};
  const nextPhrase=()=>{if(phraseIndex<phrases.length-1)setPhraseIndex(i=>i+1);else setScreen('quiz');};
  const resetQuiz=()=>{setAnswer(null);setChecked(false);setScreen('quiz');};

  return <SafeAreaView style={styles.safe}>
    <StatusBar barStyle="dark-content" backgroundColor="#F8F7F3"/>
    <View style={styles.topbar}>
      <Pressable onPress={()=>setScreen('home')} style={styles.brandWrap}>
        <Text style={styles.brand}>REAL LIFE <Text style={styles.brandGold}>LANGUAGE</Text></Text>
        <Text style={styles.tagline}>{t.tagline}</Text>
      </Pressable>
      <View style={styles.topRight}>
        <View style={styles.onlineDot}/><Text style={styles.topLabel}>10 LANGUAGES</Text>
      </View>
    </View>

    {screen==='home' && <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>LANGUAGE WITHOUT BORDERS</Text>
        <Text style={styles.heroTitle}>{t.hero}{'\n'}<Text style={styles.heroGold}>{t.hero2}</Text></Text>
        <Text style={styles.heroSub}>{t.welcome}. Learn useful expressions, understand context and build confidence one conversation at a time.</Text>
        <View style={styles.heroPills}><Text style={styles.pill}>✦ REAL CONVERSATIONS</Text><Text style={styles.pill}>◉ CULTURAL CONTEXT</Text><Text style={styles.pill}>↗ PRACTICAL LEARNING</Text></View>
      </View>

      <View style={styles.sectionHeader}>
        <View style={{flex:1}}><Text style={styles.sectionTitle}>{t.choose}</Text><Text style={styles.sectionSub}>Select the language you want to practise.</Text></View>
        <View style={styles.countBubble}><Text style={styles.countText}>10</Text></View>
      </View>
      <View style={styles.languageGrid}>
        {LANGUAGES.map(item=><Pressable key={item.id} onPress={()=>setLanguage(item.id)} style={[styles.languageCard,language===item.id&&styles.languageSelected]}>
          <CountryFlag id={item.id}/>
          <Text style={styles.languageName}>{item.name}</Text><Text style={styles.nativeName}>{item.native}</Text>
          {language===item.id&&<View style={styles.checkBadge}><Text style={styles.checkText}>✓</Text></View>}
        </Pressable>)}
      </View>
      <View style={styles.selectionLine}><Text style={styles.selectionText}>Learning: {lang.name} · {lang.locale}</Text></View>

      <View style={styles.progressCard}>
        <View style={{flex:1}}><Text style={styles.progressEyebrow}>{t.progress.toUpperCase()}</Text><Text style={styles.progressNumber}>{completed.length} / {SITUATIONS.length}</Text><Text style={styles.progressCaption}>{t.lessons} {t.completed}</Text>
          <View style={styles.progressTrack}><View style={[styles.progressFill,{width:`${completed.length/SITUATIONS.length*100}%`} as any]}/></View>
        </View>
        <View style={styles.progressRing}><Text style={styles.progressPercent}>{Math.round(completed.length/SITUATIONS.length*100)}%</Text></View>
      </View>

      <View style={styles.sectionHeader}>
        <View style={{flex:1}}><Text style={styles.sectionTitle}>{t.situations}</Text><Text style={styles.sectionSub}>Choose a real-world situation to master.</Text></View>
        <Text style={styles.smallGold}>{SITUATIONS.length} TOPICS</Text>
      </View>
      <View style={styles.searchBox}><Text style={styles.searchIcon}>⌕</Text><TextInput value={query} onChangeText={setQuery} placeholder={t.search} placeholderTextColor="#A0A3A8" style={styles.searchInput}/>{query.length>0&&<Pressable onPress={()=>setQuery('')}><Text style={styles.clearSearch}>×</Text></Pressable>}</View>
      <View style={styles.situationGrid}>
        {filtered.map((s,i)=><Pressable key={s.id} onPress={()=>openLesson(s.id)} style={styles.situationCard}>
          <View style={styles.situationTop}><View style={styles.situationIcon}><Text style={{fontSize:24}}>{s.icon}</Text></View><Text style={styles.situationArrow}>↗</Text></View>
          <Text style={styles.situationTitle}>{s.title}</Text><Text style={styles.situationDesc}>{s.desc}</Text>
          <View style={styles.situationBottom}><Text style={styles.level}>{s.level} · {s.duration}</Text>{completed.includes(s.id)?<Text style={styles.doneTag}>✓ DONE</Text>:<Text style={styles.startTag}>START →</Text>}</View>
        </Pressable>)}
      </View>
      {filtered.length===0&&<Text style={styles.emptyText}>No situations found. Try another keyword.</Text>}

      <Pressable onPress={()=>setShowSaved(v=>!v)} style={styles.savedHeader}><Text style={styles.sectionTitle}>{t.saved} ({saved.length})</Text><Text style={styles.smallGold}>{showSaved?'HIDE':'VIEW'} ↓</Text></Pressable>
      {showSaved&&<View style={styles.savedList}>{savedPhrases.length===0?<Text style={styles.emptyText}>Save useful phrases during a lesson and they will appear here.</Text>:savedPhrases.map(p=><View key={p.id} style={styles.savedPhrase}><Text style={styles.phraseTarget}>{p.target}</Text><Text style={styles.phraseMeaning}>{p.meaning}</Text></View>)}</View>}
      <View style={styles.footer}><Text style={styles.footerBrand}>REAL LIFE LANGUAGE</Text><Text style={styles.footerTag}>LEARN BEYOND TEXTBOOKS</Text><Text style={styles.footerCopy}>© 2026 RealLifeLanguage · Built for everyday confidence</Text></View>
    </ScrollView>}

    {screen==='lesson'&&<ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
      <Pressable onPress={()=>setScreen('home')} style={styles.backLink}><Text style={styles.backLinkText}>← {t.back}</Text></Pressable>
      <View style={styles.lessonHeading}><Text style={styles.eyebrow}>REAL-LIFE MODULE · {activeSituation.level}</Text><Text style={styles.lessonTitle}>{activeSituation.icon} {activeSituation.title}</Text><Text style={styles.sectionSub}>{activeSituation.desc}</Text></View>
      <View style={styles.lessonProgressRow}><Text style={styles.progressCaption}>PHRASE {phraseIndex+1} OF {phrases.length}</Text><Text style={styles.progressCaption}>{Math.round((phraseIndex+1)/phrases.length*100)}%</Text></View>
      <View style={styles.progressTrack}><View style={[styles.progressFill,{width:`${(phraseIndex+1)/phrases.length*100}%`} as any]}/></View>
      <View style={styles.phraseCard}>
        <View style={styles.phraseCardTop}><Text style={styles.cardEyebrow}>{t.phrases.toUpperCase()}</Text><Pressable onPress={()=>setSaved(prev=>prev.includes(`${language}:${phrase.id}`)?prev.filter(x=>x!==`${language}:${phrase.id}`):[...prev,`${language}:${phrase.id}`])} style={styles.saveButton}><Text style={styles.saveButtonText}>{saved.includes(`${language}:${phrase.id}`)?'★': '☆'} {saved.includes(`${language}:${phrase.id}`)?t.savedDone:t.save}</Text></Pressable></View>
        <Text style={[styles.targetPhrase,language==='fa'&&styles.rtl]}>{phrase.target}</Text>
        {phrase.transliteration&&<Text style={styles.transliteration}>{phrase.transliteration}</Text>}
        <View style={styles.phraseDivider}/>
        <Text style={styles.meaningLabel}>{t.meaning}</Text><Text style={[styles.phraseMeaning,language==='fa'&&styles.rtl]}>{phrase.meaning}</Text>
        <View style={styles.noteBox}><Text style={styles.noteTitle}>✦ {t.note}</Text><Text style={styles.noteText}>{phrase.note}</Text></View>
      </View>
      <View style={styles.lessonTip}><Text style={styles.tipTitle}>{t.tip}</Text><Text style={styles.tipText}>Read the phrase aloud three times. Focus on the rhythm, not only individual words.</Text></View>
      <PrimaryButton label={phraseIndex===phrases.length-1?t.practice:t.next} onPress={nextPhrase}/>
      <Text style={styles.lessonFootnote}>Audio playback and speech recognition can be connected when you add your preferred voice-service API key.</Text>
    </ScrollView>}

    {screen==='quiz'&&<ScrollView contentContainerStyle={styles.page}>
      <Pressable onPress={()=>{setScreen('lesson');setPhraseIndex(phrases.length-1)}} style={styles.backLink}><Text style={styles.backLinkText}>← {t.back}</Text></Pressable>
      <View style={styles.lessonHeading}><Text style={styles.eyebrow}>MODULE CHECK · A1</Text><Text style={styles.lessonTitle}>{t.practice}</Text><Text style={styles.sectionSub}>{t.select}</Text></View>
      <View style={styles.quizCard}>
        <Text style={styles.cardEyebrow}>QUESTION 1 / 1</Text>
        <Text style={styles.quizQuestion}>Which phrase means:</Text>
        <Text style={styles.quizPrompt}>«{phrases[3].meaning}»</Text>
        {quizOptions.map((opt,i)=><Pressable key={opt} onPress={()=>{setAnswer(opt);setChecked(false)}} style={[styles.option,answer===opt&&styles.optionSelected]}>
          <View style={[styles.optionRadio,answer===opt&&styles.optionRadioSelected]}>{answer===opt&&<View style={styles.optionDot}/>}</View><Text style={styles.optionText}>{opt}</Text>
        </Pressable>)}
        {checked&&<View style={[styles.feedback,answer===phrases[3].target?styles.feedbackGood:styles.feedbackBad]}><Text style={styles.feedbackTitle}>{answer===phrases[3].target?t.correct:t.incorrect}</Text><Text style={styles.feedbackText}>The correct answer is: {phrases[3].target}</Text></View>}
      </View>
      {!checked?<PrimaryButton label={t.check} onPress={()=>setChecked(true)}/>:<PrimaryButton label={t.finish} onPress={()=>{if(answer===phrases[3].target)completeLesson();else resetQuiz()}}/>}
      {checked&&answer===phrases[3].target&&<Text style={styles.successNote}>{t.complete} — {t.finishText}</Text>}
    </ScrollView>}
  </SafeAreaView>;
}

const styles=StyleSheet.create({
 safe:{flex:1,backgroundColor:'#F8F7F3'},
 topbar:{width:'100%',maxWidth:1120,alignSelf:'center',paddingHorizontal:24,paddingVertical:17,borderBottomWidth:1,borderBottomColor:'#E9E5DC',flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
 brandWrap:{},brand:{fontSize:18,fontWeight:'900',letterSpacing:1.1,color:'#17283D'},brandGold:{color:'#B38A42'},tagline:{fontSize:11,color:'#858585',marginTop:4},topRight:{flexDirection:'row',alignItems:'center',gap:7},onlineDot:{width:7,height:7,borderRadius:4,backgroundColor:'#4D9A73'},topLabel:{fontSize:9,fontWeight:'800',letterSpacing:1,color:'#7D8791'},
 page:{width:'100%',maxWidth:1120,alignSelf:'center',paddingHorizontal:24,paddingBottom:56},
 hero:{paddingTop:42,paddingBottom:32},eyebrow:{fontSize:10,fontWeight:'900',letterSpacing:2,color:'#B38A42',marginBottom:13},heroTitle:{fontSize:39,lineHeight:46,fontWeight:'900',color:'#17283D'},heroGold:{color:'#B38A42'},heroSub:{fontSize:14,lineHeight:23,color:'#727A83',maxWidth:630,marginTop:14},heroPills:{flexDirection:'row',flexWrap:'wrap',gap:9,marginTop:21},pill:{fontSize:9,fontWeight:'800',letterSpacing:.5,color:'#6E7781',backgroundColor:'#EFEEE8',paddingHorizontal:11,paddingVertical:8,borderRadius:30},
 sectionHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:13,marginBottom:17},sectionTitle:{fontSize:21,fontWeight:'900',color:'#17283D'},sectionSub:{fontSize:12,color:'#858B92',marginTop:5},countBubble:{width:34,height:34,borderRadius:17,backgroundColor:'#F0E7D5',alignItems:'center',justifyContent:'center'},countText:{fontSize:13,fontWeight:'900',color:'#A47A32'},
 languageGrid:{flexDirection:'row',flexWrap:'wrap',gap:10},languageCard:{width:'18%',minWidth:105,flexGrow:1,backgroundColor:'#fff',borderWidth:1,borderColor:'#EAE7DF',borderRadius:13,paddingVertical:13,alignItems:'center',position:'relative',minHeight:108,justifyContent:'center'},languageSelected:{borderColor:'#B38A42',borderWidth:1.8,backgroundColor:'#F8F1E5'},languageName:{fontSize:12,fontWeight:'800',color:'#26374A',marginTop:8},nativeName:{fontSize:10,color:'#858585',marginTop:3},checkBadge:{position:'absolute',top:6,right:6,width:17,height:17,borderRadius:9,backgroundColor:'#B38A42',alignItems:'center',justifyContent:'center'},checkText:{color:'#fff',fontSize:10,fontWeight:'900'},selectionLine:{marginTop:10,marginBottom:23},selectionText:{fontSize:11,color:'#A47A32',fontWeight:'700'},
 progressCard:{backgroundColor:'#17283D',borderRadius:17,padding:19,marginBottom:34,flexDirection:'row',alignItems:'center',position:'relative',minHeight:112},progressEyebrow:{fontSize:9,color:'#C7A96D',fontWeight:'900',letterSpacing:1.5},progressNumber:{fontSize:29,color:'#fff',fontWeight:'900',marginTop:3},progressCaption:{fontSize:10,color:'#AAB3BD',marginTop:2},progressRing:{width:57,height:57,borderRadius:29,borderWidth:3,borderColor:'#C7A96D',alignItems:'center',justifyContent:'center',marginRight:8},progressPercent:{color:'#fff',fontWeight:'900',fontSize:13},progressTrack:{height:5,backgroundColor:'#E8E8E8',borderRadius:5,overflow:'hidden',marginTop:12},progressFill:{height:5,backgroundColor:'#C7A96D',borderRadius:5},
 smallGold:{fontSize:9,color:'#A47A32',fontWeight:'900',letterSpacing:1},searchBox:{height:44,borderWidth:1,borderColor:'#E5E3DC',borderRadius:11,backgroundColor:'#fff',flexDirection:'row',alignItems:'center',paddingHorizontal:12,marginBottom:14},searchIcon:{fontSize:23,color:'#9B9B95',marginRight:7},searchInput:{flex:1,fontSize:13,color:'#26374A',paddingVertical:0},clearSearch:{fontSize:22,color:'#9B9B95',paddingHorizontal:5},
 situationGrid:{flexDirection:'row',flexWrap:'wrap',gap:12},situationCard:{width:'48%',minWidth:245,flexGrow:1,backgroundColor:'#fff',borderRadius:15,borderWidth:1,borderColor:'#EAE7DF',padding:16},situationTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:12},situationIcon:{width:42,height:42,borderRadius:12,backgroundColor:'#F5F1E8',alignItems:'center',justifyContent:'center'},situationArrow:{fontSize:20,color:'#B38A42'},situationTitle:{fontSize:15,fontWeight:'900',color:'#17283D'},situationDesc:{fontSize:11,lineHeight:17,color:'#858B92',marginTop:5,minHeight:34},situationBottom:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:12,paddingTop:10,borderTopWidth:1,borderTopColor:'#F0EEE8'},level:{fontSize:9,color:'#90959B',fontWeight:'700'},doneTag:{fontSize:9,color:'#36835F',fontWeight:'900'},startTag:{fontSize:9,color:'#A47A32',fontWeight:'900'},
 emptyText:{fontSize:12,color:'#858B92',padding:15},savedHeader:{marginTop:35,paddingTop:20,borderTopWidth:1,borderTopColor:'#E8E5DD',flexDirection:'row',justifyContent:'space-between',alignItems:'center'},savedList:{backgroundColor:'#fff',borderRadius:13,padding:14,marginTop:12},savedPhrase:{paddingVertical:10,borderBottomWidth:1,borderBottomColor:'#F0EEE8'},footer:{alignItems:'center',marginTop:40,paddingTop:25,borderTopWidth:1,borderTopColor:'#E8E5DD'},footerBrand:{fontSize:12,fontWeight:'900',letterSpacing:2,color:'#17283D'},footerTag:{fontSize:9,color:'#B38A42',letterSpacing:2,marginTop:6},footerCopy:{fontSize:9,color:'#A0A0A0',marginTop:12},
 backLink:{paddingTop:23,paddingBottom:15},backLinkText:{fontSize:13,color:'#A47A32',fontWeight:'800'},lessonHeading:{paddingVertical:13},lessonTitle:{fontSize:28,fontWeight:'900',color:'#17283D'},lessonProgressRow:{flexDirection:'row',justifyContent:'space-between',marginTop:20},phraseCard:{backgroundColor:'#fff',borderRadius:18,borderWidth:1,borderColor:'#E9E5DC',padding:21,marginTop:19,shadowColor:'#17283D',shadowOpacity:.05,shadowRadius:12,shadowOffset:{width:0,height:4},elevation:2},phraseCardTop:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},cardEyebrow:{fontSize:9,fontWeight:'900',letterSpacing:1.5,color:'#B38A42'},saveButton:{paddingHorizontal:10,paddingVertical:7,borderRadius:20,backgroundColor:'#F5F1E8'},saveButtonText:{fontSize:10,color:'#947032',fontWeight:'800'},targetPhrase:{fontSize:24,lineHeight:34,fontWeight:'800',color:'#17283D',marginTop:24},rtl:{textAlign:'right'},transliteration:{fontSize:12,color:'#A47A32',marginTop:10,fontStyle:'italic'},phraseDivider:{height:1,backgroundColor:'#EEEAE2',marginVertical:21},meaningLabel:{fontSize:9,fontWeight:'900',letterSpacing:1.5,color:'#9B9B95',textTransform:'uppercase'},phraseMeaning:{fontSize:16,lineHeight:25,color:'#3E4B59',marginTop:8},noteBox:{backgroundColor:'#F8F5EE',borderRadius:12,padding:14,marginTop:20},noteTitle:{fontSize:11,fontWeight:'900',color:'#A47A32'},noteText:{fontSize:12,lineHeight:19,color:'#6F7780',marginTop:6},lessonTip:{padding:16,backgroundColor:'#EEF2F4',borderRadius:13,marginTop:15,marginBottom:20},tipTitle:{fontSize:11,fontWeight:'900',color:'#17283D'},tipText:{fontSize:11,lineHeight:18,color:'#69747F',marginTop:5},primaryButton:{height:56,backgroundColor:'#17283D',borderRadius:13,flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:19,marginTop:9},primaryButtonText:{fontSize:14,fontWeight:'900',color:'#fff'},buttonArrow:{fontSize:23,color:'#D5B36F'},secondaryButton:{backgroundColor:'#F3EFE5',borderWidth:1,borderColor:'#D8C69E'},secondaryButtonText:{color:'#735B2D'},lessonFootnote:{fontSize:10,lineHeight:16,color:'#92979C',marginTop:14,textAlign:'center'},
 quizCard:{backgroundColor:'#fff',borderRadius:17,borderWidth:1,borderColor:'#E9E5DC',padding:19,marginTop:20,marginBottom:18},quizQuestion:{fontSize:16,fontWeight:'800',color:'#17283D',marginTop:20},quizPrompt:{fontSize:18,fontWeight:'900',color:'#A47A32',marginTop:8,marginBottom:18},option:{flexDirection:'row',alignItems:'center',padding:13,borderWidth:1,borderColor:'#EAE7DF',borderRadius:11,marginTop:9},optionSelected:{borderColor:'#B38A42',backgroundColor:'#F8F1E5'},optionRadio:{width:18,height:18,borderRadius:9,borderWidth:1.5,borderColor:'#B9B9B3',marginRight:10,alignItems:'center',justifyContent:'center'},optionRadioSelected:{borderColor:'#B38A42'},optionDot:{width:8,height:8,borderRadius:4,backgroundColor:'#B38A42'},optionText:{fontSize:12,color:'#364454',flex:1},feedback:{padding:13,borderRadius:10,marginTop:16},feedbackGood:{backgroundColor:'#EAF5EE'},feedbackBad:{backgroundColor:'#FFF1E9'},feedbackTitle:{fontSize:13,fontWeight:'900',color:'#2E7953'},feedbackText:{fontSize:11,color:'#59636D',marginTop:4},successNote:{fontSize:12,color:'#36835F',textAlign:'center',marginTop:12},
});
