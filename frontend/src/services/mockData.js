/**
 * mockData.js - Seed demo accounts, past history, and sample OPD queue data.
 * Demo data used while the backend is not connected. Everything here is invented.
 */
import { makeLab, daysAgo } from '@/utils/helpers'; // Lab flag builder and relative date generator

// ---- Default demo accounts (1 patient, 1 doctor, 1 admin) ----
export const SEED_USERS = [
  {
    id: 'p_demo', role: 'patient', name: 'Ramesh Kumar', phone: '9876543210', abha: '91-1234-5678-9012',
    password: 'patient123', dob: '1978-04-12', gender: 'male', bloodGroup: 'B+',
    address: 'Phagwara, Punjab', emergencyPhone: '9876500000',
  },
  {
    id: 'd_demo', role: 'doctor', name: 'Dr. Anjali Sharma', email: 'doctor@aiia.gov.in', password: 'doctor123',
    department: 'Kayachikitsa (Ayurveda)', registrationNo: 'DEMO-48213', active: true,
  },
  { id: 'a_demo', role: 'admin', name: 'Hospital Administrator', email: 'admin@aiia.gov.in', password: 'admin123' },
];

// ---- Sample past OPD consultations for the demo patient ----
export const SEED_HISTORY = [
  { id: 'h1', date: daysAgo(120), title: 'General Medicine OPD', doctor: 'Dr. S. Kaur', diagnosis: 'Seasonal allergic rhinitis', notes: 'Antihistamine for 5 days and steam inhalation advised.' },
  { id: 'h2', date: daysAgo(310), title: 'Kayachikitsa OPD', doctor: 'Vaidya R. Mishra', diagnosis: 'Amlapitta (hyperacidity)', notes: 'Diet changes and Avipattikar churna for 2 weeks.' },
];

// ---- Seed OPD queue factory helpers ----
// ISO timestamp `n` minutes ago (gives realistic waiting durations in the queue)
const mins = (n) => new Date(Date.now() - n * 60000).toISOString();
// Ensures every mock summary has all 9 standard clinical section keys
const sum = (o) => ({
  chiefComplaint: '', hpi: '', pastHistory: '', drugAllergy: '', family: '', personal: '', ros: '',
  investigations: '', ayush: '', ...o,
});
// Factory for extracted mock document records
const doc = (id, type, name, days, provider, extra = {}) => ({
  id, type, name, date: daysAgo(days), provider, language: 'English', confidence: 0.94,
  diagnoses: [], medications: [], labs: [], procedures: [], ...extra,
});

// Build initial waiting + completed patients for the doctor dashboard on first run
export function buildSeedQueue() {
  return [
    {
      id: 'q_seed1', userId: null, name: 'Sunita Devi', age: 58, gender: 'female', abha: '91-2211-3344-5566',
      department: 'General Medicine', token: 'E-101', priority: 'emergency', status: 'waiting', createdAt: mins(6),
      redFlags: ['Possible acute coronary syndrome: chest pain spreading to arm or jaw, with breathlessness or sweating'],
      summary: sum({
        chiefComplaint: 'Chest pain since today; severity: severe.',
        hpi: 'Presents with chest pain since today, severe. Pain spreads to the arm, jaw or back: yes. Breathlessness or sweating with the pain: yes.',
        pastHistory: 'Hypertension, diabetes. From documents: Essential hypertension, Type 2 diabetes mellitus.',
        drugAllergy: 'Current medicines (patient-reported): amlodipine, metformin. Allergies: none reported.',
        family: 'Heart disease (father).', personal: 'No smoking, no alcohol.',
        ros: 'Breathlessness with pain; sweating.',
        investigations: 'Lipid profile: LDL cholesterol 168 mg/dL (high; reference 0–100).',
      }),
      documents: [
        doc('d_s1a', 'prescription', 'prescription_march.pdf', 70, 'District Civil Hospital', {
          diagnoses: ['Essential hypertension', 'Type 2 diabetes mellitus'],
          medications: [{ name: 'Amlodipine', dose: '5 mg', freq: 'Once daily' }, { name: 'Metformin', dose: '500 mg', freq: 'Twice daily' }],
        }),
        doc('d_s1b', 'lab', 'lipid_profile.jpg', 40, 'City Diagnostics', {
          labs: [makeLab('Total cholesterol', 242, 'mg/dL', 0, 200), makeLab('LDL cholesterol', 168, 'mg/dL', 0, 100), makeLab('HDL cholesterol', 41, 'mg/dL', 40, 100)],
        }),
      ],
      abnormalLabs: ['Total cholesterol 242 mg/dL (high)', 'LDL cholesterol 168 mg/dL (high)'], interactions: [],
    },
    {
      id: 'q_seed2', userId: null, name: 'Kamla Bai', age: 65, gender: 'female', abha: '91-4488-1200-7733',
      department: 'General Medicine', token: 'A-102', priority: 'high', status: 'waiting', createdAt: mins(22),
      redFlags: ['Severe breathlessness reported with cough'],
      summary: sum({
        chiefComplaint: 'Cough or breathing problem for about a week; severity: severe.',
        hpi: 'Presents with cough with phlegm for about a week. Reports difficulty breathing: severe.',
        pastHistory: 'Asthma. From documents: Chronic obstructive pulmonary disease.',
        drugAllergy: 'Current medicines (patient-reported): inhaler (name not known). Allergies: dust or pollen.',
        family: 'None reported.', personal: 'Previously used tobacco.', ros: 'Cough with phlegm; breathlessness.',
        investigations: 'No lab values extracted.',
      }),
      documents: [doc('d_s2a', 'discharge', 'discharge_summary.pdf', 200, 'Government Medical College', {
        diagnoses: ['Chronic obstructive pulmonary disease'], procedures: ['Nebulisation'],
        medications: [{ name: 'Salbutamol inhaler', dose: '100 mcg', freq: 'As needed' }],
      })],
      abnormalLabs: [], interactions: [],
    },
    {
      id: 'q_seed3', userId: null, name: 'Meena Kumari', age: 34, gender: 'female', abha: '',
      department: 'General Medicine', token: 'A-103', priority: 'routine', status: 'waiting', createdAt: mins(35),
      redFlags: [],
      summary: sum({
        chiefComplaint: 'Fever for 2–3 days; severity: moderate.',
        hpi: 'Presents with fever. Duration: 2–3 days. Severity: moderate. Associated: chills, body ache.',
        pastHistory: 'None reported. From documents: Iron deficiency anaemia.',
        drugAllergy: 'Current medicines (patient-reported): paracetamol when needed. Allergies: none reported.',
        family: 'Diabetes (mother).', personal: 'No smoking, tobacco or alcohol.', ros: 'Chills; body ache.',
        investigations: 'Haemoglobin 10.2 g/dL (low; reference 12–16).',
      }),
      documents: [doc('d_s3a', 'lab', 'cbc_report.pdf', 25, 'Sehgal Pathology Lab', {
        labs: [makeLab('Haemoglobin', 10.2, 'g/dL', 12, 16), makeLab('WBC count', 7.4, '10³/µL', 4, 11), makeLab('Platelets', 210, '10³/µL', 150, 410)],
      })],
      abnormalLabs: ['Haemoglobin 10.2 g/dL (low)'], interactions: [],
    },
    {
      id: 'q_seed4', userId: null, name: 'Harbans Lal', age: 72, gender: 'male', abha: '91-7788-9900-1122',
      department: 'Kayachikitsa (AYUSH)', token: 'A-104', priority: 'routine', status: 'waiting', createdAt: mins(48),
      redFlags: [],
      summary: sum({
        chiefComplaint: 'Pain (joints) for more than a month; severity: moderate.',
        hpi: 'Presents with pain in the joints. Duration: more than a month. Severity: moderate.',
        pastHistory: 'Hypertension. Previous surgery: cataract (patient-reported).',
        drugAllergy: 'Current medicines (patient-reported): telmisartan, aspirin. Allergies: none reported.',
        family: 'Blood pressure.', personal: 'Tobacco: previous.', ros: 'Knee stiffness in the morning.',
        investigations: 'No lab values extracted.',
        ayush: 'Prakriti: Vata. Agni: irregular (Vishamagni). Koshtha: constipated. Sleep: light or disturbed.',
      }),
      documents: [doc('d_s4a', 'prescription', 'bp_prescription.jpg', 90, 'PHC Phagwara', {
        diagnoses: ['Essential hypertension'],
        medications: [{ name: 'Telmisartan', dose: '40 mg', freq: 'Once daily' }, { name: 'Aspirin', dose: '75 mg', freq: 'Once daily' }],
      })],
      abnormalLabs: [], interactions: [],
    },
    {
      id: 'q_seed5', userId: null, name: 'Gurpreet Singh', age: 46, gender: 'male', abha: '91-5566-7788-9900',
      department: 'General Medicine', token: 'A-105', priority: 'routine', status: 'waiting', createdAt: mins(61),
      redFlags: [],
      summary: sum({
        chiefComplaint: 'Skin problem for about a week; severity: mild.',
        hpi: 'Presents with a skin problem. Duration: about a week. Severity: mild. Associated: itching, rash.',
        pastHistory: 'Diabetes. From documents: Type 2 diabetes mellitus.',
        drugAllergy: 'Current medicines (patient-reported): metformin. Allergies: none reported.',
        family: 'Diabetes, blood pressure.', personal: 'Alcohol: occasional.', ros: 'Itching; rash.',
        investigations: 'HbA1c 9.4 % (high; reference 4–5.6). Fasting glucose 212 mg/dL (high; reference 70–100).',
      }),
      documents: [doc('d_s5a', 'lab', 'diabetes_panel.pdf', 14, 'Gill Diagnostics', {
        labs: [makeLab('HbA1c', 9.4, '%', 4, 5.6), makeLab('Fasting glucose', 212, 'mg/dL', 70, 100), makeLab('Creatinine', 0.9, 'mg/dL', 0.6, 1.2)],
      })],
      abnormalLabs: ['HbA1c 9.4 % (high)', 'Fasting glucose 212 mg/dL (high)'], interactions: [],
    },
    {
      id: 'q_seed6', userId: null, name: 'Anil Verma', age: 29, gender: 'male', abha: '',
      department: 'General Medicine', token: 'A-099', priority: 'routine', status: 'completed', createdAt: mins(150),
      completedAt: mins(110), redFlags: [],
      summary: sum({
        chiefComplaint: 'Stomach or digestion problem for 2–3 days; severity: mild.',
        hpi: 'Presents with acidity. Duration: 2–3 days. Severity: mild.',
        pastHistory: 'None reported.', drugAllergy: 'Current medicines: none. Allergies: none reported.',
        family: 'None reported.', personal: 'No smoking, tobacco or alcohol.', ros: 'Acidity.', investigations: 'None uploaded.',
      }),
      documents: [], abnormalLabs: [], interactions: [],
    },
  ];
}
