/**
 * aiService.js - Adaptive clinical interview engine, voice matcher, red-flag detector,
 * mock OCR document extractor, drug interaction checker, and clinical summary builder.
 *
 * AI layer. Today it is a rule-based mock so the UI works end to end.
 * To connect your LLM backend, keep these function signatures and replace the bodies:
 *   getNextQuestion  -> POST /ai/next-question   { answers, ayush }
 *   generateSummary  -> POST /ai/summary         { answers, documents, patient }
 *   extractDocument  -> POST /documents/extract  (multipart file)
 */
import { run } from './api'; // Mock/real switcher
import api from './api'; // Pre-configured Axios client
import { RED_FLAG_TERMS } from '@/utils/constants'; // Emergency keywords across en/hi/pa
import { daysAgo, makeLab, sleep } from '@/utils/helpers'; // Date, lab flagging, and mock latency helpers

/* ----------------------------- question bank ----------------------------- */
// Option factory: builds multilingual display labels + lowercase keyword tokens for voice matching
const o = (value, en, hi, pa, kw = '', emoji = '') => ({
  value, emoji, label: { en, hi, pa },
  kw: `${en},${hi},${pa},${kw}`.toLowerCase().split(',').map((s) => s.trim()).filter(Boolean),
});
// Reusable yes / no / none option presets
const YES = o('yes', 'Yes', 'हाँ', 'ਹਾਂ', 'yeah,haan,ji,ਜੀ', '👍');
const NO = o('no', 'No', 'नहीं', 'ਨਹੀਂ', 'nope,nahi,na', '👎');
const NONE = o('none', 'None of these', 'इनमें से कोई नहीं', 'ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕੋਈ ਨਹੀਂ', 'nothing,none,koi nahi');
// Question factory: id, input type ('single' | 'multi' | 'text'), multilingual prompt, and options
const q = (id, type, en, hi, pa, options = []) => ({ id, type, text: { en, hi, pa }, options });

export const QUESTIONS = {
  complaint: q('complaint', 'single', 'What is troubling you today?', 'आज आपको क्या तकलीफ़ है?', 'ਅੱਜ ਤੁਹਾਨੂੰ ਕੀ ਤਕਲੀਫ਼ ਹੈ?', [
    o('fever', 'Fever', 'बुखार', 'ਬੁਖਾਰ', 'bukhar,temperature', '🤒'),
    o('pain', 'Pain', 'दर्द', 'ਦਰਦ', 'ache,dard', '🤕'),
    o('cough', 'Cough or breathing', 'खांसी या साँस', 'ਖੰਘ ਜਾਂ ਸਾਹ', 'cough,breath,khansi,खांसी,सांस,साँस,ਖੰਘ,ਸਾਹ', '😮‍💨'),
    o('stomach', 'Stomach or digestion', 'पेट की समस्या', 'ਪੇਟ ਦੀ ਸਮੱਸਿਆ', 'stomach,pet,पेट,ਪੇਟ,gas,acidity', '🤢'),
    o('skin', 'Skin problem', 'त्वचा की समस्या', 'ਚਮੜੀ ਦੀ ਸਮੱਸਿਆ', 'skin,rash,twacha,त्वचा,ਚਮੜੀ', '🧴'),
    o('other', 'Something else', 'कुछ और', 'ਕੁਝ ਹੋਰ', 'other,else,kuch aur', '💬'),
  ]),
  duration: q('duration', 'single', 'How long have you had this?', 'यह कब से है?', 'ਇਹ ਕਦੋਂ ਤੋਂ ਹੈ?', [
    o('today', 'Since today', 'आज से', 'ਅੱਜ ਤੋਂ', 'today,aaj,आज,ਅੱਜ'),
    o('days', '2–3 days', '2-3 दिन से', '2-3 ਦਿਨਾਂ ਤੋਂ', 'two days,three days,2 days,3 days,few days,दो दिन,तीन दिन,कुछ दिन,ਦੋ ਦਿਨ,ਤਿੰਨ ਦਿਨ'),
    o('week', 'About a week', 'लगभग एक हफ़्ते से', 'ਲਗਭਗ ਇੱਕ ਹਫ਼ਤੇ ਤੋਂ', 'week,hafta,हफ्ते,हफ़्ते,ਹਫ਼ਤੇ'),
    o('month', 'About a month', 'लगभग एक महीने से', 'ਲਗਭਗ ਇੱਕ ਮਹੀਨੇ ਤੋਂ', 'month,mahina,महीने,ਮਹੀਨੇ'),
    o('long', 'More than a month', 'एक महीने से ज़्यादा', 'ਇੱਕ ਮਹੀਨੇ ਤੋਂ ਵੱਧ', 'more than,years,year,saal,साल,ਸਾਲ,long time'),
  ]),
  severity: q('severity', 'single', 'How strong is it?', 'यह कितना तेज़ है?', 'ਇਹ ਕਿੰਨਾ ਤੇਜ਼ ਹੈ?', [
    o('mild', 'Mild', 'हल्का', 'ਹਲਕਾ', 'little,halka,हल्का,ਹਲਕਾ', '🙂'),
    o('moderate', 'Moderate', 'मध्यम', 'ਦਰਮਿਆਨਾ', 'medium,madhyam,मध्यम,ਦਰਮਿਆਨਾ', '😐'),
    o('severe', 'Severe', 'तेज़', 'ਤੇਜ਼', 'very,unbearable,bahut,तेज,बहुत,ਬਹੁਤ', '😣'),
  ]),
  painLocation: q('painLocation', 'single', 'Where is the pain?', 'दर्द कहाँ है?', 'ਦਰਦ ਕਿੱਥੇ ਹੈ?', [
    o('chest', 'Chest', 'सीना', 'ਛਾਤੀ', 'seena,सीने,सीना,ਛਾਤੀ', '🫀'),
    o('head', 'Head', 'सिर', 'ਸਿਰ', 'sir,headache,सिर,ਸਿਰ', '🧠'),
    o('stomach', 'Stomach', 'पेट', 'ਪੇਟ', 'pet,पेट,ਪੇਟ', '🤰'),
    o('back', 'Back', 'पीठ', 'ਪਿੱਠ', 'peeth,पीठ,ਪਿੱਠ', '🧍'),
    o('joints', 'Joints or knees', 'जोड़ या घुटने', 'ਜੋੜ ਜਾਂ ਗੋਡੇ', 'knee,joint,jod,घुटने,जोड़,ਗੋਡੇ,ਜੋੜ', '🦵'),
    o('other', 'Somewhere else', 'कहीं और', 'ਕਿਤੇ ਹੋਰ', 'else,other'),
  ]),
  chestSpread: q('chestSpread', 'single', 'Does the pain spread to your arm, jaw or back?', 'क्या दर्द बाँह, जबड़े या पीठ तक जाता है?', 'ਕੀ ਦਰਦ ਬਾਂਹ, ਜਬਾੜੇ ਜਾਂ ਪਿੱਠ ਤੱਕ ਜਾਂਦਾ ਹੈ?', [YES, NO]),
  chestBreath: q('chestBreath', 'single', 'Do you feel breathless or sweaty with it?', 'क्या साथ में साँस फूलती है या पसीना आता है?', 'ਕੀ ਨਾਲ ਸਾਹ ਫੁੱਲਦਾ ਹੈ ਜਾਂ ਪਸੀਨਾ ਆਉਂਦਾ ਹੈ?', [YES, NO]),
  headFlags: q('headFlags', 'multi', 'Do you have any of these?', 'क्या इनमें से कुछ है?', 'ਕੀ ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕੁਝ ਹੈ?', [
    o('weakness', 'Weakness on one side of face, arm or leg', 'चेहरे, हाथ या पैर के एक तरफ़ कमज़ोरी', 'ਚਿਹਰੇ, ਬਾਂਹ ਜਾਂ ਲੱਤ ਦੇ ਇੱਕ ਪਾਸੇ ਕਮਜ਼ੋਰੀ', 'weak,kamzori,कमज़ोरी,कमजोरी,ਕਮਜ਼ੋਰੀ'),
    o('speech', 'Trouble speaking', 'बोलने में दिक्कत', 'ਬੋਲਣ ਵਿੱਚ ਦਿੱਕਤ', 'speak,speech,बोलने,ਬੋਲਣ'),
    o('vision', 'Sudden loss of vision', 'अचानक दिखना बंद', 'ਅਚਾਨਕ ਦਿਸਣਾ ਬੰਦ', 'vision,see,दिखना,ਦਿਸਣਾ'),
    o('vomiting', 'Vomiting', 'उल्टी', 'ਉਲਟੀ', 'vomit,ulti,उल्टी,ਉਲਟੀ'),
    NONE,
  ]),
  feverOther: q('feverOther', 'multi', 'Do you also have any of these?', 'क्या साथ में इनमें से कुछ है?', 'ਕੀ ਨਾਲ ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕੁਝ ਹੈ?', [
    o('chills', 'Chills or shivering', 'कंपकंपी', 'ਕੰਬਣੀ', 'chills,shiver,कंपकंपी,ਕੰਬਣੀ'),
    o('bodyache', 'Body ache', 'बदन दर्द', 'ਸਰੀਰ ਦਰਦ', 'body,बदन,ਸਰੀਰ'),
    o('rash', 'Rash', 'दाने', 'ਦਾਣੇ', 'rash,दाने,ਦਾਣੇ'),
    o('cough', 'Cough', 'खांसी', 'ਖੰਘ', 'cough,खांसी,ਖੰਘ'),
    NONE,
  ]),
  coughType: q('coughType', 'single', 'What kind of cough is it?', 'यह कैसी खांसी है?', 'ਇਹ ਕਿਹੋ ਜਿਹੀ ਖੰਘ ਹੈ?', [
    o('dry', 'Dry cough', 'सूखी खांसी', 'ਸੁੱਕੀ ਖੰਘ', 'dry,सूखी,ਸੁੱਕੀ'),
    o('phlegm', 'Cough with phlegm', 'बलगम वाली खांसी', 'ਬਲਗਮ ਵਾਲੀ ਖੰਘ', 'phlegm,mucus,बलगम,ਬਲਗਮ'),
    o('blood', 'Cough with blood', 'खून के साथ खांसी', 'ਖੂਨ ਨਾਲ ਖੰਘ', 'blood,khoon,खून,ਖੂਨ'),
  ]),
  breathless: q('breathless', 'single', 'Is it hard to breathe?', 'क्या साँस लेने में दिक्कत है?', 'ਕੀ ਸਾਹ ਲੈਣ ਵਿੱਚ ਦਿੱਕਤ ਹੈ?', [
    o('no', 'No', 'नहीं', 'ਨਹੀਂ', 'nahi,na'),
    o('little', 'A little', 'थोड़ी', 'ਥੋੜ੍ਹੀ', 'little,slight,थोड़ी,ਥੋੜ੍ਹੀ'),
    o('severe', 'Yes, very', 'हाँ, बहुत', 'ਹਾਂ, ਬਹੁਤ', 'very,severe,bahut,बहुत,ਬਹੁਤ'),
  ]),
  stomachSymptoms: q('stomachSymptoms', 'multi', 'Which of these do you have?', 'इनमें से आपको क्या है?', 'ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਤੁਹਾਨੂੰ ਕੀ ਹੈ?', [
    o('vomiting', 'Vomiting', 'उल्टी', 'ਉਲਟੀ', 'vomit,ulti,उल्टी,ਉਲਟੀ'),
    o('loose', 'Loose motions', 'दस्त', 'ਦਸਤ', 'loose,diarrhoea,diarrhea,dast,दस्त,ਦਸਤ'),
    o('constipation', 'Constipation', 'कब्ज़', 'ਕਬਜ਼', 'constipation,kabz,कब्ज,ਕਬਜ਼'),
    o('acidity', 'Acidity or gas', 'एसिडिटी या गैस', 'ਤੇਜ਼ਾਬ ਜਾਂ ਗੈਸ', 'acidity,gas,burning,एसिडिटी,गैस,ਗੈਸ'),
    o('blood', 'Blood in stool', 'मल में खून', 'ਮਲ ਵਿੱਚ ਖੂਨ', 'blood,खून,ਖੂਨ'),
    NONE,
  ]),
  skinSymptoms: q('skinSymptoms', 'multi', 'Which of these do you have?', 'इनमें से आपको क्या है?', 'ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਤੁਹਾਨੂੰ ਕੀ ਹੈ?', [
    o('itching', 'Itching', 'खुजली', 'ਖੁਜਲੀ', 'itch,khujli,खुजली,ਖੁਜਲੀ'),
    o('rash', 'Rash', 'दाने', 'ਦਾਣੇ', 'rash,दाने,ਦਾਣੇ'),
    o('swelling', 'Swelling', 'सूजन', 'ਸੋਜ', 'swelling,sujan,सूजन,ਸੋਜ'),
    o('pain', 'Pain', 'दर्द', 'ਦਰਦ', 'pain,dard,दर्द,ਦਰਦ'),
    NONE,
  ]),
  otherText: q('otherText', 'text', 'Please tell us in your own words.', 'कृपया अपने शब्दों में बताएँ।', 'ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਦੱਸੋ।'),
  pastConditions: q('pastConditions', 'multi', 'Have you ever had any of these?', 'क्या आपको कभी इनमें से कोई रोग हुआ है?', 'ਕੀ ਤੁਹਾਨੂੰ ਕਦੇ ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕੋਈ ਰੋਗ ਹੋਇਆ ਹੈ?', [
    o('diabetes', 'Diabetes (sugar)', 'डायबिटीज़ (शुगर)', 'ਸ਼ੂਗਰ', 'diabetes,sugar,शुगर,डायबिटीज,ਸ਼ੂਗਰ'),
    o('bp', 'High blood pressure', 'ब्लड प्रेशर', 'ਬਲੱਡ ਪ੍ਰੈਸ਼ਰ', 'blood pressure,bp,प्रेशर,ਪ੍ਰੈਸ਼ਰ'),
    o('heart', 'Heart disease', 'दिल की बीमारी', 'ਦਿਲ ਦੀ ਬਿਮਾਰੀ', 'heart,dil,दिल,ਦਿਲ'),
    o('asthma', 'Asthma', 'दमा', 'ਦਮਾ', 'asthma,dama,दमा,ਦਮਾ'),
    o('thyroid', 'Thyroid', 'थायराइड', 'ਥਾਇਰਾਇਡ', 'thyroid,थायराइड,ਥਾਇਰਾਇਡ'),
    o('surgery', 'An operation before', 'पहले ऑपरेशन हुआ है', 'ਪਹਿਲਾਂ ਅਪਰੇਸ਼ਨ ਹੋਇਆ', 'surgery,operation,ऑपरेशन,ਅਪਰੇਸ਼ਨ'),
    NONE,
  ]),
  medicines: q('medicines', 'text', 'Which medicines do you take regularly? Say "none" if you take no medicines.', 'आप नियमित रूप से कौन-सी दवाइयाँ लेते हैं? कोई नहीं लेते तो "कोई नहीं" बोलें।', 'ਤੁਸੀਂ ਨਿਯਮਿਤ ਕਿਹੜੀਆਂ ਦਵਾਈਆਂ ਲੈਂਦੇ ਹੋ? ਜੇ ਕੋਈ ਨਹੀਂ ਲੈਂਦੇ ਤਾਂ "ਕੋਈ ਨਹੀਂ" ਬੋਲੋ।'),
  allergy: q('allergy', 'single', 'Are you allergic to anything?', 'क्या आपको किसी चीज़ से एलर्जी है?', 'ਕੀ ਤੁਹਾਨੂੰ ਕਿਸੇ ਚੀਜ਼ ਤੋਂ ਐਲਰਜੀ ਹੈ?', [
    o('none', 'No allergy', 'कोई एलर्जी नहीं', 'ਕੋਈ ਐਲਰਜੀ ਨਹੀਂ', 'no,nothing,nahi,नहीं,ਨਹੀਂ'),
    o('medicine', 'A medicine', 'किसी दवा से', 'ਕਿਸੇ ਦਵਾਈ ਤੋਂ', 'medicine,drug,dawai,दवा,ਦਵਾਈ', '💊'),
    o('food', 'A food', 'किसी खाने से', 'ਕਿਸੇ ਖਾਣੇ ਤੋਂ', 'food,khana,खाने,ਖਾਣੇ', '🍽️'),
    o('dust', 'Dust or pollen', 'धूल या पराग से', 'ਧੂੜ ਜਾਂ ਪਰਾਗ ਤੋਂ', 'dust,pollen,धूल,ਧੂੜ', '🌾'),
  ]),
  family: q('family', 'multi', 'Has anyone in your family had these?', 'क्या आपके परिवार में किसी को ये रोग हैं?', 'ਕੀ ਤੁਹਾਡੇ ਪਰਿਵਾਰ ਵਿੱਚ ਕਿਸੇ ਨੂੰ ਇਹ ਰੋਗ ਹਨ?', [
    o('diabetes', 'Diabetes', 'डायबिटीज़', 'ਸ਼ੂਗਰ', 'diabetes,sugar,शुगर,ਸ਼ੂਗਰ'),
    o('bp', 'Blood pressure', 'ब्लड प्रेशर', 'ਬਲੱਡ ਪ੍ਰੈਸ਼ਰ', 'blood pressure,bp,ਪ੍ਰੈਸ਼ਰ,प्रेशर'),
    o('heart', 'Heart disease', 'दिल की बीमारी', 'ਦਿਲ ਦੀ ਬਿਮਾਰੀ', 'heart,dil,दिल,ਦਿਲ'),
    o('cancer', 'Cancer', 'कैंसर', 'ਕੈਂਸਰ', 'cancer,कैंसर,ਕੈਂਸਰ'),
    NONE,
  ]),
  lifestyle: q('lifestyle', 'multi', 'Do you do any of these?', 'क्या आप इनमें से कुछ करते हैं?', 'ਕੀ ਤੁਸੀਂ ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕੁਝ ਕਰਦੇ ਹੋ?', [
    o('smoking', 'Smoke', 'धूम्रपान', 'ਸਿਗਰਟ', 'smoke,cigarette,bidi,धूम्रपान,ਸਿਗਰਟ,ਬੀੜੀ'),
    o('tobacco', 'Chew tobacco', 'तंबाकू खाते हैं', 'ਤੰਬਾਕੂ ਖਾਂਦੇ ਹਾਂ', 'tobacco,gutka,तंबाकू,ਤੰਬਾਕੂ'),
    o('alcohol', 'Drink alcohol', 'शराब पीते हैं', 'ਸ਼ਰਾਬ ਪੀਂਦੇ ਹਾਂ', 'alcohol,drink,sharab,शराब,ਸ਼ਰਾਬ'),
    NONE,
  ]),
  prakriti: q('prakriti', 'single', 'How would you describe your body and nature?', 'आप अपने शरीर और स्वभाव को कैसे बताएँगे?', 'ਤੁਸੀਂ ਆਪਣੇ ਸਰੀਰ ਅਤੇ ਸੁਭਾਅ ਨੂੰ ਕਿਵੇਂ ਦੱਸੋਗੇ?', [
    o('vata', 'Light and quick (Vata)', 'हल्का और चंचल (वात)', 'ਹਲਕਾ ਤੇ ਚੰਚਲ (ਵਾਤ)', 'vata,वात,ਵਾਤ,light'),
    o('pitta', 'Warm and sharp (Pitta)', 'गर्म और तेज़ (पित्त)', 'ਗਰਮ ਤੇ ਤੇਜ਼ (ਪਿੱਤ)', 'pitta,पित्त,ਪਿੱਤ,warm'),
    o('kapha', 'Steady and heavy (Kapha)', 'स्थिर और भारी (कफ)', 'ਸਥਿਰ ਤੇ ਭਾਰੀ (ਕਫ)', 'kapha,कफ,ਕਫ,heavy'),
    o('unknown', 'Not sure', 'पता नहीं', 'ਪਤਾ ਨਹੀਂ', 'not sure,dont know,पता नहीं,ਪਤਾ ਨਹੀਂ'),
  ]),
  agni: q('agni', 'single', 'How is your appetite and digestion?', 'आपकी भूख और पाचन कैसा है?', 'ਤੁਹਾਡੀ ਭੁੱਖ ਅਤੇ ਪਾਚਨ ਕਿਵੇਂ ਹੈ?', [
    o('good', 'Good and regular', 'ठीक और नियमित', 'ਠੀਕ ਤੇ ਨਿਯਮਿਤ', 'good,regular,normal,ठीक,ਠੀਕ'),
    o('irregular', 'Sometimes strong, sometimes weak', 'कभी तेज़, कभी कम', 'ਕਦੇ ਤੇਜ਼, ਕਦੇ ਘੱਟ', 'irregular,sometimes,कभी,ਕਦੇ'),
    o('weak', 'Weak, I feel heavy', 'कम भूख, भारीपन', 'ਘੱਟ ਭੁੱਖ, ਭਾਰੀਪਨ', 'weak,low,heavy,कम,ਘੱਟ'),
    o('strong', 'Very strong, I get hungry fast', 'बहुत तेज़ भूख', 'ਬਹੁਤ ਤੇਜ਼ ਭੁੱਖ', 'strong,hungry,तेज,ਤੇਜ਼'),
  ]),
  koshtha: q('koshtha', 'single', 'How are your bowels?', 'आपका मल त्याग कैसा है?', 'ਤੁਹਾਡਾ ਮਲ ਤਿਆਗ ਕਿਵੇਂ ਹੈ?', [
    o('regular', 'Regular', 'नियमित', 'ਨਿਯਮਿਤ', 'regular,normal,नियमित,ਨਿਯਮਿਤ'),
    o('constipated', 'Hard or constipated', 'कब्ज़', 'ਕਬਜ਼', 'hard,constipated,कब्ज,ਕਬਜ਼'),
    o('loose', 'Loose', 'पतला', 'ਪਤਲਾ', 'loose,thin,पतला,ਪਤਲਾ'),
  ]),
  sleep: q('sleep', 'single', 'How is your sleep?', 'आपकी नींद कैसी है?', 'ਤੁਹਾਡੀ ਨੀਂਦ ਕਿਵੇਂ ਹੈ?', [
    o('sound', 'Sound', 'अच्छी', 'ਵਧੀਆ', 'sound,good,अच्छी,ਵਧੀਆ'),
    o('light', 'Light or broken', 'हल्की या टूटी हुई', 'ਹਲਕੀ ਜਾਂ ਟੁੱਟਵੀਂ', 'light,broken,हल्की,ਹਲਕੀ'),
    o('heavy', 'Too much sleep', 'बहुत ज़्यादा', 'ਬਹੁਤ ਜ਼ਿਆਦਾ', 'too much,heavy,ज़्यादा,ਜ਼ਿਆਦਾ'),
  ]),
};

/* ---------------------------- adaptive branching ---------------------------- */
// Returns the ordered list of question ids that apply to the answers given so far.
export function getSequence(a = {}, ayush = false) {
  const seq = ['complaint', 'duration', 'severity']; // Always start with chief complaint, duration, severity
  const v = (id) => a[id]?.value;
  // Branch follow-up questions based on the patient's main complaint
  switch (v('complaint')) {
    case 'pain':
      seq.push('painLocation');
      if (v('painLocation') === 'chest') seq.push('chestSpread', 'chestBreath'); // Cardiac screen
      if (v('painLocation') === 'head') seq.push('headFlags'); // Neuro/stroke screen
      break;
    case 'fever': seq.push('feverOther'); break;
    case 'cough': seq.push('coughType', 'breathless'); break;
    case 'stomach': seq.push('stomachSymptoms'); break;
    case 'skin': seq.push('skinSymptoms'); break;
    case 'other': seq.push('otherText'); break;
    default: break;
  }
  // Standard medical, medication, allergy, family, and lifestyle history
  seq.push('pastConditions', 'medicines', 'allergy', 'family', 'lifestyle');
  // Optional AYUSH Dashavidha Pariksha block
  if (ayush) seq.push('prakriti', 'agni', 'koshtha', 'sleep');
  return seq;
}

// Find the first question ID in the adaptive sequence that hasn't been answered yet
export function getNextQuestion(answers, ayush = false) {
  const next = getSequence(answers, ayush).find((id) => !answers[id]);
  return next ? QUESTIONS[next] : null;
}

// Compute answered count, total expected questions, and completion percentage
export function getProgress(answers, ayush = false) {
  const seq = getSequence(answers, ayush);
  const done = seq.filter((id) => answers[id]).length;
  return { done, total: seq.length, percent: Math.round((done / seq.length) * 100) };
}

/** English text stored with each answer (the doctor reads English). */
export function answerToText(question, value) {
  if (question.type === 'text') return String(value).trim();
  const label = (val) => question.options.find((x) => x.value === val)?.label.en ?? val;
  return Array.isArray(value) ? value.map(label).join(', ') : label(value);
}

/** Match a spoken sentence to the options of a question. Returns null when nothing matches. */
export function parseVoiceAnswer(question, transcript) {
  const text = transcript.toLowerCase();
  if (question.type === 'text') return transcript.trim();
  const words = text.split(/[\s,.!?।]+/); // Split on spaces and English/Devanagari/Gurmukhi punctuation
  // Score each option by the longest keyword match (short keywords <=3 chars require whole-word match)
  const score = (opt) =>
    opt.kw.reduce((best, k) => {
      const hit = k.length <= 3 ? words.includes(k) : text.includes(k);
      return hit ? Math.max(best, k.length) : best;
    }, 0);
  const scored = question.options.map((opt) => ({ opt, s: score(opt) })).filter((x) => x.s > 0);
  if (!scored.length) return null;
  if (question.type === 'single') return scored.sort((a, b) => b.s - a.s)[0].opt.value;
  const values = scored.map((x) => x.opt.value);
  return values.includes('none') ? ['none'] : values; // Selecting "none" overrides other multi-select picks
}

/* ------------------------------- red flags -------------------------------- */
// Inspect structured answers and free-text input for emergency clinical warning signs
export function detectRedFlags(answers = {}, freeText = '') {
  const flags = [];
  const v = (id) => answers[id]?.value;
  const has = (id, val) => Array.isArray(v(id)) && v(id).includes(val);
  // Structured rule checks
  if (v('painLocation') === 'chest' && (v('chestSpread') === 'yes' || v('chestBreath') === 'yes'))
    flags.push('Possible acute coronary syndrome: chest pain spreading to arm or jaw, with breathlessness or sweating');
  if (has('headFlags', 'weakness') || has('headFlags', 'speech') || has('headFlags', 'vision'))
    flags.push('Possible stroke: sudden weakness, speech or vision problem with headache');
  if (v('coughType') === 'blood') flags.push('Coughing blood (haemoptysis)');
  if (v('breathless') === 'severe') flags.push('Severe breathlessness reported');
  if (has('stomachSymptoms', 'blood')) flags.push('Blood in stool: possible gastrointestinal bleeding');
  // Free-text emergency phrase scan across English, Hindi, and Punjabi terms
  const text = `${freeText} ${answers.otherText?.text ?? ''} ${answers.medicines?.text ?? ''}`.toLowerCase();
  RED_FLAG_TERMS.forEach((t) => {
    if (text.includes(t.toLowerCase())) flags.push(`Emergency phrase mentioned: "${t}"`);
  });
  return [...new Set(flags)];
}

/* ----------------------------- document OCR mock ---------------------------- */
// Deterministic filename hash so uploading the same file yields consistent mock OCR output
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

// Canned clinical entity templates per document category
const TEMPLATES = {
  prescription: (h) =>
    h % 2
      ? { provider: 'District Civil Hospital', diagnoses: ['Atrial fibrillation', 'Essential hypertension'],
          medications: [{ name: 'Warfarin', dose: '5 mg', freq: 'Once daily' }, { name: 'Aspirin', dose: '75 mg', freq: 'Once daily' }, { name: 'Telmisartan', dose: '40 mg', freq: 'Once daily' }] }
      : { provider: 'PHC Phagwara', diagnoses: ['Type 2 diabetes mellitus', 'Essential hypertension'],
          medications: [{ name: 'Metformin', dose: '500 mg', freq: 'Twice daily' }, { name: 'Telmisartan', dose: '40 mg', freq: 'Once daily' }] },
  lab: () => ({
    provider: 'City Diagnostics',
    labs: [makeLab('Haemoglobin', 10.8, 'g/dL', 12, 16), makeLab('HbA1c', 8.1, '%', 4, 5.6), makeLab('Fasting glucose', 156, 'mg/dL', 70, 100),
      makeLab('Creatinine', 0.9, 'mg/dL', 0.6, 1.2), makeLab('TSH', 2.4, 'µIU/mL', 0.4, 4.2)],
  }),
  discharge: () => ({
    provider: 'Government Medical College', diagnoses: ['Acute gastroenteritis with dehydration'], procedures: ['IV fluid resuscitation'],
    medications: [{ name: 'Ondansetron', dose: '4 mg', freq: 'When needed' }, { name: 'ORS', dose: '1 sachet', freq: 'After each loose motion' }],
  }),
};

// Infer document type from filename keywords
const guessType = (name) => (/lab|blood|cbc|report|panel|test/i.test(name) ? 'lab' : /discharge/i.test(name) ? 'discharge' : 'prescription');

// Extract structured diagnoses, medications, labs, and procedures from an uploaded file
export async function extractDocument(file) {
  return run(
    async () => {
      await sleep(1100 + (hash(file.name) % 900)); // pretend OCR takes a moment
      const h = hash(file.name);
      const type = guessType(file.name);
      return {
        id: `doc_${h.toString(36)}_${Date.now().toString(36)}`, type, name: file.name, size: file.size,
        date: daysAgo(10 + (h % 380)), language: h % 3 === 0 ? 'Hindi + English' : 'English',
        confidence: 0.88 + (h % 10) / 100, demo: true,
        diagnoses: [], medications: [], labs: [], procedures: [], ...TEMPLATES[type](h),
      };
    },
    async () => {
      const form = new FormData();
      form.append('file', file);
      return (await api.post('/documents/extract', form)).data;
    }
  );
}

// Known medication pairs that warrant a clinical interaction warning
const INTERACTIONS = [
  [['warfarin', 'aspirin'], 'Warfarin with aspirin: higher bleeding risk'],
  [['metformin', 'contrast'], 'Metformin before contrast imaging: check kidney function'],
  [['telmisartan', 'ibuprofen'], 'Telmisartan with NSAIDs: may reduce BP control and affect kidneys'],
];
// Check extracted medication names against known interaction pairs
export function checkInteractions(medNames = []) {
  const names = medNames.map((n) => n.toLowerCase());
  return INTERACTIONS.filter(([pair]) => pair.every((p) => names.some((n) => n.includes(p)))).map(([, msg]) => msg);
}

/* ------------------------------ summary builder ----------------------------- */
// Combine interview answers and extracted documents into the 9-section clinical summary
export async function generateSummary({ answers, documents = [], ayush = false }) {
  return run(
    async () => {
      await sleep(600);
      const seq = new Set(getSequence(answers, ayush));
      const A = (id) => (seq.has(id) ? answers[id] : null); // Only include answers still in active branch
      const T = (id) => A(id)?.text ?? '';
      const list = (xs) => [...new Set(xs.filter(Boolean))];
      const has = (id, val) => Array.isArray(A(id)?.value) && A(id).value.includes(val);
      const noneOf = (id) => !A(id) || has(id, 'none');

      // Core presenting symptom fields
      const main = T('complaint') === 'Something else' ? T('otherText') || 'Unspecified problem' : T('complaint');
      const loc = A('painLocation') ? ` (${T('painLocation').toLowerCase()})` : '';
      const dur = T('duration');
      const sev = T('severity');

      // Collect branch-specific associated symptom sentences for HPI & ROS
      const assoc = ['feverOther', 'stomachSymptoms', 'skinSymptoms']
        .filter((id) => !noneOf(id)).map((id) => T(id).toLowerCase());
      const extras = [];
      if (A('chestSpread')) extras.push(`Pain spreads to the arm, jaw or back: ${T('chestSpread').toLowerCase()}.`);
      if (A('chestBreath')) extras.push(`Breathlessness or sweating with the pain: ${T('chestBreath').toLowerCase()}.`);
      if (A('headFlags') && !noneOf('headFlags')) extras.push(`Associated with: ${T('headFlags').toLowerCase()}.`);
      if (A('coughType')) extras.push(`Cough type: ${T('coughType').toLowerCase()}.`);
      if (A('breathless')) extras.push(`Difficulty breathing: ${T('breathless').toLowerCase()}.`);
      if (assoc.length) extras.push(`Associated: ${assoc.join('; ')}.`);

      // Aggregate diagnoses, procedures, meds, and lab values across all uploaded documents
      const docDx = list(documents.flatMap((d) => d.diagnoses));
      const docProc = list(documents.flatMap((d) => d.procedures));
      const docMeds = list(documents.flatMap((d) => d.medications.map((m) => m.name)));
      const labs = documents.flatMap((d) => d.labs);
      const abnormal = labs.filter((l) => l.flag !== 'normal');
      const labText = (l) => `${l.name} ${l.value} ${l.unit} (${l.flag}; reference ${l.low}–${l.high})`;

      // Structured 9-section clinical summary matching SUMMARY_SECTIONS keys
      const summary = {
        chiefComplaint: `${main}${loc}; duration: ${dur.toLowerCase()}; severity: ${sev.toLowerCase()}.`,
        hpi: [`Presents with ${main.toLowerCase()}${loc}. Duration: ${dur.toLowerCase()}. Severity: ${sev.toLowerCase()}.`, ...extras].join(' '),
        pastHistory: [noneOf('pastConditions') ? 'None reported by patient.' : `Patient reports: ${T('pastConditions')}.`,
          docDx.length ? `From documents: ${docDx.join(', ')}.` : '', docProc.length ? `Procedures on record: ${docProc.join(', ')}.` : ''].filter(Boolean).join(' '),
        drugAllergy: [`Current medicines (patient-reported): ${T('medicines') || 'not stated'}.`,
          docMeds.length ? `Medicines in documents: ${docMeds.join(', ')}.` : '',
          `Allergies: ${A('allergy')?.value === 'none' ? 'none reported' : T('allergy').toLowerCase() || 'not stated'}.`].filter(Boolean).join(' '),
        family: noneOf('family') ? 'None reported.' : `${T('family')}.`,
        personal: noneOf('lifestyle') ? 'No smoking, tobacco or alcohol.' : `${T('lifestyle')}.`,
        ros: assoc.length || A('coughType') || A('breathless') ? extras.filter((e) => e.startsWith('Associated') || e.startsWith('Cough') || e.startsWith('Difficulty')).join(' ') : 'No other symptoms reported.',
        investigations: labs.length ? labs.map(labText).join('; ') + '.' : documents.length ? 'No lab values found in the documents.' : 'No documents uploaded.',
        ayush: ayush && A('prakriti')
          ? `Prakriti: ${T('prakriti')}. Agni: ${T('agni')}. Koshtha: ${T('koshtha')}. Sleep: ${T('sleep')}.` : '',
      };

      return {
        ...summary,
        redFlags: detectRedFlags(answers),
        abnormalLabs: abnormal.map((l) => `${l.name} ${l.value} ${l.unit} (${l.flag})`),
        interactions: checkInteractions(docMeds),
        ayushMode: ayush,
        generatedAt: new Date().toISOString(),
      };
    },
    async () => (await api.post('/ai/summary', { answers, documents, ayush })).data
  );
}

/* --------------------- patient-facing audio confirmation --------------------- */
// Build a short spoken confirmation sentence in the patient's selected language
export function localSummaryLine(answers, lang) {
  const label = (id) => {
    const a = answers[id];
    const opt = QUESTIONS[id]?.options.find((x) => x.value === a?.value);
    return opt?.label[lang] ?? opt?.label.en ?? a?.text ?? '';
  };
  const c = label('complaint');
  const d = label('duration');
  if (!c) return '';
  const lines = {
    en: `You told us about ${c}, ${d}. We will share this with your doctor. Is this correct?`,
    hi: `आपने ${c} के बारे में बताया, ${d}। हम यह आपके डॉक्टर को बताएँगे। क्या यह सही है?`,
    pa: `ਤੁਸੀਂ ${c} ਬਾਰੇ ਦੱਸਿਆ, ${d}। ਅਸੀਂ ਇਹ ਤੁਹਾਡੇ ਡਾਕਟਰ ਨੂੰ ਦੱਸਾਂਗੇ। ਕੀ ਇਹ ਸਹੀ ਹੈ?`,
  };
  return lines[lang] ?? lines.en;
}
