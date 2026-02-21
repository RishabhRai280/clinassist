/**
 * ICD-10-CM Code Database with Suggested Treatments
 * ─────────────────────────────────────────────────────
 * A curated subset of commonly used ICD-10-CM codes with:
 *  - Full code, description, category, chapter
 *  - Suggested treatments (first-line and supportive)
 *  - Common lab orders associated with the diagnosis
 *  - Related / differential codes
 *
 * This is a LOCAL lookup — no external API dependency.
 */

export interface ICDEntry {
  code: string;
  description: string;
  category: string;
  chapter: string;
  /** First-line treatment options */
  suggestedTreatments: string[];
  /** Supportive / adjunct therapies */
  supportiveCare: string[];
  /** Labs commonly ordered for this diagnosis */
  commonLabOrders: string[];
  /** Related ICD codes for differential diagnosis */
  relatedCodes: string[];
  /** Severity keywords for search */
  keywords: string[];
}

/**
 * Curated ICD-10-CM database covering the most common
 * primary-care, cardiology, pulmonology, endocrine,
 * mental health, and general medicine codes.
 */
export const ICD10_DATABASE: ICDEntry[] = [
  // ── Cardiovascular ──────────────────────────────────
  {
    code: "I10",
    description: "Essential (primary) hypertension",
    category: "Diseases of the circulatory system",
    chapter: "IX",
    suggestedTreatments: [
      "ACE inhibitors (Lisinopril 10-40mg daily)",
      "ARBs (Losartan 50-100mg daily)",
      "Calcium channel blockers (Amlodipine 5-10mg daily)",
      "Thiazide diuretics (Hydrochlorothiazide 12.5-25mg daily)",
      "Beta-blockers (Metoprolol 25-100mg twice daily)",
    ],
    supportiveCare: [
      "DASH diet (low sodium, high potassium)",
      "Regular aerobic exercise 30 min/day",
      "Weight management — target BMI < 25",
      "Limit alcohol to ≤ 2 drinks/day (men), ≤ 1 (women)",
      "Stress reduction techniques",
      "Home blood pressure monitoring",
    ],
    commonLabOrders: [
      "Basic Metabolic Panel (BMP)",
      "Lipid Panel",
      "Urinalysis",
      "ECG / EKG",
      "Serum creatinine / eGFR",
      "HbA1c (screen for diabetes)",
    ],
    relatedCodes: ["I11.9", "I12.9", "I13.10", "I15.0"],
    keywords: ["high blood pressure", "hypertension", "elevated bp", "htn"],
  },
  {
    code: "I25.10",
    description: "Atherosclerotic heart disease of native coronary artery without angina pectoris",
    category: "Diseases of the circulatory system",
    chapter: "IX",
    suggestedTreatments: [
      "Aspirin 81mg daily",
      "Statin therapy (Atorvastatin 40-80mg daily)",
      "Beta-blockers (Metoprolol 25-100mg)",
      "ACE inhibitors",
      "Nitroglycerin sublingual PRN for angina",
    ],
    supportiveCare: [
      "Cardiac rehabilitation program",
      "Mediterranean diet",
      "Smoking cessation",
      "Regular exercise per cardiac rehab protocol",
      "Stress management",
    ],
    commonLabOrders: [
      "Lipid Panel",
      "Troponin levels",
      "BNP / NT-proBNP",
      "ECG / EKG",
      "Echocardiogram",
      "Stress test",
    ],
    relatedCodes: ["I25.11", "I25.5", "I20.9", "I21.9"],
    keywords: ["coronary artery disease", "cad", "atherosclerosis", "heart disease", "ischemic"],
  },
  {
    code: "I48.91",
    description: "Unspecified atrial fibrillation",
    category: "Diseases of the circulatory system",
    chapter: "IX",
    suggestedTreatments: [
      "Anticoagulation (Apixaban 5mg BID or Rivaroxaban 20mg daily)",
      "Rate control: Beta-blockers (Metoprolol) or Calcium channel blockers (Diltiazem)",
      "Rhythm control: Amiodarone or Flecainide",
      "Cardioversion if hemodynamically unstable",
    ],
    supportiveCare: [
      "CHA₂DS₂-VASc score assessment",
      "Limit caffeine and alcohol intake",
      "Sleep apnea screening",
      "Regular follow-up with cardiology",
    ],
    commonLabOrders: [
      "ECG / EKG",
      "Echocardiogram",
      "TSH (rule out thyroid cause)",
      "CBC",
      "BMP",
      "INR (if on warfarin)",
    ],
    relatedCodes: ["I48.0", "I48.1", "I48.2", "I48.92"],
    keywords: ["afib", "atrial fibrillation", "irregular heartbeat", "arrhythmia"],
  },
  {
    code: "I50.9",
    description: "Heart failure, unspecified",
    category: "Diseases of the circulatory system",
    chapter: "IX",
    suggestedTreatments: [
      "ACE inhibitors / ARBs (Enalapril, Losartan)",
      "Beta-blockers (Carvedilol 3.125-25mg BID)",
      "Diuretics (Furosemide 20-80mg daily)",
      "Aldosterone antagonists (Spironolactone 25mg daily)",
      "SGLT2 inhibitors (Dapagliflozin 10mg daily)",
    ],
    supportiveCare: [
      "Fluid restriction (1.5-2L/day)",
      "Low sodium diet (<2g/day)",
      "Daily weight monitoring",
      "Regular cardiology follow-up",
      "Cardiac rehabilitation",
    ],
    commonLabOrders: [
      "BNP / NT-proBNP",
      "Echocardiogram",
      "BMP",
      "CBC",
      "Chest X-ray",
      "TSH",
    ],
    relatedCodes: ["I50.1", "I50.20", "I50.30", "I50.40"],
    keywords: ["heart failure", "chf", "congestive", "hfref", "hfpef"],
  },

  // ── Respiratory ─────────────────────────────────────
  {
    code: "J45.20",
    description: "Mild intermittent asthma, uncomplicated",
    category: "Diseases of the respiratory system",
    chapter: "X",
    suggestedTreatments: [
      "Short-acting beta-agonist (Albuterol inhaler PRN)",
      "Inhaled corticosteroids for persistent symptoms (Fluticasone 44-110mcg)",
      "Leukotriene modifier (Montelukast 10mg daily)",
      "Combination ICS/LABA for moderate-severe (Fluticasone/Salmeterol)",
    ],
    supportiveCare: [
      "Asthma action plan creation",
      "Trigger avoidance (dust, pollen, smoke)",
      "Peak flow meter monitoring",
      "Annual flu vaccine",
      "Allergy testing if indicated",
    ],
    commonLabOrders: [
      "Pulmonary Function Tests (PFTs/Spirometry)",
      "Peak expiratory flow rate",
      "Chest X-ray (if first diagnosis)",
      "CBC with differential (eosinophil count)",
      "IgE levels",
      "Allergy panel",
    ],
    relatedCodes: ["J45.30", "J45.40", "J45.50", "J46.0"],
    keywords: ["asthma", "wheezing", "bronchospasm", "difficulty breathing", "inhaler"],
  },
  {
    code: "J06.9",
    description: "Acute upper respiratory infection, unspecified",
    category: "Diseases of the respiratory system",
    chapter: "X",
    suggestedTreatments: [
      "Symptomatic treatment (usually viral — no antibiotics)",
      "Acetaminophen or Ibuprofen for pain/fever",
      "Nasal decongestant (Pseudoephedrine) short-term",
      "Cough suppressant (Dextromethorphan) if needed",
      "Antibiotics ONLY if bacterial superinfection suspected",
    ],
    supportiveCare: [
      "Rest and adequate hydration",
      "Saline nasal irrigation",
      "Warm fluids and honey for sore throat",
      "Humidifier use",
      "Hand hygiene to prevent spread",
    ],
    commonLabOrders: [
      "Rapid strep test (if pharyngitis suspected)",
      "Flu/COVID rapid test",
      "CBC (if concerned about bacterial infection)",
      "Chest X-ray (if lower respiratory symptoms)",
    ],
    relatedCodes: ["J00", "J01.90", "J02.9", "J03.90"],
    keywords: ["cold", "uri", "upper respiratory", "sore throat", "runny nose", "congestion"],
  },
  {
    code: "J18.9",
    description: "Pneumonia, unspecified organism",
    category: "Diseases of the respiratory system",
    chapter: "X",
    suggestedTreatments: [
      "Amoxicillin 500mg TID for 5-7 days (community-acquired, mild)",
      "Azithromycin 500mg day 1, then 250mg days 2-5",
      "Doxycycline 100mg BID for 5-7 days (alternative)",
      "Hospitalize if CURB-65 ≥ 2",
      "IV antibiotics if severe (Ceftriaxone + Azithromycin)",
    ],
    supportiveCare: [
      "Adequate hydration",
      "Rest",
      "Incentive spirometry",
      "Oxygen supplementation if SpO2 < 94%",
      "Follow-up chest X-ray in 6-8 weeks",
    ],
    commonLabOrders: [
      "Chest X-ray (PA and lateral)",
      "CBC with differential",
      "BMP",
      "Blood cultures (if hospitalizing)",
      "Sputum culture",
      "Pulse oximetry",
      "Procalcitonin",
    ],
    relatedCodes: ["J15.9", "J13", "J14", "J12.9"],
    keywords: ["pneumonia", "lung infection", "consolidation", "productive cough", "fever cough"],
  },
  {
    code: "J44.1",
    description: "Chronic obstructive pulmonary disease with acute exacerbation",
    category: "Diseases of the respiratory system",
    chapter: "X",
    suggestedTreatments: [
      "Short-acting bronchodilators (Albuterol + Ipratropium nebulizer)",
      "Systemic corticosteroids (Prednisone 40mg x 5 days)",
      "Antibiotics if purulent sputum (Azithromycin or Doxycycline)",
      "Maintenance: LAMA (Tiotropium) + LABA (Formoterol)",
      "Supplemental oxygen to maintain SpO2 88-92%",
    ],
    supportiveCare: [
      "Smoking cessation (critical)",
      "Pulmonary rehabilitation",
      "Annual flu and pneumococcal vaccines",
      "Oxygen therapy assessment",
      "Action plan for exacerbations",
    ],
    commonLabOrders: [
      "Spirometry / PFTs",
      "Chest X-ray",
      "ABG (arterial blood gas)",
      "CBC",
      "BMP",
      "Sputum culture (if infected)",
    ],
    relatedCodes: ["J44.0", "J44.9", "J43.9", "J42"],
    keywords: ["copd", "chronic bronchitis", "emphysema", "exacerbation", "shortness of breath"],
  },

  // ── Endocrine ───────────────────────────────────────
  {
    code: "E11.9",
    description: "Type 2 diabetes mellitus without complications",
    category: "Endocrine, nutritional and metabolic diseases",
    chapter: "IV",
    suggestedTreatments: [
      "Metformin 500-2000mg daily (first-line)",
      "SGLT2 inhibitors (Empagliflozin 10-25mg if cardiovascular risk)",
      "GLP-1 receptor agonists (Semaglutide if obesity comorbidity)",
      "Sulfonylureas (Glipizide 5-20mg) if above insufficient",
      "Insulin therapy if HbA1c remains > 9% despite oral agents",
    ],
    supportiveCare: [
      "Medical nutrition therapy — carb counting",
      "Regular exercise 150 min/week moderate intensity",
      "Weight loss target 5-10% body weight",
      "Self-monitoring blood glucose (SMBG)",
      "Annual eye exam (diabetic retinopathy screening)",
      "Annual foot exam",
      "Diabetes self-management education (DSME)",
    ],
    commonLabOrders: [
      "HbA1c (every 3-6 months)",
      "Fasting blood glucose",
      "Comprehensive Metabolic Panel",
      "Lipid Panel",
      "Urinalysis (microalbumin/creatinine ratio)",
      "eGFR / Serum creatinine",
      "TSH",
    ],
    relatedCodes: ["E11.65", "E11.21", "E11.40", "E11.51", "E13.9"],
    keywords: ["diabetes", "type 2", "dm2", "t2dm", "high blood sugar", "hyperglycemia", "a1c"],
  },
  {
    code: "E03.9",
    description: "Hypothyroidism, unspecified",
    category: "Endocrine, nutritional and metabolic diseases",
    chapter: "IV",
    suggestedTreatments: [
      "Levothyroxine (start 25-50mcg daily, titrate q6-8 weeks)",
      "Take on empty stomach, 30-60 min before breakfast",
      "Avoid calcium/iron supplements within 4 hours",
    ],
    supportiveCare: [
      "Regular TSH monitoring every 6-8 weeks until stable",
      "Annual thyroid function tests once stable",
      "Awareness of drug interactions (biotin, calcium, iron)",
      "Monitor for over-replacement symptoms (palpitations, weight loss)",
    ],
    commonLabOrders: [
      "TSH",
      "Free T4",
      "Free T3 (if symptomatic despite normal TSH)",
      "Thyroid antibodies (TPO, thyroglobulin)",
      "Lipid Panel",
      "CBC",
    ],
    relatedCodes: ["E03.0", "E03.1", "E06.3", "E05.90"],
    keywords: ["hypothyroid", "thyroid", "low thyroid", "hashimoto", "fatigue weight gain"],
  },
  {
    code: "E78.5",
    description: "Hyperlipidemia, unspecified",
    category: "Endocrine, nutritional and metabolic diseases",
    chapter: "IV",
    suggestedTreatments: [
      "Statin therapy (Atorvastatin 10-80mg or Rosuvastatin 5-40mg)",
      "Ezetimibe 10mg daily (add-on if statin insufficient)",
      "PCSK9 inhibitors for familial/refractory cases",
      "Fibrates (Fenofibrate) if triglycerides > 500",
      "Omega-3 fatty acids for hypertriglyceridemia",
    ],
    supportiveCare: [
      "Heart-healthy diet (low saturated fat, high fiber)",
      "Regular exercise — 150 min/week",
      "Weight management",
      "Smoking cessation",
      "Limit alcohol intake",
    ],
    commonLabOrders: [
      "Lipid Panel (fasting preferred)",
      "Hepatic function panel (baseline before statins)",
      "CK (if muscle symptoms on statins)",
      "HbA1c (metabolic screening)",
      "TSH (secondary cause)",
    ],
    relatedCodes: ["E78.0", "E78.1", "E78.2", "E78.4"],
    keywords: ["cholesterol", "high cholesterol", "hyperlipidemia", "dyslipidemia", "triglycerides"],
  },

  // ── Mental Health ───────────────────────────────────
  {
    code: "F41.1",
    description: "Generalized anxiety disorder",
    category: "Mental, behavioral and neurodevelopmental disorders",
    chapter: "V",
    suggestedTreatments: [
      "SSRIs (Sertraline 25-200mg daily, Escitalopram 10-20mg daily)",
      "SNRIs (Venlafaxine 75-225mg daily, Duloxetine 60mg daily)",
      "Buspirone 5-30mg BID (non-addictive anxiolytic)",
      "Short-term benzodiazepines ONLY for acute episodes (Lorazepam 0.5-1mg)",
      "Cognitive Behavioral Therapy (CBT) — first-line alongside medication",
    ],
    supportiveCare: [
      "Cognitive Behavioral Therapy (CBT) — evidence-based",
      "Regular exercise (strong anxiolytic effect)",
      "Sleep hygiene optimization",
      "Mindfulness and meditation practices",
      "Limit caffeine and alcohol",
      "Social support and therapy groups",
    ],
    commonLabOrders: [
      "TSH (rule out thyroid cause)",
      "CBC",
      "BMP",
      "Urine drug screen (if indicated)",
      "PHQ-9 / GAD-7 screening tools",
    ],
    relatedCodes: ["F41.0", "F41.9", "F40.10", "F43.10"],
    keywords: ["anxiety", "gad", "worry", "nervousness", "panic", "anxious"],
  },
  {
    code: "F32.1",
    description: "Major depressive disorder, single episode, moderate",
    category: "Mental, behavioral and neurodevelopmental disorders",
    chapter: "V",
    suggestedTreatments: [
      "SSRIs (Sertraline 50-200mg, Fluoxetine 20-80mg, Escitalopram 10-20mg)",
      "SNRIs (Venlafaxine, Duloxetine)",
      "Bupropion 150-300mg (especially if fatigue/low energy predominant)",
      "Mirtazapine 15-45mg at bedtime (if insomnia/appetite loss)",
      "Psychotherapy — CBT or interpersonal therapy",
    ],
    supportiveCare: [
      "Cognitive Behavioral Therapy (CBT)",
      "Regular exercise (30 min/day, 5 days/week)",
      "Consistent sleep schedule",
      "Social engagement and support systems",
      "Light therapy (if seasonal component)",
      "Safety assessment — suicidal ideation screening",
    ],
    commonLabOrders: [
      "TSH",
      "CBC",
      "Vitamin D level",
      "B12 / Folate levels",
      "BMP",
      "PHQ-9 depression screening",
    ],
    relatedCodes: ["F32.0", "F32.2", "F33.1", "F34.1"],
    keywords: ["depression", "depressive", "sad", "low mood", "hopeless", "mdd"],
  },
  {
    code: "F90.0",
    description: "Attention-deficit hyperactivity disorder, predominantly inattentive type",
    category: "Mental, behavioral and neurodevelopmental disorders",
    chapter: "V",
    suggestedTreatments: [
      "Methylphenidate (Ritalin/Concerta 10-60mg daily)",
      "Amphetamine salts (Adderall 5-30mg daily)",
      "Non-stimulant: Atomoxetine (Strattera 40-100mg daily)",
      "Non-stimulant: Guanfacine ER 1-4mg daily",
      "Behavioral therapy — especially in children",
    ],
    supportiveCare: [
      "Behavioral therapy and executive function coaching",
      "Structured routines and organizational strategies",
      "Regular sleep schedule",
      "Exercise (improves attention and mood)",
      "Educational accommodations if applicable",
    ],
    commonLabOrders: [
      "Vanderbilt Assessment Scale (for children)",
      "Adult ADHD Self-Report Scale (ASRS)",
      "Baseline vital signs (before stimulant initiation)",
      "ECG (if cardiac history)",
      "Hepatic function panel (if starting atomoxetine)",
    ],
    relatedCodes: ["F90.1", "F90.2", "F90.9", "F98.8"],
    keywords: ["adhd", "attention deficit", "inattentive", "hyperactivity", "add", "focus"],
  },

  // ── Musculoskeletal ─────────────────────────────────
  {
    code: "M54.5",
    description: "Low back pain",
    category: "Diseases of the musculoskeletal system",
    chapter: "XIII",
    suggestedTreatments: [
      "NSAIDs (Ibuprofen 400-800mg TID or Naproxen 500mg BID)",
      "Acetaminophen 500-1000mg q6-8h (if NSAID contraindicated)",
      "Muscle relaxant short-term (Cyclobenzaprine 5-10mg TID)",
      "Physical therapy referral",
      "Avoid opioids for acute non-specific LBP",
    ],
    supportiveCare: [
      "Stay active — avoid prolonged bed rest",
      "Core strengthening exercises",
      "Proper lifting techniques education",
      "Ergonomic workspace assessment",
      "Heat/cold therapy",
      "Weight management",
    ],
    commonLabOrders: [
      "Lumbar X-ray (if red flags present)",
      "MRI lumbar spine (if radiculopathy or red flags)",
      "ESR / CRP (if infection or inflammatory cause suspected)",
      "CBC",
    ],
    relatedCodes: ["M54.4", "M54.9", "M51.16", "M47.816"],
    keywords: ["back pain", "low back", "lbp", "lumbar", "backache", "sciatica"],
  },

  // ── GI ──────────────────────────────────────────────
  {
    code: "K21.0",
    description: "Gastro-esophageal reflux disease with esophagitis",
    category: "Diseases of the digestive system",
    chapter: "XI",
    suggestedTreatments: [
      "Proton pump inhibitor (Omeprazole 20-40mg daily for 8 weeks)",
      "H2 blocker (Famotidine 20mg BID — if PPI not tolerated)",
      "Antacids PRN for breakthrough symptoms",
      "Step-down to H2 blocker after 8-week PPI course",
    ],
    supportiveCare: [
      "Elevate head of bed 6-8 inches",
      "Avoid eating 2-3 hours before bedtime",
      "Avoid trigger foods (spicy, acidic, fatty, chocolate, caffeine)",
      "Weight loss if overweight",
      "Smoking cessation",
      "Small, frequent meals",
    ],
    commonLabOrders: [
      "H. pylori testing (stool antigen or breath test)",
      "Upper endoscopy (if alarm symptoms or refractory)",
      "CBC (if concern for GI bleeding)",
    ],
    relatedCodes: ["K21.9", "K20.9", "K25.9"],
    keywords: ["gerd", "reflux", "heartburn", "acid reflux", "esophagitis", "chest burn"],
  },

  // ── Infectious ──────────────────────────────────────
  {
    code: "N39.0",
    description: "Urinary tract infection, site not specified",
    category: "Diseases of the genitourinary system",
    chapter: "XIV",
    suggestedTreatments: [
      "Nitrofurantoin 100mg BID for 5 days (first-line uncomplicated)",
      "Trimethoprim-Sulfamethoxazole DS BID for 3 days",
      "Fosfomycin 3g single dose (alternative)",
      "Fluoroquinolones ONLY if other options contraindicated",
    ],
    supportiveCare: [
      "Increase fluid intake",
      "Urinate frequently — don't hold urine",
      "Cranberry supplements (limited evidence, may help prevention)",
      "Wipe front to back",
      "Post-coital voiding",
    ],
    commonLabOrders: [
      "Urinalysis with culture and sensitivity",
      "Urine dipstick",
      "CBC (if systemic symptoms)",
      "BMP (if pyelonephritis suspected)",
      "Blood cultures (if sepsis concern)",
    ],
    relatedCodes: ["N30.00", "N10", "N34.1"],
    keywords: ["uti", "urinary tract infection", "cystitis", "burning urination", "dysuria"],
  },
  {
    code: "B34.9",
    description: "Viral infection, unspecified",
    category: "Certain infectious and parasitic diseases",
    chapter: "I",
    suggestedTreatments: [
      "Supportive care — most viral infections are self-limiting",
      "Acetaminophen or Ibuprofen for fever/pain",
      "Antiviral if indicated (Oseltamivir for influenza within 48h)",
      "Oral rehydration therapy if GI involvement",
    ],
    supportiveCare: [
      "Rest and adequate hydration",
      "Monitor temperature",
      "Return precautions if worsening",
      "Hand hygiene to prevent spread",
      "Isolation if contagious",
    ],
    commonLabOrders: [
      "Rapid flu/COVID test",
      "CBC with differential",
      "CRP",
      "Mono spot test (if EBV suspected)",
    ],
    relatedCodes: ["B97.89", "J06.9", "A49.9"],
    keywords: ["viral", "virus", "flu", "influenza", "viral infection"],
  },

  // ── General / Screening ─────────────────────────────
  {
    code: "Z00.00",
    description: "Encounter for general adult medical examination without abnormal findings",
    category: "Factors influencing health status",
    chapter: "XXI",
    suggestedTreatments: [
      "Age-appropriate cancer screenings",
      "Immunization updates",
      "Preventive counseling (diet, exercise, substance use)",
    ],
    supportiveCare: [
      "Balanced diet and regular exercise",
      "Age-appropriate health screenings",
      "Mental health check-in",
      "Substance use screening (AUDIT-C, DAST-10)",
      "Annual wellness visit scheduling",
    ],
    commonLabOrders: [
      "CBC",
      "CMP",
      "Lipid Panel",
      "HbA1c",
      "TSH",
      "Urinalysis",
      "Vitamin D level",
    ],
    relatedCodes: ["Z00.01", "Z01.419", "Z12.31"],
    keywords: ["checkup", "annual exam", "physical", "wellness", "preventive", "screening"],
  },
  {
    code: "R05.9",
    description: "Cough, unspecified",
    category: "Symptoms, signs and abnormal clinical findings",
    chapter: "XVIII",
    suggestedTreatments: [
      "Identify and treat underlying cause",
      "Dextromethorphan for dry cough",
      "Guaifenesin for productive cough",
      "Honey (1-2 tsp) for nighttime cough",
      "Inhaled bronchodilator if wheezing component",
    ],
    supportiveCare: [
      "Hydration",
      "Humidifier use",
      "Avoid irritants (smoke, dust)",
      "Elevate head while sleeping",
    ],
    commonLabOrders: [
      "Chest X-ray (if > 3 weeks or red flags)",
      "Spirometry (if recurrent)",
      "Sputum culture (if productive)",
      "COVID/Flu rapid test",
    ],
    relatedCodes: ["R05.1", "R05.2", "J06.9"],
    keywords: ["cough", "coughing", "persistent cough"],
  },
  {
    code: "R50.9",
    description: "Fever, unspecified",
    category: "Symptoms, signs and abnormal clinical findings",
    chapter: "XVIII",
    suggestedTreatments: [
      "Acetaminophen 500-1000mg q6-8h",
      "Ibuprofen 400mg q6-8h (alternate with acetaminophen)",
      "Identify and treat underlying cause",
      "Antibiotics if bacterial source identified",
    ],
    supportiveCare: [
      "Adequate hydration",
      "Rest",
      "Lukewarm sponge bath (avoid cold water)",
      "Light clothing",
      "Monitor temperature regularly",
    ],
    commonLabOrders: [
      "CBC with differential",
      "Blood cultures",
      "Urinalysis and culture",
      "CRP / ESR",
      "Chest X-ray",
      "COVID/Flu rapid test",
    ],
    relatedCodes: ["R50.2", "R50.81", "A49.9"],
    keywords: ["fever", "febrile", "temperature", "pyrexia", "high temperature"],
  },
  {
    code: "R51.9",
    description: "Headache, unspecified",
    category: "Symptoms, signs and abnormal clinical findings",
    chapter: "XVIII",
    suggestedTreatments: [
      "Acetaminophen 500-1000mg or Ibuprofen 400-800mg",
      "Triptan (Sumatriptan 50-100mg) if migraine suspected",
      "Preventive: Amitriptyline 10-25mg or Propranolol 40-80mg",
      "Evaluate for secondary causes if red flags present",
    ],
    supportiveCare: [
      "Headache diary — track triggers",
      "Regular sleep schedule",
      "Adequate hydration",
      "Stress management",
      "Limit screen time",
      "Regular meals — avoid skipping",
    ],
    commonLabOrders: [
      "CT head (if red flags: worst headache, focal neuro signs)",
      "MRI brain (persistent or atypical headache)",
      "CBC",
      "ESR / CRP (if temporal arteritis suspected)",
      "TSH",
    ],
    relatedCodes: ["G43.909", "G44.1", "R51.0"],
    keywords: ["headache", "migraine", "head pain", "cephalalgia"],
  },
  {
    code: "E66.01",
    description: "Morbid (severe) obesity due to excess calories",
    category: "Endocrine, nutritional and metabolic diseases",
    chapter: "IV",
    suggestedTreatments: [
      "Lifestyle intervention (diet + exercise) — first-line",
      "GLP-1 receptor agonists (Semaglutide 2.4mg weekly, Liraglutide 3mg daily)",
      "Orlistat 120mg TID with meals",
      "Bariatric surgery referral if BMI ≥ 40 or ≥ 35 with comorbidities",
      "Phentermine/Topiramate ER (short-term)",
    ],
    supportiveCare: [
      "Registered dietitian referral",
      "Structured exercise program (150-300 min/week)",
      "Behavioral counseling",
      "Sleep apnea screening (OSA)",
      "Metabolic syndrome screening",
      "Mental health support",
    ],
    commonLabOrders: [
      "CMP",
      "Lipid Panel",
      "HbA1c",
      "TSH",
      "Fasting insulin",
      "Liver function tests",
      "Sleep study (if OSA suspected)",
    ],
    relatedCodes: ["E66.09", "E66.1", "E66.9", "Z68.41"],
    keywords: ["obesity", "obese", "overweight", "bmi", "morbid obesity", "weight"],
  },
  // ── Dermatology ─────────────────────────────────────
  {
    code: "L20.9",
    description: "Atopic dermatitis, unspecified",
    category: "Diseases of the skin and subcutaneous tissue",
    chapter: "XII",
    suggestedTreatments: [
      "Topical corticosteroids (Hydrocortisone 1-2.5%, Triamcinolone 0.1%)",
      "Topical calcineurin inhibitors (Tacrolimus, Pimecrolimus) for face/folds",
      "Emollients/moisturizers (Ceramide-based) — cornerstone of treatment",
      "Antihistamines for itch (Hydroxyzine, Cetirizine)",
      "Dupilumab for moderate-severe refractory cases",
    ],
    supportiveCare: [
      "Daily moisturizing — apply within 3 min of bathing",
      "Lukewarm baths (avoid hot water)",
      "Fragrance-free soaps and detergents",
      "Identify and avoid triggers (allergens, stress, sweat)",
      "Cotton clothing",
      "Keep nails short to minimize scratch damage",
    ],
    commonLabOrders: [
      "IgE levels (total and specific)",
      "Allergy panel / skin prick testing",
      "CBC with differential (eosinophil count)",
      "Skin biopsy (if diagnosis uncertain)",
    ],
    relatedCodes: ["L20.0", "L20.81", "L30.9"],
    keywords: ["eczema", "dermatitis", "atopic", "itchy skin", "rash"],
  },
  // ── Genitourinary ───────────────────────────────────
  {
    code: "N18.3",
    description: "Chronic kidney disease, stage 3 (moderate)",
    category: "Diseases of the genitourinary system",
    chapter: "XIV",
    suggestedTreatments: [
      "ACE inhibitor or ARB (renoprotective — Lisinopril, Losartan)",
      "SGLT2 inhibitor (Dapagliflozin — renoprotective benefit)",
      "Blood pressure control (target < 130/80)",
      "Statin therapy for cardiovascular risk reduction",
      "Avoid nephrotoxic drugs (NSAIDs, contrast dye when possible)",
    ],
    supportiveCare: [
      "Low sodium diet (< 2g/day)",
      "Protein restriction if proteinuric",
      "Regular nephrology follow-up",
      "Medication dose adjustments for renal function",
      "Avoid NSAIDs and iodinated contrast",
      "Annual flu vaccine, pneumococcal vaccine",
    ],
    commonLabOrders: [
      "BMP (creatinine, BUN, electrolytes)",
      "eGFR calculation",
      "Urinalysis with albumin/creatinine ratio",
      "CBC (anemia of CKD)",
      "Phosphorus, Calcium, PTH",
      "Vitamin D level",
      "Lipid Panel",
    ],
    relatedCodes: ["N18.1", "N18.2", "N18.4", "N18.5"],
    keywords: ["ckd", "chronic kidney", "renal", "kidney disease", "egfr"],
  },
];

// ─── Search / Lookup Functions ────────────────────────────────

/**
 * Look up an ICD entry by exact code (case-insensitive, ignores dots)
 */
export function lookupByCode(code: string): ICDEntry | undefined {
  const normalized = code.toUpperCase().replace(/\./g, "");
  return ICD10_DATABASE.find(
    (entry) => entry.code.replace(/\./g, "") === normalized,
  );
}

/**
 * Search ICD entries by description or keyword (fuzzy text match)
 */
export function searchICD(query: string, limit = 10): ICDEntry[] {
  if (!query || query.trim().length < 2) return [];
  const terms = query.toLowerCase().split(/\s+/);

  const scored = ICD10_DATABASE.map((entry) => {
    let score = 0;
    const haystack = [
      entry.code.toLowerCase(),
      entry.description.toLowerCase(),
      entry.category.toLowerCase(),
      ...entry.keywords,
    ].join(" ");

    for (const term of terms) {
      if (haystack.includes(term)) score += 1;
      // Bonus for exact code match
      if (entry.code.toLowerCase() === term || entry.code.toLowerCase().replace(/\./g, "") === term) {
        score += 5;
      }
      // Bonus for keyword match
      if (entry.keywords.some((k) => k.includes(term))) score += 2;
    }
    return { entry, score };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map((r) => r.entry);
}

/**
 * Given a list of ICD codes from the AI, validate them against the database
 * and enrich with treatment suggestions.
 */
export function validateAndEnrich(
  codes: Array<{ code: string; description: string; category?: string }>,
): Array<{
  code: string;
  description: string;
  category: string;
  isValidated: boolean;
  treatments: string[];
  supportiveCare: string[];
  labOrders: string[];
}> {
  return codes.map((input) => {
    const match = lookupByCode(input.code);
    if (match) {
      return {
        code: match.code,
        description: match.description,
        category: match.category,
        isValidated: true,
        treatments: match.suggestedTreatments,
        supportiveCare: match.supportiveCare,
        labOrders: match.commonLabOrders,
      };
    }
    // No match in our local DB — return as unvalidated
    return {
      code: input.code,
      description: input.description,
      category: input.category || "Uncategorized",
      isValidated: false,
      treatments: [],
      supportiveCare: [],
      labOrders: [],
    };
  });
}
