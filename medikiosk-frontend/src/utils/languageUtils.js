/**
 * languageUtils.js - Multilingual dictionary and lookup helpers.
 * Interface strings in English, Hindi and Punjabi.
 * Add a language: add its code to LANGUAGES (constants.js) and a column here.
 * Missing keys fall back to English, so you can translate gradually.
 */

// Compact helper to build a 3-language entry { en, hi, pa }
const tr = (en, hi, pa) => ({ en, hi, pa });

// Key-value dictionary consumed by `t(key)` in LanguageContext
export const translations = {
  // ---- Shared buttons & labels ----
  'common.next': tr('Next', 'अगला', 'ਅੱਗੇ'),
  'common.back': tr('Back', 'पीछे', 'ਪਿੱਛੇ'),
  'common.continue': tr('Continue', 'जारी रखें', 'ਜਾਰੀ ਰੱਖੋ'),
  'common.skip': tr('Skip for now', 'अभी छोड़ें', 'ਹੁਣੇ ਛੱਡੋ'),
  'common.listen': tr('Listen', 'सुनें', 'ਸੁਣੋ'),
  'common.logout': tr('Log out', 'लॉग आउट', 'ਲੌਗ ਆਊਟ'),
  'common.emergency': tr('In an emergency call 112', 'आपातकाल में 112 पर कॉल करें', 'ਐਮਰਜੈਂਸੀ ਵਿੱਚ 112 ਤੇ ਕਾਲ ਕਰੋ'),

  // ---- Patient sidebar navigation ----
  'nav.dashboard': tr('Home', 'होम', 'ਹੋਮ'),
  'nav.intake': tr('Tell us your problem', 'अपनी तकलीफ़ बताएँ', 'ਆਪਣੀ ਤਕਲੀਫ਼ ਦੱਸੋ'),
  'nav.documents': tr('My documents', 'मेरे दस्तावेज़', 'ਮੇਰੇ ਦਸਤਾਵੇਜ਼'),
  'nav.summary': tr('My summary', 'मेरा सारांश', 'ਮੇਰਾ ਸਾਰ'),
  'nav.history': tr('Past visits', 'पिछली विज़िट', 'ਪਿਛਲੀਆਂ ਵਿਜ਼ਿਟਾਂ'),
  'nav.profile': tr('My profile', 'मेरी प्रोफ़ाइल', 'ਮੇਰੀ ਪ੍ਰੋਫਾਈਲ'),

  // ---- Language selection screen ----
  'lang.title': tr('Choose your language', 'अपनी भाषा चुनें', 'ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ'),
  'lang.sub': tr('We will speak and show everything in this language.', 'हम इसी भाषा में बोलेंगे और दिखाएँगे।', 'ਅਸੀਂ ਇਸੇ ਭਾਸ਼ਾ ਵਿੱਚ ਬੋਲਾਂਗੇ ਅਤੇ ਦਿਖਾਵਾਂਗੇ।'),

  // ---- Consent screen ----
  'consent.title': tr('Your permission', 'आपकी अनुमति', 'ਤੁਹਾਡੀ ਇਜਾਜ਼ਤ'),
  'consent.sub': tr('Choose what you are happy to share. You can change this at any time.', 'चुनें कि आप क्या साझा करना चाहते हैं। आप इसे कभी भी बदल सकते हैं।', 'ਚੁਣੋ ਕਿ ਤੁਸੀਂ ਕੀ ਸਾਂਝਾ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ। ਤੁਸੀਂ ਇਸਨੂੰ ਕਦੇ ਵੀ ਬਦਲ ਸਕਦੇ ਹੋ।'),
  'consent.terms': tr('I agree to the terms and the privacy notice', 'मैं नियम और गोपनीयता सूचना से सहमत हूँ', 'ਮੈਂ ਨਿਯਮਾਂ ਅਤੇ ਗੋਪਨੀਯਤਾ ਨੋਟਿਸ ਨਾਲ ਸਹਿਮਤ ਹਾਂ'),
  'consent.termsHelp': tr('Required. Your data is handled under the Digital Personal Data Protection Act 2023.', 'ज़रूरी। आपका डेटा डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम 2023 के तहत संभाला जाता है।', 'ਲੋੜੀਂਦਾ। ਤੁਹਾਡਾ ਡੇਟਾ ਡਿਜੀਟਲ ਨਿੱਜੀ ਡੇਟਾ ਸੁਰੱਖਿਆ ਐਕਟ 2023 ਅਧੀਨ ਸੰਭਾਲਿਆ ਜਾਂਦਾ ਹੈ।'),
  'consent.voice': tr('Turn my voice into text', 'मेरी आवाज़ को लिखित रूप में बदलें', 'ਮੇਰੀ ਆਵਾਜ਼ ਨੂੰ ਲਿਖਤ ਵਿੱਚ ਬਦਲੋ'),
  'consent.voiceHelp': tr('Optional. Without this you can still tap your answers.', 'वैकल्पिक। इसके बिना भी आप विकल्प चुनकर जवाब दे सकते हैं।', 'ਵਿਕਲਪਿਕ। ਇਸ ਤੋਂ ਬਿਨਾਂ ਵੀ ਤੁਸੀਂ ਵਿਕਲਪ ਚੁਣ ਕੇ ਜਵਾਬ ਦੇ ਸਕਦੇ ਹੋ।'),
  'consent.docs': tr('Read my medical documents', 'मेरे मेडिकल दस्तावेज़ पढ़ें', 'ਮੇਰੇ ਮੈਡੀਕਲ ਦਸਤਾਵੇਜ਼ ਪੜ੍ਹੋ'),
  'consent.docsHelp': tr('Optional. Needed only if you upload old prescriptions or reports.', 'वैकल्पिक। केवल तब चाहिए जब आप पुराने पर्चे या रिपोर्ट अपलोड करें।', 'ਵਿਕਲਪਿਕ। ਸਿਰਫ਼ ਤਾਂ ਚਾਹੀਦਾ ਹੈ ਜੇ ਤੁਸੀਂ ਪੁਰਾਣੇ ਪਰਚੇ ਜਾਂ ਰਿਪੋਰਟਾਂ ਅੱਪਲੋਡ ਕਰੋ।'),
  'consent.share': tr('Share my summary with the hospital and my ABHA record', 'मेरा सारांश अस्पताल और मेरे ABHA रिकॉर्ड के साथ साझा करें', 'ਮੇਰਾ ਸਾਰ ਹਸਪਤਾਲ ਅਤੇ ਮੇਰੇ ABHA ਰਿਕਾਰਡ ਨਾਲ ਸਾਂਝਾ ਕਰੋ'),
  'consent.shareHelp': tr('Needed to send your summary to the doctor.', 'सारांश डॉक्टर को भेजने के लिए ज़रूरी।', 'ਸਾਰ ਡਾਕਟਰ ਨੂੰ ਭੇਜਣ ਲਈ ਲੋੜੀਂਦਾ।'),
  'consent.agree': tr('Agree and continue', 'सहमत हैं, आगे बढ़ें', 'ਸਹਿਮਤ ਹਾਂ, ਅੱਗੇ ਵਧੋ'),
  'consent.readAloud': tr('Hear this in my language', 'इसे अपनी भाषा में सुनें', 'ਇਸਨੂੰ ਆਪਣੀ ਭਾਸ਼ਾ ਵਿੱਚ ਸੁਣੋ'),
  'consent.audio': tr('You are choosing what to share. You must agree to the terms. Voice, documents and sharing with your doctor are your choice. You can change them any time from your profile.', 'आप चुन रहे हैं कि क्या साझा करना है। नियमों से सहमत होना ज़रूरी है। आवाज़, दस्तावेज़ और डॉक्टर के साथ साझा करना आपकी पसंद है। आप इन्हें अपनी प्रोफ़ाइल से कभी भी बदल सकते हैं।', 'ਤੁਸੀਂ ਚੁਣ ਰਹੇ ਹੋ ਕਿ ਕੀ ਸਾਂਝਾ ਕਰਨਾ ਹੈ। ਨਿਯਮਾਂ ਨਾਲ ਸਹਿਮਤ ਹੋਣਾ ਜ਼ਰੂਰੀ ਹੈ। ਆਵਾਜ਼, ਦਸਤਾਵੇਜ਼ ਅਤੇ ਡਾਕਟਰ ਨਾਲ ਸਾਂਝਾ ਕਰਨਾ ਤੁਹਾਡੀ ਪਸੰਦ ਹੈ। ਤੁਸੀਂ ਇਹਨਾਂ ਨੂੰ ਆਪਣੀ ਪ੍ਰੋਫਾਈਲ ਤੋਂ ਕਦੇ ਵੀ ਬਦਲ ਸਕਦੇ ਹੋ।'),

  // ---- Patient dashboard & progress tracker ----
  'dash.hello': tr('Hello', 'नमस्ते', 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ'),
  'dash.sub': tr('Finish these steps before you see the doctor.', 'डॉक्टर से मिलने से पहले ये चरण पूरे करें।', 'ਡਾਕਟਰ ਨੂੰ ਮਿਲਣ ਤੋਂ ਪਹਿਲਾਂ ਇਹ ਕਦਮ ਪੂਰੇ ਕਰੋ।'),
  'dash.start': tr('Tell us what is wrong', 'बताएँ क्या तकलीफ़ है', 'ਦੱਸੋ ਕੀ ਤਕਲੀਫ਼ ਹੈ'),
  'dash.startHelp': tr('Speak or tap. Takes about 5 minutes.', 'बोलें या चुनें। लगभग 5 मिनट लगते हैं।', 'ਬੋਲੋ ਜਾਂ ਚੁਣੋ। ਲਗਭਗ 5 ਮਿੰਟ ਲੱਗਦੇ ਹਨ।'),
  'dash.upload': tr('Add old reports', 'पुरानी रिपोर्ट जोड़ें', 'ਪੁਰਾਣੀਆਂ ਰਿਪੋਰਟਾਂ ਜੋੜੋ'),
  'dash.uploadHelp': tr('Prescriptions, lab tests, discharge papers.', 'पर्चे, जाँच रिपोर्ट, डिस्चार्ज पेपर।', 'ਪਰਚੇ, ਜਾਂਚ ਰਿਪੋਰਟਾਂ, ਡਿਸਚਾਰਜ ਪੇਪਰ।'),
  'dash.history': tr('See past visits', 'पिछली विज़िट देखें', 'ਪਿਛਲੀਆਂ ਵਿਜ਼ਿਟਾਂ ਵੇਖੋ'),
  'dash.historyHelp': tr('Your earlier consultations and papers.', 'आपकी पिछली सलाह और कागज़ात।', 'ਤੁਹਾਡੀ ਪਿਛਲੀ ਸਲਾਹ ਅਤੇ ਕਾਗਜ਼ਾਤ।'),
  'step.interview': tr('Your answers', 'आपके उत्तर', 'ਤੁਹਾਡੇ ਜਵਾਬ'),
  'step.documents': tr('Reports', 'रिपोर्ट', 'ਰਿਪੋਰਟਾਂ'),
  'step.summary': tr('Check summary', 'सारांश जाँचें', 'ਸਾਰ ਜਾਂਚੋ'),
  'step.sent': tr('Sent to doctor', 'डॉक्टर को भेजा', 'ਡਾਕਟਰ ਨੂੰ ਭੇਜਿਆ'),

  // ---- Symptom intake interview ----
  'intake.title': tr('Tell us what is wrong', 'बताएँ क्या तकलीफ़ है', 'ਦੱਸੋ ਕੀ ਤਕਲੀਫ਼ ਹੈ'),
  'intake.startHelp': tr('We will ask a few simple questions. Answer by speaking or by tapping.', 'हम कुछ आसान सवाल पूछेंगे। बोलकर या चुनकर जवाब दें।', 'ਅਸੀਂ ਕੁਝ ਸੌਖੇ ਸਵਾਲ ਪੁੱਛਾਂਗੇ। ਬੋਲ ਕੇ ਜਾਂ ਚੁਣ ਕੇ ਜਵਾਬ ਦਿਓ।'),
  'intake.begin': tr('Start questions', 'सवाल शुरू करें', 'ਸਵਾਲ ਸ਼ੁਰੂ ਕਰੋ'),
  'intake.resume': tr('Continue where I stopped', 'जहाँ रुका था वहीं से जारी रखें', 'ਜਿੱਥੇ ਰੁਕਿਆ ਸੀ ਉੱਥੋਂ ਜਾਰੀ ਰੱਖੋ'),
  'intake.restart': tr('Start again', 'फिर से शुरू करें', 'ਦੁਬਾਰਾ ਸ਼ੁਰੂ ਕਰੋ'),
  'intake.ayush': tr('Also ask Ayurvedic questions (body type, appetite, bowels, sleep)', 'आयुर्वेदिक सवाल भी पूछें (प्रकृति, भूख, मल, नींद)', 'ਆਯੁਰਵੈਦਿਕ ਸਵਾਲ ਵੀ ਪੁੱਛੋ (ਪ੍ਰਕਿਰਤੀ, ਭੁੱਖ, ਮਲ, ਨੀਂਦ)'),
  'intake.speak': tr('Tap the microphone and speak', 'माइक दबाएँ और बोलें', 'ਮਾਈਕ ਦਬਾਓ ਅਤੇ ਬੋਲੋ'),
  'intake.type': tr('Type your answer here', 'अपना उत्तर यहाँ लिखें', 'ਆਪਣਾ ਜਵਾਬ ਇੱਥੇ ਲਿਖੋ'),
  'intake.noMatch': tr('We could not match that. Please tap an option.', 'हम समझ नहीं पाए। कृपया एक विकल्प चुनें।', 'ਅਸੀਂ ਸਮਝ ਨਹੀਂ ਸਕੇ। ਕਿਰਪਾ ਕਰਕੇ ਇੱਕ ਵਿਕਲਪ ਚੁਣੋ।'),
  'intake.heard': tr('We heard', 'हमने सुना', 'ਅਸੀਂ ਸੁਣਿਆ'),
  'intake.readAloud': tr('Read questions aloud', 'सवाल बोलकर सुनाएँ', 'ਸਵਾਲ ਬੋਲ ਕੇ ਸੁਣਾਓ'),
  'intake.alerted': tr('We have told the staff. Please stay near the help desk.', 'हमने स्टाफ़ को बता दिया है। कृपया हेल्प डेस्क के पास रहें।', 'ਅਸੀਂ ਸਟਾਫ਼ ਨੂੰ ਦੱਸ ਦਿੱਤਾ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਹੈਲਪ ਡੈਸਕ ਕੋਲ ਰਹੋ।'),
  'intake.done': tr('All questions answered', 'सभी सवालों के जवाब हो गए', 'ਸਾਰੇ ਸਵਾਲਾਂ ਦੇ ਜਵਾਬ ਹੋ ਗਏ'),
  'intake.doneHelp': tr('Next, add any old reports you have. You can also skip this.', 'अब अपनी पुरानी रिपोर्ट जोड़ें। आप इसे छोड़ भी सकते हैं।', 'ਹੁਣ ਆਪਣੀਆਂ ਪੁਰਾਣੀਆਂ ਰਿਪੋਰਟਾਂ ਜੋੜੋ। ਤੁਸੀਂ ਇਸਨੂੰ ਛੱਡ ਵੀ ਸਕਦੇ ਹੋ।'),

  // ---- Voice recorder labels ----
  'voice.start': tr('Start speaking', 'बोलना शुरू करें', 'ਬੋਲਣਾ ਸ਼ੁਰੂ ਕਰੋ'),
  'voice.stop': tr('Stop', 'रोकें', 'ਰੋਕੋ'),
  'voice.listening': tr('Listening…', 'सुन रहे हैं…', 'ਸੁਣ ਰਹੇ ਹਾਂ…'),
  'voice.unsupported': tr('Voice is not available in this browser. Please tap or type.', 'इस ब्राउज़र में आवाज़ उपलब्ध नहीं है। कृपया चुनें या लिखें।', 'ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਆਵਾਜ਼ ਉਪਲਬਧ ਨਹੀਂ। ਕਿਰਪਾ ਕਰਕੇ ਚੁਣੋ ਜਾਂ ਲਿਖੋ।'),

  // ---- Document upload screen ----
  'docs.title': tr('Your old medical papers', 'आपके पुराने मेडिकल कागज़ात', 'ਤੁਹਾਡੇ ਪੁਰਾਣੇ ਮੈਡੀਕਲ ਕਾਗਜ਼ਾਤ'),
  'docs.sub': tr('Add photos or PDFs. We read them so the doctor does not have to.', 'फ़ोटो या PDF जोड़ें। हम उन्हें पढ़ लेंगे ताकि डॉक्टर को न पढ़ना पड़े।', 'ਫੋਟੋ ਜਾਂ PDF ਜੋੜੋ। ਅਸੀਂ ਉਹਨਾਂ ਨੂੰ ਪੜ੍ਹ ਲਵਾਂਗੇ ਤਾਂ ਜੋ ਡਾਕਟਰ ਨੂੰ ਨਾ ਪੜ੍ਹਨਾ ਪਵੇ।'),
  'docs.drop': tr('Drop files here or tap to choose', 'फ़ाइलें यहाँ छोड़ें या चुनने के लिए दबाएँ', 'ਫਾਈਲਾਂ ਇੱਥੇ ਛੱਡੋ ਜਾਂ ਚੁਣਨ ਲਈ ਦਬਾਓ'),
  'docs.choose': tr('Choose files', 'फ़ाइलें चुनें', 'ਫਾਈਲਾਂ ਚੁਣੋ'),
  'docs.hint': tr('PDF, JPG or PNG, up to 10 MB each', 'PDF, JPG या PNG, हर एक अधिकतम 10 MB', 'PDF, JPG ਜਾਂ PNG, ਹਰੇਕ ਵੱਧ ਤੋਂ ਵੱਧ 10 MB'),
  'docs.finish': tr('Prepare my summary', 'मेरा सारांश तैयार करें', 'ਮੇਰਾ ਸਾਰ ਤਿਆਰ ਕਰੋ'),
  'docs.noConsent': tr('You have not allowed us to read documents. You can change this in your profile.', 'आपने दस्तावेज़ पढ़ने की अनुमति नहीं दी है। आप इसे प्रोफ़ाइल में बदल सकते हैं।', 'ਤੁਸੀਂ ਦਸਤਾਵੇਜ਼ ਪੜ੍ਹਨ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਦਿੱਤੀ। ਤੁਸੀਂ ਇਸਨੂੰ ਪ੍ਰੋਫਾਈਲ ਵਿੱਚ ਬਦਲ ਸਕਦੇ ਹੋ।'),

  // ---- Processing screen ----
  'proc.title': tr('Preparing your summary', 'आपका सारांश तैयार हो रहा है', 'ਤੁਹਾਡਾ ਸਾਰ ਤਿਆਰ ਹੋ ਰਿਹਾ ਹੈ'),
  'proc.s1': tr('Reading your documents', 'आपके दस्तावेज़ पढ़ रहे हैं', 'ਤੁਹਾਡੇ ਦਸਤਾਵੇਜ਼ ਪੜ੍ਹ ਰਹੇ ਹਾਂ'),
  'proc.s2': tr('Checking your answers', 'आपके उत्तर जाँच रहे हैं', 'ਤੁਹਾਡੇ ਜਵਾਬ ਜਾਂਚ ਰਹੇ ਹਾਂ'),
  'proc.s3': tr('Looking for urgent signs', 'ज़रूरी लक्षण देख रहे हैं', 'ਜ਼ਰੂਰੀ ਲੱਛਣ ਵੇਖ ਰਹੇ ਹਾਂ'),
  'proc.s4': tr('Writing the summary for your doctor', 'डॉक्टर के लिए सारांश लिख रहे हैं', 'ਡਾਕਟਰ ਲਈ ਸਾਰ ਲਿਖ ਰਹੇ ਹਾਂ'),

  // ---- Summary review screen ----
  'summary.title': tr('Check your summary', 'अपना सारांश जाँचें', 'ਆਪਣਾ ਸਾਰ ਜਾਂਚੋ'),
  'summary.sub': tr('This is what your doctor will read. Correct anything that is wrong.', 'यह वही है जो आपके डॉक्टर पढ़ेंगे। जो गलत है उसे सुधारें।', 'ਇਹ ਉਹੀ ਹੈ ਜੋ ਤੁਹਾਡੇ ਡਾਕਟਰ ਪੜ੍ਹਨਗੇ। ਜੋ ਗਲਤ ਹੈ ਉਸਨੂੰ ਸੁਧਾਰੋ।'),
  'summary.confirm': tr('This is correct. Send to doctor', 'यह सही है। डॉक्टर को भेजें', 'ਇਹ ਸਹੀ ਹੈ। ਡਾਕਟਰ ਨੂੰ ਭੇਜੋ'),
  'summary.edit': tr('Edit', 'बदलें', 'ਬਦਲੋ'),
  'summary.sent': tr('Sent to your doctor', 'आपके डॉक्टर को भेज दिया गया', 'ਤੁਹਾਡੇ ਡਾਕਟਰ ਨੂੰ ਭੇਜ ਦਿੱਤਾ ਗਿਆ'),
  'summary.token': tr('Your token', 'आपका टोकन', 'ਤੁਹਾਡਾ ਟੋਕਨ'),
  'summary.wait': tr('Please wait to be called. You do not need to repeat your history.', 'कृपया बुलाए जाने की प्रतीक्षा करें। आपको अपना इतिहास दोबारा बताने की ज़रूरत नहीं है।', 'ਕਿਰਪਾ ਕਰਕੇ ਬੁਲਾਏ ਜਾਣ ਦੀ ਉਡੀਕ ਕਰੋ। ਤੁਹਾਨੂੰ ਆਪਣਾ ਇਤਿਹਾਸ ਦੁਬਾਰਾ ਦੱਸਣ ਦੀ ਲੋੜ ਨਹੀਂ।'),
  'summary.needShare': tr('You have not allowed sharing. Allow it in your profile to send the summary.', 'आपने साझा करने की अनुमति नहीं दी है। सारांश भेजने के लिए प्रोफ़ाइल में अनुमति दें।', 'ਤੁਸੀਂ ਸਾਂਝਾ ਕਰਨ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਦਿੱਤੀ। ਸਾਰ ਭੇਜਣ ਲਈ ਪ੍ਰੋਫਾਈਲ ਵਿੱਚ ਇਜਾਜ਼ਤ ਦਿਓ।'),
};

// Look up a translation key in the active language, falling back to English or the key itself
export const translate = (lang, key) => translations[key]?.[lang] ?? translations[key]?.en ?? key;

// Pick the right language from an inline object like { en, hi, pa }
export const localize = (obj, lang) => (obj ? obj[lang] ?? obj.en ?? '' : '');
