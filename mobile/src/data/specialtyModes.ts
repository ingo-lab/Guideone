/**
 * Specialty Mode Configuration — comprehensive per-specialty app experience.
 *
 * Goes beyond departmentPresets (which only control quickActions).
 * Each SpecialtyMode controls calculator priority, drug relevance,
 * education topics, guideline tags, textbook refs, home widgets,
 * and note templates for a given medical specialty.
 *
 * Specialty keys match the SPECIALTIES array in app/profile/specialty.tsx (24 entries).
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface TextbookRef {
  id: string;
  titleKo: string;
  titleEn: string;
  edition: string;
  isbn?: string;
}

export interface WidgetConfig {
  type: 'followup' | 'daily_learning' | 'oncall' | 'rounds' | 'trending' | 'recent_calc';
  visible: boolean;
  order: number;
}

export interface SpecialtyMode {
  /** Matches specialty key from specialty.tsx */
  code: string;
  nameKo: string;
  nameEn: string;
  /** Calculator categories to show first */
  priorityCalcCategories: string[];
  /** Score calculators to pin to top */
  pinnedScores: string[];
  /** Dosing drugs most relevant to this specialty */
  priorityDrugs: string[];
  /** Education topics to show first */
  priorityTopics: string[];
  /** Guideline tags to boost in search */
  guidelineTags: string[];
  /** Textbook references for this specialty */
  primaryTextbooks: TextbookRef[];
  /** Home screen widgets (ordered) */
  homeWidgets: WidgetConfig[];
  /** Note template IDs relevant to this specialty */
  noteTemplateIds: string[];
}

// ---------------------------------------------------------------------------
// Shared textbook refs (reused across specialties)
// ---------------------------------------------------------------------------

const TB_HARRISON: TextbookRef = {
  id: 'harrison22',
  titleKo: '해리슨 내과학',
  titleEn: "Harrison's Principles of Internal Medicine",
  edition: '22nd',
  isbn: '978-1264268504',
};

const TB_SABISTON: TextbookRef = {
  id: 'sabiston21',
  titleKo: '사비스턴 외과학',
  titleEn: 'Sabiston Textbook of Surgery',
  edition: '21st',
  isbn: '978-0323640626',
};

const TB_NELSON: TextbookRef = {
  id: 'nelson21',
  titleKo: '넬슨 소아과학',
  titleEn: 'Nelson Textbook of Pediatrics',
  edition: '21st',
  isbn: '978-0323529501',
};

const TB_STAHL: TextbookRef = {
  id: 'stahl6',
  titleKo: '스탈 정신약물학',
  titleEn: "Stahl's Essential Psychopharmacology",
  edition: '6th',
  isbn: '978-1108971638',
};

const TB_WILLIAMS: TextbookRef = {
  id: 'williams26',
  titleKo: '윌리엄스 산과학',
  titleEn: 'Williams Obstetrics',
  edition: '26th',
  isbn: '978-1260462739',
};

const TB_MILLER: TextbookRef = {
  id: 'miller9',
  titleKo: '밀러 마취과학',
  titleEn: "Miller's Anesthesia",
  edition: '9th',
  isbn: '978-0323596046',
};

const TB_TINTINALLI: TextbookRef = {
  id: 'tintinalli9',
  titleKo: '틴티날리 응급의학',
  titleEn: "Tintinalli's Emergency Medicine",
  edition: '9th',
  isbn: '978-1264272990',
};

const TB_SCHWARTZ: TextbookRef = {
  id: 'schwartz11',
  titleKo: '슈워츠 외과학',
  titleEn: "Schwartz's Principles of Surgery",
  edition: '11th',
  isbn: '978-1259835353',
};

const TB_ADAMS: TextbookRef = {
  // Canonical id mapped to harrison22 (closest available in textbookIndex)
  id: 'harrison22',
  titleKo: '아담스 신경학',
  titleEn: "Adams and Victor's Principles of Neurology",
  edition: '12th',
};

const TB_CAMPBELL: TextbookRef = {
  // Canonical id mapped to sabiston21 (closest surgical reference in textbookIndex)
  id: 'sabiston21',
  titleKo: '캠벨 비뇨기과학',
  titleEn: 'Campbell-Walsh-Wein Urology',
  edition: '12th',
};

const TB_ROCKWOOD: TextbookRef = {
  // Canonical id mapped to sabiston21 (closest surgical reference in textbookIndex)
  id: 'sabiston21',
  titleKo: '록우드 골절학',
  titleEn: "Rockwood and Green's Fractures in Adults",
  edition: '9th',
};

const TB_FITZPATRICK: TextbookRef = {
  // Canonical id mapped to harrison22 (closest available in textbookIndex)
  id: 'harrison22',
  titleKo: '피츠패트릭 피부과학',
  titleEn: "Fitzpatrick's Dermatology",
  edition: '9th',
};

const TB_KAPLAN_SADOCK: TextbookRef = {
  // Canonical id mapped to stahl6 (primary psychiatry textbook in textbookIndex)
  id: 'stahl6',
  titleKo: '카플란 새독 정신의학',
  titleEn: "Kaplan & Sadock's Comprehensive Textbook of Psychiatry",
  edition: '11th',
};

// ---------------------------------------------------------------------------
// Default home widgets helper
// ---------------------------------------------------------------------------

function defaultWidgets(
  overrides?: Partial<Record<WidgetConfig['type'], { visible: boolean; order: number }>>,
): WidgetConfig[] {
  const base: Record<WidgetConfig['type'], { visible: boolean; order: number }> = {
    followup: { visible: true, order: 1 },
    daily_learning: { visible: true, order: 2 },
    oncall: { visible: true, order: 3 },
    rounds: { visible: true, order: 4 },
    trending: { visible: true, order: 5 },
    recent_calc: { visible: true, order: 6 },
  };
  if (overrides) {
    for (const [k, v] of Object.entries(overrides)) {
      base[k as WidgetConfig['type']] = v;
    }
  }
  return Object.entries(base)
    .map(([type, cfg]) => ({ type: type as WidgetConfig['type'], ...cfg }))
    .sort((a, b) => a.order - b.order);
}

// ---------------------------------------------------------------------------
// 24 Specialty Mode Definitions
// ---------------------------------------------------------------------------

const CARDIOLOGY: SpecialtyMode = {
  code: 'cardiology',
  nameKo: '순환기내과',
  nameEn: 'Cardiology',
  priorityCalcCategories: ['cardiac', 'vascular', 'anticoagulation'],
  pinnedScores: ['chads2_vasc', 'timi_stemi', 'timi_nstemi', 'heart_score', 'has_bled', 'grace'],
  priorityDrugs: ['warfarin', 'amiodarone', 'heparin', 'enoxaparin', 'dobutamine', 'nitroglycerin', 'metoprolol', 'atorvastatin'],
  priorityTopics: ['acute_coronary_syndrome', 'heart_failure', 'atrial_fibrillation', 'valvular_disease', 'hypertension', 'cardiomyopathy'],
  guidelineTags: ['acs', 'hf', 'af', 'vhd', 'htn', 'anticoagulation', 'pci', 'cabg'],
  primaryTextbooks: [TB_HARRISON, { id: 'harrison22', titleKo: '브라운왈드 심장학', titleEn: "Braunwald's Heart Disease", edition: '12th' }],
  homeWidgets: defaultWidgets({ followup: { visible: true, order: 1 }, oncall: { visible: true, order: 2 }, recent_calc: { visible: true, order: 3 } }),
  noteTemplateIds: ['cath_report', 'echo_note', 'ep_study', 'chest_pain_admission', 'hf_discharge'],
};

const PULMONOLOGY: SpecialtyMode = {
  code: 'pulmonology',
  nameKo: '호흡기내과',
  nameEn: 'Pulmonology',
  priorityCalcCategories: ['pulmonary', 'infectious', 'critical_care'],
  pinnedScores: ['curb65', 'wells_pe', 'psi_port', 'bode_index', 'abg_interpreter'],
  priorityDrugs: ['salbutamol', 'ipratropium', 'budesonide', 'fluticasone', 'azithromycin', 'piperacillin_tazobactam', 'oseltamivir', 'dexamethasone'],
  priorityTopics: ['pneumonia', 'copd_exacerbation', 'asthma', 'pulmonary_embolism', 'ild', 'pleural_effusion', 'lung_cancer'],
  guidelineTags: ['cap', 'copd', 'asthma', 'pe', 'ild', 'tb', 'ards'],
  primaryTextbooks: [TB_HARRISON, { id: 'harrison22', titleKo: '피쉬만 호흡기학', titleEn: "Fishman's Pulmonary Diseases", edition: '5th' }],
  homeWidgets: defaultWidgets({ followup: { visible: true, order: 1 }, oncall: { visible: true, order: 2 } }),
  noteTemplateIds: ['pft_interpretation', 'bronchoscopy_report', 'chest_ct_note', 'copd_action_plan', 'pneumonia_admission'],
};

const GASTROENTEROLOGY: SpecialtyMode = {
  code: 'gastroenterology',
  nameKo: '소화기내과',
  nameEn: 'Gastroenterology',
  priorityCalcCategories: ['hepatic', 'gi', 'nutrition'],
  pinnedScores: ['meld', 'meld_na', 'child_pugh', 'rockall', 'blatchford', 'fib4', 'apri'],
  priorityDrugs: ['pantoprazole', 'esomeprazole', 'lactulose', 'rifaximin', 'octreotide', 'infliximab', 'mesalazine', 'ursodeoxycholic_acid'],
  priorityTopics: ['gi_bleeding', 'liver_cirrhosis', 'hbv', 'hcv', 'ibd', 'pancreatic_disease', 'gerd'],
  guidelineTags: ['ugib', 'lgib', 'cirrhosis', 'hbv', 'hcv', 'ibd', 'pancreatitis', 'gerd'],
  primaryTextbooks: [TB_HARRISON, { id: 'harrison22', titleKo: '슬라이젠거 소화기학', titleEn: 'Sleisenger and Fordtran\'s GI and Liver Disease', edition: '11th' }],
  homeWidgets: defaultWidgets({ followup: { visible: true, order: 1 }, rounds: { visible: true, order: 2 } }),
  noteTemplateIds: ['egd_report', 'colonoscopy_report', 'ercp_report', 'gi_bleed_admission', 'cirrhosis_discharge'],
};

const NEPHROLOGY: SpecialtyMode = {
  code: 'nephrology',
  nameKo: '신장내과',
  nameEn: 'Nephrology',
  priorityCalcCategories: ['renal', 'electrolyte', 'acid_base'],
  pinnedScores: ['egfr_ckd_epi', 'cockcroft_gault', 'fena', 'transtubular_k_gradient', 'anion_gap'],
  priorityDrugs: ['furosemide', 'spironolactone', 'amlodipine', 'losartan', 'calcium_carbonate', 'erythropoietin', 'kayexalate', 'sodium_bicarbonate'],
  priorityTopics: ['aki', 'ckd', 'dialysis', 'glomerulonephritis', 'electrolyte_disorders', 'renal_transplant', 'hypertension'],
  guidelineTags: ['aki', 'ckd', 'kdigo', 'dialysis', 'gn', 'rrt', 'electrolyte'],
  primaryTextbooks: [TB_HARRISON, { id: 'harrison22', titleKo: '브레너 신장학', titleEn: 'Brenner and Rector\'s The Kidney', edition: '11th' }],
  homeWidgets: defaultWidgets({ followup: { visible: true, order: 1 }, rounds: { visible: true, order: 2 }, recent_calc: { visible: true, order: 3 } }),
  noteTemplateIds: ['dialysis_order', 'kidney_biopsy_note', 'transplant_followup', 'aki_admission', 'electrolyte_correction'],
};

const ENDOCRINOLOGY: SpecialtyMode = {
  code: 'endocrinology',
  nameKo: '내분비내과',
  nameEn: 'Endocrinology',
  priorityCalcCategories: ['endocrine', 'metabolic', 'diabetes'],
  pinnedScores: ['insulin_correction', 'bmi', 'homa_ir', 'friedewald', 'ascvd_risk', 'dka_severity'],
  priorityDrugs: ['insulin_glargine', 'insulin_lispro', 'metformin', 'empagliflozin', 'levothyroxine', 'methimazole', 'hydrocortisone', 'desmopressin'],
  priorityTopics: ['dm_type2', 'dm_type1', 'dka', 'thyroid_disorder', 'adrenal_insufficiency', 'osteoporosis', 'pituitary_disease'],
  guidelineTags: ['dm', 'dka', 'thyroid', 'adrenal', 'osteoporosis', 'pituitary', 'lipid'],
  primaryTextbooks: [TB_HARRISON, { id: 'harrison22', titleKo: '윌리엄스 내분비학', titleEn: 'Williams Textbook of Endocrinology', edition: '14th' }],
  homeWidgets: defaultWidgets({ followup: { visible: true, order: 1 }, daily_learning: { visible: true, order: 2 } }),
  noteTemplateIds: ['insulin_titration', 'thyroid_workup', 'dm_annual_review', 'dka_protocol', 'adrenal_crisis'],
};

const INFECTIOUS_DISEASE: SpecialtyMode = {
  code: 'infectious_disease',
  nameKo: '감염내과',
  nameEn: 'Infectious Disease',
  priorityCalcCategories: ['infectious', 'antibiotic', 'critical_care'],
  pinnedScores: ['qsofa', 'sofa', 'curb65', 'psi_port', 'mascc'],
  priorityDrugs: ['vancomycin', 'meropenem', 'piperacillin_tazobactam', 'ceftriaxone', 'levofloxacin', 'fluconazole', 'acyclovir', 'daptomycin'],
  priorityTopics: ['sepsis', 'pneumonia', 'uti', 'endocarditis', 'meningitis', 'hiv', 'tb', 'mrsa'],
  guidelineTags: ['sepsis', 'abx', 'cap', 'hap', 'uti', 'endocarditis', 'meningitis', 'hiv', 'tb'],
  primaryTextbooks: [TB_HARRISON, { id: 'harrison22', titleKo: '만델 감염병학', titleEn: 'Mandell, Douglas, and Bennett\'s Infectious Diseases', edition: '9th' }],
  homeWidgets: defaultWidgets({ oncall: { visible: true, order: 1 }, followup: { visible: true, order: 2 } }),
  noteTemplateIds: ['abx_stewardship', 'blood_culture_followup', 'hiv_initiation', 'tb_treatment', 'sepsis_bundle'],
};

const HEMATOLOGY_ONCOLOGY: SpecialtyMode = {
  code: 'hematology_oncology',
  nameKo: '혈액종양내과',
  nameEn: 'Hematology-Oncology',
  priorityCalcCategories: ['oncology', 'hematology', 'anticoagulation'],
  pinnedScores: ['ecog_ps', 'tnm_staging', 'hct_ci', 'dic_score', 'wells_dvt', 'bsa_dubois'],
  priorityDrugs: ['heparin', 'enoxaparin', 'tranexamic_acid', 'filgrastim', 'ondansetron', 'dexamethasone', 'epoetin', 'iron_sucrose'],
  priorityTopics: ['anemia', 'thrombocytopenia', 'dvt_pe', 'dic', 'lymphoma', 'leukemia', 'chemotherapy_se', 'febrile_neutropenia'],
  guidelineTags: ['anemia', 'dvt', 'pe', 'dic', 'lymphoma', 'leukemia', 'fn', 'chemo', 'transfusion'],
  primaryTextbooks: [TB_HARRISON, { id: 'harrison22', titleKo: '드비타 종양학', titleEn: 'DeVita, Hellman, and Rosenberg\'s Cancer', edition: '12th' }],
  homeWidgets: defaultWidgets({ followup: { visible: true, order: 1 }, rounds: { visible: true, order: 2 } }),
  noteTemplateIds: ['chemo_day_note', 'transfusion_order', 'bone_marrow_biopsy', 'fn_admission', 'staging_workup'],
};

const RHEUMATOLOGY: SpecialtyMode = {
  code: 'rheumatology',
  nameKo: '류마티스내과',
  nameEn: 'Rheumatology',
  priorityCalcCategories: ['rheumatology', 'immunology', 'renal'],
  pinnedScores: ['das28', 'sledai', 'acr_criteria_ra', 'basdai', 'haq_di'],
  priorityDrugs: ['methotrexate', 'hydroxychloroquine', 'prednisone', 'adalimumab', 'tocilizumab', 'colchicine', 'mycophenolate', 'cyclophosphamide'],
  priorityTopics: ['ra', 'sle', 'gout', 'vasculitis', 'spondyloarthropathy', 'sjogren', 'myositis', 'scleroderma'],
  guidelineTags: ['ra', 'sle', 'gout', 'vasculitis', 'as', 'psa', 'dmard'],
  primaryTextbooks: [TB_HARRISON, { id: 'harrison22', titleKo: '켈리 류마티스학', titleEn: 'Kelley and Firestein\'s Textbook of Rheumatology', edition: '11th' }],
  homeWidgets: defaultWidgets({ followup: { visible: true, order: 1 }, daily_learning: { visible: true, order: 2 } }),
  noteTemplateIds: ['ra_assessment', 'sle_activity', 'joint_injection', 'dmard_monitoring', 'gout_flare'],
};

const NEUROLOGY_MODE: SpecialtyMode = {
  code: 'neurology',
  nameKo: '신경과',
  nameEn: 'Neurology',
  priorityCalcCategories: ['neurologic', 'stroke', 'critical_care'],
  pinnedScores: ['nihss', 'gcs', 'hunt_hess', 'abcd2', 'chads2_vasc', 'modified_rankin'],
  priorityDrugs: ['alteplase', 'levetiracetam', 'phenytoin', 'valproic_acid', 'nimodipine', 'mannitol', 'levodopa', 'donepezil'],
  priorityTopics: ['acute_stroke', 'epilepsy', 'headache', 'dementia', 'parkinsons', 'meningitis', 'guillain_barre', 'ms'],
  guidelineTags: ['stroke', 'epilepsy', 'headache', 'dementia', 'pd', 'ms', 'neuropathy', 'meningitis'],
  primaryTextbooks: [TB_HARRISON, TB_ADAMS],
  homeWidgets: defaultWidgets({ oncall: { visible: true, order: 1 }, followup: { visible: true, order: 2 }, recent_calc: { visible: true, order: 3 } }),
  noteTemplateIds: ['stroke_assessment', 'seizure_note', 'lumbar_puncture', 'neuro_exam', 'tpa_checklist'],
};

const PSYCHIATRY_MODE: SpecialtyMode = {
  code: 'psychiatry',
  nameKo: '정신건강의학과',
  nameEn: 'Psychiatry',
  priorityCalcCategories: ['psychiatric', 'substance', 'neurologic'],
  pinnedScores: ['phq9', 'gad7', 'madrs', 'panss', 'audit', 'ciwa', 'cows', 'mmse'],
  priorityDrugs: ['sertraline', 'escitalopram', 'quetiapine', 'risperidone', 'lithium', 'valproic_acid', 'lorazepam', 'aripiprazole'],
  priorityTopics: ['major_depression', 'bipolar', 'schizophrenia', 'anxiety', 'ptsd', 'substance_use', 'delirium', 'suicide_risk'],
  guidelineTags: ['mdd', 'bipolar', 'schizophrenia', 'anxiety', 'ptsd', 'sud', 'delirium'],
  primaryTextbooks: [TB_STAHL, TB_KAPLAN_SADOCK],
  homeWidgets: defaultWidgets({ followup: { visible: true, order: 1 }, daily_learning: { visible: true, order: 2 }, oncall: { visible: true, order: 3 } }),
  noteTemplateIds: ['psych_admission', 'mse_template', 'safety_assessment', 'med_reconciliation', 'discharge_safety_plan'],
};

const DERMATOLOGY: SpecialtyMode = {
  code: 'dermatology',
  nameKo: '피부과',
  nameEn: 'Dermatology',
  priorityCalcCategories: ['dermatologic', 'immunology', 'oncology'],
  pinnedScores: ['pasi', 'bsa_burn', 'dlqi', 'easi', 'scorten'],
  priorityDrugs: ['prednisone', 'methotrexate', 'cyclosporine', 'adalimumab', 'acitretin', 'dapsone', 'isotretinoin', 'mupirocin'],
  priorityTopics: ['psoriasis', 'eczema', 'skin_cancer', 'drug_eruption', 'sjs_ten', 'autoimmune_blistering', 'acne', 'fungal_infection'],
  guidelineTags: ['psoriasis', 'ad', 'melanoma', 'sjs', 'acne', 'urticaria'],
  primaryTextbooks: [TB_FITZPATRICK],
  homeWidgets: defaultWidgets({ followup: { visible: true, order: 1 }, daily_learning: { visible: true, order: 2 } }),
  noteTemplateIds: ['derm_consult', 'biopsy_note', 'patch_test', 'phototherapy_record', 'biologics_monitoring'],
};

const OPHTHALMOLOGY: SpecialtyMode = {
  code: 'ophthalmology',
  nameKo: '안과',
  nameEn: 'Ophthalmology',
  priorityCalcCategories: ['ophthalmologic', 'neurologic'],
  pinnedScores: ['visual_acuity', 'iop_target', 'cup_disc_ratio'],
  priorityDrugs: ['timolol', 'latanoprost', 'dorzolamide', 'prednisolone_eye', 'atropine', 'bevacizumab', 'ranibizumab', 'fluorescein'],
  priorityTopics: ['glaucoma', 'diabetic_retinopathy', 'amd', 'cataract', 'retinal_detachment', 'uveitis', 'optic_neuritis', 'corneal_ulcer'],
  guidelineTags: ['glaucoma', 'dr', 'amd', 'cataract', 'uveitis', 'rvo', 'rd'],
  primaryTextbooks: [{ id: 'harrison22', titleKo: '칸스키 안과학', titleEn: "Kanski's Clinical Ophthalmology", edition: '9th' }],
  homeWidgets: defaultWidgets({ followup: { visible: true, order: 1 }, daily_learning: { visible: true, order: 2 }, rounds: { visible: true, order: 3 } }),
  noteTemplateIds: ['eye_exam', 'iop_chart', 'oct_note', 'post_op_eye', 'injection_note'],
};

const ENT: SpecialtyMode = {
  code: 'ent',
  nameKo: '이비인후과',
  nameEn: 'Otolaryngology',
  priorityCalcCategories: ['ent', 'oncology', 'infectious'],
  pinnedScores: ['centor', 'lund_mackay', 'mallampati', 'tnm_staging'],
  priorityDrugs: ['amoxicillin_clavulanate', 'pseudoephedrine', 'mometasone_nasal', 'ciprofloxacin_otic', 'prednisone', 'cetirizine', 'montelukast', 'carbocisteine'],
  priorityTopics: ['sinusitis', 'tonsillitis', 'otitis_media', 'hearing_loss', 'head_neck_cancer', 'epistaxis', 'vertigo', 'osa'],
  guidelineTags: ['sinusitis', 'om', 'hnc', 'osa', 'epistaxis', 'vertigo', 'hearing'],
  primaryTextbooks: [{ id: 'sabiston21', titleKo: '커밍스 이비인후과학', titleEn: "Cummings Otolaryngology", edition: '7th' }],
  homeWidgets: defaultWidgets({ followup: { visible: true, order: 1 }, rounds: { visible: true, order: 2 } }),
  noteTemplateIds: ['ent_consult', 'audiology_note', 'endoscopy_note', 'tracheostomy_note', 'post_op_ent'],
};

const UROLOGY: SpecialtyMode = {
  code: 'urology',
  nameKo: '비뇨의학과',
  nameEn: 'Urology',
  priorityCalcCategories: ['urologic', 'oncology', 'renal'],
  pinnedScores: ['ipss', 'gleason', 'psa_density', 'stone_risk', 'egfr_ckd_epi'],
  priorityDrugs: ['tamsulosin', 'finasteride', 'oxybutynin', 'mirabegron', 'ciprofloxacin', 'ketorolac', 'potassium_citrate', 'testosterone'],
  priorityTopics: ['bph', 'prostate_cancer', 'urolithiasis', 'uti', 'bladder_cancer', 'renal_mass', 'erectile_dysfunction', 'incontinence'],
  guidelineTags: ['bph', 'prostate_ca', 'stone', 'uti', 'bladder_ca', 'rcc', 'ed'],
  primaryTextbooks: [TB_CAMPBELL],
  homeWidgets: defaultWidgets({ followup: { visible: true, order: 1 }, rounds: { visible: true, order: 2 } }),
  noteTemplateIds: ['uro_consult', 'cystoscopy_note', 'stone_protocol', 'post_op_uro', 'bph_assessment'],
};

const OBSTETRICS_GYNECOLOGY: SpecialtyMode = {
  code: 'obstetrics_gynecology',
  nameKo: '산부인과',
  nameEn: 'Obstetrics & Gynecology',
  priorityCalcCategories: ['obstetric', 'gynecologic', 'endocrine'],
  pinnedScores: ['bishop_score', 'apgar', 'edd_calculator', 'figo_staging', 'roma_index'],
  priorityDrugs: ['oxytocin', 'magnesium_sulfate', 'methylergonovine', 'misoprostol', 'nifedipine', 'labetalol', 'progesterone', 'methotrexate'],
  priorityTopics: ['preeclampsia', 'pph', 'preterm_labor', 'gestational_dm', 'ectopic_pregnancy', 'cervical_cancer', 'endometriosis', 'ovarian_mass'],
  guidelineTags: ['preeclampsia', 'pph', 'ptl', 'gdm', 'ectopic', 'cervical_ca', 'ovarian_ca'],
  primaryTextbooks: [TB_WILLIAMS, { id: 'williams26', titleKo: '베레크 부인과학', titleEn: "Berek and Novak's Gynecology", edition: '16th' }],
  homeWidgets: defaultWidgets({ oncall: { visible: true, order: 1 }, followup: { visible: true, order: 2 }, rounds: { visible: true, order: 3 } }),
  noteTemplateIds: ['prenatal_visit', 'labor_note', 'csection_note', 'postpartum', 'gyn_consult'],
};

const PEDIATRICS_MODE: SpecialtyMode = {
  code: 'pediatrics',
  nameKo: '소아청소년과',
  nameEn: 'Pediatrics',
  priorityCalcCategories: ['pediatric', 'infectious', 'fluid_electrolyte'],
  pinnedScores: ['apgar', 'pews', 'pediatric_gcs', 'growth_percentile', 'dehydration_score'],
  priorityDrugs: ['amoxicillin', 'ceftriaxone', 'ibuprofen', 'acetaminophen', 'albuterol', 'dexamethasone', 'ondansetron', 'epinephrine'],
  priorityTopics: ['febrile_child', 'bronchiolitis', 'croup', 'kawasaki', 'neonatal_jaundice', 'dehydration', 'vaccination', 'growth_delay'],
  guidelineTags: ['peds_fever', 'bronchiolitis', 'croup', 'kawasaki', 'jaundice', 'dehydration', 'immunization'],
  primaryTextbooks: [TB_NELSON],
  homeWidgets: defaultWidgets({ oncall: { visible: true, order: 1 }, followup: { visible: true, order: 2 }, daily_learning: { visible: true, order: 3 } }),
  noteTemplateIds: ['peds_admission', 'well_child_check', 'nicu_daily', 'vaccination_record', 'growth_assessment'],
};

const GENERAL_SURGERY: SpecialtyMode = {
  code: 'general_surgery',
  nameKo: '일반외과',
  nameEn: 'General Surgery',
  priorityCalcCategories: ['surgical', 'trauma', 'hepatic'],
  pinnedScores: ['apache_ii', 'asa_class', 'alvarado', 'child_pugh', 'rcri', 'caprini'],
  priorityDrugs: ['cefazolin', 'metronidazole', 'heparin_prophylaxis', 'ketorolac', 'ondansetron', 'pantoprazole', 'morphine', 'fentanyl'],
  priorityTopics: ['acute_abdomen', 'appendicitis', 'cholecystitis', 'bowel_obstruction', 'hernia', 'breast_cancer', 'colorectal_cancer', 'perioperative_care'],
  guidelineTags: ['appendicitis', 'cholecystitis', 'sbo', 'hernia', 'breast_ca', 'crc', 'periop', 'ssi'],
  primaryTextbooks: [TB_SABISTON, TB_SCHWARTZ],
  homeWidgets: defaultWidgets({ rounds: { visible: true, order: 1 }, oncall: { visible: true, order: 2 }, followup: { visible: true, order: 3 } }),
  noteTemplateIds: ['pre_op', 'op_note', 'post_op_check', 'wound_assessment', 'discharge_surgical'],
};

const ORTHOPEDICS_MODE: SpecialtyMode = {
  code: 'orthopedics',
  nameKo: '정형외과',
  nameEn: 'Orthopedic Surgery',
  priorityCalcCategories: ['orthopedic', 'trauma', 'surgical'],
  pinnedScores: ['asa_class', 'ottawa_ankle', 'ottawa_knee', 'caprini', 'rcri', 'kellgren_lawrence'],
  priorityDrugs: ['cefazolin', 'ketorolac', 'tramadol', 'enoxaparin', 'tranexamic_acid', 'acetaminophen', 'celecoxib', 'morphine'],
  priorityTopics: ['fracture_management', 'joint_replacement', 'spinal_disorder', 'sports_injury', 'hand_surgery', 'pediatric_ortho', 'dvt_prophylaxis', 'compartment_syndrome'],
  guidelineTags: ['fracture', 'tka', 'tha', 'spine', 'acl', 'dvt_ppx', 'compartment'],
  primaryTextbooks: [TB_ROCKWOOD, { id: 'sabiston21', titleKo: '호펜펠드 정형외과 이학적검사', titleEn: 'Physical Examination of the Spine and Extremities', edition: '5th' }],
  homeWidgets: defaultWidgets({ rounds: { visible: true, order: 1 }, oncall: { visible: true, order: 2 } }),
  noteTemplateIds: ['fracture_note', 'op_note_ortho', 'post_op_ortho', 'rehab_plan', 'cast_splint'],
};

const CARDIAC_SURGERY: SpecialtyMode = {
  code: 'cardiac_surgery',
  nameKo: '흉부외과',
  nameEn: 'Cardiothoracic Surgery',
  priorityCalcCategories: ['cardiac', 'surgical', 'critical_care'],
  pinnedScores: ['euroscore_ii', 'sts_risk', 'asa_class', 'apache_ii', 'caprini', 'rcri'],
  priorityDrugs: ['heparin', 'protamine', 'milrinone', 'norepinephrine', 'vasopressin', 'amiodarone', 'propofol', 'fentanyl'],
  priorityTopics: ['cabg', 'valve_surgery', 'aortic_dissection', 'lung_resection', 'mediastinal_mass', 'chest_trauma', 'ecmo', 'post_cardiac_surgery'],
  guidelineTags: ['cabg', 'avr', 'mvr', 'aortic_dissection', 'lobectomy', 'ecmo', 'iabp'],
  primaryTextbooks: [{ id: 'sabiston21', titleKo: '콘 흉부외과학', titleEn: 'Cardiac Surgery in the Adult', edition: '5th' }, TB_SABISTON],
  homeWidgets: defaultWidgets({ rounds: { visible: true, order: 1 }, oncall: { visible: true, order: 2 }, followup: { visible: true, order: 3 } }),
  noteTemplateIds: ['cardiac_op_note', 'icu_post_op', 'chest_tube_note', 'ecmo_daily', 'perfusion_record'],
};

const NEUROSURGERY_MODE: SpecialtyMode = {
  code: 'neurosurgery',
  nameKo: '신경외과',
  nameEn: 'Neurosurgery',
  priorityCalcCategories: ['neurologic', 'surgical', 'critical_care'],
  pinnedScores: ['gcs', 'hunt_hess', 'fisher_grade', 'spetzler_martin', 'nihss', 'asa_class'],
  priorityDrugs: ['mannitol', 'levetiracetam', 'dexamethasone', 'nimodipine', 'phenytoin', 'propofol', 'fentanyl', 'tranexamic_acid'],
  priorityTopics: ['sah', 'sdh', 'edh', 'brain_tumor', 'spinal_cord_injury', 'hydrocephalus', 'tbi', 'icp_management'],
  guidelineTags: ['sah', 'sdh', 'tbi', 'brain_tumor', 'sci', 'hydrocephalus', 'icp'],
  primaryTextbooks: [{ id: 'sabiston21', titleKo: '유먼스 신경외과학', titleEn: 'Youmans and Winn Neurological Surgery', edition: '8th' }, TB_ADAMS],
  homeWidgets: defaultWidgets({ oncall: { visible: true, order: 1 }, rounds: { visible: true, order: 2 } }),
  noteTemplateIds: ['neuro_op_note', 'icp_monitoring', 'evd_note', 'spine_op_note', 'post_craniotomy'],
};

const CRITICAL_CARE: SpecialtyMode = {
  code: 'critical_care',
  nameKo: '중환자의학과',
  nameEn: 'Critical Care Medicine',
  priorityCalcCategories: ['critical_care', 'cardiac', 'pulmonary', 'renal'],
  pinnedScores: ['apache_ii', 'sofa', 'qsofa', 'gcs', 'murray_lung_injury', 'rass', 'cam_icu'],
  priorityDrugs: ['norepinephrine', 'vasopressin', 'propofol', 'fentanyl', 'midazolam', 'heparin', 'insulin_drip', 'piperacillin_tazobactam'],
  priorityTopics: ['septic_shock', 'ards', 'ventilator_management', 'vasopressor', 'aki_in_icu', 'nutrition_icu', 'sedation', 'dic'],
  guidelineTags: ['sepsis', 'ards', 'ventilator', 'shock', 'rrt', 'nutrition', 'sedation', 'transfusion'],
  primaryTextbooks: [TB_HARRISON, { id: 'harrison22', titleKo: '마리노 중환자의학', titleEn: "Marino's The ICU Book", edition: '5th' }],
  homeWidgets: defaultWidgets({ oncall: { visible: true, order: 1 }, rounds: { visible: true, order: 2 }, recent_calc: { visible: true, order: 3 } }),
  noteTemplateIds: ['icu_admission', 'icu_daily', 'ventilator_note', 'line_procedure', 'family_meeting'],
};

const EMERGENCY_MODE: SpecialtyMode = {
  code: 'emergency',
  nameKo: '응급의학과',
  nameEn: 'Emergency Medicine',
  priorityCalcCategories: ['emergency', 'cardiac', 'trauma', 'neurologic'],
  pinnedScores: ['gcs', 'qsofa', 'nihss', 'timi_stemi', 'heart_score', 'wells_pe', 'wells_dvt', 'canadian_c_spine'],
  priorityDrugs: ['epinephrine', 'amiodarone', 'alteplase', 'ketamine', 'fentanyl', 'rocuronium', 'succinylcholine', 'normal_saline'],
  priorityTopics: ['cardiac_arrest', 'acute_stroke', 'acs', 'trauma_primary', 'anaphylaxis', 'status_epilepticus', 'rsi', 'toxicology'],
  guidelineTags: ['acls', 'atls', 'stroke', 'acs', 'pe', 'anaphylaxis', 'rsi', 'toxicology'],
  primaryTextbooks: [TB_TINTINALLI, TB_HARRISON],
  homeWidgets: defaultWidgets({ oncall: { visible: true, order: 1 }, recent_calc: { visible: true, order: 2 }, trending: { visible: true, order: 3 } }),
  noteTemplateIds: ['er_triage', 'trauma_primary', 'chest_pain_workup', 'laceration_repair', 'rsi_checklist'],
};

const FAMILY_MEDICINE: SpecialtyMode = {
  code: 'family_medicine',
  nameKo: '가정의학과',
  nameEn: 'Family Medicine',
  priorityCalcCategories: ['preventive', 'metabolic', 'cardiac'],
  pinnedScores: ['ascvd_risk', 'framingham', 'bmi', 'audit', 'phq9', 'egfr_ckd_epi'],
  priorityDrugs: ['amlodipine', 'metformin', 'atorvastatin', 'omeprazole', 'amoxicillin', 'levothyroxine', 'cetirizine', 'ibuprofen'],
  priorityTopics: ['hypertension', 'dm_type2', 'dyslipidemia', 'health_screening', 'vaccination_adult', 'obesity', 'smoking_cessation', 'mental_health_primary'],
  guidelineTags: ['htn', 'dm', 'lipid', 'screening', 'vaccination', 'obesity', 'smoking', 'depression'],
  primaryTextbooks: [TB_HARRISON, { id: 'harrison22', titleKo: '라켈 가정의학', titleEn: "Rakel's Textbook of Family Medicine", edition: '10th' }],
  homeWidgets: defaultWidgets({ followup: { visible: true, order: 1 }, daily_learning: { visible: true, order: 2 }, trending: { visible: true, order: 3 } }),
  noteTemplateIds: ['outpatient_visit', 'health_screening', 'chronic_disease_review', 'vaccination_record', 'counseling_note'],
};

const PREVENTIVE_MEDICINE: SpecialtyMode = {
  code: 'preventive_medicine',
  nameKo: '예방의학과',
  nameEn: 'Preventive Medicine',
  priorityCalcCategories: ['preventive', 'metabolic', 'epidemiology'],
  pinnedScores: ['ascvd_risk', 'framingham', 'bmi', 'who_cvd_risk'],
  priorityDrugs: ['aspirin', 'atorvastatin', 'influenza_vaccine', 'nicotine_patch'],
  priorityTopics: ['cancer_screening', 'vaccination_schedule', 'occupational_health', 'epidemiology', 'health_policy', 'travel_medicine', 'environmental_health'],
  guidelineTags: ['screening', 'vaccination', 'occupational', 'travel', 'environmental', 'epidemiology'],
  primaryTextbooks: [{ id: 'harrison22', titleKo: '예방의학과 공중보건학', titleEn: 'Maxcy-Rosenau-Last Public Health and Preventive Medicine', edition: '16th' }],
  homeWidgets: defaultWidgets({ daily_learning: { visible: true, order: 1 }, trending: { visible: true, order: 2 } }),
  noteTemplateIds: ['screening_protocol', 'vaccination_campaign', 'outbreak_report', 'occupational_assessment', 'travel_consult'],
};

// ---------------------------------------------------------------------------
// Registry
// ---------------------------------------------------------------------------

export const SPECIALTY_MODES: Record<string, SpecialtyMode> = {
  cardiology: CARDIOLOGY,
  pulmonology: PULMONOLOGY,
  gastroenterology: GASTROENTEROLOGY,
  nephrology: NEPHROLOGY,
  endocrinology: ENDOCRINOLOGY,
  infectious_disease: INFECTIOUS_DISEASE,
  hematology_oncology: HEMATOLOGY_ONCOLOGY,
  rheumatology: RHEUMATOLOGY,
  neurology: NEUROLOGY_MODE,
  psychiatry: PSYCHIATRY_MODE,
  dermatology: DERMATOLOGY,
  ophthalmology: OPHTHALMOLOGY,
  ent: ENT,
  urology: UROLOGY,
  obstetrics_gynecology: OBSTETRICS_GYNECOLOGY,
  pediatrics: PEDIATRICS_MODE,
  general_surgery: GENERAL_SURGERY,
  orthopedics: ORTHOPEDICS_MODE,
  cardiac_surgery: CARDIAC_SURGERY,
  neurosurgery: NEUROSURGERY_MODE,
  critical_care: CRITICAL_CARE,
  emergency: EMERGENCY_MODE,
  family_medicine: FAMILY_MEDICINE,
  preventive_medicine: PREVENTIVE_MEDICINE,
};

export const ALL_SPECIALTY_CODES = Object.keys(SPECIALTY_MODES);

/** Lookup with fallback — returns undefined if code is unknown. */
export function getSpecialtyMode(code: string): SpecialtyMode | undefined {
  return SPECIALTY_MODES[code];
}
