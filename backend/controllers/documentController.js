/**
 * documentController.js - Multipart file upload and structured data extraction.
 * POST /api/documents/extract — accepts a single `file` field (PDF/JPG/PNG ≤10 MB).
 *
 * Uses the same deterministic hash logic as the frontend mock so the return shape
 * is identical. Swap the TEMPLATES object bodies for a real OCR call later.
 */
const path = require('path');

// ---- Deterministic hash on filename (same as frontend aiService.js) ----
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

// ---- Lab flag helper ----
const makeLab = (name, value, unit, low, high) => ({
  name, value, unit, low, high,
  flag: value < low ? 'low' : value > high ? 'high' : 'normal',
});

// ---- Date n days ago as YYYY-MM-DD ----
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);

// ---- Canned extraction templates per document type (mirrors frontend TEMPLATES) ----
const TEMPLATES = {
  prescription: (h) =>
    h % 2
      ? {
          provider: 'District Civil Hospital',
          diagnoses: ['Atrial fibrillation', 'Essential hypertension'],
          medications: [
            { name: 'Warfarin', dose: '5 mg', freq: 'Once daily' },
            { name: 'Aspirin', dose: '75 mg', freq: 'Once daily' },
            { name: 'Telmisartan', dose: '40 mg', freq: 'Once daily' },
          ],
        }
      : {
          provider: 'PHC Phagwara',
          diagnoses: ['Type 2 diabetes mellitus', 'Essential hypertension'],
          medications: [
            { name: 'Metformin', dose: '500 mg', freq: 'Twice daily' },
            { name: 'Telmisartan', dose: '40 mg', freq: 'Once daily' },
          ],
        },
  lab: () => ({
    provider: 'City Diagnostics',
    labs: [
      makeLab('Haemoglobin', 10.8, 'g/dL', 12, 16),
      makeLab('HbA1c', 8.1, '%', 4, 5.6),
      makeLab('Fasting glucose', 156, 'mg/dL', 70, 100),
      makeLab('Creatinine', 0.9, 'mg/dL', 0.6, 1.2),
      makeLab('TSH', 2.4, 'µIU/mL', 0.4, 4.2),
    ],
  }),
  discharge: () => ({
    provider: 'Government Medical College',
    diagnoses: ['Acute gastroenteritis with dehydration'],
    procedures: ['IV fluid resuscitation'],
    medications: [
      { name: 'Ondansetron', dose: '4 mg', freq: 'When needed' },
      { name: 'ORS', dose: '1 sachet', freq: 'After each loose motion' },
    ],
  }),
};

// ---- Infer document type from filename ----
const guessType = (name) =>
  /lab|blood|cbc|report|panel|test/i.test(name)
    ? 'lab'
    : /discharge/i.test(name)
    ? 'discharge'
    : 'prescription';

// ==================== POST /api/documents/extract ====================
const extractDocument = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded. Send a file field named "file".' });
    }

    const { originalname, size } = req.file;
    const h = hash(originalname);
    const type = guessType(originalname);
    const template = TEMPLATES[type](h);

    const result = {
      id: `doc_${h.toString(36)}_${Date.now().toString(36)}`,
      type,
      name: originalname,
      size,
      date: daysAgo(10 + (h % 380)),
      language: h % 3 === 0 ? 'Hindi + English' : 'English',
      confidence: 0.88 + (h % 10) / 100,
      diagnoses: [],
      medications: [],
      labs: [],
      procedures: [],
      ...template,
    };

    return res.json(result);
  } catch (err) {
    console.error('extractDocument error:', err);
    return res.status(500).json({ message: 'Server error processing document.' });
  }
};

module.exports = { extractDocument };
