import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Activity, AlertTriangle, ArrowRight, Baby, Bell, BookOpen, Calendar, Camera,
  Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, ClipboardList,
  Clock, Download, Edit3, Eye, FileText, Filter, Globe, Heart, HeartPulse,
  HelpCircle, Home, Info, Lock, LogOut, Menu, MessageSquare, Mic, MicOff,
  Moon, Paperclip, Phone, Pill, Plus, RefreshCw, RotateCcw, Search, Send,
  Settings, Share2, Shield, ShieldAlert, Smartphone, Sparkles, Stethoscope,
  Trash2, Upload, User, UserCheck, UserPlus, Users, Volume2, Watch, Wifi,
  WifiOff, X, CheckSquare, Square, Sliders, Footprints, Thermometer, Scale
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts';

// ============================================================================
// 1. INITIAL DEMO DATA & LOCALSTORAGE PERSISTENCE
// ============================================================================

const STORAGE_KEY = 'maternalcare_connect_state_v1';

const INITIAL_STATE = {
  role: 'mother', // 'mother' | 'doctor' | 'chw'
  motherProfile: {
    name: 'Ananya Sharma',
    age: 29,
    week: 24,
    trimester: 2,
    edd: '2027-04-02',
    bloodGroup: 'O+',
    location: 'Patna, Bihar',
    phone: '+91 98765 43210',
    email: 'ananya.sharma@demo.maternalcare.io',
  },
  notifications: [
    { id: 'n1', title: 'Upcoming Prenatal Checkup', body: 'Dr. Meera Krishnan — Dec 15, 2026 at 10:30 AM', time: '2h ago', read: false, type: 'appointment' },
    { id: 'n2', title: 'Tdap Vaccination Window', body: 'Recommended between Weeks 27–36. Discuss with your OB-GYN.', time: '1d ago', read: false, type: 'reminder' },
    { id: 'n3', title: 'Doctor Note Received', body: 'Dr. Meera Krishnan reviewed your Week 23 blood pressure log.', time: '2d ago', read: true, type: 'clinical' },
  ],
  vitals: [
    { id: 'v1', metric: 'Blood Pressure', value: '116/74', numericValue: 116, secondaryValue: 74, unit: 'mmHg', date: '2026-12-11', time: '08:15', notes: 'Resting morning reading (Demo)', enteredBy: 'Mother' },
    { id: 'v2', metric: 'Heart Rate', value: '78', numericValue: 78, unit: 'bpm', date: '2026-12-11', time: '08:16', notes: 'Calm, after breakfast', enteredBy: 'Mother' },
    { id: 'v3', metric: 'SpO2', value: '98', numericValue: 98, unit: '%', date: '2026-12-10', time: '20:30', notes: 'Home pulse oximeter', enteredBy: 'Mother' },
    { id: 'v4', metric: 'Weight', value: '63.4', numericValue: 63.4, unit: 'kg', date: '2026-12-10', time: '07:45', notes: 'Weekly weight check', enteredBy: 'Mother' },
    { id: 'v5', metric: 'Blood Pressure', value: '118/76', numericValue: 118, secondaryValue: 76, unit: 'mmHg', date: '2026-12-08', time: '09:00', notes: 'Clinic visit reading', enteredBy: 'Dr. Meera Krishnan' },
    { id: 'v6', metric: 'Weight', value: '63.0', numericValue: 63.0, unit: 'kg', date: '2026-12-03', time: '07:50', notes: 'Week 23 check', enteredBy: 'Mother' },
    { id: 'v7', metric: 'Heart Rate', value: '81', numericValue: 81, unit: 'bpm', date: '2026-12-06', time: '18:10', notes: 'After light walk', enteredBy: 'Mother' },
  ],
  appointments: [
    { id: 'a1', doctorId: 'd1', doctorName: 'Dr. Meera Krishnan', specialty: 'OB-GYN', date: '2026-12-15', time: '10:30', type: 'Routine Prenatal & Glucose Screening', status: 'Confirmed', location: 'City Maternal Care Clinic' },
    { id: 'a2', doctorId: 'd2', doctorName: 'Dr. Rohan Deshmukh', specialty: 'Maternal Nutritionist', date: '2026-12-22', time: '15:00', type: 'Trimester 2 Nutrition Review', status: 'Scheduled', location: 'Video Consultation' },
  ],
  todos: [
    { id: 't1', text: 'Take prenatal iron & folic acid supplement after lunch', done: true },
    { id: 't2', text: '20-minute gentle evening walk', done: false },
    { id: 't3', text: 'Log evening blood pressure reading', done: false },
    { id: 't4', text: 'Drink 2.5L water throughout the day', done: false },
  ],
  hospitalBag: [
    { id: 'hb1', category: 'Mom', item: 'Comfortable front-open maternity gowns (2)', packed: true },
    { id: 'hb2', category: 'Mom', item: 'Slip-resistant slippers & warm socks', packed: true },
    { id: 'hb3', category: 'Mom', item: 'Toiletries, lip balm & nursing pads', packed: false },
    { id: 'hb4', category: 'Baby', item: 'Soft cotton onesies & swaddle blankets (3)', packed: true },
    { id: 'hb5', category: 'Baby', item: 'Newborn diapers & gentle wipes', packed: false },
    { id: 'hb6', category: 'Documents', item: 'Antenatal file, ultrasound reports & ID', packed: true },
    { id: 'hb7', category: 'Documents', item: 'Insurance card & emergency contact sheet', packed: false },
    { id: 'hb8', category: 'Partner', item: 'Phone chargers, snacks & spare clothes', packed: false },
  ],
  moodLogs: [
    { id: 'm1', date: '2026-12-06', mood: 'Calm', score: 4, sleep: '7.5h', q1: 'Slept comfortably with side pillow', q2: 'Felt baby kicks after dinner', q3: 'Looking forward to ultrasound', notes: 'Peaceful Sunday' },
    { id: 'm2', date: '2026-12-07', mood: 'Grateful', score: 5, sleep: '7.8h', q1: 'Good energy in morning', q2: 'Supportive call with sister', q3: 'Preparing nursery list', notes: '' },
    { id: 'm3', date: '2026-12-08', mood: 'Tired', score: 3, sleep: '6.2h', q1: 'Mild lower back ache', q2: 'Clinic visit went smoothly', q3: 'Need earlier bedtime', notes: 'Long day at work' },
    { id: 'm4', date: '2026-12-09', mood: 'Anxious', score: 2, sleep: '5.9h', q1: 'Woke up twice at night', q2: 'Worried about glucose test', q3: 'Practiced deep breathing', notes: 'Will ask Dr. Meera' },
    { id: 'm5', date: '2026-12-10', mood: 'Calm', score: 4, sleep: '7.4h', q1: 'Rested well', q2: 'Evening walk helped mood', q3: 'Feeling supported', notes: '' },
  ],
  screenings: [
    { id: 's1', type: 'EPDS', date: '2026-11-28', score: 6, maxScore: 30, summary: 'Demo Simulated Score: Low distress range (Non-diagnostic)', clinicianStatus: 'Reviewed by Dr. Meera Krishnan', flagged: false },
  ],
  doctors: [
    {
      id: 'd1', name: 'Dr. Meera Krishnan', credentials: 'MD, OB-GYN', hospital: 'City Maternal Care Clinic',
      experience: '14 yrs', rating: '4.9', phone: '+91 98111 22334', connected: true,
      consent: { vitals: true, pregnancyHistory: true, sleepActivity: true, mentalWellbeing: true, documents: true }
    },
    {
      id: 'd2', name: 'Dr. Rohan Deshmukh', credentials: 'MSc, Maternal Nutrition', hospital: 'WellStart Maternal Wellness',
      experience: '9 yrs', rating: '4.8', phone: '+91 98222 33445', connected: true,
      consent: { vitals: true, pregnancyHistory: true, sleepActivity: true, mentalWellbeing: false, documents: false }
    },
    {
      id: 'd3', name: 'Dr. Kavitha Nair', credentials: 'MD, Perinatal Psychiatrist', hospital: 'Mindful Motherhood Centre',
      experience: '11 yrs', rating: '4.9', phone: '+91 98333 44556', connected: false,
      consent: { vitals: false, pregnancyHistory: true, sleepActivity: false, mentalWellbeing: true, documents: false }
    },
  ],
  messages: [
    { id: 'msg1', doctorId: 'd1', sender: 'doctor', text: 'Hello Ananya! Your Week 23 blood pressure and weight trends look steady. Remember to stay hydrated before Tuesday’s glucose screening.', time: 'Dec 10, 4:15 PM' },
    { id: 'msg2', doctorId: 'd1', sender: 'mother', text: 'Thank you Dr. Meera! Should I fast for 8 hours before the test?', time: 'Dec 10, 4:40 PM' },
    { id: 'msg3', doctorId: 'd1', sender: 'doctor', text: 'Yes, an overnight fast of 8 hours with plain water allowed is ideal. See you at 10:30 AM.', time: 'Dec 10, 5:02 PM' },
  ],
  documents: [
    { id: 'doc1', title: '20-Week Anomaly Ultrasound Report', category: 'Ultrasound Reports', date: '2026-11-14', size: '1.8 MB', sharedWithDoctor: true, summary: 'Demo Summary: Normal fetal biometry, placenta posterior, amniotic fluid adequate.' },
    { id: 'doc2', title: 'Prenatal Iron & Calcium Prescription', category: 'Prescriptions', date: '2026-11-28', size: '420 KB', sharedWithDoctor: true, summary: 'Demo OCR Confirmed: Ferrous Ascorbate + Folic Acid 1 tab daily; Calcium Citrate 500mg.' },
    { id: 'doc3', title: 'Trimester 2 Complete Blood Count (CBC)', category: 'Blood Tests', date: '2026-12-02', size: '610 KB', sharedWithDoctor: true, summary: 'Demo Summary: Hemoglobin 11.8 g/dL, Platelets within lab reference range.' },
  ],
  emergencyContacts: [
    { id: 'ec1', name: 'Vikram Sharma', relation: 'Spouse / Primary Contact', phone: '+91 98765 00001' },
    { id: 'ec2', name: 'Sunita Sharma', relation: 'Mother', phone: '+91 98765 00002' },
  ],
  wearables: [
    { id: 'w1', name: 'Apple Health / Health Connect', type: 'Smartphone Health Platform', status: 'Simulated Demo Sync', lastSync: 'Today, 09:00 AM', supported: true, connected: true, permissions: { steps: true, sleep: true, hr: false } },
    { id: 'w2', name: 'Smartwatch (Apple Watch / WearOS)', type: 'Smartwatch', status: 'Coming Soon', lastSync: 'Not connected', supported: false, connected: false, permissions: { steps: false, sleep: false, hr: false } },
    { id: 'w3', name: 'Oura / Ultrahuman Smart Ring', type: 'Smart Ring', status: 'Coming Soon', lastSync: 'Not connected', supported: false, connected: false, permissions: { steps: false, sleep: false, hr: false } },
    { id: 'w4', name: 'Bluetooth Pulse Oximeter (SpO2)', type: 'Compatible SpO2 Device', status: 'Coming Soon', lastSync: 'Not connected', supported: false, connected: false, permissions: { steps: false, sleep: false, hr: false } },
    { id: 'w5', name: 'Smart Sleep Mat', type: 'Sleep Monitoring', status: 'Coming Soon', lastSync: 'Not connected', supported: false, connected: false, permissions: { steps: false, sleep: false, hr: false } },
  ],
  doctorClinicalNotes: [
    { id: 'cn1', patientId: 'p1', date: '2026-12-08', author: 'Dr. Meera Krishnan', note: 'Fundal height appropriate for 24 weeks. Fetal heart tones reassuring. Scheduled OGTT for next week.' }
  ],
  doctorReferrals: [
    { id: 'ref1', patientId: 'p1', patientName: 'Ananya Sharma', to: 'Dr. Rohan Deshmukh (Nutrition)', reason: 'Iron-rich dietary optimization', status: 'Scheduled', date: '2026-12-08' },
    { id: 'ref2', patientId: 'p2', patientName: 'Priya Verma', to: 'Perinatal Cardiology', reason: 'Elevated BP follow-up (138/88)', status: 'Pending', date: '2026-12-10' },
  ],
  doctorConcerningReadings: [
    { id: 'cr1', patientId: 'p2', patientName: 'Priya Verma', week: 31, reading: 'BP 138/88 mmHg (2 consecutive logs)', date: '2026-12-10', status: 'Pending Review', severity: 'High' },
    { id: 'cr2', patientId: 'p3', patientName: 'Ritu Kumari', week: 28, reading: 'EPDS Demo Screening Score: 13', date: '2026-12-09', status: 'Pending Review', severity: 'Medium' },
  ],
  chwMothers: [
    { id: 'chw1', name: 'Ananya Sharma', age: 29, week: 24, village: 'East Lakshmi Nagar', nextVisit: '2026-12-15', screeningStatus: 'Up to date', referralStatus: 'None', phone: '+91 98765 43210' },
    { id: 'chw2', name: 'Meena Devi', age: 25, week: 32, village: 'Ramkrishan Nagar', nextVisit: '2026-12-13', screeningStatus: 'Pending EPDS', referralStatus: 'Scheduled', phone: '+91 98765 11223' },
    { id: 'chw3', name: 'Pooja Kumari', age: 22, week: 16, village: 'Kankarbagh Sector B', nextVisit: '2026-12-18', screeningStatus: 'Pending T2 Check', referralStatus: 'Pending', phone: '+91 98765 22334' },
    { id: 'chw4', name: 'Suman Yadav', age: 30, week: 36, village: 'Phulwari Sharif', nextVisit: '2026-12-12', screeningStatus: 'Up to date', referralStatus: 'Completed', phone: '+91 98765 33445' },
  ],
  settings: {
    appointmentReminders: true,
    dailyCheckinReminders: true,
    voiceAutoRead: false,
    highContrastEmergency: true,
  }
};

// Static Reference Data for Smart Search, Journey, and Doctor Portal Demo Patients
const DEMO_FOODS = [
  { id: 'f1', name: 'Spinach & Dark Leafy Greens', category: 'Eat', calories: '23 kcal / 100g', nutrients: [{ name: 'Folate', pct: 92 }, { name: 'Iron', pct: 68 }, { name: 'Calcium', pct: 45 }], benefits: 'Rich in natural folate supporting neural tube development and plant-based iron.', risks: 'Wash thoroughly to remove soil bacteria before consuming raw.', alternatives: 'Kale, fenugreek leaves (methi), broccoli' },
  { id: 'f2', name: 'Low-Mercury Cooked Salmon', category: 'Eat', calories: '208 kcal / 100g', nutrients: [{ name: 'Omega-3 DHA', pct: 95 }, { name: 'Protein', pct: 85 }, { name: 'Vitamin D', pct: 75 }], benefits: 'Excellent source of DHA omega-3 fatty acids for fetal brain and retinal development.', risks: 'Must be thoroughly cooked (avoid raw sushi/smoked uncooked fish).', alternatives: 'Walnuts, chia seeds, sardines (cooked)' },
  { id: 'f3', name: 'Unripe / Semi-Ripe Papaya', category: 'Avoid', calories: '43 kcal / 100g', nutrients: [{ name: 'Vitamin C', pct: 70 }, { name: 'Fiber', pct: 40 }], benefits: 'Fully ripe papaya is nutritious in moderation, but unripe papaya contains latex.', risks: 'Unripe papaya latex may trigger uterine contractions; avoid unripe/green papaya.', alternatives: 'Ripe mango, oranges, guava, kiwi' },
  { id: 'f4', name: 'Unpasteurized Soft Cheeses', category: 'Avoid', calories: '334 kcal / 100g', nutrients: [{ name: 'Calcium', pct: 60 }, { name: 'Protein', pct: 55 }], benefits: 'Dairy provides calcium, but only when pasteurized.', risks: 'Unpasteurized brie, feta, or queso fresco may carry Listeria bacteria.', alternatives: 'Pasteurized paneer, cheddar, Greek yogurt' },
  { id: 'f5', name: 'Caffeine (Coffee & Tea)', category: 'Limit', calories: '2 kcal / cup', nutrients: [{ name: 'Antioxidants', pct: 35 }], benefits: 'Mild alertness boost in small amounts.', risks: 'High caffeine intake is associated with low birth weight. Most guidelines advise limiting under 200mg/day.', alternatives: 'Decaf herbal infusions (ginger, rooibos), warm milk' },
  { id: 'f6', name: 'Soaked Almonds & Walnuts', category: 'Eat', calories: '579 kcal / 100g', nutrients: [{ name: 'Healthy Fats', pct: 88 }, { name: 'Vitamin E', pct: 80 }, { name: 'Magnesium', pct: 72 }], benefits: 'Sustained energy, magnesium for muscle cramps, and plant omega-3s.', risks: 'Avoid if you have a known tree-nut allergy; keep portions moderate.', alternatives: 'Pumpkin seeds, roasted chickpeas' },
];

const DEMO_MEDICINES = [
  { id: 'med1', name: 'Folic Acid (Vitamin B9)', purpose: 'Prenatal Nutritional Supplement', uses: 'Commonly prescribed before conception and during pregnancy to support healthy neural tube development.', safetyNotice: 'Routine prenatal dosing is determined by your obstetrician based on your medical history.', cautions: 'Do not exceed prescribed daily dosage without consulting your doctor.' },
  { id: 'med2', name: 'Acetaminophen / Paracetamol', purpose: 'Pain Reliever & Fever Reducer', uses: 'Used for mild-to-moderate aches, headaches, or fever.', safetyNotice: 'Always confirm appropriate dose and duration with your obstetrician or pharmacist before use during pregnancy.', cautions: 'Avoid combining multiple products containing acetaminophen; seek care for persistent fever.' },
  { id: 'med3', name: 'Ibuprofen (NSAID)', purpose: 'Anti-inflammatory Pain Reliever', uses: 'Used for inflammation and pain in general adult care.', safetyNotice: 'Non-steroidal anti-inflammatory drugs carry specific pregnancy precautions, especially in later trimesters. Consult your OB-GYN before taking any NSAID.', cautions: 'Do not self-medicate during pregnancy; ask your clinician for safer alternatives.' },
  { id: 'med4', name: 'Ferrous Ascorbate / Iron Supplement', purpose: 'Iron Deficiency Support', uses: 'Supports maternal red blood cell production and helps prevent pregnancy anemia.', safetyNotice: 'Dosing should match your hemoglobin lab results as reviewed by your clinician.', cautions: 'May cause mild constipation or dark stools; take with vitamin C and separate from calcium tablets.' },
];

const DEMO_SYMPTOMS = [
  { id: 'sym1', name: 'Mild Ankle & Foot Swelling', urgency: 'Routine', explanations: 'Increased blood volume and gentle pressure from the growing uterus on pelvic veins commonly cause mild fluid retention in Trimester 2–3.', homeCare: ['Elevate feet for 15–20 minutes when resting', 'Stay hydrated and wear comfortable, supportive footwear', 'Avoid standing still for long periods'], consult: 'Mention at your next routine prenatal appointment.', warnings: 'Seek urgent medical care if swelling is sudden, severe, affects your face/hands, or occurs in only one leg with pain/redness.' },
  { id: 'sym2', name: 'Heartburn & Acid Reflux', urgency: 'Routine', explanations: 'Pregnancy hormones relax the valve between the stomach and esophagus, while the growing uterus gently presses upward.', homeCare: ['Eat smaller, more frequent meals', 'Avoid lying flat for 2–3 hours after eating', 'Elevate your upper body slightly with pillows at night'], consult: 'Ask your obstetrician before using any over-the-counter antacids.', warnings: 'Seek prompt care if accompanied by severe upper-right abdominal pain, chest pain, or shortness of breath.' },
  { id: 'sym3', name: 'Lower Back Ache', urgency: 'Routine', explanations: 'Shifting center of gravity and pregnancy hormones loosening pelvic ligaments can strain lower back muscles.', homeCare: ['Use a supportive cushion behind your lower back when sitting', 'Sleep on your left side with a pillow between your knees', 'Practice gentle prenatal stretches approved by your doctor'], consult: 'Discuss with your OB-GYN or a prenatal physiotherapist if persistent.', warnings: 'Seek urgent evaluation if pain is rhythmic/cramping, accompanied by fever, vaginal bleeding, or numbness in legs.' },
  { id: 'sym4', name: 'Severe Headache with Vision Changes', urgency: 'Urgent', explanations: 'A severe, persistent headache accompanied by blurred vision, flashing lights, or upper abdominal pain requires immediate clinical evaluation to rule out pregnancy-related blood pressure conditions.', homeCare: ['Do not wait for it to pass on its own', 'Rest quietly while arranging immediate medical transport or calling your OB-GYN'], consult: 'Contact your obstetrician or go to the nearest emergency maternity unit immediately.', warnings: 'Emergency Warning Sign — Call 112 / 108 or visit urgent obstetric care immediately.' },
];

const HEALTH_DATA_DAILY = [
  { label: '6 AM', sleep: 7.4, steps: 450, screen: 0.4, activeMin: 5 },
  { label: '10 AM', sleep: 0, steps: 1850, screen: 1.2, activeMin: 18 },
  { label: '2 PM', sleep: 0.5, steps: 3200, screen: 2.1, activeMin: 28 },
  { label: '6 PM', sleep: 0, steps: 5120, screen: 3.0, activeMin: 42 },
  { label: '10 PM', sleep: 0, steps: 5840, screen: 3.8, activeMin: 48 },
];
const HEALTH_DATA_WEEKLY = [
  { label: 'Mon', sleep: 7.2, steps: 5400, screen: 3.6, activeMin: 35 },
  { label: 'Tue', sleep: 7.8, steps: 6200, screen: 3.1, activeMin: 44 },
  { label: 'Wed', sleep: 6.4, steps: 4100, screen: 4.2, activeMin: 25 },
  { label: 'Thu', sleep: 7.5, steps: 5900, screen: 3.4, activeMin: 40 },
  { label: 'Fri', sleep: 7.1, steps: 5840, screen: 3.8, activeMin: 48 },
  { label: 'Sat', sleep: 8.1, steps: 6700, screen: 2.9, activeMin: 52 },
  { label: 'Sun', sleep: 7.6, steps: 4950, screen: 3.2, activeMin: 34 },
];
const HEALTH_DATA_MONTHLY = [
  { label: 'Wk 21', sleep: 7.3, steps: 5300, screen: 3.5, activeMin: 36 },
  { label: 'Wk 22', sleep: 7.5, steps: 5750, screen: 3.3, activeMin: 41 },
  { label: 'Wk 23', sleep: 7.0, steps: 5100, screen: 3.8, activeMin: 34 },
  { label: 'Wk 24', sleep: 7.4, steps: 5600, screen: 3.4, activeMin: 40 },
];

const WEEK_MILESTONES = {
  12: { size: 'Plum (~5.4 cm)', baby: 'Reflexes are developing and fingers and toes are fully separated.', mom: 'End of Trimester 1; nausea often begins to ease.' },
  16: { size: 'Avocado (~11.6 cm)', baby: 'Baby can hear muffled sounds and facial muscles are active.', mom: 'You may notice a gentle baby bump and improved energy.' },
  20: { size: 'Banana (~25.6 cm)', baby: 'Halfway milestone! Anomaly scan checks organ development.', mom: 'First flutters (quickening) are often felt around this week.' },
  24: { size: 'Ear of Corn (~30 cm)', baby: 'Lungs are developing tiny branches and inner ear controls balance.', mom: 'Glucose screening is typically scheduled between Weeks 24–28.' },
  28: { size: 'Eggplant (~37.6 cm)', baby: 'Welcome to Trimester 3! Baby blinks and has sleep-wake cycles.', mom: 'Tdap vaccine window opens; prenatal visits become more frequent.' },
  32: { size: 'Squash (~42.4 cm)', baby: 'Practicing breathing movements and gaining healthy baby fat.', mom: 'Monitor daily kick counts and rest on your left side.' },
  36: { size: 'Papaya (~47.4 cm)', baby: 'Baby is nearly full-term and may settle head-down.', mom: 'Finalize your hospital bag and birth preferences.' },
  40: { size: 'Watermelon (~51 cm)', baby: 'Full term and ready to meet you!', mom: 'Watch for regular contractions or water breaking.' },
};

const OTHER_DOCTOR_PATIENTS = [
  { id: 'p2', name: 'Priya Verma', age: 31, week: 31, trimester: 3, edd: '2027-02-12', flag: 'BP Review', lastBP: '138/88 mmHg', lastHR: '84 bpm', consent: { vitals: true, pregnancyHistory: true, sleepActivity: true, mentalWellbeing: true, documents: true } },
  { id: 'p3', name: 'Ritu Kumari', age: 26, week: 28, trimester: 3, edd: '2027-03-04', flag: 'EPDS Review', lastBP: '114/72 mmHg', lastHR: '76 bpm', consent: { vitals: true, pregnancyHistory: true, sleepActivity: false, mentalWellbeing: true, documents: true } },
  { id: 'p4', name: 'Neha Gupta', age: 28, week: 18, trimester: 2, edd: '2027-05-14', flag: 'Routine', lastBP: '110/70 mmHg', lastHR: '74 bpm', consent: { vitals: true, pregnancyHistory: true, sleepActivity: true, mentalWellbeing: false, documents: true } },
  { id: 'p5', name: 'Sanya Roy', age: 33, week: 35, trimester: 3, edd: '2027-01-16', flag: 'Routine', lastBP: '120/78 mmHg', lastHR: '80 bpm', consent: { vitals: true, pregnancyHistory: true, sleepActivity: true, mentalWellbeing: true, documents: true } },
];

// ============================================================================
// 2. ILLUSTRATED ANSWER COMPONENT (MODULE 1 SPECIAL REQUIREMENT)
// ============================================================================

const ILLUSTRATED_GUIDES = {
  sleep: {
    title: 'Safe & Comfortable Sleeping Positions (Trimester 2–3)',
    diagramType: 'sleep',
    summary: 'Sleeping on your left side with pillow support helps optimize blood flow to the placenta and reduces pressure on your lower back.',
    steps: [
      'Lie comfortably on your left side (SOS — Sleep on Side) to keep pressure off the inferior vena cava.',
      'Place a firm pillow between your bent knees to align your hips and ease pelvic strain.',
      'Tuck a soft wedge or folded towel under your growing belly for gentle support.',
      'Place a supportive pillow behind your back so you stay comfortably angled if you shift at night.'
    ],
    precautions: 'Avoid lying flat on your back for prolonged periods after Week 20. If you wake up on your back, simply roll calmly onto your side—no need to panic.',
    consult: 'Consult your obstetrician if you experience shortness of breath when lying down, persistent insomnia, or severe hip/pelvic pain.'
  },
  sitStand: {
    title: 'How to Sit and Stand Safely During Pregnancy',
    diagramType: 'sitStand',
    summary: 'As your center of gravity shifts, mindful transitions protect your lower back and prevent sudden dizziness.',
    steps: [
      'When sitting, keep both feet flat on the floor and place a small cushion behind your lower lumbar curve.',
      'To stand up, scoot forward to the edge of the chair first so your weight is centered over your feet.',
      'Place your hands on the armrests or thighs and push up smoothly using your leg muscles—not your lower back.',
      'Pause for 2–3 seconds after standing to let your blood pressure adjust before walking.'
    ],
    precautions: 'Avoid crossing your legs for long periods, which can slow circulation and worsen ankle swelling.',
    consult: 'Contact your doctor if standing up frequently causes lightheadedness, blurred vision, or fainting.'
  },
  walking: {
    title: 'Safe Daily Walking Guidance',
    diagramType: 'walking',
    summary: 'Gentle, regular walking supports circulation, mood, and stamina throughout a healthy pregnancy.',
    steps: [
      'Wear cushioned, slip-resistant shoes with good arch support.',
      'Keep your shoulders relaxed, chin level, and take comfortable, natural strides.',
      'Use the "Talk Test": you should be able to hold a light conversation comfortably while walking.',
      'Carry a water bottle and aim for 15–30 minutes on flat, well-lit paths.'
    ],
    precautions: 'Avoid overheating, uneven terrain, or walking to exhaustion. Stop immediately if you feel dizzy or cramped.',
    consult: 'Check with your OB-GYN before starting or changing any exercise routine, especially if you have placenta previa or high blood pressure.'
  }
};

function PostureSVG({ type }) {
  if (type === 'sleep') {
    return (
      <svg viewBox="0 0 360 150" className="w-full h-36 bg-[#FFF0F4] rounded-xl border border-[#F8D7E0]">
        {/* Mattress */}
        <rect x="20" y="112" width="320" height="18" rx="6" fill="#FCE7F3" />
        {/* Head Pillow */}
        <rect x="35" y="92" width="52" height="20" rx="8" fill="#FBCFE8" stroke="#DB2777" strokeWidth="1.5" />
        {/* Mother Side-Lying Silhouette */}
        <circle cx="66" cy="78" r="14" fill="#9D174D" opacity="0.88" />
        <path d="M80 82 Q135 66 195 84 Q205 94 195 104 Q140 112 85 100 Z" fill="#DB2777" opacity="0.82" />
        {/* Belly Support Wedge */}
        <path d="M132 104 L166 104 L156 112 L132 112 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="1.2" />
        {/* Legs bent with Knee Pillow */}
        <path d="M192 92 L248 80 L292 104" fill="none" stroke="#DB2777" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
        <ellipse cx="242" cy="96" rx="18" ry="10" fill="#FBCFE8" stroke="#DB2777" strokeWidth="1.5" />
        <path d="M192 102 L244 106 L288 110" fill="none" stroke="#9D174D" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
        {/* Labels */}
        <text x="34" y="26" fontSize="11" fill="#9D174D" fontWeight="600">Left-Side Posture (SOS)</text>
        <text x="122" y="143" fontSize="9.5" fill="#92400E">Belly Wedge</text>
        <text x="220" y="143" fontSize="9.5" fill="#9D174D">Knee Pillow</text>
      </svg>
    );
  }
  if (type === 'sitStand') {
    return (
      <svg viewBox="0 0 360 150" className="w-full h-36 bg-[#FFF0F4] rounded-xl border border-[#F8D7E0]">
        {/* Chair */}
        <path d="M90 55 L90 118 M90 95 L145 95 L145 118" stroke="#9D174D" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.55" />
        {/* Lumbar Pillow */}
        <ellipse cx="98" cy="82" rx="7" ry="14" fill="#FBCFE8" stroke="#DB2777" strokeWidth="1.5" />
        {/* Seated Figure */}
        <circle cx="112" cy="42" r="11" fill="#9D174D" opacity="0.88" />
        <path d="M112 55 L112 90 L146 90 L150 118" fill="none" stroke="#DB2777" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        {/* Arrow */}
        <path d="M175 80 L215 80 M207 73 L215 80 L207 87" stroke="#EC4899" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        {/* Standing Figure */}
        <circle cx="255" cy="34" r="11" fill="#9D174D" opacity="0.88" />
        <path d="M255 47 L255 88 L250 118 M255 88 L264 118" fill="none" stroke="#DB2777" strokeWidth="9" strokeLinecap="round" />
        <text x="72" y="138" fontSize="10" fill="#7E5566">Lumbar Support &amp; Flat Feet</text>
        <text x="224" y="138" fontSize="10" fill="#9D174D" fontWeight="600">Rise Slowly Using Legs</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 360 150" className="w-full h-36 bg-[#FFF0F4] rounded-xl border border-[#F8D7E0]">
      <line x1="25" y1="120" x2="335" y2="120" stroke="#F8D7E0" strokeWidth="3" strokeLinecap="round" />
      <circle cx="165" cy="36" r="12" fill="#9D174D" opacity="0.88" />
      <path d="M165 50 L165 86 L146 118 M165 86 L186 118" fill="none" stroke="#DB2777" strokeWidth="9" strokeLinecap="round" />
      <path d="M165 58 L148 78 M165 58 L184 74" fill="none" stroke="#DB2777" strokeWidth="6" strokeLinecap="round" />
      <text x="95" y="140" fontSize="10.5" fill="#9D174D" fontWeight="600">Relaxed Shoulders • Flat Path • Comfortable Pace</text>
    </svg>
  );
}

function IllustratedAnswer({ guide, onSpeak }) {
  return (
    <div className="mt-2 bg-white border border-[#F8D7E0] rounded-2xl p-4 shadow-sm space-y-3.5 text-left">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#9D174D] bg-[#FCE7F3] px-2 py-0.5 rounded-full">
            <Sparkles className="w-3 h-3" /> Illustrated Guidance (Demo)
          </span>
          <h4 className="text-base font-semibold text-[#4A152C] mt-1">{guide.title}</h4>
        </div>
        <button
          onClick={() => onSpeak(`${guide.title}. ${guide.summary} ${guide.steps.join(' ')}`)}
          className="flex items-center gap-1.5 text-xs font-medium text-[#9D174D] bg-[#FCE7F3] hover:bg-[#FBCFE8] px-2.5 py-1.5 rounded-lg transition-colors shrink-0"
        >
          <Volume2 className="w-3.5 h-3.5" /> Listen
        </button>
      </div>

      <PostureSVG type={guide.diagramType} />

      <p className="text-sm text-[#4A2B38] leading-relaxed">{guide.summary}</p>

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#7E5566]">Step-by-Step Posture Guide</p>
        <ol className="space-y-1.5">
          {guide.steps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-sm text-[#4A2B38]">
              <span className="w-5 h-5 rounded-full bg-[#DB2777] text-white text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
        <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3">
          <p className="text-xs font-semibold text-amber-800 flex items-center gap-1.5 mb-1">
            <AlertTriangle className="w-3.5 h-3.5" /> Important Precautions
          </p>
          <p className="text-xs text-amber-900/90 leading-relaxed">{guide.precautions}</p>
        </div>
        <div className="bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl p-3">
          <p className="text-xs font-semibold text-[#4A152C] flex items-center gap-1.5 mb-1">
            <Stethoscope className="w-3.5 h-3.5 text-[#DB2777]" /> When to Consult a Doctor
          </p>
          <p className="text-xs text-[#4A2B38] leading-relaxed">{guide.consult}</p>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 3. UNIFIED VOICE INTERACTION MODAL (MODULE 9)
// ============================================================================

function VoiceModal({ isOpen, onClose, onTranscriptConfirm, contextLabel = 'Voice Input' }) {
  const [stage, setStage] = useState('permission'); // 'permission' | 'listening' | 'processing' | 'preview'
  const [seconds, setSeconds] = useState(0);
  const [transcript, setTranscript] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setStage('permission');
      setSeconds(0);
      setTranscript('');
    }
  }, [isOpen]);

  useEffect(() => {
    let timer;
    if (stage === 'listening') {
      timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    }
    return () => clearInterval(timer);
  }, [stage]);

  if (!isOpen) return null;

  const sampleByContext = () => {
    if (contextLabel.includes('Symptom')) return 'I have mild ankle swelling in the evening and occasional heartburn after dinner.';
    if (contextLabel.includes('Wellbeing')) return 'I felt calm today after my evening walk, though I was a little tired in the afternoon.';
    return 'How should I sleep during pregnancy in week 24?';
  };

  const handleStopRecording = () => {
    setStage('processing');
    setTimeout(() => {
      setTranscript(sampleByContext());
      setStage('preview');
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#3B1022]/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-[#F8D7E0] shadow-xl max-w-md w-full p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#DB2777]">Voice Interaction • Demo</span>
            <h3 className="text-lg font-semibold text-[#4A152C]">{contextLabel}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-[#7E5566] hover:text-[#4A152C] hover:bg-[#FFF0F4]">
            <X className="w-5 h-5" />
          </button>
        </div>

        {stage === 'permission' && (
          <div className="text-center space-y-4 py-2">
            <div className="w-16 h-16 rounded-full bg-[#FCE7F3] text-[#DB2777] flex items-center justify-center mx-auto">
              <Mic className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-[#4A152C]">Allow Microphone Access (Simulated)</p>
              <p className="text-xs text-[#7E5566] mt-1">
                Hands-free speech-to-text lets you ask pregnancy questions, describe symptoms, or log wellbeing reflections.
              </p>
            </div>
            <div className="flex gap-2 justify-center pt-1">
              <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-[#7E5566] bg-[#FFF0F4] hover:bg-[#FCE7F3] rounded-xl">
                Cancel
              </button>
              <button onClick={() => setStage('listening')} className="px-5 py-2 text-sm font-medium text-white bg-[#DB2777] hover:bg-[#BE185D] rounded-xl">
                Enable &amp; Start Listening
              </button>
            </div>
          </div>
        )}

        {stage === 'listening' && (
          <div className="text-center space-y-5 py-3">
            <div className="flex items-center justify-center gap-1.5 h-16">
              {[28, 48, 36, 56, 40, 52, 30].map((h, i) => (
                <div
                  key={i}
                  className="w-2 bg-[#EC4899] rounded-full animate-pulse"
                  style={{ height: `${h}px`, animationDelay: `${i * 120}ms` }}
                />
              ))}
            </div>
            <div>
              <p className="text-sm font-semibold text-[#9D174D]">Listening... 0:{seconds < 10 ? `0${seconds}` : seconds}</p>
              <p className="text-xs text-[#7E5566] mt-1">Speak naturally. Click stop when finished.</p>
            </div>
            <button onClick={handleStopRecording} className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-xl">
              <MicOff className="w-4 h-4" /> Stop Recording
            </button>
          </div>
        )}

        {stage === 'processing' && (
          <div className="text-center space-y-3 py-6">
            <RefreshCw className="w-8 h-8 text-[#DB2777] animate-spin mx-auto" />
            <p className="text-sm font-medium text-[#4A2B38]">Transcribing speech (Simulated)...</p>
          </div>
        )}

        {stage === 'preview' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#7E5566] uppercase mb-1.5">Transcription Preview (Editable)</label>
              <textarea
                rows={3}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                className="w-full rounded-xl border border-[#F8D7E0] p-3 text-sm text-[#4A2B38] focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <button onClick={() => { setSeconds(0); setStage('listening'); }} className="text-xs font-medium text-[#7E5566] hover:text-[#4A152C]">
                Re-record
              </button>
              <div className="flex gap-2">
                <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-[#7E5566] bg-[#FFF0F4] rounded-xl">
                  Cancel
                </button>
                <button
                  onClick={() => { onTranscriptConfirm(transcript); onClose(); }}
                  className="px-4 py-2 text-sm font-medium text-white bg-[#DB2777] hover:bg-[#BE185D] rounded-xl"
                >
                  Use Transcription
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 4. MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // Load persisted state
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...INITIAL_STATE, ...JSON.parse(saved) } : INITIAL_STATE;
    } catch {
      return INITIAL_STATE;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [state]);

  // UI Navigation & Overlays
  const [motherTab, setMotherTab] = useState('overview');
  const [doctorTab, setDoctorTab] = useState('overview');
  const [chwTab, setChwTab] = useState('roster');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [toasts, setToasts] = useState([]);

  // Voice Modal State
  const [voiceModal, setVoiceModal] = useState({ open: false, context: 'Voice Input', onConfirm: () => {} });

  // Toast helper
  const showToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  // Text-to-Speech helper
  const speakText = (text) => {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 0.96;
        window.speechSynthesis.speak(utter);
        showToast('Playing spoken guidance (Text-to-Speech)', 'info');
      } else {
        showToast('Spoken guidance simulated (Browser TTS unavailable)', 'info');
      }
    } catch {
      showToast('Spoken guidance simulated', 'info');
    }
  };

  const openVoice = (context, onConfirm) => {
    setVoiceModal({ open: true, context, onConfirm });
  };

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked as read');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
    showToast('Demo data reset to initial state');
  };

  // ==========================================================================
  // MOTHER PORTAL MODULE STATES
  // ==========================================================================

  // Module 1: AI Assistant
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'c1',
      sender: 'ai',
      text: `Welcome back, ${state.motherProfile.name.split(' ')[0]}. I'm your MaternalCare AI Companion (Demo). You are currently in Week ${state.motherProfile.week} (Trimester ${state.motherProfile.trimester}). How can I support you today?`,
      guideKey: null,
    }
  ]);
  const [chatInput, setChatInput] = useState('');

  const handleSendChat = (textOverride) => {
    const q = (textOverride ?? chatInput).trim();
    if (!q) return;
    const lower = q.toLowerCase();
    let guideKey = null;
    let reply = `Demo Response (Week ${state.motherProfile.week}): Thank you for asking about "${q}". For personalized medical advice, please discuss this with Dr. Meera Krishnan at your upcoming visit. You can also try asking about sleeping positions, sitting/standing safely, or walking guidance for an illustrated guide.`;

    if (lower.includes('sleep') || lower.includes('rest')) {
      guideKey = 'sleep';
      reply = `Here is your Week ${state.motherProfile.week} illustrated sleep posture guide:`;
    } else if (lower.includes('sit') || lower.includes('stand')) {
      guideKey = 'sitStand';
      reply = 'Here is safe sitting and standing guidance tailored for Trimester 2–3:';
    } else if (lower.includes('walk') || lower.includes('exercise')) {
      guideKey = 'walking';
      reply = 'Here is gentle daily walking guidance for your current stage:';
    }

    setChatMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: q },
      { id: `a-${Date.now() + 1}`, sender: 'ai', text: reply, guideKey },
    ]);
    setChatInput('');
  };

  // Module 2: Smart Search
  const [searchTab, setSearchTab] = useState('food'); // 'food' | 'medicine' | 'symptom'
  const [foodQuery, setFoodQuery] = useState('');
  const [foodFilter, setFoodFilter] = useState('All');
  const [medQuery, setMedQuery] = useState('');
  const [symptomQuery, setSymptomQuery] = useState('');
  const [rxScanState, setRxScanState] = useState({ scanning: false, scanned: false, confirmed: false, text: '' });

  const simulateRxScan = () => {
    setRxScanState({ scanning: true, scanned: false, confirmed: false, text: '' });
    setTimeout(() => {
      setRxScanState({
        scanning: false,
        scanned: true,
        confirmed: false,
        text: 'Rx (Simulated OCR Preview):\n1. Ferrous Ascorbate + Folic Acid — 1 tab daily after lunch\n2. Calcium Citrate 500mg — 1 tab at night\nPrescriber: Dr. Meera Krishnan, MD',
      });
      showToast('Simulated OCR extraction complete. Please review and confirm.');
    }, 900);
  };

  // Module 3: Health Dashboard
  const [healthPeriod, setHealthPeriod] = useState('weekly'); // 'daily' | 'weekly' | 'monthly'
  const healthChartData = healthPeriod === 'daily' ? HEALTH_DATA_DAILY : healthPeriod === 'monthly' ? HEALTH_DATA_MONTHLY : HEALTH_DATA_WEEKLY;

  // Module 4: Manual Health Records
  const [vitalFilter, setVitalFilter] = useState('All');
  const [vitalSearch, setVitalSearch] = useState('');
  const [vitalModal, setVitalModal] = useState({ open: false, editingId: null });
  const [vitalForm, setVitalForm] = useState({ metric: 'Blood Pressure', value: '', unit: 'mmHg', date: '2026-12-11', time: '09:00', notes: '' });

  const openAddVital = () => {
    setVitalForm({ metric: 'Blood Pressure', value: '', unit: 'mmHg', date: '2026-12-11', time: '09:00', notes: '' });
    setVitalModal({ open: true, editingId: null });
  };
  const openEditVital = (v) => {
    setVitalForm({ metric: v.metric, value: v.value, unit: v.unit, date: v.date, time: v.time, notes: v.notes || '' });
    setVitalModal({ open: true, editingId: v.id });
  };
  const saveVital = (e) => {
    e.preventDefault();
    if (!vitalForm.value.trim()) return;
    const num = parseFloat(vitalForm.value.split('/')[0]) || 0;
    if (vitalModal.editingId) {
      setState((prev) => ({
        ...prev,
        vitals: prev.vitals.map((v) => v.id === vitalModal.editingId ? { ...v, ...vitalForm, numericValue: num } : v),
      }));
      showToast('Vital record updated');
    } else {
      const newRec = { id: `v-${Date.now()}`, ...vitalForm, numericValue: num, enteredBy: 'Mother' };
      setState((prev) => ({ ...prev, vitals: [newRec, ...prev.vitals] }));
      showToast('New vital record saved');
    }
    setVitalModal({ open: false, editingId: null });
  };
  const deleteVital = (id) => {
    setState((prev) => ({ ...prev, vitals: prev.vitals.filter((v) => v.id !== id) }));
    showToast('Vital record deleted', 'info');
  };

  // Module 5: Pregnancy Journey
  const [selectedWeek, setSelectedWeek] = useState(state.motherProfile.week);
  const [newTodo, setNewTodo] = useState('');
  const [apptModalOpen, setApptModalOpen] = useState(false);
  const [apptForm, setApptForm] = useState({ doctorName: 'Dr. Meera Krishnan', date: '2026-12-28', time: '11:00', type: 'Prenatal Follow-up' });

  const nearestMilestone = useMemo(() => {
    const keys = Object.keys(WEEK_MILESTONES).map(Number).sort((a, b) => a - b);
    let best = keys[0];
    for (const k of keys) {
      if (Math.abs(k - selectedWeek) <= Math.abs(best - selectedWeek)) best = k;
    }
    return WEEK_MILESTONES[best];
  }, [selectedWeek]);

  // Module 6: Mental Wellbeing & Screening Wizard
  const [moodForm, setMoodForm] = useState({ mood: 'Calm', q1: '', q2: '', q3: '', notes: '' });
  const [screeningWizard, setScreeningWizard] = useState({ active: false, type: 'EPDS', step: 0, answers: [], review: false, result: null });
  const [showSafetyModal, setShowSafetyModal] = useState(false);
  const [wellbeingChat, setWellbeingChat] = useState([
    { id: 'wc1', sender: 'ai', text: 'This is a calm, private space. How are you feeling emotionally today? You can type or use voice.' }
  ]);
  const [wellbeingInput, setWellbeingInput] = useState('');

  const EPDS_DEMO_QUESTIONS = [
    'Over the past 7 days, have you been able to laugh and see the funny side of things?',
    'Have you looked forward with enjoyment to things?',
    'Have you felt anxious or worried for no good reason?',
    'Have you been so unhappy that you have had difficulty sleeping?',
    'Have you had any thoughts of harming yourself? (Safety Check)',
  ];
  const SCREENING_OPTIONS = [
    { label: 'Not at all / As much as ever', pts: 0 },
    { label: 'Occasionally / Slightly less', pts: 1 },
    { label: 'Often / Definitely less', pts: 2 },
    { label: 'Very often / Almost always', pts: 3 },
  ];

  const startScreening = (type) => {
    setScreeningWizard({ active: true, type, step: 0, answers: Array(5).fill(0), review: false, result: null });
  };

  const submitScreening = () => {
    const total = screeningWizard.answers.reduce((a, b) => a + b, 0);
    const selfHarmFlag = screeningWizard.answers[4] > 0;
    const newEntry = {
      id: `s-${Date.now()}`,
      type: screeningWizard.type,
      date: '2026-12-11',
      score: total,
      maxScore: 15,
      summary: selfHarmFlag
        ? 'Demo Safety Pathway Triggered — Human clinician support recommended'
        : total >= 8
        ? 'Demo Simulated Result: Moderate distress — Discuss with your clinician (Non-diagnostic)'
        : 'Demo Simulated Result: Low distress range (Non-diagnostic)',
      clinicianStatus: selfHarmFlag ? 'Priority Clinician Review Requested' : 'Ready for Clinician Review',
      flagged: selfHarmFlag || total >= 8,
    };
    setState((prev) => ({ ...prev, screenings: [newEntry, ...prev.screenings] }));
    setScreeningWizard((prev) => ({ ...prev, review: false, result: newEntry }));
    if (selfHarmFlag) {
      setShowSafetyModal(true);
    }
    showToast(`${screeningWizard.type} demo screening saved`);
  };

  // Module 7: My Doctors & Messaging
  const [activeDoctorId, setActiveDoctorId] = useState('d1');
  const [docMsgInput, setDocMsgInput] = useState('');

  const toggleConsent = (docId, key) => {
    setState((prev) => ({
      ...prev,
      doctors: prev.doctors.map((d) =>
        d.id === docId ? { ...d, consent: { ...d.consent, [key]: !d.consent[key] } } : d
      ),
    }));
    showToast('Patient data sharing consent updated');
  };

  const sendMessage = (senderRole, doctorId, text) => {
    if (!text.trim()) return;
    const msg = {
      id: `msg-${Date.now()}`,
      doctorId,
      sender: senderRole,
      text: text.trim(),
      time: 'Just now',
    };
    setState((prev) => ({ ...prev, messages: [...prev.messages, msg] }));
    showToast('Message sent (Demo)');
  };

  // Module 8: Medical Records
  const [docCategory, setDocCategory] = useState('All');
  const [docSearch, setDocSearch] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const simulateDocumentUpload = (category = 'Prescriptions') => {
    setUploadProgress(20);
    setTimeout(() => setUploadProgress(65), 350);
    setTimeout(() => {
      setUploadProgress(100);
      const newDoc = {
        id: `doc-${Date.now()}`,
        title: `Uploaded ${category.slice(0, -1)} — Dec 11, 2026`,
        category,
        date: '2026-12-11',
        size: '540 KB',
        sharedWithDoctor: true,
        summary: 'Demo Upload: File preview ready. Simulated OCR requires user confirmation before clinical use.',
      };
      setState((prev) => ({ ...prev, documents: [newDoc, ...prev.documents] }));
      showToast('Document uploaded to Medical Records');
      setTimeout(() => setUploadProgress(0), 600);
    }, 850);
  };

  // Module 10: Emergency
  const [newContact, setNewContact] = useState({ name: '', relation: '', phone: '' });
  const [emergencyNotice, setEmergencyNotice] = useState(null);

  // Doctor Portal State
  const [selectedPatientId, setSelectedPatientId] = useState('p1');
  const [doctorPatientSearch, setDoctorPatientSearch] = useState('');
  const [newClinicalNote, setNewClinicalNote] = useState('');
  const [doctorMsgInput, setDoctorMsgInput] = useState('');

  // CHW Portal State
  const [chwOffline, setChwOffline] = useState(false);
  const [chwSyncQueue, setChwSyncQueue] = useState(1);
  const [chwLang, setChwLang] = useState('en');
  const [chwModalOpen, setChwModalOpen] = useState(false);
  const [chwForm, setChwForm] = useState({ name: '', age: '26', week: '20', village: '', phone: '' });

  const CHW_LABELS = {
    en: { title: 'Community Health Worker Portal', roster: 'Assigned Mothers', register: 'Register Mother', referrals: 'Referral Tracker', offline: 'Offline-Ready Field Mode' },
    hi: { title: 'सामुदायिक स्वास्थ्य कार्यकर्ता पोर्टल (ASHA)', roster: 'पंजीकृत माताएं', register: 'नई माता पंजीकृत करें', referrals: 'रेफरल ट्रैकर', offline: 'ऑफ़लाइन-तैयार फ़ील्ड मोड' },
    ta: { title: 'சமூக சுகாதார பணியாளர் போர்டல்', roster: 'ஒதுக்கப்பட்ட தாய்மார்கள்', register: 'தாயை பதிவு செய்க', referrals: 'பரிந்துரை கண்காணிப்பு', offline: 'ஆஃப்லைன் தயார் நிலை' },
    bn: { title: 'কমিউনিটি হেলথ ওয়ার্কার পোর্টাল', roster: 'নিবন্ধিত মায়েদের তালিকা', register: 'নতুন মা নিবন্ধন করুন', referrals: 'রেফারেল ট্র্যাকার', offline: 'অফলাইন-প্রস্তুত ফিল্ড মোড' },
  }[chwLang];

  // ==========================================================================
  // NAVIGATION DEFINITIONS
  // ==========================================================================
  const MOTHER_NAV = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'assistant', label: 'AI Assistant', icon: Sparkles },
    { id: 'search', label: 'Smart Search', icon: Search },
    { id: 'health', label: 'Health Dashboard', icon: Activity },
    { id: 'vitals', label: 'Manual Health Records', icon: HeartPulse },
    { id: 'journey', label: 'Pregnancy Journey', icon: Baby },
    { id: 'wellbeing', label: 'Mental Wellbeing', icon: Heart },
    { id: 'doctors', label: 'My Doctors', icon: Stethoscope },
    { id: 'records', label: 'Medical Records', icon: FileText },
    { id: 'emergency', label: 'Emergency Assistance', icon: ShieldAlert },
    { id: 'wearables', label: 'Wearables & Sync', icon: Watch },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const DOCTOR_NAV = [
    { id: 'overview', label: 'Clinical Overview', icon: Home },
    { id: 'patients', label: 'Patient Profiles', icon: Users },
    { id: 'workflow', label: 'Clinical Workflow', icon: ClipboardList },
    { id: 'messaging', label: 'Patient Messaging', icon: MessageSquare },
  ];

  const CHW_NAV = [
    { id: 'roster', label: CHW_LABELS.roster, icon: Users },
    { id: 'screenings', label: 'Screening Assistance', icon: ClipboardList },
    { id: 'referrals', label: CHW_LABELS.referrals, icon: Share2 },
  ];

  const currentNav = state.role === 'mother' ? MOTHER_NAV : state.role === 'doctor' ? DOCTOR_NAV : CHW_NAV;
  const activeTab = state.role === 'mother' ? motherTab : state.role === 'doctor' ? doctorTab : chwTab;
  const setActiveTab = (id) => {
    if (state.role === 'mother') setMotherTab(id);
    else if (state.role === 'doctor') setDoctorTab(id);
    else setChwTab(id);
    setMobileMenuOpen(false);
  };

  // ==========================================================================
  // RENDER HELPERS FOR MOTHER PORTAL VIEWS
  // ==========================================================================

  const renderMotherContent = () => {
    switch (motherTab) {
      // ----------------------------------------------------------------------
      // OVERVIEW
      // ----------------------------------------------------------------------
      case 'overview': {
        const progressPct = Math.min(100, Math.round((state.motherProfile.week / 40) * 100));
        const latestBP = state.vitals.find((v) => v.metric === 'Blood Pressure');
        const latestHR = state.vitals.find((v) => v.metric === 'Heart Rate');
        const nextAppt = state.appointments[0];
        return (
          <div className="space-y-6">
            {/* Hero Banner */}
            <div className="bg-white border border-[#F8D7E0] rounded-2xl p-6 shadow-[0_4px_20px_rgba(219,39,119,0.08)] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#9D174D] bg-[#FCE7F3] px-3 py-1 rounded-full">
                  <Baby className="w-3.5 h-3.5" /> Week {state.motherProfile.week} • Trimester {state.motherProfile.trimester} • EDD {state.motherProfile.edd}
                </div>
                <h1 className="text-2xl font-semibold text-[#4A152C] tracking-tight">
                  Good afternoon, {state.motherProfile.name.split(' ')[0]}
                </h1>
                <p className="text-sm text-[#7E5566]">
                  Your baby is roughly the size of an ear of corn. Everything in your maternal care plan is organized in one calm space.
                </p>
                <div className="pt-2">
                  <div className="flex justify-between text-xs text-[#7E5566] mb-1.5">
                    <span>Pregnancy Progress</span>
                    <span className="font-semibold text-[#DB2777]">{progressPct}% ({40 - state.motherProfile.week} weeks to go)</span>
                  </div>
                  <div className="w-full h-2.5 bg-[#FCEEF2] rounded-full overflow-hidden">
                    <div className="h-full bg-[#DB2777] rounded-full transition-all" style={{ width: `${progressPct}%` }} />
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => setMotherTab('assistant')} className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#DB2777] hover:bg-[#BE185D] text-white text-sm font-medium rounded-xl transition-colors">
                  <Sparkles className="w-4 h-4" /> Ask AI Companion
                </button>
                <button onClick={() => setMotherTab('emergency')} className="inline-flex items-center gap-2 px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-sm font-medium rounded-xl transition-colors">
                  <ShieldAlert className="w-4 h-4" /> Emergency Centre
                </button>
              </div>
            </div>

            {/* Quick Vital Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div onClick={() => setMotherTab('vitals')} className="cursor-pointer bg-white border border-[#F8D7E0] hover:border-[#EC4899] rounded-2xl p-4 shadow-[0_4px_16px_rgba(219,39,119,0.06)] transition-all">
                <div className="flex items-center justify-between text-[#7E5566] text-xs font-medium">
                  <span>Latest Blood Pressure</span>
                  <HeartPulse className="w-4 h-4 text-[#DB2777]" />
                </div>
                <p className="text-2xl font-semibold text-[#4A152C] mt-2">{latestBP ? latestBP.value : '—'} <span className="text-xs font-normal text-[#7E5566]">mmHg</span></p>
                <p className="text-xs text-[#7E5566] mt-1">Manual log • {latestBP?.date}</p>
              </div>
              <div onClick={() => setMotherTab('vitals')} className="cursor-pointer bg-white border border-[#F8D7E0] hover:border-[#EC4899] rounded-2xl p-4 shadow-[0_4px_16px_rgba(219,39,119,0.06)] transition-all">
                <div className="flex items-center justify-between text-[#7E5566] text-xs font-medium">
                  <span>Resting Heart Rate</span>
                  <Activity className="w-4 h-4 text-[#EC4899]" />
                </div>
                <p className="text-2xl font-semibold text-[#4A152C] mt-2">{latestHR ? latestHR.value : '—'} <span className="text-xs font-normal text-[#7E5566]">bpm</span></p>
                <p className="text-xs text-[#7E5566] mt-1">Manual log • {latestHR?.date}</p>
              </div>
              <div onClick={() => setMotherTab('health')} className="cursor-pointer bg-white border border-[#F8D7E0] hover:border-[#EC4899] rounded-2xl p-4 shadow-[0_4px_16px_rgba(219,39,119,0.06)] transition-all">
                <div className="flex items-center justify-between text-[#7E5566] text-xs font-medium">
                  <span>Sleep Duration (Sim)</span>
                  <Moon className="w-4 h-4 text-[#9D174D]" />
                </div>
                <p className="text-2xl font-semibold text-[#4A152C] mt-2">7.4 <span className="text-xs font-normal text-[#7E5566]">hrs</span></p>
                <p className="text-xs text-[#7E5566] mt-1">Simulated phone data</p>
              </div>
              <div onClick={() => setMotherTab('wellbeing')} className="cursor-pointer bg-white border border-[#F8D7E0] hover:border-[#EC4899] rounded-2xl p-4 shadow-[0_4px_16px_rgba(219,39,119,0.06)] transition-all">
                <div className="flex items-center justify-between text-[#7E5566] text-xs font-medium">
                  <span>Latest Mood Check-In</span>
                  <Heart className="w-4 h-4 text-[#DB2777]" />
                </div>
                <p className="text-2xl font-semibold text-[#4A152C] mt-2">{state.moodLogs[state.moodLogs.length - 1]?.mood || 'Calm'}</p>
                <p className="text-xs text-[#DB2777] font-medium mt-1">Tap to log today’s reflection →</p>
              </div>
            </div>

            {/* Upcoming Appointment + Daily Reminders */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-4 shadow-[0_4px_16px_rgba(219,39,119,0.06)]">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-[#4A152C]">Upcoming Appointment</h3>
                  <button onClick={() => setMotherTab('journey')} className="text-xs font-medium text-[#DB2777] hover:underline">Manage</button>
                </div>
                {nextAppt ? (
                  <div className="bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl p-4 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-[#4A152C]">{nextAppt.doctorName}</p>
                      <p className="text-xs text-[#7E5566]">{nextAppt.type}</p>
                      <p className="text-xs text-[#9D174D] font-medium flex items-center gap-1.5 pt-1">
                        <Calendar className="w-3.5 h-3.5" /> {nextAppt.date} at {nextAppt.time}
                      </p>
                    </div>
                    <span className="text-xs font-medium bg-[#FCE7F3] text-[#9D174D] px-2.5 py-1 rounded-full">{nextAppt.status}</span>
                  </div>
                ) : (
                  <p className="text-sm text-[#7E5566]">No upcoming appointments scheduled.</p>
                )}
              </div>

              <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-3 shadow-[0_4px_16px_rgba(219,39,119,0.06)]">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-[#4A152C]">Active Daily Reminders</h3>
                  <button onClick={() => setMotherTab('journey')} className="text-xs font-medium text-[#DB2777] hover:underline">View All</button>
                </div>
                <div className="space-y-2">
                  {state.todos.slice(0, 3).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setState((prev) => ({
                          ...prev,
                          todos: prev.todos.map((item) => item.id === t.id ? { ...item, done: !item.done } : item),
                        }));
                      }}
                      className="w-full flex items-center gap-3 text-left p-2.5 rounded-xl hover:bg-[#FFF0F4] border border-transparent hover:border-[#F8D7E0] transition-colors"
                    >
                      {t.done ? <CheckSquare className="w-4 h-4 text-[#DB2777] shrink-0" /> : <Square className="w-4 h-4 text-[#F9A8D4] shrink-0" />}
                      <span className={`text-sm ${t.done ? 'line-through text-[#7E5566]/60' : 'text-[#4A2B38]'}`}>{t.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      }

      // ----------------------------------------------------------------------
      // MODULE 1: AI PREGNANCY ASSISTANT
      // ----------------------------------------------------------------------
      case 'assistant': {
        const SUGGESTIONS = [
          'How should I sleep during pregnancy?',
          'How to sit and stand safely?',
          'Safe walking guidance for Week 24',
          'Comfortable resting positions',
        ];
        return (
          <div className="space-y-4 max-w-4xl mx-auto">
            <div className="bg-white border border-[#F8D7E0] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-[#4A152C] flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#DB2777]" /> AI Pregnancy Companion
                </h2>
                <p className="text-xs text-[#7E5566] mt-0.5">
                  Context: Week {state.motherProfile.week} • Trimester {state.motherProfile.trimester} • EDD {state.motherProfile.edd}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#9D174D] bg-[#FFF0F4] border border-[#F8D7E0] px-3 py-1 rounded-full">
                <Info className="w-3.5 h-3.5 text-[#DB2777]" /> Demo Responses • Local-AI Ready Architecture (No local model running)
              </span>
            </div>

            {/* Suggested Prompts */}
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSendChat(s)}
                  className="text-xs font-medium bg-white hover:bg-[#FCE7F3] text-[#4A2B38] hover:text-[#9D174D] border border-[#F8D7E0] hover:border-[#F9A8D4] px-3 py-1.5 rounded-full transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Chat Feed */}
            <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-4 min-h-[380px] max-h-[520px] overflow-y-auto">
              {chatMessages.map((m) => (
                <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[88%] ${m.sender === 'user' ? 'bg-[#DB2777] text-white rounded-2xl rounded-br-sm px-4 py-2.5' : 'bg-[#FFF0F4] border border-[#F8D7E0] text-[#4A2B38] rounded-2xl rounded-bl-sm px-4 py-3'}`}>
                    <p className="text-sm leading-relaxed">{m.text}</p>
                    {m.guideKey && (
                      <IllustratedAnswer guide={ILLUSTRATED_GUIDES[m.guideKey]} onSpeak={speakText} />
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Input Bar */}
            <div className="bg-white border border-[#F8D7E0] rounded-2xl p-2.5 flex items-center gap-2">
              <button
                onClick={() => openVoice('AI Pregnancy Assistant — Voice Mode', (txt) => handleSendChat(txt))}
                className="p-2.5 rounded-xl bg-[#FCE7F3] text-[#DB2777] hover:bg-[#FBCFE8] transition-colors"
                title="Voice Conversation Mode"
              >
                <Mic className="w-5 h-5" />
              </button>
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                placeholder="Ask about sleep positions, posture, nutrition, or weekly milestones..."
                className="flex-1 text-sm text-[#4A2B38] placeholder:text-[#7E5566]/60 focus:outline-none px-2"
              />
              <button
                onClick={() => handleSendChat()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#DB2777] hover:bg-[#BE185D] text-white text-sm font-medium rounded-xl transition-colors"
              >
                <Send className="w-4 h-4" /> Send
              </button>
            </div>
          </div>
        );
      }

      // ----------------------------------------------------------------------
      // MODULE 2: SMART SEARCH (FOOD, MEDICINE + RX SCANNER, SYMPTOM)
      // ----------------------------------------------------------------------
      case 'search': {
        const filteredFoods = DEMO_FOODS.filter(
          (f) => (foodFilter === 'All' || f.category === foodFilter) && f.name.toLowerCase().includes(foodQuery.toLowerCase())
        );
        const filteredMeds = DEMO_MEDICINES.filter((m) => m.name.toLowerCase().includes(medQuery.toLowerCase()));
        const filteredSymptoms = DEMO_SYMPTOMS.filter(
          (s) => s.name.toLowerCase().includes(symptomQuery.toLowerCase()) || s.explanations.toLowerCase().includes(symptomQuery.toLowerCase())
        );

        return (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-[#4A152C]">Smart Pregnancy Search</h2>
                <p className="text-xs text-[#7E5566]">Illustrative demo reference for nutrition, medicines, and symptoms. Not a substitute for clinical care.</p>
              </div>
              <div className="inline-flex bg-[#FCEEF2] p-1 rounded-xl border border-[#F8D7E0] self-start">
                {[
                  { id: 'food', label: 'Food Search' },
                  { id: 'medicine', label: 'Medicine & Rx' },
                  { id: 'symptom', label: 'Symptom Search' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSearchTab(t.id)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors ${searchTab === t.id ? 'bg-white text-[#9D174D] shadow-xs' : 'text-[#7E5566] hover:text-[#4A152C]'}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {searchTab === 'food' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#7E5566] absolute left-3.5 top-3" />
                    <input
                      value={foodQuery}
                      onChange={(e) => setFoodQuery(e.target.value)}
                      placeholder="Search foods or ingredients (e.g., Spinach, Salmon, Papaya, Caffeine)..."
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#F8D7E0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                    />
                  </div>
                  <div className="flex gap-1.5">
                    {['All', 'Eat', 'Limit', 'Avoid'].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setFoodFilter(cat)}
                        className={`px-3.5 py-2 text-xs font-medium rounded-xl border transition-colors ${foodFilter === cat ? 'bg-[#DB2777] text-white border-[#DB2777]' : 'bg-white text-[#7E5566] border-[#F8D7E0] hover:bg-[#FFF0F4]'}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredFoods.map((f) => (
                    <div key={f.id} className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-3 shadow-[0_4px_16px_rgba(219,39,119,0.06)]">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-base font-semibold text-[#4A152C]">{f.name}</h3>
                          <p className="text-xs text-[#7E5566]">{f.calories}</p>
                        </div>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${f.category === 'Eat' ? 'bg-[#FCE7F3] text-[#9D174D]' : f.category === 'Limit' ? 'bg-amber-50 text-amber-700' : 'bg-rose-100 text-rose-700'}`}>
                          {f.category}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {f.nutrients.map((n) => (
                          <div key={n.name} className="space-y-0.5">
                            <div className="flex justify-between text-[11px] text-[#7E5566]">
                              <span>{n.name}</span>
                              <span>{n.pct}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-[#FCEEF2] rounded-full overflow-hidden">
                              <div className="h-full bg-[#EC4899] rounded-full" style={{ width: `${n.pct}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-[#4A2B38]"><span className="font-semibold text-[#4A152C]">Benefits:</span> {f.benefits}</p>
                      <p className="text-xs text-[#4A2B38]"><span className="font-semibold text-amber-800">Pregnancy Note:</span> {f.risks}</p>
                      <p className="text-xs text-[#9D174D] bg-[#FFF0F4] px-3 py-1.5 rounded-lg"><span className="font-semibold">Healthy Alternatives:</span> {f.alternatives}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {searchTab === 'medicine' && (
              <div className="space-y-5">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span><strong>Clinical Safety Notice:</strong> This demo does not classify medicine safety or prescribe dosages. Always consult your obstetrician or licensed pharmacist before taking any medication during pregnancy.</span>
                </div>

                {/* Prescription Scanner UI */}
                <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-[#4A152C] flex items-center gap-2"><Camera className="w-4 h-4 text-[#DB2777]" /> Prescription Scanner (Simulated OCR)</h3>
                      <p className="text-xs text-[#7E5566]">Upload or capture a prescription to preview extracted medicines. User confirmation is required.</p>
                    </div>
                    <button onClick={simulateRxScan} className="inline-flex items-center gap-2 px-4 py-2 bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-medium rounded-xl">
                      <Upload className="w-4 h-4" /> Simulate Camera / Upload Scan
                    </button>
                  </div>
                  {rxScanState.scanning && (
                    <div className="flex items-center gap-2 text-xs text-[#DB2777] py-2">
                      <RefreshCw className="w-4 h-4 animate-spin" /> Extracting prescription text (Simulated)...
                    </div>
                  )}
                  {rxScanState.scanned && (
                    <div className="bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl p-4 space-y-3">
                      <pre className="text-xs text-[#4A2B38] whitespace-pre-wrap font-sans">{rxScanState.text}</pre>
                      <label className="flex items-center gap-2 text-xs text-[#4A152C] font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rxScanState.confirmed}
                          onChange={(e) => {
                            setRxScanState((p) => ({ ...p, confirmed: e.target.checked }));
                            if (e.target.checked) showToast('Extracted prescription text confirmed by user');
                          }}
                          className="rounded accent-[#DB2777]"
                        />
                        I have reviewed and confirmed that the extracted medicine names match my paper prescription.
                      </label>
                    </div>
                  )}
                </div>

                {/* Medicine Search */}
                <div className="relative">
                  <Search className="w-4 h-4 text-[#7E5566] absolute left-3.5 top-3" />
                  <input
                    value={medQuery}
                    onChange={(e) => setMedQuery(e.target.value)}
                    placeholder="Search medicine name (e.g., Folic Acid, Paracetamol, Ibuprofen, Iron)..."
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#F8D7E0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredMeds.map((m) => (
                    <div key={m.id} className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-semibold text-[#4A152C]">{m.name}</h3>
                        <Pill className="w-4 h-4 text-[#DB2777]" />
                      </div>
                      <p className="text-xs font-medium text-[#DB2777]">{m.purpose}</p>
                      <p className="text-xs text-[#4A2B38]"><strong className="text-[#4A152C]">Uses:</strong> {m.uses}</p>
                      <p className="text-xs text-[#4A2B38] bg-[#FFF0F4] p-2.5 rounded-lg border border-[#F8D7E0]"><strong>Pregnancy Safety Notice:</strong> {m.safetyNotice}</p>
                      <p className="text-xs text-amber-800"><strong>Cautions:</strong> {m.cautions}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {searchTab === 'symptom' && (
              <div className="space-y-4">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#7E5566] absolute left-3.5 top-3" />
                    <input
                      value={symptomQuery}
                      onChange={(e) => setSymptomQuery(e.target.value)}
                      placeholder="Describe a symptom (e.g., ankle swelling, heartburn, back ache, headache)..."
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#F8D7E0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                    />
                  </div>
                  <button
                    onClick={() => openVoice('Symptom Search — Voice Input', (txt) => setSymptomQuery(txt.includes('swelling') ? 'swelling' : txt))}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#FCE7F3] hover:bg-[#FBCFE8] text-[#9D174D] text-xs font-medium rounded-xl border border-[#F8D7E0]"
                  >
                    <Mic className="w-4 h-4" /> Voice
                  </button>
                </div>

                <div className="space-y-4">
                  {filteredSymptoms.map((s) => (
                    <div key={s.id} className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-semibold text-[#4A152C]">{s.name}</h3>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${s.urgency === 'Urgent' ? 'bg-rose-100 text-rose-700' : 'bg-[#FCE7F3] text-[#9D174D]'}`}>
                          {s.urgency === 'Urgent' ? 'Urgent Evaluation' : 'Common Pregnancy Symptom'}
                        </span>
                      </div>
                      <p className="text-xs text-[#4A2B38] leading-relaxed"><strong className="text-[#4A152C]">Possible Explanations:</strong> {s.explanations}</p>
                      <div>
                        <p className="text-xs font-semibold text-[#9D174D] mb-1">Gentle Home-Care Guidance:</p>
                        <ul className="list-disc pl-5 text-xs text-[#4A2B38] space-y-1">
                          {s.homeCare.map((hc, i) => <li key={i}>{hc}</li>)}
                        </ul>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                        <div className="bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl p-3 text-xs text-[#4A2B38]">
                          <strong className="text-[#4A152C] block mb-0.5">Medical Consultation</strong>
                          {s.consult}
                        </div>
                        <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-900">
                          <strong className="text-rose-800 block mb-0.5">Warning Signs</strong>
                          {s.warnings}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      }

      // ----------------------------------------------------------------------
      // MODULE 3: PREGNANCY HEALTH DASHBOARD
      // ----------------------------------------------------------------------
      case 'health': {
        return (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-[#4A152C]">Pregnancy Health Dashboard</h2>
                <p className="text-xs text-[#7E5566]">Sleep duration, daily movement, screen time, and activity trends.</p>
              </div>
              <div className="inline-flex bg-[#FCEEF2] p-1 rounded-xl border border-[#F8D7E0] self-start">
                {['daily', 'weekly', 'monthly'].map((p) => (
                  <button
                    key={p}
                    onClick={() => setHealthPeriod(p)}
                    className={`px-3.5 py-1.5 text-xs font-medium capitalize rounded-lg transition-colors ${healthPeriod === p ? 'bg-white text-[#9D174D] shadow-xs' : 'text-[#7E5566]'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl px-4 py-2.5 text-xs text-[#4A2B38] flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[#DB2777] shrink-0" />
              <span><strong>Simulated Phone Health Data:</strong> Metrics below are illustrative demo data and not live sensor readings.</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-[#4A152C] mb-4">Sleep Duration (Hours)</h3>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={healthChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#FCE7F3" />
                      <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#7E5566' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#7E5566' }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="sleep" stroke="#DB2777" fill="#FBCFE8" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-[#4A152C] mb-4">Daily Step Count</h3>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={healthChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#FCE7F3" />
                      <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#7E5566' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#7E5566' }} />
                      <Tooltip />
                      <Bar dataKey="steps" fill="#EC4899" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-[#4A152C] mb-4">Physical Activity (Active Minutes)</h3>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={healthChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#FCE7F3" />
                      <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#7E5566' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#7E5566' }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="activeMin" stroke="#E879F9" strokeWidth={2.5} dot={{ r: 4, fill: '#DB2777' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-[#4A152C] mb-4">Screen Time (Hours)</h3>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={healthChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#FCE7F3" />
                      <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#7E5566' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#7E5566' }} />
                      <Tooltip />
                      <Bar dataKey="screen" fill="#FB7185" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        );
      }

      // ----------------------------------------------------------------------
      // MODULE 4: MANUAL HEALTH RECORDS (FULL CRUD)
      // ----------------------------------------------------------------------
      case 'vitals': {
        const filteredVitals = state.vitals.filter(
          (v) =>
            (vitalFilter === 'All' || v.metric === vitalFilter) &&
            (v.metric.toLowerCase().includes(vitalSearch.toLowerCase()) || (v.notes || '').toLowerCase().includes(vitalSearch.toLowerCase()))
        );
        const bpTrend = state.vitals.filter((v) => v.metric === 'Blood Pressure').slice().reverse();

        return (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-[#4A152C]">Manual Health Records</h2>
                <p className="text-xs text-[#7E5566]">Log Blood Pressure, SpO2, Heart Rate, Weight, or custom measurements.</p>
              </div>
              <button onClick={openAddVital} className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#DB2777] hover:bg-[#BE185D] text-white text-sm font-medium rounded-xl self-start">
                <Plus className="w-4 h-4" /> Add Vital Record
              </button>
            </div>

            <div className="bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl px-4 py-2.5 text-xs text-[#4A2B38] flex items-center gap-2">
              <Info className="w-4 h-4 text-[#DB2777] shrink-0" />
              <span>Personal target ranges vary during pregnancy. Discuss your recorded readings directly with your obstetrician.</span>
            </div>

            {/* Trend Chart */}
            {bpTrend.length > 0 && (
              <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-[#4A152C] mb-3">Systolic Blood Pressure Trend (Logged Readings)</h3>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={bpTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#FCE7F3" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#7E5566' }} />
                      <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#7E5566' }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="numericValue" name="Systolic (mmHg)" stroke="#DB2777" strokeWidth={2.5} dot={{ r: 4, fill: '#EC4899' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                value={vitalSearch}
                onChange={(e) => setVitalSearch(e.target.value)}
                placeholder="Search notes or metric..."
                className="flex-1 px-4 py-2 bg-white border border-[#F8D7E0] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
              <div className="flex flex-wrap gap-1.5">
                {['All', 'Blood Pressure', 'Heart Rate', 'SpO2', 'Weight'].map((m) => (
                  <button
                    key={m}
                    onClick={() => setVitalFilter(m)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-xl border ${vitalFilter === m ? 'bg-[#DB2777] text-white border-[#DB2777]' : 'bg-white text-[#7E5566] border-[#F8D7E0]'}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Chronological Timeline */}
            <div className="bg-white border border-[#F8D7E0] rounded-2xl divide-y divide-[#FCEEF2]">
              {filteredVitals.map((v) => (
                <div key={v.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#4A152C]">{v.metric}</span>
                      <span className="text-sm font-bold text-[#DB2777]">{v.value} {v.unit}</span>
                      <span className="text-[11px] bg-[#FFF0F4] text-[#9D174D] px-2 py-0.5 rounded-full">{v.enteredBy}</span>
                    </div>
                    <p className="text-xs text-[#7E5566]">{v.date} at {v.time} {v.notes ? `• ${v.notes}` : ''}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEditVital(v)} className="p-2 text-[#7E5566] hover:text-[#DB2777] hover:bg-[#FCE7F3] rounded-lg">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button onClick={() => deleteVital(v.id)} className="p-2 text-[#7E5566] hover:text-rose-600 hover:bg-rose-50 rounded-lg">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {filteredVitals.length === 0 && <p className="p-6 text-center text-sm text-[#7E5566]">No vital records match your filter.</p>}
            </div>

            {/* Add/Edit Vital Modal */}
            {vitalModal.open && (
              <div className="fixed inset-0 z-50 bg-[#3B1022]/50 flex items-center justify-center p-4">
                <form onSubmit={saveVital} className="bg-white rounded-2xl border border-[#F8D7E0] shadow-xl max-w-md w-full p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-[#4A152C]">{vitalModal.editingId ? 'Edit Vital Record' : 'Add Vital Record'}</h3>
                    <button type="button" onClick={() => setVitalModal({ open: false, editingId: null })} className="text-[#7E5566] hover:text-[#4A152C]"><X className="w-5 h-5" /></button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-[#7E5566] mb-1">Measurement</label>
                      <select
                        value={vitalForm.metric}
                        onChange={(e) => {
                          const m = e.target.value;
                          const unit = m === 'Blood Pressure' ? 'mmHg' : m === 'Heart Rate' ? 'bpm' : m === 'SpO2' ? '%' : m === 'Weight' ? 'kg' : 'units';
                          setVitalForm((p) => ({ ...p, metric: m, unit }));
                        }}
                        className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-sm"
                      >
                        <option>Blood Pressure</option>
                        <option>Heart Rate</option>
                        <option>SpO2</option>
                        <option>Weight</option>
                        <option>Fasting Blood Glucose</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#7E5566] mb-1">Value</label>
                      <input required value={vitalForm.value} onChange={(e) => setVitalForm((p) => ({ ...p, value: e.target.value }))} placeholder="e.g. 116/74" className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#7E5566] mb-1">Unit</label>
                      <input required value={vitalForm.unit} onChange={(e) => setVitalForm((p) => ({ ...p, unit: e.target.value }))} className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#7E5566] mb-1">Date</label>
                      <input type="date" value={vitalForm.date} onChange={(e) => setVitalForm((p) => ({ ...p, date: e.target.value }))} className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#7E5566] mb-1">Time</label>
                      <input type="time" value={vitalForm.time} onChange={(e) => setVitalForm((p) => ({ ...p, time: e.target.value }))} className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-sm" />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-[#7E5566] mb-1">Notes (Optional)</label>
                      <input value={vitalForm.notes} onChange={(e) => setVitalForm((p) => ({ ...p, notes: e.target.value }))} placeholder="e.g. Resting morning reading" className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-sm" />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setVitalModal({ open: false, editingId: null })} className="px-4 py-2 text-sm text-[#7E5566] bg-[#FFF0F4] rounded-xl">Cancel</button>
                    <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-[#DB2777] hover:bg-[#BE185D] rounded-xl">Save Record</button>
                  </div>
                </form>
              </div>
            )}
          </div>
        );
      }

      // ----------------------------------------------------------------------
      // MODULE 5: PREGNANCY JOURNEY & TRACKER
      // ----------------------------------------------------------------------
      case 'journey': {
        const packedCount = state.hospitalBag.filter((i) => i.packed).length;
        const bagPct = Math.round((packedCount / state.hospitalBag.length) * 100);
        return (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-[#4A152C]">Pregnancy Journey &amp; Tracker</h2>
                <p className="text-xs text-[#7E5566]">Week {state.motherProfile.week} • Trimester {state.motherProfile.trimester} • Expected Delivery: {state.motherProfile.edd}</p>
              </div>
              <button onClick={() => setApptModalOpen(true)} className="inline-flex items-center gap-2 px-4 py-2 bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-medium rounded-xl self-start">
                <Calendar className="w-4 h-4" /> Schedule Appointment
              </button>
            </div>

            {/* Interactive Week 1–40 Timeline */}
            <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#4A152C]">Interactive Weekly Timeline (Select Any Week)</h3>
                <span className="text-xs text-[#DB2777] font-medium">Viewing Week {selectedWeek}</span>
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-2">
                {Array.from({ length: 40 }, (_, i) => i + 1).map((wk) => {
                  const isCurrent = wk === state.motherProfile.week;
                  const isSelected = wk === selectedWeek;
                  const isPast = wk < state.motherProfile.week;
                  return (
                    <button
                      key={wk}
                      onClick={() => setSelectedWeek(wk)}
                      className={`w-9 h-9 rounded-xl text-xs font-semibold shrink-0 transition-all border ${
                        isSelected
                          ? 'bg-[#DB2777] text-white border-[#DB2777] scale-105'
                          : isCurrent
                          ? 'bg-[#FCE7F3] text-[#9D174D] border-[#EC4899]'
                          : isPast
                          ? 'bg-[#FFF0F4] text-[#9D174D] border-[#F8D7E0]'
                          : 'bg-white text-[#7E5566]/60 border-[#F8D7E0] hover:border-[#F9A8D4]'
                      }`}
                    >
                      {wk}
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                <div className="bg-[#FCE7F3]/70 border border-[#FBCFE8] rounded-xl p-4">
                  <p className="text-xs font-semibold text-[#9D174D] uppercase">Estimated Size</p>
                  <p className="text-base font-semibold text-[#4A152C] mt-1">{nearestMilestone.size}</p>
                </div>
                <div className="bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl p-4">
                  <p className="text-xs font-semibold text-[#7E5566] uppercase">Baby Development</p>
                  <p className="text-xs text-[#4A2B38] mt-1 leading-relaxed">{nearestMilestone.baby}</p>
                </div>
                <div className="bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl p-4">
                  <p className="text-xs font-semibold text-[#7E5566] uppercase">Maternal Milestone</p>
                  <p className="text-xs text-[#4A2B38] mt-1 leading-relaxed">{nearestMilestone.mom}</p>
                </div>
              </div>
            </div>

            {/* Appointments + Vaccination Reminders */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-[#4A152C]">Upcoming Checkups &amp; Tests</h3>
                {state.appointments.map((a) => (
                  <div key={a.id} className="p-3.5 bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#4A152C]">{a.type}</p>
                      <p className="text-xs text-[#7E5566]">{a.doctorName} • {a.date} at {a.time}</p>
                    </div>
                    <span className="text-[11px] font-medium bg-[#FCE7F3] text-[#9D174D] px-2.5 py-1 rounded-full">{a.status}</span>
                  </div>
                ))}
                <div className="pt-2 border-t border-[#FCEEF2] space-y-1.5">
                  <p className="text-xs font-semibold text-[#4A152C]">Vaccination &amp; Screening Reminders</p>
                  <p className="text-xs text-[#7E5566]">• Glucose Screening (OGTT): Weeks 24–28</p>
                  <p className="text-xs text-[#7E5566]">• Tdap Vaccine: Recommended Weeks 27–36</p>
                  <p className="text-xs text-[#7E5566]">• Seasonal Influenza Vaccine: Discuss with OB-GYN</p>
                </div>
              </div>

              {/* Daily To-Do List */}
              <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-[#4A152C]">Daily Pregnancy To-Do List</h3>
                <div className="flex gap-2">
                  <input
                    value={newTodo}
                    onChange={(e) => setNewTodo(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newTodo.trim()) {
                        setState((p) => ({ ...p, todos: [...p.todos, { id: `t-${Date.now()}`, text: newTodo.trim(), done: false }] }));
                        setNewTodo('');
                        showToast('To-do added');
                      }
                    }}
                    placeholder="Add a daily reminder..."
                    className="flex-1 border border-[#F8D7E0] rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                  />
                  <button
                    onClick={() => {
                      if (!newTodo.trim()) return;
                      setState((p) => ({ ...p, todos: [...p.todos, { id: `t-${Date.now()}`, text: newTodo.trim(), done: false }] }));
                      setNewTodo('');
                      showToast('To-do added');
                    }}
                    className="px-3.5 py-2 bg-[#DB2777] text-white text-xs font-medium rounded-xl"
                  >
                    Add
                  </button>
                </div>
                <div className="space-y-1.5">
                  {state.todos.map((t) => (
                    <div key={t.id} className="flex items-center justify-between gap-2 p-2 rounded-lg hover:bg-[#FFF0F4]">
                      <button
                        onClick={() => setState((p) => ({ ...p, todos: p.todos.map((x) => x.id === t.id ? { ...x, done: !x.done } : x) }))}
                        className="flex items-center gap-2.5 text-left text-xs text-[#4A2B38]"
                      >
                        {t.done ? <CheckSquare className="w-4 h-4 text-[#DB2777]" /> : <Square className="w-4 h-4 text-[#F9A8D4]" />}
                        <span className={t.done ? 'line-through text-[#7E5566]/60' : ''}>{t.text}</span>
                      </button>
                      <button onClick={() => setState((p) => ({ ...p, todos: p.todos.filter((x) => x.id !== t.id) }))} className="text-[#7E5566] hover:text-rose-600">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Hospital Bag Checklist */}
            <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#4A152C]">Hospital Bag Checklist</h3>
                <span className="text-xs font-semibold text-[#DB2777]">{packedCount}/{state.hospitalBag.length} Packed ({bagPct}%)</span>
              </div>
              <div className="w-full h-2 bg-[#FCEEF2] rounded-full overflow-hidden">
                <div className="h-full bg-[#DB2777] transition-all" style={{ width: `${bagPct}%` }} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {state.hospitalBag.map((hb) => (
                  <button
                    key={hb.id}
                    onClick={() => setState((p) => ({ ...p, hospitalBag: p.hospitalBag.map((x) => x.id === hb.id ? { ...x, packed: !x.packed } : x) }))}
                    className="flex items-center gap-3 p-3 rounded-xl border border-[#F8D7E0] hover:bg-[#FFF0F4] text-left"
                  >
                    {hb.packed ? <CheckSquare className="w-4 h-4 text-[#DB2777] shrink-0" /> : <Square className="w-4 h-4 text-[#F9A8D4] shrink-0" />}
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7E5566] block">{hb.category}</span>
                      <span className={`text-xs ${hb.packed ? 'line-through text-[#7E5566]/60' : 'text-[#4A2B38]'}`}>{hb.item}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Schedule Appointment Modal */}
            {apptModalOpen && (
              <div className="fixed inset-0 z-50 bg-[#3B1022]/50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl border border-[#F8D7E0] shadow-xl max-w-md w-full p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-[#4A152C]">Schedule Prenatal Appointment</h3>
                    <button onClick={() => setApptModalOpen(false)} className="text-[#7E5566]"><X className="w-5 h-5" /></button>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-[#7E5566] mb-1">Doctor</label>
                      <select value={apptForm.doctorName} onChange={(e) => setApptForm((p) => ({ ...p, doctorName: e.target.value }))} className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-sm">
                        <option>Dr. Meera Krishnan</option>
                        <option>Dr. Rohan Deshmukh</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#7E5566] mb-1">Visit Type</label>
                      <input value={apptForm.type} onChange={(e) => setApptForm((p) => ({ ...p, type: e.target.value }))} className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-sm" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#7E5566] mb-1">Date</label>
                        <input type="date" value={apptForm.date} onChange={(e) => setApptForm((p) => ({ ...p, date: e.target.value }))} className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#7E5566] mb-1">Time</label>
                        <input type="time" value={apptForm.time} onChange={(e) => setApptForm((p) => ({ ...p, time: e.target.value }))} className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-sm" />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button onClick={() => setApptModalOpen(false)} className="px-4 py-2 text-sm text-[#7E5566] bg-[#FFF0F4] rounded-xl">Cancel</button>
                    <button
                      onClick={() => {
                        setState((p) => ({
                          ...p,
                          appointments: [...p.appointments, { id: `a-${Date.now()}`, doctorId: 'd1', ...apptForm, specialty: 'OB-GYN', status: 'Scheduled', location: 'City Maternal Care Clinic' }],
                        }));
                        setApptModalOpen(false);
                        showToast('Appointment scheduled');
                      }}
                      className="px-4 py-2 text-sm font-medium text-white bg-[#DB2777] hover:bg-[#BE185D] rounded-xl"
                    >
                      Confirm Booking
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      }

      // ----------------------------------------------------------------------
      // MODULE 6: MENTAL HEALTH & WELLBEING
      // ----------------------------------------------------------------------
      case 'wellbeing': {
        const MOODS = [
          { name: 'Calm', score: 4 },
          { name: 'Grateful', score: 5 },
          { name: 'Tired', score: 3 },
          { name: 'Anxious', score: 2 },
          { name: 'Overwhelmed', score: 1 },
        ];
        return (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-[#4A152C]">Mental Wellbeing Centre</h2>
                <p className="text-xs text-[#7E5566]">Gentle daily reflections, structured screenings, and human-led clinical support.</p>
              </div>
              <button onClick={() => setShowSafetyModal(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-medium rounded-xl self-start">
                <Phone className="w-3.5 h-3.5" /> Need Immediate Support?
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Daily Wellbeing Check-In */}
              <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-[#4A152C]">Daily Wellbeing Check-In</h3>
                  <button
                    onClick={() => openVoice('Mental Wellbeing — Voice Reflection', (txt) => setMoodForm((p) => ({ ...p, q1: txt })))}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#9D174D] bg-[#FCE7F3] px-2.5 py-1.5 rounded-lg"
                  >
                    <Mic className="w-3.5 h-3.5" /> Voice Entry
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {MOODS.map((m) => (
                    <button
                      key={m.name}
                      onClick={() => setMoodForm((p) => ({ ...p, mood: m.name }))}
                      className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${moodForm.mood === m.name ? 'bg-[#DB2777] text-white border-[#DB2777]' : 'bg-white text-[#7E5566] border-[#F8D7E0] hover:bg-[#FFF0F4]'}`}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
                <div className="space-y-2.5">
                  <input value={moodForm.q1} onChange={(e) => setMoodForm((p) => ({ ...p, q1: e.target.value }))} placeholder="1. How did you feel physically & emotionally today?" className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-xs" />
                  <input value={moodForm.q2} onChange={(e) => setMoodForm((p) => ({ ...p, q2: e.target.value }))} placeholder="2. What felt supportive or comforting today?" className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-xs" />
                  <input value={moodForm.q3} onChange={(e) => setMoodForm((p) => ({ ...p, q3: e.target.value }))} placeholder="3. Is there anything you want to ask your doctor?" className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-xs" />
                </div>
                <button
                  onClick={() => {
                    const score = MOODS.find((m) => m.name === moodForm.mood)?.score || 3;
                    const entry = { id: `m-${Date.now()}`, date: '2026-12-11', mood: moodForm.mood, score, sleep: '7.4h', ...moodForm };
                    setState((p) => ({ ...p, moodLogs: [...p.moodLogs, entry] }));
                    setMoodForm({ mood: 'Calm', q1: '', q2: '', q3: '', notes: '' });
                    showToast('Daily wellbeing check-in saved');
                  }}
                  className="w-full py-2.5 bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-medium rounded-xl"
                >
                  Save Daily Reflection
                </button>
              </div>

              {/* Mood Trend Chart */}
              <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-semibold text-[#4A152C]">Mood Trend Summary</h3>
                  <p className="text-xs text-[#7E5566] mt-0.5">Self-reported daily check-ins. Passive data is never used for diagnosis.</p>
                </div>
                <div className="h-48 mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={state.moodLogs}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#FCE7F3" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#7E5566' }} />
                      <YAxis domain={[1, 5]} tick={{ fontSize: 11, fill: '#7E5566' }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="score" name="Mood Score (1-5)" stroke="#EC4899" strokeWidth={2.5} dot={{ r: 4, fill: '#DB2777' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Screening Wizard (EPDS & PHQ-9) */}
            <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-[#4A152C]">Structured Wellbeing Screenings (Demo Flow)</h3>
                  <p className="text-xs text-[#7E5566]">Illustrative EPDS &amp; PHQ-9 workflow. Results are simulated and non-diagnostic.</p>
                </div>
                {!screeningWizard.active && (
                  <div className="flex gap-2">
                    <button onClick={() => startScreening('EPDS')} className="px-3.5 py-2 bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-medium rounded-xl">Start EPDS Demo</button>
                    <button onClick={() => startScreening('PHQ-9')} className="px-3.5 py-2 bg-[#FCE7F3] hover:bg-[#FBCFE8] text-[#9D174D] text-xs font-medium rounded-xl">Start PHQ-9 Demo</button>
                  </div>
                )}
              </div>

              {screeningWizard.active && !screeningWizard.review && !screeningWizard.result && (
                <div className="bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl p-5 space-y-4">
                  <div className="flex justify-between text-xs font-medium text-[#7E5566]">
                    <span>{screeningWizard.type} Question {screeningWizard.step + 1} of {EPDS_DEMO_QUESTIONS.length}</span>
                    <span>{Math.round(((screeningWizard.step + 1) / EPDS_DEMO_QUESTIONS.length) * 100)}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#FCE7F3] rounded-full overflow-hidden">
                    <div className="h-full bg-[#DB2777]" style={{ width: `${((screeningWizard.step + 1) / EPDS_DEMO_QUESTIONS.length) * 100}%` }} />
                  </div>
                  <p className="text-sm font-medium text-[#4A152C]">{EPDS_DEMO_QUESTIONS[screeningWizard.step]}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {SCREENING_OPTIONS.map((opt) => (
                      <button
                        key={opt.pts}
                        onClick={() => {
                          const next = [...screeningWizard.answers];
                          next[screeningWizard.step] = opt.pts;
                          setScreeningWizard((p) => ({ ...p, answers: next }));
                        }}
                        className={`p-3 text-left text-xs rounded-xl border transition-colors ${screeningWizard.answers[screeningWizard.step] === opt.pts ? 'bg-[#FCE7F3] border-[#DB2777] text-[#9D174D] font-semibold' : 'bg-white border-[#F8D7E0] text-[#4A2B38]'}`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex justify-between pt-2">
                    <button
                      disabled={screeningWizard.step === 0}
                      onClick={() => setScreeningWizard((p) => ({ ...p, step: p.step - 1 }))}
                      className="px-3.5 py-1.5 text-xs font-medium bg-white border border-[#F8D7E0] rounded-lg disabled:opacity-40"
                    >
                      Previous
                    </button>
                    {screeningWizard.step < EPDS_DEMO_QUESTIONS.length - 1 ? (
                      <button onClick={() => setScreeningWizard((p) => ({ ...p, step: p.step + 1 }))} className="px-4 py-1.5 text-xs font-medium bg-[#DB2777] text-white rounded-lg">
                        Next
                      </button>
                    ) : (
                      <button onClick={() => setScreeningWizard((p) => ({ ...p, review: true }))} className="px-4 py-1.5 text-xs font-medium bg-[#DB2777] text-white rounded-lg">
                        Review Answers
                      </button>
                    )}
                  </div>
                </div>
              )}

              {screeningWizard.active && screeningWizard.review && (
                <div className="bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl p-5 space-y-3">
                  <h4 className="text-sm font-semibold text-[#4A152C]">Review Your Responses ({screeningWizard.type})</h4>
                  <ul className="space-y-1.5 text-xs text-[#4A2B38]">
                    {EPDS_DEMO_QUESTIONS.map((q, i) => (
                      <li key={i} className="flex justify-between gap-4 border-b border-[#F8D7E0]/60 pb-1">
                        <span>{q}</span>
                        <span className="font-semibold shrink-0">{SCREENING_OPTIONS[screeningWizard.answers[i]]?.label}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex justify-end gap-2 pt-2">
                    <button onClick={() => setScreeningWizard((p) => ({ ...p, review: false }))} className="px-3.5 py-1.5 text-xs bg-white border border-[#F8D7E0] rounded-lg">Back</button>
                    <button onClick={submitScreening} className="px-4 py-1.5 text-xs font-medium bg-[#DB2777] text-white rounded-lg">Submit Demo Screening</button>
                  </div>
                </div>
              )}

              {screeningWizard.active && screeningWizard.result && (
                <div className="bg-[#FCE7F3] border border-[#F9A8D4] rounded-xl p-4 space-y-2">
                  <p className="text-sm font-semibold text-[#4A152C]">{screeningWizard.result.type} Demo Summary (Score: {screeningWizard.result.score}/{screeningWizard.result.maxScore})</p>
                  <p className="text-xs text-[#9D174D]">{screeningWizard.result.summary}</p>
                  <button onClick={() => setScreeningWizard({ active: false, type: 'EPDS', step: 0, answers: [], review: false, result: null })} className="text-xs font-semibold text-[#DB2777] underline">
                    Close Result
                  </button>
                </div>
              )}

              {/* Screening History */}
              <div className="space-y-2 pt-2">
                <p className="text-xs font-semibold text-[#7E5566] uppercase">Screening History &amp; Clinician Follow-Up</p>
                {state.screenings.map((s) => (
                  <div key={s.id} className="p-3 bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-semibold text-[#4A152C]">{s.type}</span> • {s.date} — {s.summary}
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full font-medium ${s.flagged ? 'bg-amber-100 text-amber-800' : 'bg-[#FCE7F3] text-[#9D174D]'}`}>
                      {s.clinicianStatus}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      }

      // ----------------------------------------------------------------------
      // MODULE 7: MY DOCTORS & GRANULAR CONSENT MANAGER
      // ----------------------------------------------------------------------
      case 'doctors': {
        const activeDoc = state.doctors.find((d) => d.id === activeDoctorId) || state.doctors[0];
        const docMessages = state.messages.filter((m) => m.doctorId === activeDoc.id);
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-[#4A152C]">My Doctors &amp; Data Sharing Consent</h2>
              <p className="text-xs text-[#7E5566]">Manage connected clinicians, direct messaging, and granular data-sharing permissions (synced live with Doctor Portal).</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Doctor List */}
              <div className="space-y-3">
                {state.doctors.map((d) => (
                  <div
                    key={d.id}
                    onClick={() => setActiveDoctorId(d.id)}
                    className={`cursor-pointer bg-white border rounded-2xl p-4 transition-all ${activeDoc.id === d.id ? 'border-[#DB2777] ring-1 ring-[#DB2777]' : 'border-[#F8D7E0] hover:border-[#F9A8D4]'}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#4A152C]">{d.name}</p>
                        <p className="text-xs text-[#DB2777]">{d.credentials}</p>
                        <p className="text-xs text-[#7E5566] mt-0.5">{d.hospital}</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setState((p) => ({
                            ...p,
                            doctors: p.doctors.map((x) => x.id === d.id ? { ...x, connected: !x.connected } : x),
                          }));
                          showToast(d.connected ? `Disconnected from ${d.name}` : `Connected with ${d.name}`);
                        }}
                        className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${d.connected ? 'bg-[#FCE7F3] text-[#9D174D]' : 'bg-[#FFF0F4] text-[#7E5566] hover:bg-[#DB2777] hover:text-white'}`}
                      >
                        {d.connected ? 'Connected' : '+ Connect'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Consent Manager & Messaging */}
              <div className="lg:col-span-2 space-y-5">
                <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-semibold text-[#4A152C]">{activeDoc.name} — Data Consent</h3>
                      <p className="text-xs text-[#7E5566]">Toggle what {activeDoc.name} can view in the Doctor Portal.</p>
                    </div>
                    <Lock className="w-4 h-4 text-[#DB2777]" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      { key: 'vitals', label: 'Manual Vitals & Trends' },
                      { key: 'pregnancyHistory', label: 'Pregnancy History & Week' },
                      { key: 'sleepActivity', label: 'Sleep & Activity Summary' },
                      { key: 'mentalWellbeing', label: 'Mental Wellbeing & Screenings' },
                      { key: 'documents', label: 'Prescriptions & Medical Docs' },
                    ].map((item) => (
                      <label key={item.key} className="flex items-center justify-between p-3 bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl cursor-pointer">
                        <span className="text-xs font-medium text-[#4A2B38]">{item.label}</span>
                        <input
                          type="checkbox"
                          checked={!!activeDoc.consent[item.key]}
                          onChange={() => toggleConsent(activeDoc.id, item.key)}
                          className="w-4 h-4 accent-[#DB2777]"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                {/* Direct Messaging */}
                <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#4A152C]">Direct Messaging with {activeDoc.name}</h3>
                    <button
                      onClick={() => sendMessage('mother', activeDoc.id, `Shared Week ${state.motherProfile.week} Health Update: Latest BP ${state.vitals[0]?.value} mmHg.`)}
                      className="text-xs font-medium text-[#9D174D] bg-[#FCE7F3] hover:bg-[#FBCFE8] px-3 py-1 rounded-lg"
                    >
                      Send Health Update
                    </button>
                  </div>
                  <div className="space-y-2.5 max-h-56 overflow-y-auto p-2 bg-[#FFF5F7] rounded-xl border border-[#F8D7E0]">
                    {docMessages.map((m) => (
                      <div key={m.id} className={`flex ${m.sender === 'mother' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] px-3.5 py-2 rounded-xl text-xs ${m.sender === 'mother' ? 'bg-[#DB2777] text-white' : 'bg-white border border-[#F8D7E0] text-[#4A2B38]'}`}>
                          <p>{m.text}</p>
                          <span className={`block text-[10px] mt-1 ${m.sender === 'mother' ? 'text-pink-100' : 'text-[#7E5566]/70'}`}>{m.time}</span>
                        </div>
                      </div>
                    ))}
                    {docMessages.length === 0 && <p className="text-xs text-[#7E5566] text-center py-4">Start a conversation with {activeDoc.name}.</p>}
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={docMsgInput}
                      onChange={(e) => setDocMsgInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && docMsgInput.trim()) {
                          sendMessage('mother', activeDoc.id, docMsgInput);
                          setDocMsgInput('');
                        }
                      }}
                      placeholder="Write a message to your doctor..."
                      className="flex-1 border border-[#F8D7E0] rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                    />
                    <button
                      onClick={() => {
                        sendMessage('mother', activeDoc.id, docMsgInput);
                        setDocMsgInput('');
                      }}
                      className="px-4 py-2 bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-medium rounded-xl"
                    >
                      Send
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }

      // ----------------------------------------------------------------------
      // MODULE 8: MEDICAL RECORDS & DOCUMENT CENTRE
      // ----------------------------------------------------------------------
      case 'records': {
        const filteredDocs = state.documents.filter(
          (d) => (docCategory === 'All' || d.category === docCategory) && d.title.toLowerCase().includes(docSearch.toLowerCase())
        );
        return (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-[#4A152C]">Medical Records &amp; Prescriptions</h2>
              <p className="text-xs text-[#7E5566]">Upload prescriptions, ultrasound scans, and blood test reports. Share securely with connected doctors.</p>
            </div>

            {/* Drag & Drop Upload Area */}
            <div className="bg-white border-2 border-dashed border-[#F9A8D4] hover:border-[#DB2777] rounded-2xl p-6 text-center space-y-3 transition-colors">
              <Upload className="w-8 h-8 text-[#DB2777] mx-auto" />
              <div>
                <p className="text-sm font-medium text-[#4A152C]">Upload Medical Document or Scan Prescription</p>
                <p className="text-xs text-[#7E5566]">Simulated upload &amp; OCR preview for demo purposes</p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <button onClick={() => simulateDocumentUpload('Prescriptions')} className="px-4 py-2 bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-medium rounded-xl">Upload Prescription</button>
                <button onClick={() => simulateDocumentUpload('Ultrasound Reports')} className="px-4 py-2 bg-[#FCE7F3] hover:bg-[#FBCFE8] text-[#9D174D] text-xs font-medium rounded-xl">Upload Ultrasound</button>
                <button onClick={() => simulateDocumentUpload('Blood Tests')} className="px-4 py-2 bg-[#FCE7F3] hover:bg-[#FBCFE8] text-[#9D174D] text-xs font-medium rounded-xl">Upload Blood Test</button>
              </div>
              {uploadProgress > 0 && (
                <div className="max-w-xs mx-auto pt-2">
                  <div className="w-full h-2 bg-[#FCEEF2] rounded-full overflow-hidden">
                    <div className="h-full bg-[#DB2777] transition-all" style={{ width: `${uploadProgress}%` }} />
                  </div>
                  <p className="text-[11px] text-[#DB2777] mt-1">Uploading... {uploadProgress}%</p>
                </div>
              )}
            </div>

            {/* Search & Categories */}
            <div className="flex flex-col sm:flex-row gap-3">
              <input value={docSearch} onChange={(e) => setDocSearch(e.target.value)} placeholder="Search documents..." className="flex-1 px-4 py-2 bg-white border border-[#F8D7E0] rounded-xl text-sm" />
              <div className="flex flex-wrap gap-1.5">
                {['All', 'Prescriptions', 'Ultrasound Reports', 'Blood Tests'].map((c) => (
                  <button key={c} onClick={() => setDocCategory(c)} className={`px-3 py-1.5 text-xs font-medium rounded-xl border ${docCategory === c ? 'bg-[#DB2777] text-white border-[#DB2777]' : 'bg-white text-[#7E5566] border-[#F8D7E0]'}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDocs.map((doc) => (
                <div key={doc.id} className="bg-white border border-[#F8D7E0] rounded-2xl p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 bg-[#FCE7F3] text-[#DB2777] rounded-xl"><FileText className="w-5 h-5" /></div>
                      <div>
                        <h3 className="text-sm font-semibold text-[#4A152C]">{doc.title}</h3>
                        <p className="text-xs text-[#7E5566]">{doc.category} • {doc.date} • {doc.size}</p>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-[#4A2B38] bg-[#FFF0F4] p-2.5 rounded-lg">{doc.summary}</p>
                  <div className="flex items-center justify-between pt-1">
                    <button onClick={() => setPreviewDoc(doc)} className="inline-flex items-center gap-1 text-xs font-medium text-[#DB2777] hover:underline">
                      <Eye className="w-3.5 h-3.5" /> Preview
                    </button>
                    <label className="flex items-center gap-1.5 text-xs text-[#7E5566] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={doc.sharedWithDoctor}
                        onChange={() => {
                          setState((p) => ({
                            ...p,
                            documents: p.documents.map((x) => x.id === doc.id ? { ...x, sharedWithDoctor: !x.sharedWithDoctor } : x),
                          }));
                          showToast('Document sharing updated');
                        }}
                        className="accent-[#DB2777]"
                      />
                      Share with Doctor
                    </label>
                  </div>
                </div>
              ))}
            </div>

            {previewDoc && (
              <div className="fixed inset-0 z-50 bg-[#3B1022]/50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl border border-[#F8D7E0] shadow-xl max-w-lg w-full p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-[#4A152C]">{previewDoc.title}</h3>
                    <button onClick={() => setPreviewDoc(null)} className="text-[#7E5566]"><X className="w-5 h-5" /></button>
                  </div>
                  <div className="bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl p-5 space-y-2 text-xs text-[#4A2B38]">
                    <p><strong>Category:</strong> {previewDoc.category}</p>
                    <p><strong>Date:</strong> {previewDoc.date}</p>
                    <p><strong>Extracted / Demo Summary:</strong> {previewDoc.summary}</p>
                  </div>
                  <div className="flex justify-end">
                    <button onClick={() => setPreviewDoc(null)} className="px-4 py-2 bg-[#DB2777] text-white text-xs font-medium rounded-xl">Close Preview</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      }

      // ----------------------------------------------------------------------
      // MODULE 10: EMERGENCY ASSISTANCE (KEEP CRIMSON RED FOR SAFETY CLARITY)
      // ----------------------------------------------------------------------
      case 'emergency': {
        return (
          <div className="space-y-6">
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-700">
                    <ShieldAlert className="w-4 h-4" /> Direct Emergency Centre (No AI Dependency)
                  </span>
                  <h2 className="text-xl font-bold text-[#4A152C]">Urgent Maternal Safety &amp; Assistance</h2>
                  <p className="text-xs text-rose-900/90 max-w-2xl">
                    If you are experiencing a medical emergency, call emergency services directly using your phone dialer. Do not wait for app messages or AI responses.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a href="tel:112" className="inline-flex items-center gap-2 px-5 py-3 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold rounded-xl shadow-xs">
                    <Phone className="w-4 h-4" /> Call 112 (Emergency)
                  </a>
                  <a href="tel:108" className="inline-flex items-center gap-2 px-5 py-3 bg-white hover:bg-rose-100 text-rose-700 border border-rose-300 text-sm font-semibold rounded-xl">
                    <Phone className="w-4 h-4" /> Call 108 (Ambulance)
                  </a>
                </div>
              </div>

              {emergencyNotice && (
                <div className="bg-white border border-rose-300 rounded-xl p-3.5 text-xs text-[#4A2B38] flex items-start justify-between gap-3">
                  <span><strong>Prototype Disclosure:</strong> {emergencyNotice} This is a frontend prototype—no real SMS, alert, or call has been transmitted. Please dial directly in a real emergency.</span>
                  <button onClick={() => setEmergencyNotice(null)} className="text-[#7E5566]"><X className="w-4 h-4" /></button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Warning Signs */}
              <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-3">
                <h3 className="text-base font-semibold text-[#4A152C]">Pregnancy Warning Signs — Seek Urgent Care</h3>
                <ul className="space-y-2 text-xs text-[#4A2B38]">
                  {[
                    'Vaginal bleeding or sudden fluid leakage (water breaking)',
                    'Severe persistent headache, blurred vision, or flashing lights',
                    'Sudden severe swelling of face, hands, or feet',
                    'Marked decrease or absence of fetal movement',
                    'Severe abdominal pain, high fever, or chest pain / shortness of breath',
                  ].map((w, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Trusted Contacts & Doctor Alert */}
              <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-4">
                <h3 className="text-base font-semibold text-[#4A152C]">Trusted Contacts &amp; Connected Doctor</h3>
                <div className="space-y-2.5">
                  {state.emergencyContacts.map((c) => (
                    <div key={c.id} className="p-3 bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[#4A152C]">{c.name}</p>
                        <p className="text-xs text-[#7E5566]">{c.relation} • {c.phone}</p>
                      </div>
                      <button
                        onClick={() => setEmergencyNotice(`Simulated notification triggered for ${c.name} (${c.phone}).`)}
                        className="px-3 py-1.5 bg-rose-600 text-white text-xs font-medium rounded-lg"
                      >
                        Notify (Demo)
                      </button>
                    </div>
                  ))}
                  <div className="p-3 bg-[#FCE7F3] border border-[#F9A8D4] rounded-xl flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#4A152C]">Dr. Meera Krishnan (OB-GYN)</p>
                      <p className="text-xs text-[#7E5566]">City Maternal Care Clinic • +91 98111 22334</p>
                    </div>
                    <button
                      onClick={() => setEmergencyNotice('Simulated urgent alert triggered for Dr. Meera Krishnan.')}
                      className="px-3 py-1.5 bg-[#DB2777] text-white text-xs font-medium rounded-lg"
                    >
                      Alert Doctor (Demo)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      }

      // ----------------------------------------------------------------------
      // MODULE 11: WEARABLES & FUTURE INTEGRATIONS
      // ----------------------------------------------------------------------
      case 'wearables': {
        return (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-[#4A152C]">Wearables &amp; Health Integrations</h2>
              <p className="text-xs text-[#7E5566]">Future-ready integration architecture. Unsupported hardware is marked Coming Soon with zero fabricated live readings.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {state.wearables.map((w) => (
                <div key={w.id} className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-[#4A152C]">{w.name}</h3>
                      <p className="text-xs text-[#7E5566]">{w.type}</p>
                    </div>
                    <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${w.supported ? 'bg-[#FCE7F3] text-[#9D174D]' : 'bg-[#FFF0F4] text-[#7E5566]'}`}>
                      {w.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#7E5566]">Last Sync: {w.lastSync}</p>
                  {w.supported ? (
                    <button
                      onClick={() => showToast(`Simulated sync completed for ${w.name}`)}
                      className="px-3.5 py-1.5 bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-medium rounded-lg"
                    >
                      Sync Demo Data
                    </button>
                  ) : (
                    <button disabled className="px-3.5 py-1.5 bg-[#FFF0F4] text-[#7E5566]/60 text-xs font-medium rounded-lg cursor-not-allowed">
                      Coming Soon
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }

      // ----------------------------------------------------------------------
      // SETTINGS
      // ----------------------------------------------------------------------
      case 'settings': {
        return (
          <div className="space-y-6 max-w-3xl">
            <div>
              <h2 className="text-xl font-semibold text-[#4A152C]">Settings &amp; Profile</h2>
              <p className="text-xs text-[#7E5566]">Update pregnancy details, notification preferences, or reset local demo data.</p>
            </div>

            <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-semibold text-[#4A152C]">Pregnancy Profile</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#7E5566] mb-1">Full Name</label>
                  <input
                    value={state.motherProfile.name}
                    onChange={(e) => setState((p) => ({ ...p, motherProfile: { ...p.motherProfile, name: e.target.value } }))}
                    className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#7E5566] mb-1">Current Pregnancy Week (1–40)</label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={state.motherProfile.week}
                    onChange={(e) => {
                      const wk = Math.max(1, Math.min(40, Number(e.target.value) || 1));
                      const tri = wk <= 12 ? 1 : wk <= 27 ? 2 : 3;
                      setState((p) => ({ ...p, motherProfile: { ...p.motherProfile, week: wk, trimester: tri } }));
                    }}
                    className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#7E5566] mb-1">Expected Delivery Date</label>
                  <input
                    type="date"
                    value={state.motherProfile.edd}
                    onChange={(e) => setState((p) => ({ ...p, motherProfile: { ...p.motherProfile, edd: e.target.value } }))}
                    className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#7E5566] mb-1">Location</label>
                  <input
                    value={state.motherProfile.location}
                    onChange={(e) => setState((p) => ({ ...p, motherProfile: { ...p.motherProfile, location: e.target.value } }))}
                    className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <button onClick={() => showToast('Profile preferences saved')} className="px-4 py-2 bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-medium rounded-xl">
                Save Changes
              </button>
            </div>

            <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-[#4A152C]">Reset Demo Data</h3>
                <p className="text-xs text-[#7E5566]">Restore all vitals, appointments, consent settings, and checklists to default demo values.</p>
              </div>
              <button onClick={resetDemoData} className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-medium rounded-xl">
                <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
              </button>
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  };

  // ==========================================================================
  // RENDER HELPERS FOR DOCTOR PORTAL (ROSE-BERRY CLINICAL PALETTE)
  // ==========================================================================
  const renderDoctorContent = () => {
    const ananyaConsent = state.doctors.find((d) => d.id === 'd1')?.consent || {};
    const allPatients = [
      {
        id: 'p1',
        name: state.motherProfile.name,
        age: state.motherProfile.age,
        week: state.motherProfile.week,
        trimester: state.motherProfile.trimester,
        edd: state.motherProfile.edd,
        flag: state.screenings.some((s) => s.flagged) ? 'Screening Flag' : 'Routine',
        lastBP: state.vitals.find((v) => v.metric === 'Blood Pressure')?.value + ' mmHg',
        lastHR: state.vitals.find((v) => v.metric === 'Heart Rate')?.value + ' bpm',
        consent: ananyaConsent,
      },
      ...OTHER_DOCTOR_PATIENTS,
    ];
    const selectedPatient = allPatients.find((p) => p.id === selectedPatientId) || allPatients[0];
    const filteredPatients = allPatients.filter((p) => p.name.toLowerCase().includes(doctorPatientSearch.toLowerCase()));

    if (doctorTab === 'overview') {
      return (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-[#4A152C]">Doctor Clinical Dashboard</h2>
            <p className="text-xs text-[#7E5566]">Dr. Meera Krishnan, MD OB-GYN • City Maternal Care Clinic</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Patients', val: allPatients.length, sub: 'Consented active roster' },
              { label: 'Active Pregnancies', val: allPatients.length, sub: 'Trimesters 1–3' },
              { label: 'Upcoming Appointments', val: state.appointments.length, sub: 'Next 7 days' },
              { label: 'Pending Reviews', val: state.doctorConcerningReadings.filter((r) => r.status === 'Pending Review').length, sub: 'Readings & Screenings' },
            ].map((k) => (
              <div key={k.label} className="bg-white border border-[#F8D7E0] rounded-2xl p-4 shadow-[0_4px_16px_rgba(219,39,119,0.06)]">
                <p className="text-xs font-medium text-[#7E5566]">{k.label}</p>
                <p className="text-2xl font-bold text-[#4A152C] mt-1">{k.val}</p>
                <p className="text-xs text-[#DB2777] mt-1">{k.sub}</p>
              </div>
            ))}
          </div>
          <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#4A152C]">Pending Clinical Reviews</h3>
            {state.doctorConcerningReadings.map((r) => (
              <div key={r.id} className="p-3.5 bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#4A152C]">{r.patientName} (Week {r.week})</p>
                  <p className="text-xs text-[#7E5566]">{r.reading} • {r.date}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${r.status === 'Reviewed' ? 'bg-[#FCE7F3] text-[#9D174D]' : 'bg-amber-100 text-amber-800'}`}>{r.status}</span>
                  {r.status !== 'Reviewed' && (
                    <button
                      onClick={() => {
                        setState((p) => ({
                          ...p,
                          doctorConcerningReadings: p.doctorConcerningReadings.map((x) => x.id === r.id ? { ...x, status: 'Reviewed' } : x),
                        }));
                        showToast(`Marked ${r.patientName}'s reading as reviewed`);
                      }}
                      className="px-3 py-1.5 bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-medium rounded-lg"
                    >
                      Mark Reviewed
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (doctorTab === 'patients') {
      return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="space-y-3">
            <input
              value={doctorPatientSearch}
              onChange={(e) => setDoctorPatientSearch(e.target.value)}
              placeholder="Search patients..."
              className="w-full px-3.5 py-2 bg-white border border-[#F8D7E0] rounded-xl text-sm"
            />
            {filteredPatients.map((p) => (
              <div
                key={p.id}
                onClick={() => setSelectedPatientId(p.id)}
                className={`cursor-pointer bg-white border rounded-2xl p-4 ${selectedPatient.id === p.id ? 'border-[#DB2777] ring-1 ring-[#DB2777]' : 'border-[#F8D7E0]'}`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-semibold text-[#4A152C]">{p.name}</p>
                    <p className="text-xs text-[#7E5566]">Week {p.week} • Age {p.age}</p>
                  </div>
                  <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${p.flag === 'Routine' ? 'bg-[#FFF0F4] text-[#9D174D]' : 'bg-amber-100 text-amber-800'}`}>{p.flag}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-2 bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-5">
            <div className="flex items-start justify-between border-b border-[#FCEEF2] pb-4">
              <div>
                <h3 className="text-lg font-semibold text-[#4A152C]">{selectedPatient.name}</h3>
                <p className="text-xs text-[#7E5566]">Week {selectedPatient.week} • Trimester {selectedPatient.trimester} • EDD {selectedPatient.edd}</p>
              </div>
              <span className="text-xs bg-[#FCE7F3] text-[#9D174D] font-medium px-3 py-1 rounded-full">Consent-Enforced View</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl">
                <p className="text-xs font-semibold text-[#4A152C] mb-1">Vitals &amp; Trends</p>
                {selectedPatient.consent.vitals ? (
                  <p className="text-sm text-[#4A152C]">Latest BP: <strong>{selectedPatient.lastBP}</strong> • HR: <strong>{selectedPatient.lastHR}</strong></p>
                ) : (
                  <p className="text-xs text-amber-700 flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> Access Restricted by Patient Consent</p>
                )}
              </div>
              <div className="p-4 bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl">
                <p className="text-xs font-semibold text-[#4A152C] mb-1">Mental Wellbeing &amp; Screenings</p>
                {selectedPatient.consent.mentalWellbeing ? (
                  <p className="text-xs text-[#4A2B38]">Latest Screening: {state.screenings[0]?.type} ({state.screenings[0]?.score}/{state.screenings[0]?.maxScore})</p>
                ) : (
                  <p className="text-xs text-amber-700 flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> Access Restricted by Patient Consent</p>
                )}
              </div>
            </div>

            {/* Clinical Notes */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#7E5566] uppercase">Clinical Notes</p>
              {state.doctorClinicalNotes.filter((n) => n.patientId === selectedPatient.id).map((n) => (
                <div key={n.id} className="p-3 bg-[#FFF0F4] rounded-xl text-xs text-[#4A2B38] border border-[#F8D7E0]">
                  <p>{n.note}</p>
                  <span className="text-[10px] text-[#7E5566] block mt-1">{n.author} • {n.date}</span>
                </div>
              ))}
              <div className="flex gap-2">
                <input
                  value={newClinicalNote}
                  onChange={(e) => setNewClinicalNote(e.target.value)}
                  placeholder="Add clinical note for this patient..."
                  className="flex-1 border border-[#F8D7E0] rounded-xl px-3 py-2 text-xs"
                />
                <button
                  onClick={() => {
                    if (!newClinicalNote.trim()) return;
                    setState((p) => ({
                      ...p,
                      doctorClinicalNotes: [...p.doctorClinicalNotes, { id: `cn-${Date.now()}`, patientId: selectedPatient.id, date: '2026-12-11', author: 'Dr. Meera Krishnan', note: newClinicalNote.trim() }],
                    }));
                    setNewClinicalNote('');
                    showToast('Clinical note added');
                  }}
                  className="px-4 py-2 bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-medium rounded-xl"
                >
                  Save Note
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (doctorTab === 'workflow') {
      return (
        <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-4">
          <h3 className="text-base font-semibold text-[#4A152C]">Referral Management</h3>
          {state.doctorReferrals.map((ref) => (
            <div key={ref.id} className="p-4 bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#4A152C]">{ref.patientName} → {ref.to}</p>
                <p className="text-xs text-[#7E5566]">{ref.reason} • {ref.date}</p>
              </div>
              <select
                value={ref.status}
                onChange={(e) => {
                  setState((p) => ({
                    ...p,
                    doctorReferrals: p.doctorReferrals.map((x) => x.id === ref.id ? { ...x, status: e.target.value } : x),
                  }));
                  showToast('Referral status updated');
                }}
                className="border border-[#F8D7E0] rounded-lg px-2.5 py-1.5 text-xs bg-white"
              >
                <option>Pending</option>
                <option>Scheduled</option>
                <option>Completed</option>
              </select>
            </div>
          ))}
        </div>
      );
    }

    // Doctor Messaging
    const d1Messages = state.messages.filter((m) => m.doctorId === 'd1');
    return (
      <div className="bg-white border border-[#F8D7E0] rounded-2xl p-5 space-y-4 max-w-3xl">
        <h3 className="text-base font-semibold text-[#4A152C]">Direct Messaging — Ananya Sharma (Synced with Mother Portal)</h3>
        <div className="space-y-2.5 max-h-72 overflow-y-auto p-3 bg-[#FFF5F7] rounded-xl border border-[#F8D7E0]">
          {d1Messages.map((m) => (
            <div key={m.id} className={`flex ${m.sender === 'doctor' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] px-3.5 py-2 rounded-xl text-xs ${m.sender === 'doctor' ? 'bg-[#DB2777] text-white' : 'bg-white border border-[#F8D7E0] text-[#4A2B38]'}`}>
                <p>{m.text}</p>
                <span className={`block text-[10px] mt-1 ${m.sender === 'doctor' ? 'text-pink-100' : 'text-[#7E5566]/70'}`}>{m.time}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={doctorMsgInput}
            onChange={(e) => setDoctorMsgInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && doctorMsgInput.trim()) {
                sendMessage('doctor', 'd1', doctorMsgInput);
                setDoctorMsgInput('');
              }
            }}
            placeholder="Reply to Ananya Sharma..."
            className="flex-1 border border-[#F8D7E0] rounded-xl px-3 py-2 text-xs"
          />
          <button
            onClick={() => {
              sendMessage('doctor', 'd1', doctorMsgInput);
              setDoctorMsgInput('');
            }}
            className="px-4 py-2 bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-medium rounded-xl"
          >
            Send Reply
          </button>
        </div>
      </div>
    );
  };

  // ==========================================================================
  // RENDER HELPERS FOR CHW / ASHA PORTAL (WARM ROSE-CORAL PALETTE)
  // ==========================================================================
  const renderChwContent = () => {
    return (
      <div className="space-y-5">
        <div className="bg-white border border-[#F8D7E0] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#4A152C]">{CHW_LABELS.title}</h2>
            <p className="text-xs text-[#7E5566]">Kavita Devi • Field Maternal Health Worker (Role-Restricted View)</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select value={chwLang} onChange={(e) => setChwLang(e.target.value)} className="border border-[#F8D7E0] rounded-xl px-2.5 py-1.5 text-xs bg-[#FFF0F4] text-[#4A152C]">
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="bn">বাংলা (Bengali)</option>
            </select>
            <button
              onClick={() => {
                setChwOffline(!chwOffline);
                showToast(!chwOffline ? 'Offline field mode enabled' : 'Online mode restored');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border ${chwOffline ? 'bg-amber-50 text-amber-800 border-amber-300' : 'bg-[#FCE7F3] text-[#9D174D] border-[#F9A8D4]'}`}
            >
              {chwOffline ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
              {chwOffline ? `Offline (${chwSyncQueue} queued)` : CHW_LABELS.offline}
            </button>
            <button onClick={() => setChwModalOpen(true)} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#DB2777] hover:bg-[#BE185D] text-white text-xs font-medium rounded-xl">
              <UserPlus className="w-3.5 h-3.5" /> {CHW_LABELS.register}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.chwMothers.map((m) => (
            <div key={m.id} className="bg-white border border-[#F8D7E0] rounded-2xl p-4 space-y-2.5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-[#4A152C]">{m.name}</h3>
                  <p className="text-xs text-[#7E5566]">Age {m.age} • Week {m.week} • {m.village}</p>
                </div>
                <span className="text-[11px] font-medium bg-[#FCE7F3] text-[#9D174D] px-2.5 py-0.5 rounded-full">Next Visit: {m.nextVisit}</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#FCEEF2] text-xs">
                <span className="text-[#4A2B38]">Screening: <strong>{m.screeningStatus}</strong></span>
                <select
                  value={m.referralStatus}
                  onChange={(e) => {
                    setState((p) => ({
                      ...p,
                      chwMothers: p.chwMothers.map((x) => x.id === m.id ? { ...x, referralStatus: e.target.value } : x),
                    }));
                    showToast(`Referral status updated for ${m.name}`);
                  }}
                  className="border border-[#F8D7E0] rounded-lg px-2 py-1 text-xs bg-[#FFF0F4]"
                >
                  <option value="None">No Referral</option>
                  <option value="Pending">Referral: Pending</option>
                  <option value="Scheduled">Referral: Scheduled</option>
                  <option value="Completed">Referral: Completed</option>
                </select>
              </div>
            </div>
          ))}
        </div>

        {chwModalOpen && (
          <div className="fixed inset-0 z-50 bg-[#3B1022]/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-[#F8D7E0] shadow-xl max-w-md w-full p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-semibold text-[#4A152C]">{CHW_LABELS.register}</h3>
                <button onClick={() => setChwModalOpen(false)} className="text-[#7E5566]"><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-3">
                <input value={chwForm.name} onChange={(e) => setChwForm((p) => ({ ...p, name: e.target.value }))} placeholder="Mother's Full Name" className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-sm" />
                <div className="grid grid-cols-2 gap-3">
                  <input type="number" value={chwForm.age} onChange={(e) => setChwForm((p) => ({ ...p, age: e.target.value }))} placeholder="Age" className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-sm" />
                  <input type="number" value={chwForm.week} onChange={(e) => setChwForm((p) => ({ ...p, week: e.target.value }))} placeholder="Pregnancy Week" className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-sm" />
                </div>
                <input value={chwForm.village} onChange={(e) => setChwForm((p) => ({ ...p, village: e.target.value }))} placeholder="Village / Ward" className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-sm" />
                <input value={chwForm.phone} onChange={(e) => setChwForm((p) => ({ ...p, phone: e.target.value }))} placeholder="Phone Number" className="w-full border border-[#F8D7E0] rounded-xl px-3 py-2 text-sm" />
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setChwModalOpen(false)} className="px-4 py-2 text-sm bg-[#FFF0F4] text-[#7E5566] rounded-xl">Cancel</button>
                <button
                  onClick={() => {
                    if (!chwForm.name.trim()) return;
                    setState((p) => ({
                      ...p,
                      chwMothers: [
                        { id: `chw-${Date.now()}`, name: chwForm.name, age: Number(chwForm.age), week: Number(chwForm.week), village: chwForm.village || 'Local Ward', nextVisit: '2026-12-20', screeningStatus: 'Pending Initial', referralStatus: 'None', phone: chwForm.phone },
                        ...p.chwMothers,
                      ],
                    }));
                    if (chwOffline) setChwSyncQueue((q) => q + 1);
                    setChwModalOpen(false);
                    setChwForm({ name: '', age: '26', week: '20', village: '', phone: '' });
                    showToast('Mother registered to field roster');
                  }}
                  className="px-4 py-2 text-sm font-medium bg-[#DB2777] hover:bg-[#BE185D] text-white rounded-xl"
                >
                  Save Registration
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ==========================================================================
  // MAIN SHELL LAYOUT (SOFT BLUSH PINK #FFF5F7)
  // ==========================================================================
  return (
    <div className="min-h-screen bg-[#FFF5F7] text-[#4A2B38] flex font-sans">
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex flex-col bg-white border-r border-[#F8D7E0] transition-all duration-200 shrink-0 ${sidebarCollapsed ? 'w-20' : 'w-64'}`}>
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#F8D7E0]">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#DB2777] text-white flex items-center justify-center font-bold text-sm">M</div>
              <div>
                <p className="text-sm font-bold text-[#4A152C] leading-none">MaternalCare</p>
                <p className="text-[10px] font-medium text-[#DB2777] tracking-wide">CONNECT</p>
              </div>
            </div>
          )}
          <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="p-1.5 rounded-lg text-[#7E5566] hover:text-[#4A152C] hover:bg-[#FFF0F4] mx-auto">
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {currentNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? item.id === 'emergency'
                      ? 'bg-rose-50 text-rose-700'
                      : 'bg-[#FCE7F3] text-[#9D174D]'
                    : 'text-[#7E5566] hover:bg-[#FFF0F4] hover:text-[#4A152C]'
                }`}
                title={item.label}
              >
                <Icon className={`w-4 h-4 shrink-0 ${item.id === 'emergency' ? 'text-rose-600' : isActive ? 'text-[#DB2777]' : 'text-[#F472B6]'}`} />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {!sidebarCollapsed && (
          <div className="p-3 border-t border-[#F8D7E0]">
            <div className="bg-[#FFF0F4] border border-[#F8D7E0] rounded-xl p-2.5 text-[11px] text-[#9D174D] text-center">
              Demo Prototype • Simulated Data
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-[#3B1022]/50 flex">
          <div className="w-64 bg-white h-full p-4 flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-[#F8D7E0]">
              <span className="text-sm font-bold text-[#4A152C]">MaternalCare Connect</span>
              <button onClick={() => setMobileMenuOpen(false)}><X className="w-5 h-5 text-[#7E5566]" /></button>
            </div>
            <nav className="flex-1 py-3 space-y-1 overflow-y-auto">
              {currentNav.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${activeTab === item.id ? 'bg-[#FCE7F3] text-[#9D174D]' : 'text-[#7E5566]'}`}
                  >
                    <Icon className="w-4 h-4" /> {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-white/95 backdrop-blur-xs border-b border-[#F8D7E0] px-4 lg:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 rounded-lg text-[#7E5566] hover:bg-[#FFF0F4]">
              <Menu className="w-5 h-5" />
            </button>
            {/* Demo Role Switcher */}
            <div className="inline-flex bg-[#FCEEF2] p-1 rounded-xl border border-[#F8D7E0]">
              {[
                { id: 'mother', label: 'Mother' },
                { id: 'doctor', label: 'Doctor' },
                { id: 'chw', label: 'CHW / ASHA' },
              ].map((r) => (
                <button
                  key={r.id}
                  onClick={() => {
                    setState((p) => ({ ...p, role: r.id }));
                    showToast(`Switched to ${r.label} Portal`);
                  }}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${state.role === r.id ? 'bg-white text-[#9D174D] shadow-xs' : 'text-[#7E5566] hover:text-[#4A152C]'}`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {state.role === 'mother' && (
              <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-[#9D174D] bg-[#FCE7F3] border border-[#F9A8D4] px-3 py-1 rounded-full">
                <Baby className="w-3.5 h-3.5" /> Week {state.motherProfile.week}
              </span>
            )}

            {/* Notifications */}
            <div className="relative">
              <button onClick={() => setShowNotifPanel(!showNotifPanel)} className="relative p-2 rounded-xl text-[#7E5566] hover:bg-[#FFF0F4]">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && <span className="w-2 h-2 bg-[#DB2777] rounded-full absolute top-2 right-2" />}
              </button>
              {showNotifPanel && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-[#F8D7E0] rounded-2xl shadow-xl p-4 space-y-3 z-40">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#4A152C]">Notifications</span>
                    <button onClick={markAllRead} className="text-[11px] text-[#DB2777] font-medium hover:underline">Mark all read</button>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {state.notifications.map((n) => (
                      <div key={n.id} className={`p-2.5 rounded-xl text-xs ${n.read ? 'bg-[#FFF5F7] text-[#7E5566]' : 'bg-[#FCE7F3]/70 text-[#4A152C]'}`}>
                        <p className="font-semibold">{n.title}</p>
                        <p className="mt-0.5">{n.body}</p>
                        <span className="text-[10px] text-[#7E5566]/70">{n.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button onClick={() => setShowHelpModal(true)} className="p-2 rounded-xl text-[#7E5566] hover:bg-[#FFF0F4]" title="Help Centre">
              <HelpCircle className="w-5 h-5" />
            </button>

            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-[#F8D7E0]">
              <div className="w-8 h-8 rounded-full bg-[#DB2777] text-white text-xs font-semibold flex items-center justify-center">
                {state.role === 'mother' ? 'AS' : state.role === 'doctor' ? 'MK' : 'KD'}
              </div>
              <div className="text-xs">
                <p className="font-semibold text-[#4A152C] leading-tight">
                  {state.role === 'mother' ? state.motherProfile.name : state.role === 'doctor' ? 'Dr. Meera Krishnan' : 'Kavita Devi'}
                </p>
                <p className="text-[10px] text-[#7E5566] capitalize">{state.role} Portal</p>
              </div>
            </div>
          </div>
        </header>

        {/* Main View */}
        <main className="flex-1 p-4 lg:p-7 max-w-7xl w-full mx-auto">
          {state.role === 'mother' && renderMotherContent()}
          {state.role === 'doctor' && renderDoctorContent()}
          {state.role === 'chw' && renderChwContent()}
        </main>
      </div>

      {/* Unified Voice Modal */}
      <VoiceModal
        isOpen={voiceModal.open}
        onClose={() => setVoiceModal((p) => ({ ...p, open: false }))}
        contextLabel={voiceModal.context}
        onTranscriptConfirm={voiceModal.onConfirm}
      />

      {/* Human-Led Safety Pathway Modal */}
      {showSafetyModal && (
        <div className="fixed inset-0 z-50 bg-[#3B1022]/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-rose-200 shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-rose-700 flex items-center gap-1.5"><ShieldAlert className="w-4 h-4" /> Human-Led Safety Support</span>
              <button onClick={() => setShowSafetyModal(false)} className="text-[#7E5566]"><X className="w-5 h-5" /></button>
            </div>
            <h3 className="text-lg font-semibold text-[#4A152C]">You are not alone. Support is available right now.</h3>
            <p className="text-xs text-[#4A2B38] leading-relaxed">
              If you are feeling overwhelmed, distressed, or having thoughts of self-harm, please connect with a trained human counselor or medical professional immediately.
            </p>
            <div className="space-y-2">
              <a href="tel:14416" className="block w-full text-center py-2.5 bg-[#DB2777] hover:bg-[#BE185D] text-white text-sm font-semibold rounded-xl">
                Call Tele-MANAS (14416) — 24/7 Mental Health Helpline
              </a>
              <a href="tel:112" className="block w-full text-center py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold rounded-xl">
                Call 112 — National Emergency
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Help Centre Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 bg-[#3B1022]/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#F8D7E0] shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#4A152C]">MaternalCare Connect — Help Centre</h3>
              <button onClick={() => setShowHelpModal(false)} className="text-[#7E5566]"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-xs text-[#4A2B38] leading-relaxed">
              Use the <strong>Role Switcher</strong> in the top bar to demonstrate the Mother, Doctor, and CHW/ASHA portals. Changes to vitals, messages, and data-sharing consent sync automatically via localStorage.
            </p>
            <p className="text-xs text-amber-800 bg-amber-50 p-3 rounded-xl border border-amber-200">
              All clinical data, AI responses, OCR scans, and health metrics in this prototype are simulated for demonstration purposes only.
            </p>
            <div className="flex justify-end">
              <button onClick={() => setShowHelpModal(false)} className="px-4 py-2 bg-[#DB2777] text-white text-xs font-medium rounded-xl">Got it</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Stack */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2">
        {toasts.map((t) => (
          <div key={t.id} className="bg-[#4A152C] text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#F9A8D4] shrink-0" />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}