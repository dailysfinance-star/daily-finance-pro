/*! Our Partners kit v1 (2026-12-15) — our apps for other kinds of shops, the user's referral code, WhatsApp share, one-tap install.
 *  ONE line in the app's index.html, just before </body>:
 *    <script src="partners.js" data-app="lab" data-fab="1" defer></script>
 *  data-app  = family | pharmacy | lab | finance | tiffin | permit | hostel   (that app's card says "This app"); my = My Hostel (tenants)
 *  data-fab  = "1": a small round 🤝 button in the bottom corner opens the list (leave it out when a menu item calls Partners.open())
 *  data-color = the button colour (else the page's theme-color)
 *  What it does by itself:
 *    - a link like https://app/?ref=SUS8003&install=1 : the code is kept on this phone (the first link wins for 60 days),
 *      install=1 shows a pulsing "Install app" button, and both leave the address bar
 *    - Partners.open(): the list of our apps, the user's code, WhatsApp share (one app or all), Install
 *  Optional, for exact codes and sign-up tracking (a line each in the app's own code):
 *    Partners.setUser({ name: 'Susheel Kumar', phone: '9030118003' })   after login: the code becomes SUS8003 (no form)
 *    Partners.refIn()     the code that brought this phone (save it with a NEW registration), then Partners.refDone()
 *    Partners.lang('te')  the language (else <html lang>, else the phone's language)
 *    Partners.strip(el)   "Our Partners" section: every app visible at once (no sliding), tap = open that app
 *  Or just put  <div data-ptnk-strip></div>  anywhere (home page bottom, passbook bottom …): it fills itself.
 *    data-ptnk-strip="all" also shows this app itself.
 *  Only the app's address and the code travel in a link, never shop data. The same list is in Pharmacy Suite: change both together.
 */
(function () {
  'use strict';
  if (window.Partners) return;
  var me = document.currentScript;
  var APP = (me && me.getAttribute('data-app')) || '', FAB = !!(me && me.getAttribute('data-fab') === '1');
  var INST = !(me && me.getAttribute('data-install') === '0'), INSTB = Math.max(0, parseInt((me && me.getAttribute('data-install-bottom')) || '0', 10) || 0);   // v4.6: 📲 ఇన్‌స్టాల్ బటన్ అన్ని యాప్‌లలో (data-install="0" తో ఆపొచ్చు)
  var QRME = (me && me.getAttribute('data-qr-self')) || '';   // v4.8: data-qr-self="0" → 'ఈ యాప్ QR' బటన్ వద్దు
  // sv: గుండ్రంలో బొమ్మ (ic: WhatsApp సందేశంలో ఎమోజీ) · x: QR / లింకులు సరిగ్గా ఆ అడ్రసే (install=1 కలపం)
  var LIST = [
    { id: 'family', n: 'Family Health', u: 'https://labflow-lb2p.vercel.app/family/', ic: '🏡', c: '#2239BB', who: 'For your family at home', x: 1,
      sv: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 7.5 6.8 21.6c-.9.8-.4 2.3.8 2.3H11V38c0 1.7 1.3 3 3 3h20c1.7 0 3-1.3 3-3V23.9h3.4c1.2 0 1.7-1.5.8-2.3z" fill="#fff"/><path d="M24 35.2c-4.9-3.5-7.6-6.1-7.6-9.3 0-2.3 1.8-4 4-4 1.4 0 2.8.7 3.6 1.9.8-1.2 2.2-1.9 3.6-1.9 2.2 0 4 1.7 4 4 0 3.2-2.7 5.8-7.6 9.3z" fill="#ee4f3a"/></svg>' },
    { id: 'pharmacy', n: 'Pharmacy Suite', u: 'https://medical-pos-suite.vercel.app/', ic: '💊', c: '#b3261e', who: 'For medical shops and pharmacies' },
    { id: 'lab', n: 'LabFlow', u: 'https://labflow-lb2p.vercel.app/lab/', ic: '🧪', c: '#0e7490', who: 'For diagnostic labs' },
    { id: 'finance', n: 'Finance Pro', u: 'https://daily-finance-pro-app.vercel.app/', ic: '₹', c: '#15803d', who: 'For daily finance, chits and loans' },
    { id: 'tiffin', n: 'Quick Tiffin POS', u: 'https://quicktiffinposprov7.vercel.app/', ic: '🍱', c: '#c2410c', who: 'For tiffin centres and food shops' },
    { id: 'permit', n: 'Permit Room', u: 'https://permit-room-ten.vercel.app/', ic: '🍺', c: '#6d28d9', who: 'For permit rooms and bars' },
    { id: 'hostel', n: 'Hostel Pro', u: 'https://dailysfinance-star.github.io/hostel-pro/index.html', ic: '🏨', c: '#1d4ed8', who: 'For PGs and hostels' }
  ];
  var I18N = {
    "as": {"Apps for every kind of shop, from our team:":"সকলো ধৰণৰ দোকানৰ বাবে এপ, আমাৰ দলৰ পৰা:","Apps from our team for other kinds of shops. Send one to a friend on WhatsApp, or install it on your phone.":"আন ধৰণৰ দোকানৰ বাবে আমাৰ দলৰ এপ। এটা বন্ধুক WhatsApp-ত পঠিয়াওক, বা আপোনাৰ ফোনত ইনষ্টল কৰক।","Backed up to your Google Drive by itself":"আপোনাৰ Google Drive-লৈ নিজে নিজে বেকআপ","Billing, stock and GST in one place":"বিলিং, ষ্টক আৰু GST এঠাইতে","Close":"বন্ধ কৰক","Copied":"কপি হ'ল","Copy":"কপি কৰক","For daily finance, chits and loans":"দৈনিক ফাইনেন্স, চিট আৰু ঋণৰ বাবে","For diagnostic labs":"ডায়াগনষ্টিক লেবৰ বাবে","For medical shops and pharmacies":"ঔষধৰ দোকান আৰু ফাৰ্মেচীৰ বাবে","For permit rooms and bars":"পাৰমিট ৰুম আৰু বাৰৰ বাবে","For PGs and hostels":"PG আৰু হোষ্টেলৰ বাবে","For tiffin centres and food shops":"টিফিন চেণ্টাৰ আৰু খাদ্যৰ দোকানৰ বাবে","Full name":"সম্পূৰ্ণ নাম","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome ত: ⋮ মেনু খোলক, তাৰ পিছত “Install app” বা “Add to Home screen” টিপক।","Install":"ইনষ্টল কৰক","Install app":"এপ ইনষ্টল কৰক","Installed":"ইনষ্টল হ'ল","Log in with your mobile number and PIN":"মোবাইল নম্বৰ আৰু PIN ৰে লগ ইন","Mobile number":"মোবাইল নম্বৰ","My referral code: {0}":"মোৰ ৰেফাৰেল ক'ড: {0}","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone ত: Safari ত Share বুটাম টিপক, তাৰ পিছত “Add to Home Screen” বাছক।","Open this page in Chrome first: tap ⋮, then “Open in Chrome”.":"প্ৰথমে এই পেজখন Chrome-ত খোলক: ⋮ টিপক, তাৰ পিছত “Open in Chrome”।","Our Partners":"আমাৰ পাৰ্টনাৰ এপ","Save":"সংৰক্ষণ কৰক","Share all apps on WhatsApp":"সকলো এপ WhatsApp-ত শ্বেয়াৰ কৰক","Tap the link to open the app. Install it from there, no Play Store needed:":"এপ খুলিবলৈ লিংক টিপক। তাৰ পৰাই ইনষ্টল কৰক, Play Store নালাগে:","This app":"এই এপ","Works on mobile and computer":"মোবাইল আৰু কম্পিউটাৰ দুয়োটাতে চলে","Works without internet":"ইণ্টাৰনেট নাথাকিলেও চলে","Your code goes with every link you send, so we know who invited them.":"আপুনি পঠোৱা প্ৰতিটো লিংকৰ সৈতে আপোনাৰ ক'ড যায়, যাতে কোনে কাক মাতিলে আমি জানিব পাৰোঁ।","Your data stays safe on your phone and in the cloud":"আপোনাৰ ডেটা ফোন আৰু ক্লাউডত সুৰক্ষিত থাকে","Your referral code":"আপোনাৰ ৰেফাৰেল ক'ড"},
    "bn": {"Apps for every kind of shop, from our team:":"সব ধরনের দোকানের জন্য অ্যাপ, আমাদের টিম থেকে:","Apps from our team for other kinds of shops. Send one to a friend on WhatsApp, or install it on your phone.":"অন্য ধরনের দোকানের জন্য আমাদের টিমের অ্যাপ। কোনো বন্ধুকে WhatsApp-এ পাঠান, বা আপনার ফোনে ইনস্টল করুন।","Backed up to your Google Drive by itself":"আপনার Google Drive-এ নিজে থেকেই ব্যাকআপ","Billing, stock and GST in one place":"বিলিং, স্টক আর GST এক জায়গায়","Close":"বন্ধ করুন","Copied":"কপি হয়েছে","Copy":"কপি করুন","For daily finance, chits and loans":"ডেইলি ফাইন্যান্স, চিট ফান্ড ও লোনের জন্য","For diagnostic labs":"ডায়াগনস্টিক ল্যাবের জন্য","For medical shops and pharmacies":"ওষুধের দোকান ও ফার্মেসির জন্য","For permit rooms and bars":"পারমিট রুম ও বারের জন্য","For PGs and hostels":"PG ও হোস্টেলের জন্য","For tiffin centres and food shops":"টিফিন সেন্টার ও খাবারের দোকানের জন্য","Full name":"পুরো নাম","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome-এ: ⋮ মেনু খুলুন, তারপর “Install app” বা “Add to Home screen” চাপুন।","Install":"ইনস্টল করুন","Install app":"অ্যাপ ইনস্টল করুন","Installed":"ইনস্টল হয়েছে","Log in with your mobile number and PIN":"মোবাইল নম্বর ও PIN দিয়ে লগ ইন","Mobile number":"মোবাইল নম্বর","My referral code: {0}":"আমার রেফারেল কোড: {0}","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone-এ: Safari-তে Share বোতাম চাপুন, তারপর “Add to Home Screen” বেছে নিন।","Open this page in Chrome first: tap ⋮, then “Open in Chrome”.":"আগে এই পেজটি Chrome-এ খুলুন: ⋮ চাপুন, তারপর “Open in Chrome”।","Our Partners":"আমাদের পার্টনার অ্যাপ","Save":"সংরক্ষণ করুন","Share all apps on WhatsApp":"সব অ্যাপ WhatsApp-এ শেয়ার করুন","Tap the link to open the app. Install it from there, no Play Store needed:":"অ্যাপ খুলতে লিঙ্কে চাপুন। সেখান থেকেই ইনস্টল করুন, Play Store লাগবে না:","This app":"এই অ্যাপ","Works on mobile and computer":"মোবাইল ও কম্পিউটার দুটোতেই চলে","Works without internet":"ইন্টারনেট ছাড়াও চলে","Your code goes with every link you send, so we know who invited them.":"আপনি যে লিঙ্ক পাঠান তার সঙ্গে আপনার কোড যায়, তাই আমরা জানতে পারি কে কাকে ডেকেছে।","Your data stays safe on your phone and in the cloud":"আপনার ডেটা ফোনে ও ক্লাউডে নিরাপদ থাকে","Your referral code":"আপনার রেফারেল কোড"},
    "brx": {"Close":"बन्द खालाम","Copied":"कपि जाबाय","Copy":"कपि","Full name":"आबुं मुं","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome आव: ⋮ मेनु खेव, उनाव “Install app” एबा “Add to Home screen” टेप खालाम।","Mobile number":"मबाइल नम्बर","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone आव: Safari आव Share बुथाम टेप खालाम, उनाव “Add to Home Screen” सायख।","Save":"सेभ"},
    "doi": {"Apps for every kind of shop, from our team:":"हर किस्म दी हट्टी आस्तै ऐप्स, साढ़ी टीम पासेआ:","Apps from our team for other kinds of shops. Send one to a friend on WhatsApp, or install it on your phone.":"होर किस्म दियें हट्टियें आस्तै साढ़ी टीम दे ऐप्स। कुसै दोस्त गी WhatsApp उप्पर भेजो, जां अपने फोन च इंस्टॉल करो।","Backed up to your Google Drive by itself":"तुंदी Google Drive च अपने आप बैकअप","Billing, stock and GST in one place":"बिलिंग, स्टाक ते GST इक्कै थाह्‌र","Close":"बंद करो","Copied":"कापी होई गेआ","Copy":"कापी करो","For daily finance, chits and loans":"डेली फाइनेंस, कमेटी ते कर्जें आस्तै","For diagnostic labs":"डायग्नोस्टिक लैबें आस्तै","For medical shops and pharmacies":"मेडिकल हट्टियें ते फार्मेसियें आस्तै","For permit rooms and bars":"परमिट रूमें ते बारें आस्तै","For PGs and hostels":"PG ते हॉस्टलें आस्तै","For tiffin centres and food shops":"टिफिन सेंटरें ते खाने दियें हट्टियें आस्तै","Full name":"पूरा नां","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome च: ⋮ मेन्यू खोल्लो, फ्ही “Install app” जां “Add to Home screen” दबाओ।","Install":"इंस्टॉल करो","Install app":"ऐप इंस्टाल करो","Installed":"इंस्टॉल होई गेआ","Log in with your mobile number and PIN":"मोबाइल नंबर ते PIN कन्नै लॉग इन","Mobile number":"मोबाइल नंबर","My referral code: {0}":"मेरा रेफरल कोड: {0}","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone पर: Safari च Share बटन दबाओ, फ्ही “Add to Home Screen” चुनो।","Open this page in Chrome first: tap ⋮, then “Open in Chrome”.":"पैह्लें एह् पेज Chrome च खोह्लो: ⋮ दबाओ, फ्ही “Open in Chrome”।","Our Partners":"साढ़े पार्टनर ऐप्स","Save":"सेव करो","Share all apps on WhatsApp":"सारे ऐप्स WhatsApp उप्पर शेयर करो","Tap the link to open the app. Install it from there, no Play Store needed:":"ऐप खोह्लने आस्तै लिंक दबाओ। उत्थूं गै इंस्टॉल करो, Play Store दी लोड़ नेईं:","This app":"एह् ऐप","Works on mobile and computer":"मोबाइल ते कंप्यूटर दौनें उप्पर चलदा ऐ","Works without internet":"इंटरनेट दे बगैर बी चलदा ऐ","Your code goes with every link you send, so we know who invited them.":"तुस जेहड़ा बी लिंक भेजदे ओ, उसदे कन्नै तुंदा कोड जंदा ऐ, तां जे असेंगी पता लग्गै जे कुसनै सद्देआ।","Your data stays safe on your phone and in the cloud":"तुंदा डेटा फोन ते क्लाउड च सुरक्षत रौंह्दा ऐ","Your referral code":"तुंदा रेफरल कोड"},
    "gu": {"Apps for every kind of shop, from our team:":"દરેક પ્રકારની દુકાન માટે ઍપ્સ, અમારી ટીમ તરફથી:","Apps from our team for other kinds of shops. Send one to a friend on WhatsApp, or install it on your phone.":"બીજા પ્રકારની દુકાનો માટે અમારી ટીમની ઍપ્સ. કોઈ એક મિત્રને WhatsApp પર મોકલો, અથવા તમારા ફોનમાં ઇન્સ્ટોલ કરો.","Backed up to your Google Drive by itself":"તમારી Google Drive માં આપોઆપ બેકઅપ","Billing, stock and GST in one place":"બિલિંગ, સ્ટોક અને GST એક જ જગ્યાએ","Close":"બંધ કરો","Copied":"કૉપી થયું","Copy":"કૉપી કરો","For daily finance, chits and loans":"ડેઇલી ફાઇનાન્સ, ભીશી અને લોન માટે","For diagnostic labs":"ડાયગ્નોસ્ટિક લેબ્સ માટે","For medical shops and pharmacies":"મેડિકલ સ્ટોર અને ફાર્મસી માટે","For permit rooms and bars":"પરમિટ રૂમ અને બાર માટે","For PGs and hostels":"PG અને હોસ્ટેલ માટે","For tiffin centres and food shops":"ટિફિન સેન્ટર અને ખાણીપીણીની દુકાનો માટે","Full name":"પૂરું નામ","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome માં: ⋮ મેનૂ ખોલો, પછી “Install app” અથવા “Add to Home screen” દબાવો.","Install":"ઇન્સ્ટોલ કરો","Install app":"ઍપ ઇન્સ્ટોલ કરો","Installed":"ઇન્સ્ટોલ થઈ ગઈ","Log in with your mobile number and PIN":"મોબાઇલ નંબર અને PIN થી લૉગ ઇન","Mobile number":"મોબાઇલ નંબર","My referral code: {0}":"મારો રેફરલ કોડ: {0}","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone પર: Safari માં Share બટન દબાવો, પછી “Add to Home Screen” પસંદ કરો.","Open this page in Chrome first: tap ⋮, then “Open in Chrome”.":"પહેલા આ પેજ Chrome માં ખોલો: ⋮ દબાવો, પછી “Open in Chrome”.","Our Partners":"અમારી પાર્ટનર ઍપ્સ","Save":"સેવ કરો","Share all apps on WhatsApp":"બધી ઍપ્સ WhatsApp પર શેર કરો","Tap the link to open the app. Install it from there, no Play Store needed:":"ઍપ ખોલવા લિંક દબાવો. ત્યાંથી જ ઇન્સ્ટોલ કરો, Play Store ની જરૂર નથી:","This app":"આ ઍપ","Works on mobile and computer":"મોબાઇલ અને કમ્પ્યુટર બંને પર ચાલે છે","Works without internet":"ઇન્ટરનેટ વગર પણ ચાલે છે","Your code goes with every link you send, so we know who invited them.":"તમે મોકલો તે દરેક લિંક સાથે તમારો કોડ જાય છે, જેથી અમને ખબર પડે કે કોને બોલાવ્યા.","Your data stays safe on your phone and in the cloud":"તમારો ડેટા ફોનમાં અને ક્લાઉડમાં સુરક્ષિત રહે છે","Your referral code":"તમારો રેફરલ કોડ"},
    "hi": {"Apps for every kind of shop, from our team:":"हर तरह की दुकान के लिए ऐप्स, हमारी टीम से:","Apps from our team for other kinds of shops. Send one to a friend on WhatsApp, or install it on your phone.":"दूसरी तरह की दुकानों के लिए हमारी टीम के ऐप्स। किसी दोस्त को WhatsApp पर भेजें, या अपने फ़ोन पर इंस्टॉल करें।","Backed up to your Google Drive by itself":"आपकी Google Drive में अपने आप बैकअप","Billing, stock and GST in one place":"बिलिंग, स्टॉक और GST एक ही जगह","Close":"बंद करें","Copied":"कॉपी हो गया","Copy":"कॉपी करें","For daily finance, chits and loans":"डेली फ़ाइनेंस, चिट और लोन के लिए","For diagnostic labs":"डायग्नोस्टिक लैब्स के लिए","For medical shops and pharmacies":"मेडिकल दुकानों और फ़ार्मेसी के लिए","For permit rooms and bars":"परमिट रूम और बार के लिए","For PGs and hostels":"PG और हॉस्टल के लिए","For tiffin centres and food shops":"टिफ़िन सेंटर और खाने की दुकानों के लिए","Full name":"पूरा नाम","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome में: ⋮ मेनू खोलें, फिर “Install app” या “Add to Home screen” दबाएँ।","Install":"इंस्टॉल करें","Install app":"ऐप इंस्टॉल करें","Installed":"इंस्टॉल हो गया","Log in with your mobile number and PIN":"मोबाइल नंबर और PIN से लॉग इन","Mobile number":"मोबाइल नंबर","My referral code: {0}":"मेरा रेफ़रल कोड: {0}","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone पर: Safari में Share बटन दबाएँ, फिर “Add to Home Screen” चुनें।","Open this page in Chrome first: tap ⋮, then “Open in Chrome”.":"पहले यह पेज Chrome में खोलें: ⋮ दबाएँ, फिर “Open in Chrome”।","Our Partners":"हमारे पार्टनर ऐप्स","Save":"सेव करें","Share all apps on WhatsApp":"सभी ऐप्स WhatsApp पर शेयर करें","Tap the link to open the app. Install it from there, no Play Store needed:":"ऐप खोलने के लिए लिंक दबाएँ। वहीं से इंस्टॉल करें, Play Store की ज़रूरत नहीं:","This app":"यह ऐप","Works on mobile and computer":"मोबाइल और कंप्यूटर दोनों पर चलता है","Works without internet":"बिना इंटरनेट के भी चलता है","Your code goes with every link you send, so we know who invited them.":"आप जो भी लिंक भेजते हैं, उसके साथ आपका कोड जाता है, ताकि हमें पता चले कि किसने बुलाया।","Your data stays safe on your phone and in the cloud":"आपका डेटा आपके फ़ोन और क्लाउड में सुरक्षित रहता है","Your referral code":"आपका रेफ़रल कोड"},
    "kn": {"Apps for every kind of shop, from our team:":"ಎಲ್ಲಾ ರೀತಿಯ ಅಂಗಡಿಗಳಿಗೆ ಆ್ಯಪ್‌ಗಳು, ನಮ್ಮ ತಂಡದಿಂದ:","Apps from our team for other kinds of shops. Send one to a friend on WhatsApp, or install it on your phone.":"ಬೇರೆ ರೀತಿಯ ಅಂಗಡಿಗಳಿಗಾಗಿ ನಮ್ಮ ತಂಡದ ಆ್ಯಪ್‌ಗಳು. ಒಂದನ್ನು ಸ್ನೇಹಿತರಿಗೆ WhatsApp ನಲ್ಲಿ ಕಳುಹಿಸಿ, ಅಥವಾ ನಿಮ್ಮ ಫೋನ್‌ನಲ್ಲಿ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ.","Backed up to your Google Drive by itself":"ನಿಮ್ಮ Google Drive ಗೆ ತಾನಾಗಿ ಬ್ಯಾಕಪ್","Billing, stock and GST in one place":"ಬಿಲ್ಲಿಂಗ್, ಸ್ಟಾಕ್, GST ಒಂದೇ ಕಡೆ","Close":"ಮುಚ್ಚಿ","Copied":"ನಕಲಿಸಲಾಗಿದೆ","Copy":"ನಕಲಿಸಿ","For daily finance, chits and loans":"ಡೈಲಿ ಫೈನಾನ್ಸ್, ಚೀಟಿ, ಸಾಲಗಳಿಗಾಗಿ","For diagnostic labs":"ಡಯಾಗ್ನಾಸ್ಟಿಕ್ ಲ್ಯಾಬ್‌ಗಳಿಗಾಗಿ","For medical shops and pharmacies":"ಮೆಡಿಕಲ್ ಅಂಗಡಿಗಳು, ಫಾರ್ಮಸಿಗಳಿಗಾಗಿ","For permit rooms and bars":"ಪರ್ಮಿಟ್ ರೂಮ್‌ಗಳು, ಬಾರ್‌ಗಳಿಗಾಗಿ","For PGs and hostels":"PG, ಹಾಸ್ಟೆಲ್‌ಗಳಿಗಾಗಿ","For tiffin centres and food shops":"ಟಿಫಿನ್ ಸೆಂಟರ್‌ಗಳು, ಆಹಾರ ಅಂಗಡಿಗಳಿಗಾಗಿ","Full name":"ಪೂರ್ಣ ಹೆಸರು","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome ನಲ್ಲಿ: ⋮ ಮೆನು ತೆರೆಯಿರಿ, ನಂತರ “Install app” ಅಥವಾ “Add to Home screen” ಒತ್ತಿ.","Install":"ಇನ್‌ಸ್ಟಾಲ್","Install app":"ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ","Installed":"ಇನ್‌ಸ್ಟಾಲ್ ಆಗಿದೆ","Log in with your mobile number and PIN":"ಮೊಬೈಲ್ ನಂಬರ್, PIN ನಿಂದ ಲಾಗಿನ್","Mobile number":"ಮೊಬೈಲ್ ಸಂಖ್ಯೆ","My referral code: {0}":"ನನ್ನ ರೆಫರಲ್ ಕೋಡ್: {0}","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone ನಲ್ಲಿ: Safari ಯಲ್ಲಿ Share ಬಟನ್ ಒತ್ತಿ, ನಂತರ “Add to Home Screen” ಆಯ್ಕೆಮಾಡಿ.","Open this page in Chrome first: tap ⋮, then “Open in Chrome”.":"ಮೊದಲು ಈ ಪುಟವನ್ನು Chrome ನಲ್ಲಿ ತೆರೆಯಿರಿ: ⋮ ಒತ್ತಿ, “Open in Chrome” ಆಯ್ಕೆಮಾಡಿ.","Our Partners":"ನಮ್ಮ ಪಾರ್ಟ್ನರ್ ಆ್ಯಪ್‌ಗಳು","Save":"ಸೇವ್ ಮಾಡಿ","Share all apps on WhatsApp":"ಎಲ್ಲಾ ಆ್ಯಪ್‌ಗಳನ್ನು WhatsApp ನಲ್ಲಿ ಹಂಚಿ","Tap the link to open the app. Install it from there, no Play Store needed:":"ಆ್ಯಪ್ ತೆರೆಯಲು ಲಿಂಕ್ ಒತ್ತಿ. ಅಲ್ಲಿಂದಲೇ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ, Play Store ಬೇಕಿಲ್ಲ:","This app":"ಈ ಆ್ಯಪ್","Works on mobile and computer":"ಮೊಬೈಲ್, ಕಂಪ್ಯೂಟರ್ ಎರಡರಲ್ಲೂ ಕೆಲಸ ಮಾಡುತ್ತದೆ","Works without internet":"ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದೆಯೂ ಕೆಲಸ ಮಾಡುತ್ತದೆ","Your code goes with every link you send, so we know who invited them.":"ನೀವು ಕಳುಹಿಸುವ ಪ್ರತಿ ಲಿಂಕ್‌ನೊಂದಿಗೆ ನಿಮ್ಮ ಕೋಡ್ ಹೋಗುತ್ತದೆ, ಯಾರನ್ನು ಆಹ್ವಾನಿಸಿದಿರಿ ಎಂದು ನಮಗೆ ತಿಳಿಯುತ್ತದೆ.","Your data stays safe on your phone and in the cloud":"ನಿಮ್ಮ ಡೇಟಾ ನಿಮ್ಮ ಫೋನ್ ಮತ್ತು ಕ್ಲೌಡ್‌ನಲ್ಲಿ ಸುರಕ್ಷಿತ","Your referral code":"ನಿಮ್ಮ ರೆಫರಲ್ ಕೋಡ್"},
    "kok": {"Apps for every kind of shop, from our team:":"दरेक तरेच्या दुकानाखातीर ॲप्स, आमच्या टिमा कडल्यान:","Apps from our team for other kinds of shops. Send one to a friend on WhatsApp, or install it on your phone.":"हेर तरेच्या दुकानांखातीर आमच्या टिमाचे ॲप्स. एक इश्टाक WhatsApp चेर धाडात, वा तुमच्या फोनाचेर इन्स्टॉल करात.","Backed up to your Google Drive by itself":"तुमच्या Google Drive चेर आपसूक बॅकअप","Billing, stock and GST in one place":"बिलिंग, स्टॉक आनी GST एकाच सुवातेर","Close":"बंद करात","Copied":"कॉपी केलें","Copy":"कॉपी करात","For daily finance, chits and loans":"डेली फायनान्स, भिशी आनी रिणांखातीर","For diagnostic labs":"डायग्नोस्टिक लॅबांखातीर","For medical shops and pharmacies":"मेडिकल दुकानां आनी फार्मसींखातीर","For permit rooms and bars":"परमिट रूम आनी बारांखातीर","For PGs and hostels":"PG आनी हॉस्टेलां खातीर","For tiffin centres and food shops":"टिफिन सेंटरां आनी जेवणाच्या दुकानांखातीर","Full name":"पुराय नांव","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome त: ⋮ मेनू उगडात, मागीर “Install app” वा “Add to Home screen” दाबात.","Install":"इन्स्टॉल करात","Install app":"ॲप इन्स्टॉल करात","Installed":"इन्स्टॉल जालें","Log in with your mobile number and PIN":"मोबायल नंबर आनी PIN वरवीं लॉग इन","Mobile number":"मोबायल क्रमांक","My referral code: {0}":"म्हजो रेफरल कोड: {0}","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone चेर: Safari त Share बटण दाबात, मागीर “Add to Home Screen” वेंचात.","Open this page in Chrome first: tap ⋮, then “Open in Chrome”.":"पयलीं हें पान Chrome त उगडात: ⋮ दामात, मागीर “Open in Chrome”.","Our Partners":"आमचे पार्टनर ॲप्स","Save":"सेव करात","Share all apps on WhatsApp":"सगळे ॲप्स WhatsApp चेर शेअर करात","Tap the link to open the app. Install it from there, no Play Store needed:":"ॲप उगडपाक लिंक दामात. थंयच्यानूच इन्स्टॉल करात, Play Store नाका:","This app":"हें ॲप","Works on mobile and computer":"मोबायल आनी कॉम्प्युटर दोनूयकडेन चलता","Works without internet":"इंटरनॅट नासतनाय चलता","Your code goes with every link you send, so we know who invited them.":"तुमी धाडटात त्या दरेक लिंका वांगडा तुमचो कोड वता, देखून कोणाक आपयलें तें आमकां कळटा.","Your data stays safe on your phone and in the cloud":"तुमचो डेटा फोनाचेर आनी क्लाउडांत सुरक्षीत उरता","Your referral code":"तुमचो रेफरल कोड"},
    "ks": {"Close":"بنٛد کٔرِو","Copied":"کاپی گوو","Copy":"کاپی کٔرِو","Full name":"پورٕ ناو","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome مَنٛز: ⋮ مینیو کھولِو، پَتہٕ دبٲوِو “Install app” یا “Add to Home screen”۔","Mobile number":"موبائل نمبر","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone پیٚٹھ: Safari مَنٛز دبٲوِو Share بٹن، پَتہٕ ژارِو “Add to Home Screen”۔","Save":"محفوظ کٔرِو"},
    "mai": {"Apps for every kind of shop, from our team:":"सभ प्रकारक दोकानक लेल ऐप्स, हमर टीमसँ:","Apps from our team for other kinds of shops. Send one to a friend on WhatsApp, or install it on your phone.":"आन प्रकारक दोकान सभक लेल हमर टीमक ऐप्स। कोनो मित्रकेँ WhatsApp पर पठाउ, वा अपन फोनमे इंस्टॉल करू।","Backed up to your Google Drive by itself":"अहाँक Google Drive मे अपने आप बैकअप","Billing, stock and GST in one place":"बिलिंग, स्टॉक आ GST एक ठाम","Close":"बन्द करू","Copied":"कॉपी भेल","Copy":"कॉपी करू","For daily finance, chits and loans":"डेली फाइनेंस, चिट आ कर्जक लेल","For diagnostic labs":"डायग्नोस्टिक लैब सभक लेल","For medical shops and pharmacies":"दवाइ दोकान आ फार्मेसी सभक लेल","For permit rooms and bars":"परमिट रूम आ बार सभक लेल","For PGs and hostels":"PG आ हॉस्टल लेल","For tiffin centres and food shops":"टिफिन सेंटर आ भोजनक दोकान सभक लेल","Full name":"पूरा नाम","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome मे: ⋮ मेनू खोलू, तखन “Install app” वा “Add to Home screen” दबाउ।","Install":"इंस्टॉल करू","Install app":"ऐप इंस्टॉल करू","Installed":"इंस्टॉल भ गेल","Log in with your mobile number and PIN":"मोबाइल नंबर आ PIN सँ लॉग इन","Mobile number":"मोबाइल नंबर","My referral code: {0}":"हमर रेफरल कोड: {0}","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone पर: Safari मे Share बटन दबाउ, तखन “Add to Home Screen” चुनू।","Open this page in Chrome first: tap ⋮, then “Open in Chrome”.":"पहिने ई पेज Chrome मे खोलू: ⋮ दबाउ, फेर “Open in Chrome”।","Our Partners":"हमर पार्टनर ऐप्स","Save":"सेव करू","Share all apps on WhatsApp":"सभ ऐप्स WhatsApp पर शेयर करू","Tap the link to open the app. Install it from there, no Play Store needed:":"ऐप खोलबाक लेल लिंक दबाउ। ओतहिसँ इंस्टॉल करू, Play Store क जरूरति नहि:","This app":"ई ऐप","Works on mobile and computer":"मोबाइल आ कंप्यूटर दुनूपर चलैत अछि","Works without internet":"इंटरनेट बिनु सेहो चलैत अछि","Your code goes with every link you send, so we know who invited them.":"अहाँ जे लिंक पठबैत छी ओहिक संग अहाँक कोड जाइत अछि, जाहिसँ हमरा पता चलैत अछि जे के बजौलक।","Your data stays safe on your phone and in the cloud":"अहाँक डेटा फोन आ क्लाउडमे सुरक्षित रहैत अछि","Your referral code":"अहाँक रेफरल कोड"},
    "ml": {"Apps for every kind of shop, from our team:":"എല്ലാതരം കടകൾക്കുമുള്ള ആപ്പുകൾ, ഞങ്ങളുടെ ടീമിൽ നിന്ന്:","Apps from our team for other kinds of shops. Send one to a friend on WhatsApp, or install it on your phone.":"മറ്റു തരം കടകൾക്കായി ഞങ്ങളുടെ ടീമിന്റെ ആപ്പുകൾ. ഒന്ന് സുഹൃത്തിന് WhatsApp-ൽ അയയ്ക്കുക, അല്ലെങ്കിൽ നിങ്ങളുടെ ഫോണിൽ ഇൻസ്റ്റാൾ ചെയ്യുക.","Backed up to your Google Drive by itself":"നിങ്ങളുടെ Google Drive-ലേക്ക് സ്വയം ബാക്കപ്പ്","Billing, stock and GST in one place":"ബില്ലിംഗ്, സ്റ്റോക്ക്, GST ഒരിടത്ത്","Close":"അടയ്ക്കുക","Copied":"പകർത്തി","Copy":"പകർത്തുക","For daily finance, chits and loans":"ഡെയ്‌ലി ഫിനാൻസ്, ചിട്ടി, ലോൺ എന്നിവയ്ക്ക്","For diagnostic labs":"ഡയഗ്നോസ്റ്റിക് ലാബുകൾക്ക്","For medical shops and pharmacies":"മെഡിക്കൽ ഷോപ്പുകൾക്കും ഫാർമസികൾക്കും","For permit rooms and bars":"പെർമിറ്റ് റൂമുകൾക്കും ബാറുകൾക്കും","For PGs and hostels":"PG, ഹോസ്റ്റലുകൾക്കായി","For tiffin centres and food shops":"ടിഫിൻ സെന്ററുകൾക്കും ഭക്ഷണക്കടകൾക്കും","Full name":"മുഴുവൻ പേര്","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome ൽ: ⋮ മെനു തുറന്ന്, “Install app” അല്ലെങ്കിൽ “Add to Home screen” അമർത്തുക.","Install":"ഇൻസ്റ്റാൾ","Install app":"ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യുക","Installed":"ഇൻസ്റ്റാൾ ചെയ്തു","Log in with your mobile number and PIN":"മൊബൈൽ നമ്പറും PIN-ഉം ഉപയോഗിച്ച് ലോഗിൻ","Mobile number":"മൊബൈൽ നമ്പർ","My referral code: {0}":"എന്റെ റഫറൽ കോഡ്: {0}","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone ൽ: Safari യിൽ Share ബട്ടൺ അമർത്തി, “Add to Home Screen” തിരഞ്ഞെടുക്കുക.","Open this page in Chrome first: tap ⋮, then “Open in Chrome”.":"ആദ്യം ഈ പേജ് Chrome-ൽ തുറക്കുക: ⋮ ടാപ്പ് ചെയ്ത് “Open in Chrome” തിരഞ്ഞെടുക്കുക.","Our Partners":"ഞങ്ങളുടെ പാർട്ണർ ആപ്പുകൾ","Save":"സേവ് ചെയ്യുക","Share all apps on WhatsApp":"എല്ലാ ആപ്പുകളും WhatsApp-ൽ പങ്കിടുക","Tap the link to open the app. Install it from there, no Play Store needed:":"ആപ്പ് തുറക്കാൻ ലിങ്ക് ടാപ്പ് ചെയ്യുക. അവിടെ നിന്ന് ഇൻസ്റ്റാൾ ചെയ്യാം, Play Store വേണ്ട:","This app":"ഈ ആപ്പ്","Works on mobile and computer":"മൊബൈലിലും കമ്പ്യൂട്ടറിലും പ്രവർത്തിക്കും","Works without internet":"ഇന്റർനെറ്റ് ഇല്ലെങ്കിലും പ്രവർത്തിക്കും","Your code goes with every link you send, so we know who invited them.":"നിങ്ങൾ അയയ്ക്കുന്ന ഓരോ ലിങ്കിനൊപ്പവും നിങ്ങളുടെ കോഡ് പോകും, ആരെയാണ് ക്ഷണിച്ചതെന്ന് ഞങ്ങൾക്ക് അറിയാം.","Your data stays safe on your phone and in the cloud":"നിങ്ങളുടെ ഡാറ്റ ഫോണിലും ക്ലൗഡിലും സുരക്ഷിതം","Your referral code":"നിങ്ങളുടെ റഫറൽ കോഡ്"},
    "mni": {"Close":"ꯊꯤꯡꯕꯤꯌꯨ","Copied":"ꯀꯣꯄꯤ ꯇꯧꯔꯦ","Copy":"ꯀꯣꯄꯤ","Full name":"ꯃꯤꯡ ꯄꯨꯝꯅꯃꯛ","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome ꯗ: ⋮ ꯃꯦꯅꯨ ꯍꯡꯗꯣꯛꯄꯤꯌꯨ, ꯑꯗꯨꯒ “Install app” ꯅꯠꯔꯒ “Add to Home screen” ꯅꯝꯕꯤꯌꯨ꯫","Mobile number":"ꯃꯣꯕꯤꯂꯦ ꯅꯨꯝꯕꯦꯔ","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone ꯗ: Safari ꯗ Share ꯕꯇꯣꯟ ꯅꯝꯕꯤꯌꯨ, ꯑꯗꯨꯒ “Add to Home Screen” ꯅꯝꯕꯤꯌꯨ꯫","Save":"ꯊꯝꯕꯤꯌꯨ"},
    "mr": {"Apps for every kind of shop, from our team:":"प्रत्येक प्रकारच्या दुकानासाठी ॲप्स, आमच्या टीमकडून:","Apps from our team for other kinds of shops. Send one to a friend on WhatsApp, or install it on your phone.":"इतर प्रकारच्या दुकानांसाठी आमच्या टीमचे ॲप्स. एखादे मित्राला WhatsApp वर पाठवा, किंवा तुमच्या फोनवर इन्स्टॉल करा.","Backed up to your Google Drive by itself":"तुमच्या Google Drive वर आपोआप बॅकअप","Billing, stock and GST in one place":"बिलिंग, स्टॉक आणि GST एकाच ठिकाणी","Close":"बंद करा","Copied":"कॉपी झाले","Copy":"कॉपी करा","For daily finance, chits and loans":"डेली फायनान्स, भिशी आणि कर्जांसाठी","For diagnostic labs":"डायग्नोस्टिक लॅबसाठी","For medical shops and pharmacies":"मेडिकल दुकाने आणि फार्मसीसाठी","For permit rooms and bars":"परमिट रूम आणि बारसाठी","For PGs and hostels":"PG आणि हॉस्टेलसाठी","For tiffin centres and food shops":"टिफिन सेंटर आणि खाद्यपदार्थांच्या दुकानांसाठी","Full name":"पूर्ण नाव","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome मध्ये: ⋮ मेनू उघडा, मग “Install app” किंवा “Add to Home screen” दाबा.","Install":"इन्स्टॉल करा","Install app":"ॲप इन्स्टॉल करा","Installed":"इन्स्टॉल झाले","Log in with your mobile number and PIN":"मोबाइल नंबर आणि PIN ने लॉग इन","Mobile number":"मोबाइल नंबर","My referral code: {0}":"माझा रेफरल कोड: {0}","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone वर: Safari मध्ये Share बटण दाबा, मग “Add to Home Screen” निवडा.","Open this page in Chrome first: tap ⋮, then “Open in Chrome”.":"आधी हे पेज Chrome मध्ये उघडा: ⋮ दाबा, मग “Open in Chrome”.","Our Partners":"आमचे पार्टनर ॲप्स","Save":"जतन करा","Share all apps on WhatsApp":"सर्व ॲप्स WhatsApp वर शेअर करा","Tap the link to open the app. Install it from there, no Play Store needed:":"ॲप उघडण्यासाठी लिंक दाबा. तिथूनच इन्स्टॉल करा, Play Store ची गरज नाही:","This app":"हे ॲप","Works on mobile and computer":"मोबाइल आणि कॉम्प्युटर दोन्हीवर चालते","Works without internet":"इंटरनेटशिवायही चालते","Your code goes with every link you send, so we know who invited them.":"तुम्ही पाठवलेल्या प्रत्येक लिंकसोबत तुमचा कोड जातो, त्यामुळे कोणाला बोलावले ते आम्हाला कळते.","Your data stays safe on your phone and in the cloud":"तुमचा डेटा फोनवर आणि क्लाउडमध्ये सुरक्षित राहतो","Your referral code":"तुमचा रेफरल कोड"},
    "ne": {"Apps for every kind of shop, from our team:":"हरेक किसिमको पसलका लागि एपहरू, हाम्रो टिमबाट:","Apps from our team for other kinds of shops. Send one to a friend on WhatsApp, or install it on your phone.":"अरू किसिमका पसलका लागि हाम्रो टिमका एपहरू। कुनै साथीलाई WhatsApp मा पठाउनुहोस्, वा आफ्नो फोनमा इन्स्टल गर्नुहोस्।","Backed up to your Google Drive by itself":"तपाईंको Google Drive मा आफैं ब्याकअप","Billing, stock and GST in one place":"बिलिङ, स्टक र GST एकै ठाउँमा","Close":"बन्द गर्नुहोस्","Copied":"कपी भयो","Copy":"कपी गर्नुहोस्","For daily finance, chits and loans":"दैनिक फाइनान्स, ढुकुटी र ऋणका लागि","For diagnostic labs":"डायग्नोस्टिक ल्याबका लागि","For medical shops and pharmacies":"औषधि पसल र फार्मेसीका लागि","For permit rooms and bars":"परमिट रुम र बारका लागि","For PGs and hostels":"PG र होस्टलका लागि","For tiffin centres and food shops":"टिफिन सेन्टर र खाना पसलका लागि","Full name":"पूरा नाम","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome मा: ⋮ मेनु खोल्नुहोस्, अनि “Install app” वा “Add to Home screen” थिच्नुहोस्।","Install":"इन्स्टल गर्नुहोस्","Install app":"एप इन्स्टल गर्नुहोस्","Installed":"इन्स्टल भयो","Log in with your mobile number and PIN":"मोबाइल नम्बर र PIN ले लग इन","Mobile number":"मोबाइल नम्बर","My referral code: {0}":"मेरो रेफरल कोड: {0}","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone मा: Safari मा Share बटन थिच्नुहोस्, अनि “Add to Home Screen” छान्नुहोस्।","Open this page in Chrome first: tap ⋮, then “Open in Chrome”.":"पहिले यो पेज Chrome मा खोल्नुहोस्: ⋮ थिच्नुहोस्, अनि “Open in Chrome”।","Our Partners":"हाम्रा पार्टनर एपहरू","Save":"सेभ गर्नुहोस्","Share all apps on WhatsApp":"सबै एप WhatsApp मा सेयर गर्नुहोस्","Tap the link to open the app. Install it from there, no Play Store needed:":"एप खोल्न लिंक थिच्नुहोस्। त्यहीँबाट इन्स्टल गर्नुहोस्, Play Store चाहिँदैन:","This app":"यो एप","Works on mobile and computer":"मोबाइल र कम्प्युटर दुवैमा चल्छ","Works without internet":"इन्टरनेट बिना पनि चल्छ","Your code goes with every link you send, so we know who invited them.":"तपाईंले पठाउने हरेक लिंकसँग तपाईंको कोड जान्छ, जसले गर्दा कसले बोलायो भनेर हामीलाई थाहा हुन्छ।","Your data stays safe on your phone and in the cloud":"तपाईंको डेटा फोन र क्लाउडमा सुरक्षित रहन्छ","Your referral code":"तपाईंको रेफरल कोड"},
    "or": {"Apps for every kind of shop, from our team:":"ସବୁ ପ୍ରକାର ଦୋକାନ ପାଇଁ ଆପ୍, ଆମ ଟିମ୍‌ରୁ:","Apps from our team for other kinds of shops. Send one to a friend on WhatsApp, or install it on your phone.":"ଅନ୍ୟ ପ୍ରକାରର ଦୋକାନ ପାଇଁ ଆମ ଟିମ୍‌ର ଆପ୍। ଗୋଟିଏ ସାଙ୍ଗକୁ WhatsApp ରେ ପଠାନ୍ତୁ, କିମ୍ବା ନିଜ ଫୋନ୍‌ରେ ଇନଷ୍ଟଲ୍ କରନ୍ତୁ।","Backed up to your Google Drive by itself":"ଆପଣଙ୍କ Google Drive କୁ ନିଜେ ବ୍ୟାକଅପ୍","Billing, stock and GST in one place":"ବିଲିଂ, ଷ୍ଟକ୍ ଓ GST ଗୋଟିଏ ସ୍ଥାନରେ","Close":"ବନ୍ଦ କରନ୍ତୁ","Copied":"କପି ହେଲା","Copy":"କପି କରନ୍ତୁ","For daily finance, chits and loans":"ଡେଲି ଫାଇନାନ୍ସ, ଚିଟ୍ ଓ ଲୋନ୍ ପାଇଁ","For diagnostic labs":"ଡାଇଗ୍ନୋଷ୍ଟିକ୍ ଲ୍ୟାବ୍ ପାଇଁ","For medical shops and pharmacies":"ମେଡିକାଲ୍ ଦୋକାନ ଓ ଫାର୍ମାସି ପାଇଁ","For permit rooms and bars":"ପରମିଟ୍ ରୁମ୍ ଓ ବାର୍ ପାଇଁ","For PGs and hostels":"PG ଓ ହଷ୍ଟେଲ ପାଇଁ","For tiffin centres and food shops":"ଟିଫିନ୍ ସେଣ୍ଟର ଓ ଖାଦ୍ୟ ଦୋକାନ ପାଇଁ","Full name":"ପୂରା ନାମ","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome ରେ: ⋮ ମେନୁ ଖୋଲନ୍ତୁ, ତାପରେ “Install app” କିମ୍ବା “Add to Home screen” ଦବାନ୍ତୁ।","Install":"ଇନଷ୍ଟଲ୍ କରନ୍ତୁ","Install app":"ଆପ୍ ଇନଷ୍ଟଲ୍ କରନ୍ତୁ","Installed":"ଇନଷ୍ଟଲ୍ ହେଲା","Log in with your mobile number and PIN":"ମୋବାଇଲ୍ ନମ୍ବର ଓ PIN ରେ ଲଗ୍ ଇନ୍","Mobile number":"ମୋବାଇଲ୍ ନମ୍ବର","My referral code: {0}":"ମୋ ରେଫରାଲ୍ କୋଡ୍: {0}","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone ରେ: Safari ରେ Share ବଟନ୍ ଦବାନ୍ତୁ, ତାପରେ “Add to Home Screen” ବାଛନ୍ତୁ।","Open this page in Chrome first: tap ⋮, then “Open in Chrome”.":"ପ୍ରଥମେ ଏହି ପେଜ୍ Chrome ରେ ଖୋଲନ୍ତୁ: ⋮ ଦବାନ୍ତୁ, ତାପରେ “Open in Chrome”।","Our Partners":"ଆମର ପାର୍ଟନର ଆପ୍","Save":"ସେଭ୍ କରନ୍ତୁ","Share all apps on WhatsApp":"ସବୁ ଆପ୍ WhatsApp ରେ ସେୟାର କରନ୍ତୁ","Tap the link to open the app. Install it from there, no Play Store needed:":"ଆପ୍ ଖୋଲିବାକୁ ଲିଙ୍କ ଦବାନ୍ତୁ। ସେଠାରୁ ଇନଷ୍ଟଲ୍ କରନ୍ତୁ, Play Store ଦରକାର ନାହିଁ:","This app":"ଏହି ଆପ୍","Works on mobile and computer":"ମୋବାଇଲ୍ ଓ କମ୍ପ୍ୟୁଟର ଦୁହିଁରେ ଚାଲେ","Works without internet":"ଇଣ୍ଟରନେଟ୍ ବିନା ମଧ୍ୟ ଚାଲେ","Your code goes with every link you send, so we know who invited them.":"ଆପଣ ପଠାଉଥିବା ପ୍ରତ୍ୟେକ ଲିଙ୍କ ସହ ଆପଣଙ୍କ କୋଡ୍ ଯାଏ, ଯେପରି କିଏ କାହାକୁ ଡାକିଲେ ଆମେ ଜାଣିପାରିବୁ।","Your data stays safe on your phone and in the cloud":"ଆପଣଙ୍କ ଡାଟା ଫୋନ୍ ଓ କ୍ଲାଉଡ୍‌ରେ ସୁରକ୍ଷିତ ରହେ","Your referral code":"ଆପଣଙ୍କ ରେଫରାଲ୍ କୋଡ୍"},
    "pa": {"Apps for every kind of shop, from our team:":"ਹਰ ਕਿਸਮ ਦੀ ਦੁਕਾਨ ਲਈ ਐਪਾਂ, ਸਾਡੀ ਟੀਮ ਵੱਲੋਂ:","Apps from our team for other kinds of shops. Send one to a friend on WhatsApp, or install it on your phone.":"ਹੋਰ ਕਿਸਮ ਦੀਆਂ ਦੁਕਾਨਾਂ ਲਈ ਸਾਡੀ ਟੀਮ ਦੀਆਂ ਐਪਾਂ। ਕਿਸੇ ਦੋਸਤ ਨੂੰ WhatsApp ਤੇ ਭੇਜੋ, ਜਾਂ ਆਪਣੇ ਫ਼ੋਨ ਵਿੱਚ ਇੰਸਟਾਲ ਕਰੋ।","Backed up to your Google Drive by itself":"ਤੁਹਾਡੀ Google Drive ਵਿੱਚ ਆਪਣੇ ਆਪ ਬੈਕਅੱਪ","Billing, stock and GST in one place":"ਬਿਲਿੰਗ, ਸਟਾਕ ਅਤੇ GST ਇੱਕੋ ਥਾਂ","Close":"ਬੰਦ ਕਰੋ","Copied":"ਕਾਪੀ ਹੋ ਗਿਆ","Copy":"ਕਾਪੀ ਕਰੋ","For daily finance, chits and loans":"ਡੇਲੀ ਫ਼ਾਈਨੈਂਸ, ਕਮੇਟੀਆਂ ਅਤੇ ਕਰਜ਼ਿਆਂ ਲਈ","For diagnostic labs":"ਡਾਇਗਨੌਸਟਿਕ ਲੈਬਾਂ ਲਈ","For medical shops and pharmacies":"ਮੈਡੀਕਲ ਦੁਕਾਨਾਂ ਅਤੇ ਫਾਰਮੇਸੀਆਂ ਲਈ","For permit rooms and bars":"ਪਰਮਿਟ ਰੂਮਾਂ ਅਤੇ ਬਾਰਾਂ ਲਈ","For PGs and hostels":"PG ਅਤੇ ਹੋਸਟਲਾਂ ਲਈ","For tiffin centres and food shops":"ਟਿਫ਼ਨ ਸੈਂਟਰਾਂ ਅਤੇ ਖਾਣੇ ਦੀਆਂ ਦੁਕਾਨਾਂ ਲਈ","Full name":"ਪੂਰਾ ਨਾਮ","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome ਵਿੱਚ: ⋮ ਮੀਨੂ ਖੋਲ੍ਹੋ, ਫਿਰ “Install app” ਜਾਂ “Add to Home screen” ਦਬਾਓ।","Install":"ਇੰਸਟਾਲ ਕਰੋ","Install app":"ਐਪ ਇੰਸਟਾਲ ਕਰੋ","Installed":"ਇੰਸਟਾਲ ਹੋ ਗਈ","Log in with your mobile number and PIN":"ਮੋਬਾਈਲ ਨੰਬਰ ਅਤੇ PIN ਨਾਲ ਲੌਗ ਇਨ","Mobile number":"ਮੋਬਾਈਲ ਨੰਬਰ","My referral code: {0}":"ਮੇਰਾ ਰੈਫ਼ਰਲ ਕੋਡ: {0}","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone 'ਤੇ: Safari ਵਿੱਚ Share ਬਟਨ ਦਬਾਓ, ਫਿਰ “Add to Home Screen” ਚੁਣੋ।","Open this page in Chrome first: tap ⋮, then “Open in Chrome”.":"ਪਹਿਲਾਂ ਇਹ ਪੰਨਾ Chrome ਵਿੱਚ ਖੋਲ੍ਹੋ: ⋮ ਦਬਾਓ, ਫਿਰ “Open in Chrome”।","Our Partners":"ਸਾਡੀਆਂ ਪਾਰਟਨਰ ਐਪਾਂ","Save":"ਸੇਵ ਕਰੋ","Share all apps on WhatsApp":"ਸਾਰੀਆਂ ਐਪਾਂ WhatsApp ਤੇ ਸਾਂਝੀਆਂ ਕਰੋ","Tap the link to open the app. Install it from there, no Play Store needed:":"ਐਪ ਖੋਲ੍ਹਣ ਲਈ ਲਿੰਕ ਦਬਾਓ। ਉੱਥੋਂ ਹੀ ਇੰਸਟਾਲ ਕਰੋ, Play Store ਦੀ ਲੋੜ ਨਹੀਂ:","This app":"ਇਹ ਐਪ","Works on mobile and computer":"ਮੋਬਾਈਲ ਅਤੇ ਕੰਪਿਊਟਰ ਦੋਹਾਂ ਤੇ ਚੱਲਦੀ ਹੈ","Works without internet":"ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ ਵੀ ਚੱਲਦਾ ਹੈ","Your code goes with every link you send, so we know who invited them.":"ਤੁਸੀਂ ਜੋ ਵੀ ਲਿੰਕ ਭੇਜਦੇ ਹੋ ਉਸ ਨਾਲ ਤੁਹਾਡਾ ਕੋਡ ਜਾਂਦਾ ਹੈ, ਤਾਂ ਜੋ ਸਾਨੂੰ ਪਤਾ ਲੱਗੇ ਕਿ ਕਿਸ ਨੇ ਬੁਲਾਇਆ।","Your data stays safe on your phone and in the cloud":"ਤੁਹਾਡਾ ਡਾਟਾ ਫ਼ੋਨ ਅਤੇ ਕਲਾਊਡ ਵਿੱਚ ਸੁਰੱਖਿਅਤ ਰਹਿੰਦਾ ਹੈ","Your referral code":"ਤੁਹਾਡਾ ਰੈਫ਼ਰਲ ਕੋਡ"},
    "sa": {"Apps for every kind of shop, from our team:":"सर्वप्रकारकाणाम् आपणानां कृते अनुप्रयोगाः, अस्माकं दलात्:","Apps from our team for other kinds of shops. Send one to a friend on WhatsApp, or install it on your phone.":"अन्यप्रकारकाणाम् आपणानां कृते अस्माकं दलस्य अनुप्रयोगाः। एकं मित्राय WhatsApp द्वारा प्रेषयतु, अथवा स्वदूरवाण्यां स्थापयतु।","Backed up to your Google Drive by itself":"भवतः Google Drive मध्ये स्वयम् एव प्रतिलिपिः","Billing, stock and GST in one place":"देयकं, भाण्डारं GST च एकत्र","Close":"पिधीयताम्","Copied":"प्रतिलिखितम्","Copy":"प्रतिलिख्यताम्","For daily finance, chits and loans":"दैनिक-वित्तस्य, चिट्-निधीनाम्, ऋणानां च कृते","For diagnostic labs":"निदान-प्रयोगशालानां कृते","For medical shops and pharmacies":"औषधापणानां भेषजालयानां च कृते","For permit rooms and bars":"अनुज्ञा-कक्षाणां पानगृहाणां च कृते","For PGs and hostels":"PG छात्रावासानां च कृते","For tiffin centres and food shops":"टिफिन्-केन्द्राणां भोजनापणानां च कृते","Full name":"पूर्णं नाम","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome मध्ये: ⋮ मेनू उद्घाटयतु, ततः “Install app” अथवा “Add to Home screen” स्पृशतु।","Install":"स्थापयतु","Install app":"अनुप्रयोगं स्थापयतु","Installed":"स्थापितम्","Log in with your mobile number and PIN":"दूरवाणी-सङ्ख्यया PIN द्वारा च प्रवेशः","Mobile number":"दूरवाणी-सङ्ख्या","My referral code: {0}":"मम सन्दर्भ-सङ्केतः: {0}","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone उपरि: Safari मध्ये Share-बटन् स्पृशतु, ततः “Add to Home Screen” चिनोतु।","Open this page in Chrome first: tap ⋮, then “Open in Chrome”.":"प्रथमम् इदं पृष्ठं Chrome मध्ये उद्घाटयतु: ⋮ स्पृशतु, ततः “Open in Chrome”।","Our Partners":"अस्माकं सहयोगि-अनुप्रयोगाः","Save":"रक्ष्यताम्","Share all apps on WhatsApp":"सर्वान् अनुप्रयोगान् WhatsApp द्वारा विभजतु","Tap the link to open the app. Install it from there, no Play Store needed:":"अनुप्रयोगम् उद्घाटयितुं सम्पर्कं स्पृशतु। तत्रैव स्थापयतु, Play Store न आवश्यकम्:","This app":"अयम् अनुप्रयोगः","Works on mobile and computer":"दूरवाण्यां सङ्गणके च कार्यं करोति","Works without internet":"अन्तर्जालं विना अपि चलति","Your code goes with every link you send, so we know who invited them.":"भवता प्रेषितेन प्रत्येकेन सम्पर्केण सह भवतः सङ्केतः गच्छति, येन कः आहूतः इति वयं जानीमः।","Your data stays safe on your phone and in the cloud":"भवतः दत्तांशः दूरवाण्यां मेघे च सुरक्षितः तिष्ठति","Your referral code":"भवतः सन्दर्भ-सङ्केतः"},
    "sat": {"Close":"ᱵᱚᱱᱫᱢᱮ","Copied":"ᱠᱟᱯᱤ ᱦᱚᱭᱮᱱᱟ","Copy":"ᱠᱟᱯᱤ","Full name":"ᱜᱚᱛᱮᱪ ᱧᱩᱛᱩᱢ","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome ᱨᱮ: ⋮ ᱢᱮᱱᱩ ᱡᱷᱤᱡᱢᱮ, ᱛᱟᱭᱚᱢ “Install app” ᱥᱮ “Add to Home screen” ᱴᱤᱯ ᱢᱮ᱾","Mobile number":"ᱢᱚᱵᱟᱤᱞ ᱱᱟᱢᱵᱟᱨ","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone ᱨᱮ: Safari ᱨᱮ Share ᱵᱟᱴᱚᱱ ᱴᱤᱯ ᱢᱮ, ᱛᱟᱭᱚᱢ “Add to Home Screen” ᱴᱤᱯ ᱢᱮ᱾","Save":"ᱥᱟᱸᱪᱟᱣ"},
    "sd": {"Apps for every kind of shop, from our team:":"هر قسم جي دڪان لاءِ ايپس، اسان جي ٽيم پاران:","Apps from our team for other kinds of shops. Send one to a friend on WhatsApp, or install it on your phone.":"ٻين قسمن جي دڪانن لاءِ اسان جي ٽيم جا ايپس. ڪنهن دوست کي WhatsApp تي موڪليو، يا پنهنجي فون ۾ انسٽال ڪريو.","Backed up to your Google Drive by itself":"توهان جي Google Drive ۾ پاڻمرادو بيڪ اپ","Billing, stock and GST in one place":"بلنگ، اسٽاڪ ۽ GST هڪ ئي هنڌ","Close":"بند ڪريو","Copied":"ڪاپي ٿيو","Copy":"ڪاپي ڪريو","For daily finance, chits and loans":"ڊيلي فنانس، ڪميٽي ۽ قرضن لاءِ","For diagnostic labs":"ڊائگنوسٽڪ ليبز لاءِ","For medical shops and pharmacies":"ميڊيڪل دڪانن ۽ فارميسين لاءِ","For permit rooms and bars":"پرمٽ رومز ۽ بارز لاءِ","For PGs and hostels":"PG ۽ هاسٽلن لاءِ","For tiffin centres and food shops":"ٽفن سينٽرن ۽ کاڌي جي دڪانن لاءِ","Full name":"پورو نالو","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome ۾: ⋮ مينيو کوليو، پوءِ “Install app” يا “Add to Home screen” دٻايو.","Install":"انسٽال ڪريو","Install app":"ايپ انسٽال ڪريو","Installed":"انسٽال ٿي وئي","Log in with your mobile number and PIN":"موبائل نمبر ۽ PIN سان لاگ ان","Mobile number":"موبائل نمبر","My referral code: {0}":"منهنجو ريفرل ڪوڊ: {0}","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone تي: Safari ۾ Share بٽڻ دٻايو، پوءِ “Add to Home Screen” چونڊيو.","Open this page in Chrome first: tap ⋮, then “Open in Chrome”.":"پهريان هي صفحو Chrome ۾ کوليو: ⋮ دٻايو، پوءِ “Open in Chrome”.","Our Partners":"اسان جا پارٽنر ايپس","Save":"محفوظ ڪريو","Share all apps on WhatsApp":"سڀ ايپس WhatsApp تي شيئر ڪريو","Tap the link to open the app. Install it from there, no Play Store needed:":"ايپ کولڻ لاءِ لنڪ دٻايو. اتان ئي انسٽال ڪريو، Play Store جي ضرورت ناهي:","This app":"هي ايپ","Works on mobile and computer":"موبائل ۽ ڪمپيوٽر ٻنهي تي هلي ٿي","Works without internet":"انٽرنيٽ کان سواءِ به هلي ٿو","Your code goes with every link you send, so we know who invited them.":"توهان جيڪا به لنڪ موڪليو ٿا ان سان توهان جو ڪوڊ وڃي ٿو، ته جيئن اسان کي خبر پوي ته ڪنهن سڏيو.","Your data stays safe on your phone and in the cloud":"توهان جو ڊيٽا فون ۽ ڪلائوڊ ۾ محفوظ رهي ٿو","Your referral code":"توهان جو ريفرل ڪوڊ"},
    "ta": {"Apps for every kind of shop, from our team:":"எல்லா வகைக் கடைகளுக்கும் ஆப்கள், எங்கள் குழுவிடமிருந்து:","Apps from our team for other kinds of shops. Send one to a friend on WhatsApp, or install it on your phone.":"மற்ற வகை கடைகளுக்கான எங்கள் குழுவின் ஆப்கள். ஒன்றை நண்பருக்கு WhatsApp-இல் அனுப்புங்கள், அல்லது உங்கள் போனில் இன்ஸ்டால் செய்யுங்கள்.","Backed up to your Google Drive by itself":"உங்கள் Google Drive-க்கு தானாக பேக்கப்","Billing, stock and GST in one place":"பில்லிங், ஸ்டாக், GST ஒரே இடத்தில்","Close":"மூடு","Copied":"நகலெடுக்கப்பட்டது","Copy":"நகலெடு","For daily finance, chits and loans":"தினசரி ஃபைனான்ஸ், சீட்டு, கடன்களுக்கு","For diagnostic labs":"டயக்னாஸ்டிக் லேப்களுக்கு","For medical shops and pharmacies":"மருந்துக் கடைகள், பார்மசிகளுக்கு","For permit rooms and bars":"பெர்மிட் ரூம்கள், பார்களுக்கு","For PGs and hostels":"PG, விடுதிகளுக்கு","For tiffin centres and food shops":"டிஃபன் சென்டர்கள், உணவுக் கடைகளுக்கு","Full name":"முழுப் பெயர்","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome-இல்: ⋮ மெனுவைத் திறந்து, “Install app” அல்லது “Add to Home screen” என்பதை அழுத்துங்கள்.","Install":"இன்ஸ்டால்","Install app":"ஆப்பை நிறுவு","Installed":"இன்ஸ்டால் ஆனது","Log in with your mobile number and PIN":"மொபைல் எண், PIN மூலம் லாக் இன்","Mobile number":"மொபைல் எண்","My referral code: {0}":"என் ரெஃபரல் குறியீடு: {0}","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone-இல்: Safari-யில் Share பொத்தானை அழுத்தி, “Add to Home Screen” என்பதைத் தேர்ந்தெடுங்கள்.","Open this page in Chrome first: tap ⋮, then “Open in Chrome”.":"முதலில் இந்தப் பக்கத்தை Chrome-இல் திறக்கவும்: ⋮ தொட்டு, “Open in Chrome” தேர்ந்தெடுக்கவும்.","Our Partners":"எங்கள் பார்ட்னர் ஆப்கள்","Save":"சேமி","Share all apps on WhatsApp":"எல்லா ஆப்களையும் WhatsApp-இல் பகிருங்கள்","Tap the link to open the app. Install it from there, no Play Store needed:":"ஆப்பைத் திறக்க லிங்கைத் தொடுங்கள். அங்கிருந்தே இன்ஸ்டால் செய்யுங்கள், Play Store தேவையில்லை:","This app":"இந்த ஆப்","Works on mobile and computer":"மொபைல், கம்ப்யூட்டர் இரண்டிலும் வேலை செய்யும்","Works without internet":"இணையம் இல்லாமலும் இயங்கும்","Your code goes with every link you send, so we know who invited them.":"நீங்கள் அனுப்பும் ஒவ்வொரு லிங்குடனும் உங்கள் குறியீடு செல்லும், யாரை அழைத்தீர்கள் என்று எங்களுக்குத் தெரியும்.","Your data stays safe on your phone and in the cloud":"உங்கள் தரவு உங்கள் போனிலும் கிளவுடிலும் பாதுகாப்பாக இருக்கும்","Your referral code":"உங்கள் ரெஃபரல் குறியீடு"},
    "te": {"Apps for every kind of shop, from our team:":"ప్రతి రకం షాపుకు యాప్స్, మా టీమ్ నుండి:","Apps from our team for other kinds of shops. Send one to a friend on WhatsApp, or install it on your phone.":"వేరే రకాల షాపుల కోసం మా టీమ్ యాప్స్. ఒకదాన్ని WhatsApp లో మిత్రుడికి పంపండి, లేదా మీ ఫోన్‌లో ఇన్‌స్టాల్ చేసుకోండి.","Backed up to your Google Drive by itself":"మీ Google Drive కి తనంతట అదే backup","Billing, stock and GST in one place":"బిల్లింగ్, స్టాక్, GST అన్నీ ఒకే చోట","Close":"మూసివేయి","Copied":"కాపీ అయింది","Copy":"కాపీ","For daily finance, chits and loans":"డైలీ ఫైనాన్స్, చిట్స్, లోన్ల కోసం","For diagnostic labs":"డయాగ్నస్టిక్ ల్యాబ్స్ కోసం","For medical shops and pharmacies":"మెడికల్ షాపులు, ఫార్మసీల కోసం","For permit rooms and bars":"పర్మిట్ రూమ్స్, బార్ల కోసం","For PGs and hostels":"PG, హాస్టళ్లకు","For tiffin centres and food shops":"టిఫిన్ సెంటర్లు, ఫుడ్ షాపుల కోసం","Full name":"పూర్తి పేరు","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome లో: ⋮ మెనూ తెరిచి, “Install app” లేదా “Add to Home screen” నొక్కండి.","Install":"ఇన్‌స్టాల్","Install app":"యాప్ ఇన్‌స్టాల్ చేయండి","Installed":"ఇన్‌స్టాల్ అయింది","Log in with your mobile number and PIN":"మొబైల్ నంబర్, PIN తో లాగిన్","Mobile number":"మొబైల్ నంబర్","My referral code: {0}":"నా రిఫరల్ కోడ్: {0}","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone లో: Safari లో Share బటన్ నొక్కి, “Add to Home Screen” ఎంచుకోండి.","Open this page in Chrome first: tap ⋮, then “Open in Chrome”.":"ముందు ఈ పేజీని Chrome లో తెరవండి: ⋮ నొక్కి, “Open in Chrome” ఎంచుకోండి.","Our Partners":"మా పార్ట్‌నర్ యాప్స్","Save":"సేవ్","Share all apps on WhatsApp":"అన్ని యాప్స్ WhatsApp లో షేర్ చేయండి","Tap the link to open the app. Install it from there, no Play Store needed:":"లింక్ నొక్కి యాప్ తెరవండి. అక్కడే ఇన్‌స్టాల్ చేసుకోండి, Play Store అవసరం లేదు:","This app":"ఈ యాప్","Works on mobile and computer":"మొబైల్, కంప్యూటర్ రెండింటిలో పనిచేస్తుంది","Works without internet":"ఇంటర్నెట్ లేకపోయినా పనిచేస్తుంది","Your code goes with every link you send, so we know who invited them.":"మీరు పంపే ప్రతి లింక్‌తో మీ కోడ్ వెళ్తుంది, దాంతో ఎవరిని మీరు పిలిచారో మాకు తెలుస్తుంది.","Your data stays safe on your phone and in the cloud":"మీ డేటా మీ ఫోన్‌లో, క్లౌడ్‌లో భద్రంగా ఉంటుంది","Your referral code":"మీ రిఫరల్ కోడ్"},
    "ur": {"Apps for every kind of shop, from our team:":"ہر قسم کی دکان کے لیے ایپس، ہماری ٹیم کی طرف سے:","Apps from our team for other kinds of shops. Send one to a friend on WhatsApp, or install it on your phone.":"دوسری قسم کی دکانوں کے لیے ہماری ٹیم کی ایپس۔ کسی دوست کو WhatsApp پر بھیجیں، یا اپنے فون پر انسٹال کریں۔","Backed up to your Google Drive by itself":"آپ کی Google Drive میں خود بخود بیک اپ","Billing, stock and GST in one place":"بلنگ، اسٹاک اور GST ایک جگہ","Close":"بند کریں","Copied":"کاپی ہو گیا","Copy":"کاپی کریں","For daily finance, chits and loans":"ڈیلی فنانس، کمیٹی اور قرضوں کے لیے","For diagnostic labs":"ڈائیگنوسٹک لیبز کے لیے","For medical shops and pharmacies":"میڈیکل دکانوں اور فارمیسیوں کے لیے","For permit rooms and bars":"پرمٹ رومز اور بارز کے لیے","For PGs and hostels":"PG اور ہاسٹلوں کے لیے","For tiffin centres and food shops":"ٹفن سینٹرز اور کھانے کی دکانوں کے لیے","Full name":"پورا نام","In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.":"Chrome میں: ⋮ مینو کھولیں، پھر “Install app” یا “Add to Home screen” دبائیں۔","Install":"انسٹال کریں","Install app":"ایپ انسٹال کریں","Installed":"انسٹال ہو گئی","Log in with your mobile number and PIN":"موبائل نمبر اور PIN سے لاگ اِن","Mobile number":"موبائل نمبر","My referral code: {0}":"میرا ریفرل کوڈ: {0}","On iPhone: tap the Share button in Safari, then “Add to Home Screen”.":"iPhone پر: Safari میں Share بٹن دبائیں، پھر “Add to Home Screen” منتخب کریں۔","Open this page in Chrome first: tap ⋮, then “Open in Chrome”.":"پہلے یہ صفحہ Chrome میں کھولیں: ⋮ دبائیں، پھر “Open in Chrome”۔","Our Partners":"ہمارے پارٹنر ایپس","Save":"محفوظ کریں","Share all apps on WhatsApp":"سب ایپس WhatsApp پر شیئر کریں","Tap the link to open the app. Install it from there, no Play Store needed:":"ایپ کھولنے کے لیے لنک دبائیں۔ وہیں سے انسٹال کریں، Play Store کی ضرورت نہیں:","This app":"یہ ایپ","Works on mobile and computer":"موبائل اور کمپیوٹر دونوں پر چلتی ہے","Works without internet":"انٹرنیٹ کے بغیر بھی چلتا ہے","Your code goes with every link you send, so we know who invited them.":"آپ جو بھی لنک بھیجتے ہیں اس کے ساتھ آپ کا کوڈ جاتا ہے، تاکہ ہمیں پتا چلے کہ کس نے بلایا۔","Your data stays safe on your phone and in the cloud":"آپ کا ڈیٹا فون اور کلاؤڈ میں محفوظ رہتا ہے","Your referral code":"آپ کا ریفرل کوڈ"}
  };
  (function (A) { for (var c in A) { I18N[c] = I18N[c] || {}; for (var k in A[c]) I18N[c][k] = A[c][k]; } })({"te": {"For your family at home": "ఇంట్లో మీ కుటుంబం కోసం", "Our most trusted apps": "మా అత్యంత నమ్మకమైన యాప్స్"}, "hi": {"For your family at home": "घर पर आपके परिवार के लिए", "Our most trusted apps": "हमारे सबसे भरोसेमंद ऐप्स"}, "ta": {"For your family at home": "வீட்டில் உங்கள் குடும்பத்திற்கு", "Our most trusted apps": "எங்கள் மிகவும் நம்பகமான ஆப்கள்"}, "kn": {"For your family at home": "ಮನೆಯಲ್ಲಿ ನಿಮ್ಮ ಕುಟುಂಬಕ್ಕಾಗಿ", "Our most trusted apps": "ನಮ್ಮ ಅತ್ಯಂತ ನಂಬಿಕೆಯ ಆ್ಯಪ್‌ಗಳು"}, "ml": {"For your family at home": "വീട്ടിൽ നിങ്ങളുടെ കുടുംബത്തിന്", "Our most trusted apps": "ഞങ്ങളുടെ ഏറ്റവും വിശ്വസനീയമായ ആപ്പുകൾ"}, "mr": {"For your family at home": "घरी तुमच्या कुटुंबासाठी", "Our most trusted apps": "आमचे सर्वात विश्वासार्ह ॲप्स"}, "bn": {"For your family at home": "বাড়িতে আপনার পরিবারের জন্য", "Our most trusted apps": "আমাদের সবচেয়ে বিশ্বস্ত অ্যাপ"}, "gu": {"For your family at home": "ઘરે તમારા પરિવાર માટે", "Our most trusted apps": "અમારી સૌથી વિશ્વાસપાત્ર ઍપ્સ"}, "pa": {"For your family at home": "ਘਰ ਵਿੱਚ ਤੁਹਾਡੇ ਪਰਿਵਾਰ ਲਈ", "Our most trusted apps": "ਸਾਡੀਆਂ ਸਭ ਤੋਂ ਭਰੋਸੇਮੰਦ ਐਪਾਂ"}, "or": {"For your family at home": "ଘରେ ଆପଣଙ୍କ ପରିବାର ପାଇଁ", "Our most trusted apps": "ଆମର ସବୁଠାରୁ ବିଶ୍ୱସ୍ତ ଆପ୍"}, "ur": {"For your family at home": "گھر میں آپ کے خاندان کے لیے", "Our most trusted apps": "ہماری سب سے قابلِ اعتماد ایپس"}, "as": {"For your family at home": "ঘৰত আপোনাৰ পৰিয়ালৰ বাবে", "Our most trusted apps": "আমাৰ আটাইতকৈ বিশ্বাসযোগ্য এপ"}, "ne": {"For your family at home": "घरमा तपाईंको परिवारका लागि", "Our most trusted apps": "हाम्रा सबैभन्दा भरपर्दा एपहरू"}, "kok": {"For your family at home": "घरांत तुमच्या कुटुंबा खातीर", "Our most trusted apps": "आमचे सगळ्यांत विस्वासू ॲप्स"}, "doi": {"For your family at home": "घर च तुंदे परिवार आस्तै", "Our most trusted apps": "साढ़े सारें शा भरोसेमंद ऐप्स"}, "mai": {"For your family at home": "घरमे अहाँक परिवारक लेल", "Our most trusted apps": "हमर सभसँ भरोसेमंद ऐप्स"}, "sa": {"For your family at home": "गृहे भवतः कुटुम्बस्य कृते", "Our most trusted apps": "अस्माकं विश्वसनीयतमाः अनुप्रयोगाः"}, "sd": {"For your family at home": "گهر ۾ توهان جي خاندان لاءِ", "Our most trusted apps": "اسان جا سڀ کان وڌيڪ ڀروسي جوڳا ايپس"}});   // v6.3
  (function (A) { for (var c in A) { I18N[c] = I18N[c] || {}; for (var k in A[c]) I18N[c][k] = A[c][k]; } })({   // v4.8: 📷 QR
    te: { 'Scan this QR with your phone camera to get the app': 'ఈ QR ని ఫోన్ కెమెరాతో స్కాన్ చేస్తే యాప్ వస్తుంది', 'Open app': 'యాప్ తెరవండి', 'QR code of this app': 'ఈ యాప్ QR కోడ్', 'No Play Store needed': 'Play Store అక్కర్లేదు' },
    hi: { 'Scan this QR with your phone camera to get the app': 'ऐप पाने के लिए फ़ोन कैमरे से यह QR स्कैन करें', 'Open app': 'ऐप खोलें', 'QR code of this app': 'इस ऐप का QR कोड', 'No Play Store needed': 'Play Store की ज़रूरत नहीं' },
    ta: { 'Scan this QR with your phone camera to get the app': 'ஆப்பைப் பெற இந்த QR-ஐ போன் கேமராவால் ஸ்கேன் செய்யுங்கள்', 'Open app': 'ஆப்பைத் திற', 'QR code of this app': 'இந்த ஆப்பின் QR குறியீடு', 'No Play Store needed': 'Play Store தேவையில்லை' },
    kn: { 'Scan this QR with your phone camera to get the app': 'ಆ್ಯಪ್ ಪಡೆಯಲು ಈ QR ಅನ್ನು ಫೋನ್ ಕ್ಯಾಮೆರಾದಿಂದ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ', 'Open app': 'ಆ್ಯಪ್ ತೆರೆಯಿರಿ', 'QR code of this app': 'ಈ ಆ್ಯಪ್‌ನ QR ಕೋಡ್', 'No Play Store needed': 'Play Store ಬೇಕಿಲ್ಲ' },
    ml: { 'Scan this QR with your phone camera to get the app': 'ആപ്പ് ലഭിക്കാൻ ഈ QR ഫോൺ ക്യാമറ കൊണ്ട് സ്കാൻ ചെയ്യുക', 'Open app': 'ആപ്പ് തുറക്കുക', 'QR code of this app': 'ഈ ആപ്പിന്റെ QR കോഡ്', 'No Play Store needed': 'Play Store വേണ്ട' },
    mr: { 'Scan this QR with your phone camera to get the app': 'ॲप मिळवण्यासाठी हा QR फोनच्या कॅमेऱ्याने स्कॅन करा', 'Open app': 'ॲप उघडा', 'QR code of this app': 'या ॲपचा QR कोड', 'No Play Store needed': 'Play Store ची गरज नाही' },
    bn: { 'Scan this QR with your phone camera to get the app': 'অ্যাপ পেতে ফোনের ক্যামেরা দিয়ে এই QR স্ক্যান করুন', 'Open app': 'অ্যাপ খুলুন', 'QR code of this app': 'এই অ্যাপের QR কোড', 'No Play Store needed': 'Play Store লাগবে না' },
    gu: { 'Scan this QR with your phone camera to get the app': 'ઍપ મેળવવા ફોનના કૅમેરાથી આ QR સ્કૅન કરો', 'Open app': 'ઍપ ખોલો', 'QR code of this app': 'આ ઍપનો QR કોડ', 'No Play Store needed': 'Play Store ની જરૂર નથી' },
    pa: { 'Scan this QR with your phone camera to get the app': 'ਐਪ ਲੈਣ ਲਈ ਫ਼ੋਨ ਕੈਮਰੇ ਨਾਲ ਇਹ QR ਸਕੈਨ ਕਰੋ', 'Open app': 'ਐਪ ਖੋਲ੍ਹੋ', 'QR code of this app': 'ਇਸ ਐਪ ਦਾ QR ਕੋਡ', 'No Play Store needed': 'Play Store ਦੀ ਲੋੜ ਨਹੀਂ' },
    ur: { 'Scan this QR with your phone camera to get the app': 'ایپ حاصل کرنے کے لیے فون کیمرے سے یہ QR اسکین کریں', 'Open app': 'ایپ کھولیں', 'QR code of this app': 'اس ایپ کا QR کوڈ', 'No Play Store needed': 'Play Store کی ضرورت نہیں' },
    or: { 'Scan this QR with your phone camera to get the app': 'ଆପ୍ ପାଇଁ ଫୋନ୍ କ୍ୟାମେରାରେ ଏହି QR ସ୍କାନ୍ କରନ୍ତୁ', 'Open app': 'ଆପ୍ ଖୋଲନ୍ତୁ', 'QR code of this app': 'ଏହି ଆପ୍‌ର QR କୋଡ୍', 'No Play Store needed': 'Play Store ଦରକାର ନାହିଁ' },
    as: { 'Scan this QR with your phone camera to get the app': 'এপ পাবলৈ ফোনৰ কেমেৰাৰে এই QR স্কেন কৰক', 'Open app': 'এপ খোলক', 'QR code of this app': 'এই এপৰ QR ক\'ড', 'No Play Store needed': 'Play Store নালাগে' },
    ne: { 'Scan this QR with your phone camera to get the app': 'एप पाउन फोनको क्यामेराले यो QR स्क्यान गर्नुहोस्', 'Open app': 'एप खोल्नुहोस्', 'QR code of this app': 'यो एपको QR कोड', 'No Play Store needed': 'Play Store चाहिँदैन' },
    kok: { 'Scan this QR with your phone camera to get the app': 'ॲप मेळोवपाक फोनाच्या कॅमेऱ्यान हो QR स्कॅन करात', 'Open app': 'ॲप उगडात', 'QR code of this app': 'ह्या ॲपाचो QR कोड', 'No Play Store needed': 'Play Store नाका' },
    doi: { 'Scan this QR with your phone camera to get the app': 'ऐप लैने आस्तै फोन कैमरे कन्नै एह् QR स्कैन करो', 'Open app': 'ऐप खोह्लो', 'QR code of this app': 'इस ऐप दा QR कोड', 'No Play Store needed': 'Play Store दी लोड़ नेईं' },
    mai: { 'Scan this QR with your phone camera to get the app': 'ऐप पाबाक लेल फोनक कैमरासँ ई QR स्कैन करू', 'Open app': 'ऐप खोलू', 'QR code of this app': 'एहि ऐपक QR कोड', 'No Play Store needed': 'Play Store क जरूरति नहि' },
    sa: { 'Scan this QR with your phone camera to get the app': 'एप्-प्राप्त्यर्थं दूरभाष-छायाचित्रयन्त्रेण इदं QR स्कैन् कुरुत', 'Open app': 'एप् उद्घाटयतु', 'QR code of this app': 'अस्य एप् इत्यस्य QR सङ्केतः', 'No Play Store needed': 'Play Store न आवश्यकम्' }
  });
  var RTL = { ur: 1, sd: 1, ks: 1 };
  var OWN = APP === 'hostel' || APP === 'my', PX = APP === 'hostel' ? 'hs_ptn_' : APP === 'my' ? 'my_ptn_' : window.DFP_SITE === 'pb' ? 'pb_ptn_' : 'ptn_';   // v6.2: ఒకే సైట్‌లోని యాప్‌లు ఒకదాని పేరు / నంబర్ / కోడ్ ఇంకొకటి చూడవు
  function kx(k) { return (k === 'ref' && !OWN ? 'ptn_' : PX) + k; }
  var S = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(kx(k))); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(kx(k), JSON.stringify(v)); } catch (e) { /* storage off */ } },
    del: function (k) { try { localStorage.removeItem(kx(k)); } catch (e) { /* storage off */ } }
  };
  function byId(id) { for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i]; return null; }
  // 🔄 అన్ని యాప్‌లకు ఒకే లిస్ట్: daily-finance-pro/partners.json. కొత్త యాప్ కలపాలంటే ఆ ఒక్క ఫైల్ మారిస్తే చాలు;
  // Finance Pro, Passbook, Hostel Pro, My Hostel అన్నీ తామే తెచ్చుకుంటాయి (నెట్ లేకపోతే పైన ఉన్న లిస్టే)
  var CEN = 'https://dailysfinance-star.github.io/daily-finance-pro/partners.json', LV = '';
  function svOK(s) { return typeof s === 'string' && s.length < 6000 && /^<svg viewBox="[0-9 .-]+"(?: aria-hidden="true")?>(?:<(?:path|circle|ellipse|rect|line|polyline|polygon|g)(?: [a-z-]+="[^"<>]*")*\/?>|<\/(?:path|circle|ellipse|rect|line|polyline|polygon|g)>)+<\/svg>$/i.test(s) && !/ (?:on[a-z]+|href|style)=|url\(|javascript:/i.test(s); }
  function useList(j) {
    var N = [], seen = {}; ((j && j.apps) || []).forEach(function (a) {
      if (!a || !/^[a-z0-9-]{2,20}$/.test(a.id) || seen[a.id]) return; var b = byId(a.id) || {}, p = { id: a.id, n: String(a.n || b.n || '').slice(0, 40), u: String(a.u || b.u || ''), ic: String(a.ic || b.ic || '📲').slice(0, 8), c: String(a.c || b.c || ''), who: String(a.who || b.who || '').slice(0, 90), x: a.x != null ? a.x : b.x, sv: svOK(a.sv) ? a.sv : a.sv ? '' : b.sv, w: a.w && typeof a.w === 'object' ? a.w : b.w };
      if (!p.n || !/^https:\/\/[^\s"'<>]+$/.test(p.u) || !/^#[0-9a-f]{3,8}$/i.test(p.c)) return; seen[a.id] = 1; N.push(p);
    });
    if (N.length < 2) return false; LIST.splice.apply(LIST, [0, LIST.length].concat(N)); LV = 'v' + (j.v || 1) + '.' + N.length; return true;
  }
  (function () {
    var o = S.get('cen'); if (o && o.j && +o.j.v > 1) useList(o.j);
    if (!window.fetch || (o && Date.now() - o.t < 6 * 36e5 && Date.now() >= o.t)) return;
    setTimeout(function () { fetch(CEN, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !Array.isArray(j.apps)) { if (o) S.set('cen', { t: Date.now(), j: o.j }); return; } S.set('cen', { t: Date.now(), j: j }); if (+j.v > 1 && (!o || JSON.stringify(o.j) !== JSON.stringify(j)) && useList(j)) { fillSoon(); try { window.dispatchEvent(new Event('ptnk-list')); } catch (e) { /* old browser */ } }
    }).catch(function () { /* offline */ }); }, 2500);
  })();
  // 🏨 Hostel Pro సొంత సైట్ (/hostel-pro/) ఇంకా పెట్టకపోతే పాత లింక్ (404 పేజీ కనిపించకుండా)
  (function () {
    var NEW = 'https://dailysfinance-star.github.io/hostel-pro/index.html', OLD = 'https://dailysfinance-star.github.io/daily-finance-pro/hostel.html', o = S.get('hsu');
    function hs(u) { var p = byId('hostel'); if (p && (p.u === NEW || p.u === OLD)) p.u = u; }
    if (o && o.x) hs(OLD);
    if (APP === 'hostel' || !window.fetch || (o && Date.now() - o.t < (o.x ? 36e5 : 6048e5))) return;
    setTimeout(function () { fetch(NEW.replace('index.html', 'hostel.webmanifest'), { cache: 'no-store' }).then(function (r) { if (r.ok || r.status === 404) { S.set('hsu', { t: Date.now(), x: r.ok ? 0 : 1 }); hs(r.ok ? NEW : OLD); } }).catch(function () { /* offline */ }); }, 1500);
  })();
  var lang = '';
  function L() { var c = String(lang || document.documentElement.lang || navigator.language || 'en').toLowerCase().split('-')[0]; return I18N[c] ? c : 'en'; }
  function t(k, a) { var d = I18N[L()] || {}, s = d[k] || k; return a == null ? s : s.replace('{0}', a); }
  function wh(p) { var w = p.w; return (w && (w[L()] || w.en)) || t(p.who); }
  function icon(p) { return p.sv || esc(p.ic); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clean(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12); }
  function ready(fn) { if (document.body) fn(); else document.addEventListener('DOMContentLoaded', fn); }

  /* ── the link that opened this page ── */
  try {
    var u = new URL(location.href), q = u.searchParams, c0 = clean(q.get('ref'));
    if (c0.length >= 4) { var o = S.get('ref'); if (!o || !o.c || Date.now() - (o.at || 0) > 60 * 864e5) S.set('ref', { c: c0, at: Date.now() }); }
    if (q.get('install') === '1') try { sessionStorage.setItem('ptn_inst', '1'); } catch (e) { /* private window */ }
    if (q.has('ref') || q.has('install')) { q.delete('ref'); q.delete('install'); var qs = q.toString(); history.replaceState(history.state, '', u.pathname + (qs ? '?' + qs : '') + u.hash); }
  } catch (e) { /* old browser */ }
  function okd() { S.set(IK, Date.now()); try { sessionStorage.removeItem('ptn_inst'); } catch (e) { /* ignore */ } }
  function want() { try { return sessionStorage.getItem('ptn_inst') === '1'; } catch (e) { return false; } }

  /* ── the user's own code: 3 letters of the name + the last 4 digits of the number (SUS8003), the same in all our apps ── */
  function codeOf(name, ph) {
    var d = String(ph || '').replace(/\D/g, '').slice(-4); if (d.length < 4) return '';
    var az = function (x) { return String(x || '').normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase(); };
    return (az(name) + 'XXX').slice(0, 3) + d;
  }
  function myCode() { var m = S.get('me'); return m ? codeOf(m.name, m.phone) : ''; }

  /* ── install ── */
  var BIP = null, IK = 'inst_' + (window.DFP_SITE === 'pb' ? 'passbook' : APP || 'me');
  window.addEventListener('beforeinstallprompt', function (e) { if (want()) e.preventDefault(); BIP = e; S.del(IK); chip(); });   // Chrome's own small bar stays, except after an Install link
  window.addEventListener('appinstalled', function () { BIP = null; okd(); chip(); });
  function standalone() { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } }
  function own() { return standalone() && !window.AG_FR; }   // వేరే యాప్ విండో (పైన ✕) అయితే ఇది మన యాప్ కాదు
  function installed() { return own() || (!BIP && !!S.get(IK)); }
  function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  // 📲 ఇన్‌స్టాల్ అయిన యాప్ లోపల (Android) మామూలు లింక్ Chrome "Custom Tab" (పైన X + అడ్రస్) లో తెరుచుకుంటుంది.
  // intent:// లింక్ అయితే Android ఆ వెబ్‌సైట్ యాప్ (ఇన్‌స్టాల్ అయి ఉంటే) నేరుగా తెరుస్తుంది — Chrome బార్ లేకుండా.
  // package పెట్టం (పెడితే మన యాప్ పేజీనే మారుస్తుంది); నిజమైన <a> నొక్కుడుతోనే (స్క్రిప్ట్ location కాదు).
  function isAndroid() { return (/android/i.test(navigator.userAgent||'')||(/Linux/.test(navigator.userAgent||'')&&navigator.maxTouchPoints>1&&Math.min(screen.width,screen.height)<900)); }
  function appHref(u) {
    if (!isAndroid() || !standalone()) return '';
    var m = /^https:\/\/([^#]+)/.exec(String(u || '')); if (!m) return '';
    return 'intent://' + m[1] + '#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url=' + encodeURIComponent(u) + ';end';
  }
  // 📖 మన సొంత సైట్‌లోని వేరే యాప్ (Hostel Pro): ఈ యాప్ విండోలో ఎప్పుడూ తెరవం. ఫోన్‌లో ఉంటే ఆ యాప్; లేకపోతే నేరుగా అసలు Chrome లో ఇన్‌స్టాల్ పేజీ (✕ విండోలో Chrome ఇన్‌స్టాల్ ఇవ్వదు)
  function hop(u, id) {
    try {
      if (!id || id === APP || !isAndroid()) return '';
      var x = new URL(u); if (x.origin !== location.origin) return '';
      var o = null, k = id === 'hostel' && /\/hostel-pro\//.test(x.pathname) ? 'hostel-pro' : id; try { o = JSON.parse(localStorage.getItem('app_in')); } catch (e) { /* none */ }
      if (o && o[k]) { x.searchParams.delete('install'); return 'intent://' + x.host + x.pathname + x.search + '#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url=' + encodeURIComponent(u) + ';end'; }
      x.searchParams.set('install', '1'); x.searchParams.set('in', 'c');
      return 'intent://' + x.host + x.pathname + x.search + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(x.href) + ';end';
    } catch (e) { return ''; }
  }
  function aOpen(u, cls, inner, extra, id) {   // ఇంకో యాప్ లింక్: Android యాప్ లోపల intent (యాప్ నేరుగా), మిగతా చోట్ల కొత్త ట్యాబ్
    var i = hop(u, id) || appHref(u);
    return '<a class="' + cls + '" href="' + esc(i || u) + '"' + (i ? ' data-web="' + esc(u) + '"' : ' target="_blank" rel="noopener"') + (extra || '') + '>' + inner + '</a>';
  }
  function inApp() { return /; wv\)|FBAN|FBAV|Instagram|WhatsApp|Line\//i.test(navigator.userAgent || ''); }
  // వేరే యాప్ నుంచి తెరిస్తే (Chrome Custom Tab — పైన ✕) Chrome ఇన్‌స్టాల్ ఇవ్వదు → అదే పేజీ పూర్తి Chrome లో, install=1 తో (అక్కడ ఒక్క నొక్కు)
  function chromeIntent() {
    var u = new URL(location.href); u.hash = ''; u.searchParams.set('install', '1');
    var r = S.get('ref'); if (r && r.c && !u.searchParams.has('ref')) u.searchParams.set('ref', r.c);
    return 'intent://' + u.host + u.pathname + u.search + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(location.href) + ';end';
  }
  function install() {
    if (typeof window.PTNK_INSTALL === 'function') { try { if (window.PTNK_INSTALL() !== false) return; } catch (e) { /* own popup failed — ours below */ } }
    if (BIP) {
      var p = BIP; BIP = null;
      try { p.prompt(); p.userChoice.then(function (r) { if (r && r.outcome === 'accepted') okd(); chip(); }, chip); } catch (e) { help(); }
      return;
    }
    if (isAndroid() && !want() && !inApp()) {
      var a = document.createElement('a'); a.href = chromeIntent(); a.style.display = 'none'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { if (!document.hidden) help(true); }, 1800);   // Chrome తెరుచుకోకపోతే: ⋮ → Open in Chrome
      return;
    }
    help();
  }
  function help(inTab) {
    css(); close('ptnk-help');
    var d = el('div', 'ptnk-ov ptnk-mid'); d.id = 'ptnk-help'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); dir(d);
    var how = isIOS() ? t('On iPhone: tap the Share button in Safari, then “Add to Home Screen”.') : (inTab === true || inApp()) ? t('Open this page in Chrome first: tap ⋮, then “Open in Chrome”.') : t('In Chrome: open the ⋮ menu, then “Install app” or “Add to Home screen”.');
    d.innerHTML = '<div class="ptnk-box"><b>📲 ' + esc(t('Install app')) + '</b><p>' + esc(how) + '</p><button type="button" class="ptnk-btn" data-k="x">' + esc(t('Close')) + '</button></div>';
    d.addEventListener('click', function (e) { if (e.target === d || (e.target.closest && e.target.closest('[data-k="x"]'))) d.remove(); });
    document.body.appendChild(d);
  }
  // 📲 ఎప్పుడు చూపాలి: యాప్‌గా తెరవనప్పుడు (బ్రౌజర్ / వేరే యాప్ లోపల) — ఫోన్‌లో ఎప్పుడూ; కంప్యూటర్‌లో Chrome ఇన్‌స్టాల్ ఇస్తేనే
  function chipOn() {
    if (own()) return false;
    if (BIP) return true;
    if (want()) return true;
    if (S.get(IK)) return false;
    if (!INST || (S.get('instoff') || 0) > Date.now()) return false;
    return isAndroid() || isIOS();
  }
  function chip() {
    ready(function () {
      close('ptnk-chip');
      if (!chipOn()) return;
      css();
      var d = el('div', 'ptnk-chip'); d.id = 'ptnk-chip'; dir(d);
      d.innerHTML = '<button type="button" data-k="i">📲 ' + esc(t('Install app')) + '</button><button type="button" class="x" data-k="x" aria-label="' + esc(t('Close')) + '">×</button>';
      if (INSTB) d.style.bottom = 'calc(' + INSTB + 'px + env(safe-area-inset-bottom))';
      d.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-k]'); if (!b) return; if (b.getAttribute('data-k') === 'i') install(); else { try { sessionStorage.removeItem('ptn_inst'); } catch (x) { /* ignore */ } S.set('instoff', Date.now() + 864e5); d.remove(); } });
      document.body.appendChild(d);
    });
  }

  /* ── the list ── */
  function link(p, code, inst) { var a = []; if (code) a.push('ref=' + encodeURIComponent(code)); if (inst && !p.x) a.push('install=1'); return p.u + (a.length ? '?' + a.join('&') : ''); }
  function wa(x) { return 'https://wa.me/?text=' + encodeURIComponent(x); }
  function msg(p, code) {
    var f = p.x ? ['Works on mobile and computer'] : p.id === 'pharmacy' ? ['Billing, stock and GST in one place', 'Works without internet', 'Backed up to your Google Drive by itself']
      : ['Works on mobile and computer', 'Log in with your mobile number and PIN', 'Your data stays safe on your phone and in the cloud'];
    return [p.ic + ' *' + p.n + '* — ' + wh(p)].concat(f.map(function (x) { return '✅ ' + t(x); }),
      code ? ['🎁 ' + t('My referral code: {0}', '*' + code + '*')] : [], ['👇 ' + t('Tap the link to open the app. Install it from there, no Play Store needed:'), link(p, code)]).join('\n');
  }
  function all(code) {
    return ['🤝 *' + t('Apps for every kind of shop, from our team:') + '*'].concat(LIST.map(function (p) { return '\n' + p.ic + ' *' + p.n + '* — ' + wh(p) + '\n' + link(p, code); }),
      code ? ['\n🎁 ' + t('My referral code: {0}', '*' + code + '*')] : []).join('\n');
  }
  function sheetHTML() {
    var code = myCode(), mine = LIST.filter(function (p) { return p.id === APP; }), rest = LIST.filter(function (p) { return p.id !== APP; });
    var codeBox = code
      ? '<div class="ptnk-code"><b class="h">🎁 ' + esc(t('Your referral code')) + '</b><div class="c"><b id="ptnk-code">' + esc(code) + '</b><button type="button" class="ptnk-btn" data-k="copy">' + esc(t('Copy')) + '</button></div><p class="s">' + esc(t('Your code goes with every link you send, so we know who invited them.')) + '</p></div>'
      : '<form class="ptnk-code" data-k="me"><b class="h">🎁 ' + esc(t('Your referral code')) + '</b><label class="ptnk-f"><span>' + esc(t('Full name')) + '</span><input name="n" autocomplete="name" maxlength="60" required></label><label class="ptnk-f"><span>' + esc(t('Mobile number')) + '</span><input name="p" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="10" pattern="[6-9][0-9]{9}" required></label><button class="ptnk-btn ptnk-all" type="submit">' + esc(t('Save')) + '</button></form>';
    var cards = mine.concat(rest).map(function (p) {
      var isMe = p.id === APP;
      var second = isMe ? (installed() ? '<span class="ptnk-btn ptnk-ok">✓ ' + esc(t('Installed')) + '</span>' : '<button type="button" class="ptnk-btn ptnk-in" data-k="inst">📲 ' + esc(t('Install')) + '</button>')
        : aOpen(link(p, code, true), 'ptnk-btn ptnk-in', '📲 ' + esc(t('Install')), '', p.id);
      return '<div class="ptnk-card" style="--pc:' + p.c + '" data-ptn="' + p.id + '"><span class="ptnk-ic" aria-hidden="true">' + icon(p) + '</span><div class="ptnk-t"><b>' + esc(p.n) + '</b>' + (isMe ? '<span class="ptnk-me">' + esc(t('This app')) + '</span>' : '') + '<span>' + esc(wh(p)) + '</span></div>'
        + '<div class="ptnk-b"><a class="ptnk-btn ptnk-wa" href="' + esc(wa(msg(p, code))) + '" target="_blank" rel="noopener">WhatsApp</a>' + second + '<button type="button" class="ptnk-btn ptnk-qb" data-k="qr" data-ptn="' + p.id + '">📷 QR</button></div></div>';
    }).join('');
    return '<div class="ptnk-sh" role="dialog" aria-modal="true" aria-labelledby="ptnk-h"><div class="ptnk-hd"><b id="ptnk-h">🤝 ' + esc(t('Our Partners')) + '</b><button type="button" class="ptnk-x" data-k="x" aria-label="' + esc(t('Close')) + '">×</button></div>'
      + '<p class="ptnk-sub">' + esc(t('Apps from our team for other kinds of shops. Send one to a friend on WhatsApp, or install it on your phone.')) + '</p>' + codeBox + cards
      + '<a class="ptnk-btn ptnk-all" href="' + esc(wa(all(code))) + '" target="_blank" rel="noopener">' + esc(t('Share all apps on WhatsApp')) + '</a></div>';
  }
  function open() {
    ready(function () {
      css(); close('ptnk-sheet');
      var d = el('div', 'ptnk-ov'); d.id = 'ptnk-sheet'; dir(d); d.innerHTML = sheetHTML();
      d.addEventListener('click', function (e) {
        if (e.target === d) return d.remove();
        var b = e.target.closest && e.target.closest('[data-k]'); if (!b) return;
        var k = b.getAttribute('data-k');
        if (k === 'x') d.remove();
        else if (k === 'inst') install();
        else if (k === 'qr') qrOpen(b.getAttribute('data-ptn'));
        else if (k === 'copy') { var c = myCode(), done = function () { b.textContent = t('Copied'); setTimeout(function () { b.textContent = t('Copy'); }, 1600); };
          try { navigator.clipboard.writeText(c).then(done, function () { prompt(t('Copy'), c); }); } catch (x) { prompt(t('Copy'), c); } }
      });
      d.addEventListener('submit', function (e) {
        e.preventDefault(); var f = e.target, ph = String(f.p.value || '').replace(/\D/g, '').slice(-10);
        if (!f.n.value.trim() || !/^[6-9]\d{9}$/.test(ph)) return;
        S.set('me', { name: f.n.value.trim().slice(0, 60), phone: ph }); d.innerHTML = sheetHTML(); fillSoon();
      });
      document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { d.remove(); document.removeEventListener('keydown', k); } });
      document.body.appendChild(d);
      var f0 = d.querySelector('.ptnk-x'); if (f0) f0.focus();
    });
  }

  /* ── 📷 QR code (offline, no library): byte mode, level M, versions 1–10 ── */
  function qrMx(txt, fm) {
    var b = unescape(encodeURIComponent(String(txt))), d = [], i, j;
    for (i = 0; i < b.length; i++) d.push(b.charCodeAt(i));
    var RAW = [26, 44, 70, 100, 134, 172, 196, 242, 292, 346], EC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26], NB = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
    var v = 0; while (v < 10 && (RAW[v] - EC[v] * NB[v]) * 8 < 4 + (v < 9 ? 8 : 16) + d.length * 8) v++;
    if (v >= 10) throw new Error('QR too long');
    var cap = RAW[v] - EC[v] * NB[v], bits = [];
    function put(x, n) { for (var k = n - 1; k >= 0; k--) bits.push((x >>> k) & 1); }
    put(4, 4); put(d.length, v < 9 ? 8 : 16); for (i = 0; i < d.length; i++) put(d[i], 8);
    put(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    var cw = []; for (i = 0; i < bits.length; i += 8) { var x = 0; for (j = 0; j < 8; j++) x = x << 1 | bits[i + j]; cw.push(x); }
    for (i = 0; cw.length < cap; i++) cw.push(i & 1 ? 0x11 : 0xEC);
    function mul(x, y) { var z = 0; for (var k = 7; k >= 0; k--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> k) & 1) * x; } return z; }
    var ne = EC[v], dv = [], root = 1; for (i = 0; i < ne - 1; i++) dv.push(0); dv.push(1);
    for (i = 0; i < ne; i++) { for (j = 0; j < dv.length; j++) { dv[j] = mul(dv[j], root); if (j + 1 < dv.length) dv[j] ^= dv[j + 1]; } root = mul(root, 2); }
    function rem(data) { var r = dv.map(function () { return 0; }); data.forEach(function (c) { var f = c ^ r.shift(); r.push(0); dv.forEach(function (co, k) { r[k] ^= mul(co, f); }); }); return r; }
    var nb = NB[v], nsh = nb - RAW[v] % nb, shl = Math.floor(RAW[v] / nb), blocks = [], p = 0;
    for (i = 0; i < nb; i++) { var dl = shl - ne + (i < nsh ? 0 : 1), blk = cw.slice(p, p + dl); p += dl; var e = rem(blk); if (i < nsh) blk.push(0); blocks.push(blk.concat(e)); }
    var all = []; for (i = 0; i < blocks[0].length; i++) for (j = 0; j < nb; j++) if (i !== shl - ne || j >= nsh) all.push(blocks[j][i]);
    var V = v + 1, n = 17 + 4 * V, M = [], F = [];
    for (i = 0; i < n; i++) { M.push(new Array(n).fill(false)); F.push(new Array(n).fill(false)); }
    function sf(x, y, c) { M[y][x] = c; F[y][x] = true; }
    for (i = 0; i < n; i++) { sf(6, i, i % 2 === 0); sf(i, 6, i % 2 === 0); }
    [[3, 3], [n - 4, 3], [3, n - 4]].forEach(function (c) { for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var xx = c[0] + dx, yy = c[1] + dy, di = Math.max(Math.abs(dx), Math.abs(dy)); if (xx >= 0 && xx < n && yy >= 0 && yy < n) sf(xx, yy, di !== 2 && di !== 4); } });
    var AL = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]][v];
    for (i = 0; i < AL.length; i++) for (j = 0; j < AL.length; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === AL.length - 1) || (i === AL.length - 1 && j === 0)) continue;
      for (var ay = -2; ay <= 2; ay++) for (var ax = -2; ax <= 2; ax++) sf(AL[i] + ax, AL[j] + ay, Math.max(Math.abs(ax), Math.abs(ay)) !== 1);
    }
    function fmt(mask) {
      var dd = mask, r = dd; for (var k = 0; k < 10; k++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      var bb = (dd << 10 | r) ^ 0x5412, g = function (q) { return ((bb >>> q) & 1) === 1; };
      for (k = 0; k <= 5; k++) sf(8, k, g(k));
      sf(8, 7, g(6)); sf(8, 8, g(7)); sf(7, 8, g(8));
      for (k = 9; k < 15; k++) sf(14 - k, 8, g(k));
      for (k = 0; k < 8; k++) sf(n - 1 - k, 8, g(k));
      for (k = 8; k < 15; k++) sf(8, n - 15 + k, g(k));
      sf(8, n - 8, true);
    }
    fmt(0);
    if (V >= 7) { var r7 = V; for (i = 0; i < 12; i++) r7 = (r7 << 1) ^ ((r7 >>> 11) * 0x1F25); var vb = V << 12 | r7;
      for (i = 0; i < 18; i++) { var c7 = ((vb >>> i) & 1) === 1, a7 = n - 11 + i % 3, b7 = Math.floor(i / 3); sf(a7, b7, c7); sf(b7, a7, c7); } }
    var bi = 0;
    for (var right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vt = 0; vt < n; vt++) for (j = 0; j < 2; j++) {
        var xx = right - j, y = ((right + 1) & 2) === 0 ? n - 1 - vt : vt;
        if (!F[y][xx] && bi < all.length * 8) { M[y][xx] = ((all[bi >>> 3] >>> (7 - (bi & 7))) & 1) === 1; bi++; }
      }
    }
    function mk(m, x, y) { switch (m) { case 0: return (x + y) % 2 === 0; case 1: return y % 2 === 0; case 2: return x % 3 === 0; case 3: return (x + y) % 3 === 0;
      case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; case 5: return x * y % 2 + x * y % 3 === 0; case 6: return (x * y % 2 + x * y % 3) % 2 === 0; default: return ((x + y) % 2 + x * y % 3) % 2 === 0; } }
    function flip(m) { for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (!F[y][x] && mk(m, x, y)) M[y][x] = !M[y][x]; }
    function score() {
      var s = 0, x, y, dark = 0;
      for (var pass = 0; pass < 2; pass++) for (y = 0; y < n; y++) { var run = 1; for (x = 1; x <= n; x++) {
        var a = x < n ? (pass ? M[x][y] : M[y][x]) : null, b0 = pass ? M[x - 1][y] : M[y][x - 1];
        if (a === b0) run++; else { if (run >= 5) s += run - 2; run = 1; } } }
      for (y = 0; y < n - 1; y++) for (x = 0; x < n - 1; x++) { var c = M[y][x]; if (c === M[y][x + 1] && c === M[y + 1][x] && c === M[y + 1][x + 1]) s += 3; }
      for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (M[y][x]) dark++;
      return s + 10 * Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n));
    }
    var best = 0, bs = Infinity;
    for (var m = 0; m < 8; m++) { flip(m); fmt(m); var sc = score(); if (sc < bs) { bs = sc; best = m; } flip(m); }
    if (fm != null) best = fm;
    flip(best); fmt(best);
    return M;
  }
  function qrSvgP(txt) {
    var M = qrMx(txt), n = M.length, q = 4, pth = '';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (M[y][x]) pth += 'M' + (x + q) + ' ' + (y + q) + 'h1v1h-1z';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n + 2 * q) + ' ' + (n + 2 * q) + '" shape-rendering="crispEdges" role="img"><rect width="100%" height="100%" fill="#fff"/><path d="' + pth + '" fill="#000"/></svg>';
  }

  // 📷 యాప్ నొక్కితే: పెద్ద QR + "యాప్ తెరవండి" + WhatsApp (RailOne లాగా)
  function selfUrl() { try { var q = new URLSearchParams(location.search), a = q.get('app'); return location.origin + location.pathname + (a ? '?app=' + encodeURIComponent(a) : ''); } catch (e) { return location.href.split('#')[0]; } }
  function qrInfo(id) {
    var p = null; for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) p = LIST[i];
    var isMe = !id || id === APP || !p, code = myCode();
    if (isMe) {
      var ti = document.querySelector('meta[name="application-name"]'), base = selfUrl();
      var qn = me && me.getAttribute('data-qr-name'), qi = me && me.getAttribute('data-qr-icon');
      p = { id: APP || 'me', n: qn || (p && p.n) || (ti && ti.content) || document.title || '', ic: qi || (p && p.ic) || '📲', c: (p && p.c) || accent(), who: qn ? '' : ((p && p.who) || ''), u: base.split('?')[0] };
      var a = []; if (base.indexOf('?') > 0) a.push(base.split('?')[1]); if (code) a.push('ref=' + encodeURIComponent(code)); a.push('install=1');
      return { p: p, me: true, u: p.u + '?' + a.join('&'), share: p.u + (a.length > 1 ? '?' + a.slice(0, -1).join('&') : '') };
    }
    return { p: p, me: false, u: link(p, code, true), share: link(p, code) };
  }
  function qrOpen(id) {
    ready(function () {
      css(); close('ptnk-qr');
      var o = qrInfo(id), p = o.p, svg = '';
      try { svg = qrSvgP(o.u); } catch (e) { svg = ''; }
      var go = o.me ? (installed() ? '<span class="ptnk-btn ptnk-ok">✓ ' + esc(t('Installed')) + '</span>' : '<button type="button" class="ptnk-btn ptnk-in" data-k="inst">📲 ' + esc(t('Install app')) + '</button>')
        : aOpen(o.u, 'ptnk-btn ptnk-in', '📲 ' + esc(t(hop(o.u, p.id) ? 'Install app' : 'Open app')), '', p.id);
      var waTxt = o.me ? (p.ic + ' *' + p.n + '*' + (p.who ? ' — ' + wh(p) : '') + '\n👇 ' + t('Tap the link to open the app. Install it from there, no Play Store needed:') + '\n' + o.share) : msg(p, myCode());
      var d = el('div', 'ptnk-ov ptnk-mid'); d.id = 'ptnk-qr'; dir(d);
      d.innerHTML = '<div class="ptnk-box ptnk-qrb" role="dialog" aria-modal="true" aria-labelledby="ptnk-qh" style="--pc:' + esc(p.c) + '">'
        + '<div class="ptnk-hd"><span class="ptnk-ic" aria-hidden="true">' + icon(p) + '</span><div class="ptnk-t"><b id="ptnk-qh" dir="ltr">' + esc(p.n) + '</b>' + (p.who ? '<span>' + esc(wh(p)) + '</span>' : '') + '</div><button type="button" class="ptnk-x" data-k="x" aria-label="' + esc(t('Close')) + '">×</button></div>'
        + (svg ? '<div class="ptnk-qri" aria-label="' + esc(t('QR code of this app')) + '">' + svg + '</div><p class="ptnk-qrs">📷 ' + esc(t('Scan this QR with your phone camera to get the app')) + '</p>' : '')
        + go + '<a class="ptnk-btn ptnk-wa" href="' + esc(wa(waTxt)) + '" target="_blank" rel="noopener">WhatsApp</a>'
        + '<small class="ptnk-qrn">✅ ' + esc(t('No Play Store needed')) + '</small></div>';
      d.addEventListener('click', function (e) {
        if (e.target === d) return d.remove();
        var b = e.target.closest && e.target.closest('[data-k]'); if (!b) return;
        var k = b.getAttribute('data-k'); if (k === 'x') d.remove(); else if (k === 'inst') install();
      });
      document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { d.remove(); document.removeEventListener('keydown', k); } });
      document.body.appendChild(d);
      var f0 = d.querySelector('.ptnk-x'); if (f0) f0.focus();
    });
  }

  /* ── small helpers and the look (all names start with ptnk-, so the app's own styles are not touched) ── */
  function el(tag, cls) { var e = document.createElement(tag); e.className = cls; return e; }
  function close(id) { var e = document.getElementById(id); if (e) e.remove(); }
  function dir(e) { e.setAttribute('dir', RTL[L()] ? 'rtl' : 'ltr'); e.setAttribute('lang', L()); }
  // "Our Partners" section: all apps in one grid (no scroll / no arrows), each one tap away
  function stripHTML(showAll) {
    var code = myCode(), L = LIST.filter(function (p) { return showAll || p.id !== APP; });
    return '<div class="ptnk-st-h">🤝 ' + esc(t('Our Partners')) + '<small>⭐ ' + esc(t('Our most trusted apps')) + '</small></div><div class="ptnk-st-g' + (L.length > 4 ? ' m' : '') + '">' + L.map(function (p) {
      var isMe = p.id === APP;
      var inner = '<span class="ptnk-st-i" aria-hidden="true">' + icon(p) + '</span><b dir="ltr">' + esc(p.n) + '</b><small>' + esc(isMe ? t('This app') : wh(p)) + '</small>';
      return isMe ? '<a class="ptnk-st-a" style="--pc:' + p.c + '" data-ptn="' + p.id + '" href="#" data-k="qr">' + inner + '</a>'
        : aOpen(link(p, code), 'ptnk-st-a', inner, ' style="--pc:' + p.c + '" data-ptn="' + p.id + '" data-k="qr"');
    }).join('') + '</div><p class="ptnk-st-s">' + esc(t('Apps for every kind of shop, from our team:').replace(/\s*[:：]\s*$/, '')) + '</p>'
      + (showAll || QRME === '0' ? '' : '<button type="button" class="ptnk-st-q" data-k="qrme">📷 ' + esc(t('QR code of this app')) + '</button>');
  }
  function strip(el, showAll) {
    if (!el || !el.nodeType) return; css();
    if (showAll == null) showAll = el.getAttribute('data-ptnk-strip') === 'all';
    el.classList.add('ptnk-st'); dir(el); el.setAttribute('data-on', L() + (myCode() || '-') + (appHref('https://x/') ? 'a' : '') + LV); el.innerHTML = stripHTML(showAll);
    if (!el._ptnk) { el._ptnk = 1; el.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-k]'); if (!a || !el.contains(a)) return;
      var k = a.getAttribute('data-k'); if (k === 'qr' || k === 'qrme' || k === 'me') { e.preventDefault(); qrOpen(k === 'qrme' ? APP : a.getAttribute('data-ptn')); }
    }); }
  }
  function fill() {   // every [data-ptnk-strip] on the page (new ones too, language / code changes)
    var want = L() + (myCode() || '-') + (appHref('https://x/') ? 'a' : '') + LV, q = document.querySelectorAll('[data-ptnk-strip]');
    for (var i = 0; i < q.length; i++) if (q[i].getAttribute('data-on') !== want) strip(q[i]);
  }
  var fillQ = 0;
  function fillSoon() { if (fillQ) return; fillQ = 1; (window.requestAnimationFrame || setTimeout)(function () { fillQ = 0; fill(); }); }
  function accent() { var c = me && me.getAttribute('data-color'); if (c) return c; var m = document.querySelector('meta[name="theme-color"]'); return (m && m.content) || '#0e7490'; }
  var styled = false;
  function css() {
    if (styled) return; styled = true;
    var s = document.createElement('style'); s.id = 'ptnk-css';
    s.textContent = ':root{--ptnk:' + accent() + '}'
      + '.ptnk-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(15,18,25,.55);display:flex;align-items:flex-end;justify-content:center;font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",sans-serif;color:#1c2533;text-align:start}'
      + '.ptnk-ov *{box-sizing:border-box}.ptnk-mid{align-items:center;padding:20px}'
      + '.ptnk-sh{background:#fff;width:min(560px,100%);max-height:92vh;overflow:auto;border-radius:22px 22px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgba(0,0,0,.25)}'
      + '@media (min-width:700px){.ptnk-ov{align-items:center}.ptnk-sh{border-radius:22px}}'
      + '.ptnk-hd{display:flex;align-items:center;gap:8px}.ptnk-hd b{font-size:20px;flex:1}'
      + '.ptnk-x{border:0;background:#eef1f6;color:#1c2533;border-radius:50%;width:42px;height:42px;font-size:24px;line-height:1;cursor:pointer}'
      + '.ptnk-sub{margin:4px 0 12px;color:#5b6472;font-size:13.5px}'
      + '.ptnk-code{display:block;border:1px solid #e3e7ee;border-radius:14px;padding:12px;margin:0 0 12px}.ptnk-code .h{display:block}'
      + '.ptnk-code .c{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px}.ptnk-code .s{margin:8px 0 0;color:#5b6472;font-size:12.5px}'
      + '.ptnk-code .c b{font:800 24px/1.2 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.08em;padding:5px 12px;border:2px dashed var(--ptnk);border-radius:12px}'
      + '.ptnk-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:46px;padding:8px 14px;border-radius:12px;border:1px solid #d5dbe5;background:#fff;color:#1c2533;font:inherit;font-weight:800;text-decoration:none;cursor:pointer}'
      + '.ptnk-card{display:grid;grid-template-columns:auto 1fr;gap:10px 12px;align-items:center;border:1px solid #e3e7ee;border-inline-start:5px solid var(--pc);border-radius:14px;padding:12px;margin:0 0 10px}'
      + '.ptnk-ic{width:48px;height:48px;border-radius:14px;display:grid;place-items:center;font-size:25px;font-weight:800;color:#fff;background:var(--pc)}'
      + '.ptnk-t{display:flex;flex-direction:column;gap:2px;min-width:0}.ptnk-t b{font-size:16.5px}.ptnk-t span{color:#5b6472;font-size:13.5px}'
      + '.ptnk-t .ptnk-me{align-self:flex-start;font-size:11.5px;font-weight:800;padding:1px 9px;border-radius:999px;background:#eef1f6;color:#1c2533}'
      + '.ptnk-b{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr auto;gap:8px}'
      + '.ptnk-wa{background:#128C7E;border-color:#128C7E;color:#fff}.ptnk-in{background:var(--pc);border-color:var(--pc);color:#fff}.ptnk-ok{color:#15803d;border-style:dashed;cursor:default}'
      + '.ptnk-all{width:100%;margin-top:4px}'
      + '#ptnk-qr{z-index:2147483001}.ptnk-qrb{gap:12px;max-height:94vh;overflow:auto}.ptnk-qrb .ptnk-hd{gap:12px}.ptnk-qrb .ptnk-t b{font-size:19px}'
      + '.ptnk-qri{align-self:center;width:min(260px,72vw);aspect-ratio:1;padding:6px;border:3px solid var(--pc);border-radius:16px;background:#fff}.ptnk-qri svg{display:block;width:100%;height:100%}'
      + '.ptnk-qrs{text-align:center;font-weight:700;color:#1c2533}.ptnk-qrb .ptnk-btn{width:100%;font-size:16.5px;min-height:50px}.ptnk-qrn{text-align:center;color:#15803d;font-weight:700}'
      + '.ptnk-st-q{margin:10px auto 0;display:inline-flex;align-items:center;gap:6px;min-height:42px;padding:6px 16px;border-radius:999px;border:2px solid var(--ptnk);background:transparent;color:var(--ptnk);font:inherit;font-weight:800;cursor:pointer}'
      + '.ptnk-f{display:flex;flex-direction:column;gap:4px;margin-top:8px;font-size:13px;color:#5b6472}.ptnk-f input{min-height:46px;border:1px solid #d5dbe5;border-radius:10px;padding:8px 12px;font:16px system-ui,sans-serif;color:#1c2533}'
      + '.ptnk-box{background:#fff;border-radius:22px;padding:22px 20px;width:min(400px,100%);display:flex;flex-direction:column;gap:10px;box-shadow:0 22px 48px rgba(0,0,0,.3)}.ptnk-box b{font-size:19px}.ptnk-box p{margin:0;line-height:1.5}'
      + '.ptnk-chip{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(18px + env(safe-area-inset-bottom));z-index:2147482999;display:flex;align-items:center;background:var(--ptnk);color:#fff;border-radius:999px;box-shadow:0 8px 24px rgba(0,0,0,.28);font:800 16px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:2px 4px 2px 14px;animation:ptnkp 1.4s ease-in-out 4;max-width:calc(100vw - 24px)}'
      + '.ptnk-chip button{border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;min-height:48px}.ptnk-chip .x{width:44px;font-size:22px;opacity:.85}'
      + '@keyframes ptnkp{50%{transform:translateX(-50%) scale(1.04)}}@media (prefers-reduced-motion:reduce){.ptnk-chip{animation:none}}'
      + '.ptnk-st{display:block;margin:14px 0 6px;padding:14px 8px 10px;border-top:1px solid rgba(127,127,127,.25);border-bottom:1px solid rgba(127,127,127,.25);text-align:center;font-size:15px;line-height:1.35;color:inherit}'
      + '.ptnk-st *{box-sizing:border-box}.ptnk-st-h{font-size:21px;font-weight:800;color:var(--ptnk);margin:0 0 12px}'
      + '.ptnk-st-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(74px,1fr));gap:12px 6px;align-items:start}'
      + '@media (max-width:599px){.ptnk-st-g.m{display:flex;flex-wrap:wrap;justify-content:center}.ptnk-st-g.m .ptnk-st-a{width:calc(33.33% - 6px);box-sizing:border-box}}'
      + '.ptnk-st-a{display:flex;flex-direction:column;align-items:center;gap:6px;padding:4px 2px;border-radius:14px;color:inherit;text-decoration:none;min-width:0;-webkit-tap-highlight-color:transparent}'
      + '.ptnk-st-a:active{background:rgba(0,0,0,.06)}'
      + '.ptnk-st-i{width:60px;height:60px;border-radius:50%;display:grid;place-items:center;font-size:28px;font-weight:800;color:#fff;background:var(--pc);border:3px solid #fff;box-shadow:0 0 0 3px var(--pc),0 6px 14px rgba(0,0,0,.18)}'
      + '.ptnk-st-a b{font-size:13.5px;line-height:1.2;font-weight:800;overflow-wrap:anywhere}.ptnk-st-a small{font-size:11px;line-height:1.25;opacity:.7;overflow-wrap:anywhere}'
      + '.ptnk-qrb .ptnk-t{flex:1;min-width:0}.ptnk-st-h small{display:block;font-size:13.5px;font-weight:700;opacity:.85;margin-top:2px}.ptnk-st-i svg{width:39px;height:39px;display:block}.ptnk-ic svg{width:33px;height:33px;display:block}'
      + '.ptnk-st-s{margin:12px 0 0;opacity:.7;font-size:13.5px}'
      + '@media (max-width:360px){.ptnk-st-a small{display:none}}'
      + '.ptnk-fab{position:fixed;inset-inline-end:14px;bottom:calc(86px + env(safe-area-inset-bottom));z-index:2147482998;width:52px;height:52px;border-radius:50%;border:0;background:var(--ptnk);color:#fff;font-size:24px;box-shadow:0 6px 18px rgba(0,0,0,.25);cursor:pointer}';
    document.head.appendChild(s);
  }

  window.Partners = {
    open: open, install: install, installButton: chip, qr: qrOpen, qrSvg: qrSvgP, myCode: myCode, list: LIST, icon: icon, strip: strip,
    setUser: function (u) { if (u && u.phone) S.set('me', { name: String(u.name || '').slice(0, 60), phone: String(u.phone).replace(/\D/g, '').slice(-10) }); fillSoon(); },
    refIn: function () { var o = S.get('ref'); return o && o.c && o.c !== myCode() ? o.c : ''; },
    refDone: function () { S.del('ref'); },
    lang: function (c) { lang = String(c || ''); fillSoon(); }
  };
  ready(function () {
    if (want()) chip(); else if (INST) setTimeout(chip, 1200);
    fill();
    try { new MutationObserver(function () { if (document.querySelector('[data-ptnk-strip]:not([data-on])')) fillSoon(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* old browser */ }
    if (FAB) { css(); var f = el('button', 'ptnk-fab'); f.type = 'button'; f.textContent = '🤝'; f.setAttribute('aria-label', t('Our Partners')); f.onclick = open; document.body.appendChild(f); }
  });
})();
