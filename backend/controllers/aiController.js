/**
 * aiController.js - Clinical summary generation endpoint.
 * POST /api/ai/summary — accepts { answers, documents, ayush }, returns 9-section summary.
 *
 * This is a direct Node.js port of the generateSummary() function from the frontend's
 * aiService.js. The return shape is IDENTICAL to the mock, so the frontend can switch
 * seamlessly by flipping VITE_USE_MOCK=false.
 *
 * To plug in a real LLM: replace the body of `buildSummary()` with an API call to
 * OpenAI / Gemini / your own model, keeping the same JSON response shape.
 */

// ---- Shared red-flag keyword terms (mirrors frontend RED_FLAG_TERMS) ----
const RED_FLAG_TERMS = [
  'chest pain', 'cannot breathe', "can't breathe", 'unconscious', 'fainted', 'seizure',
  'suicid', 'heavy bleeding', 'vomiting blood',
  'सीने में दर्द', 'साँस नहीं', 'बेहोश',
  'ਛਾਤੀ ਵਿੱਚ ਦਰਦ', 'ਸਾਹ ਨਹੀਂ', 'ਬੇਹੋਸ਼',
];

// ---- Priority sort weights ----
const PRIORITY_ORDER = { emergency: 0, high: 1, routine: 2 };

// ---- getSequence: determine ordered question IDs for the given answers ----
function getSequence(a = {}, ayush = false) {
  const seq = ['complaint', 'duration', 'severity'];
  const v = (id) => a[id]?.value;
  switch (v('complaint')) {
    case 'pain':
      seq.push('painLocation');
      if (v('painLocation') === 'chest') seq.push('chestSpread', 'chestBreath');
      if (v('painLocation') === 'head') seq.push('headFlags');
      break;
    case 'fever': seq.push('feverOther'); break;
    case 'cough': seq.push('coughType', 'breathless'); break;
    case 'stomach': seq.push('stomachSymptoms'); break;
    case 'skin': seq.push('skinSymptoms'); break;
    case 'other': seq.push('otherText'); break;
    default: break;
  }
  seq.push('pastConditions', 'medicines', 'allergy', 'family', 'lifestyle');
  if (ayush) seq.push('prakriti', 'agni', 'koshtha', 'sleep');
  return seq;
}

// ---- detectRedFlags: check structured answers + free text for emergency signs ----
function detectRedFlags(answers = {}, freeText = '') {
  const flags = [];
  const v = (id) => answers[id]?.value;
  const has = (id, val) => Array.isArray(v(id)) && v(id).includes(val);

  if (v('painLocation') === 'chest' && (v('chestSpread') === 'yes' || v('chestBreath') === 'yes'))
    flags.push('Possible acute coronary syndrome: chest pain spreading to arm or jaw, with breathlessness or sweating');
  if (has('headFlags', 'weakness') || has('headFlags', 'speech') || has('headFlags', 'vision'))
    flags.push('Possible stroke: sudden weakness, speech or vision problem with headache');
  if (v('coughType') === 'blood') flags.push('Coughing blood (haemoptysis)');
  if (v('breathless') === 'severe') flags.push('Severe breathlessness reported');
  if (has('stomachSymptoms', 'blood')) flags.push('Blood in stool: possible gastrointestinal bleeding');

  const text = `${freeText} ${answers.otherText?.text ?? ''} ${answers.medicines?.text ?? ''}`.toLowerCase();
  RED_FLAG_TERMS.forEach((t) => {
    if (text.includes(t.toLowerCase())) flags.push(`Emergency phrase mentioned: "${t}"`);
  });

  return [...new Set(flags)];
}

// ---- checkInteractions: known medication pair warnings ----
const INTERACTIONS = [
  [['warfarin', 'aspirin'], 'Warfarin with aspirin: higher bleeding risk'],
  [['metformin', 'contrast'], 'Metformin before contrast imaging: check kidney function'],
  [['telmisartan', 'ibuprofen'], 'Telmisartan with NSAIDs: may reduce BP control and affect kidneys'],
];
function checkInteractions(medNames = []) {
  const names = medNames.map((n) => n.toLowerCase());
  return INTERACTIONS
    .filter(([pair]) => pair.every((p) => names.some((n) => n.includes(p))))
    .map(([, msg]) => msg);
}

// ---- buildSummary: port of frontend generateSummary() mock logic ----
function buildSummary(answers, documents = [], ayush = false) {
  const seq = new Set(getSequence(answers, ayush));
  const A = (id) => (seq.has(id) ? answers[id] : null);
  const T = (id) => A(id)?.text ?? '';
  const list = (xs) => [...new Set(xs.filter(Boolean))];
  const has = (id, val) => Array.isArray(A(id)?.value) && A(id).value.includes(val);
  const noneOf = (id) => !A(id) || has(id, 'none');

  const main = T('complaint') === 'Something else' ? T('otherText') || 'Unspecified problem' : T('complaint');
  const loc = A('painLocation') ? ` (${T('painLocation').toLowerCase()})` : '';
  const dur = T('duration');
  const sev = T('severity');

  const assoc = ['feverOther', 'stomachSymptoms', 'skinSymptoms']
    .filter((id) => !noneOf(id)).map((id) => T(id).toLowerCase());
  const extras = [];
  if (A('chestSpread')) extras.push(`Pain spreads to the arm, jaw or back: ${T('chestSpread').toLowerCase()}.`);
  if (A('chestBreath')) extras.push(`Breathlessness or sweating with the pain: ${T('chestBreath').toLowerCase()}.`);
  if (A('headFlags') && !noneOf('headFlags')) extras.push(`Associated with: ${T('headFlags').toLowerCase()}.`);
  if (A('coughType')) extras.push(`Cough type: ${T('coughType').toLowerCase()}.`);
  if (A('breathless')) extras.push(`Difficulty breathing: ${T('breathless').toLowerCase()}.`);
  if (assoc.length) extras.push(`Associated: ${assoc.join('; ')}.`);

  const docDx = list(documents.flatMap((d) => d.diagnoses || []));
  const docProc = list(documents.flatMap((d) => d.procedures || []));
  const docMeds = list(documents.flatMap((d) => (d.medications || []).map((m) => m.name)));
  const labs = documents.flatMap((d) => d.labs || []);
  const abnormal = labs.filter((l) => l.flag !== 'normal');
  const labText = (l) => `${l.name} ${l.value} ${l.unit} (${l.flag}; reference ${l.low}–${l.high})`;

  const summary = {
    chiefComplaint: `${main}${loc}; duration: ${dur.toLowerCase()}; severity: ${sev.toLowerCase()}.`,
    hpi: [`Presents with ${main.toLowerCase()}${loc}. Duration: ${dur.toLowerCase()}. Severity: ${sev.toLowerCase()}.`, ...extras].join(' '),
    pastHistory: [
      noneOf('pastConditions') ? 'None reported by patient.' : `Patient reports: ${T('pastConditions')}.`,
      docDx.length ? `From documents: ${docDx.join(', ')}.` : '',
      docProc.length ? `Procedures on record: ${docProc.join(', ')}.` : '',
    ].filter(Boolean).join(' '),
    drugAllergy: [
      `Current medicines (patient-reported): ${T('medicines') || 'not stated'}.`,
      docMeds.length ? `Medicines in documents: ${docMeds.join(', ')}.` : '',
      `Allergies: ${A('allergy')?.value === 'none' ? 'none reported' : T('allergy').toLowerCase() || 'not stated'}.`,
    ].filter(Boolean).join(' '),
    family: noneOf('family') ? 'None reported.' : `${T('family')}.`,
    personal: noneOf('lifestyle') ? 'No smoking, tobacco or alcohol.' : `${T('lifestyle')}.`,
    ros: assoc.length || A('coughType') || A('breathless')
      ? extras.filter((e) => e.startsWith('Associated') || e.startsWith('Cough') || e.startsWith('Difficulty')).join(' ')
      : 'No other symptoms reported.',
    investigations: labs.length
      ? labs.map(labText).join('; ') + '.'
      : documents.length ? 'No lab values found in the documents.' : 'No documents uploaded.',
    ayush: ayush && A('prakriti')
      ? `Prakriti: ${T('prakriti')}. Agni: ${T('agni')}. Koshtha: ${T('koshtha')}. Sleep: ${T('sleep')}.`
      : '',
  };

  return {
    ...summary,
    redFlags: detectRedFlags(answers),
    abnormalLabs: abnormal.map((l) => `${l.name} ${l.value} ${l.unit} (${l.flag})`),
    interactions: checkInteractions(docMeds),
    ayushMode: ayush,
    generatedAt: new Date().toISOString(),
  };
}

// ==================== POST /api/ai/summary ====================
const generateSummary = (req, res) => {
  try {
    const { answers, documents, ayush } = req.body;
    if (!answers) return res.status(400).json({ message: '`answers` is required.' });

    const result = buildSummary(answers, documents || [], ayush || false);
    return res.json(result);
  } catch (err) {
    console.error('generateSummary error:', err);
    return res.status(500).json({ message: 'Server error generating summary.' });
  }
};

module.exports = { generateSummary };
