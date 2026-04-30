#!/usr/bin/env node
/**
 * Build content/samples/guidelines-index.json from typed batch arrays.
 *
 * Why a builder instead of one giant hand-edited JSON?
 *   - 344 entries across 7 source agents → too easy to break JSON validity
 *     by hand. Code with literal arrays + a single `JSON.stringify` is the
 *     cleanest path that keeps every entry auditable in version control.
 *   - We can re-run this script after the next agent sweep without rewriting
 *     the entire file: just add another batch.
 *   - License-tier defaults can be applied in code instead of repeated 344x.
 *
 * Run:  node scripts/build-guidelines-index.mjs
 */
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '..', 'content', 'samples', 'guidelines-index.json');

// ─── Helpers ──────────────────────────────────────────────────────────────
/**
 * Apply per-entry defaults so each batch can stay terse.
 * @param {object} e
 * @param {{ region: 'kr'|'intl', region_label_ko?: string, license_type?: string }} d
 */
const E = (e, d) => ({
  region: d.region,
  ...(d.region_label_ko ? { region_label_ko: d.region_label_ko } : {}),
  license_type: d.license_type ?? 'UNKNOWN',
  ...e,
});

// ─── KR existing (cardiology + endocrinology + infection — Round 11) ──────
const KR_CARD = [
  E({ id: 'C01', title_ko: '한국 고혈압 진료지침', title_en: 'Korean Hypertension Clinical Practice Guideline', society: { code: 'ksh', name_ko: '대한고혈압학회', name_en: 'Korean Society of Hypertension' }, specialty: 'cardiology', specialty_ko: '순환기', publication_year: 2022, version: '2022', official_url: 'https://www.koreanhypertension.org/reference/guide?mode=read&idno=10081', priority: 3, icd10_codes: ['I10','I11','I12','I13','I15'], keywords_ko: ['고혈압','혈압','혈압강하제','강압제','ARB','ACEi','베타차단제'] }, { region: 'kr' }),
  E({ id: 'C02', title_ko: '한국인 이상지질혈증 진료지침', title_en: 'Korean Dyslipidemia Clinical Practice Guideline', society: { code: 'klas', name_ko: '한국지질·동맥경화학회', name_en: 'Korean Society of Lipid and Atherosclerosis' }, specialty: 'cardiology', specialty_ko: '순환기', publication_year: 2022, version: '2022', official_url: 'https://www.lipid.or.kr/reference/guideline.php', priority: 3, icd10_codes: ['E78'], keywords_ko: ['이상지질혈증','고지혈증','콜레스테롤','LDL','스타틴','에제티미브','PCSK9'] }, { region: 'kr' }),
  E({ id: 'C03', title_ko: '만성 관상동맥증후군 진료지침', title_en: 'Chronic Coronary Syndrome Clinical Practice Guideline', society: { code: 'ksc', name_ko: '대한심장학회', name_en: 'Korean Society of Cardiology' }, specialty: 'cardiology', specialty_ko: '순환기', publication_year: 2024, version: '2024', official_url: 'https://m.circulation.or.kr/bbs/?code=guide', license_notes: 'KSC 가이드라인 목록 페이지 (개별 PDF 미공개).', priority: 2, icd10_codes: ['I20','I25'], keywords_ko: ['관상동맥증후군','협심증','안정형','PCI','베타차단제','스타틴','DAPT'] }, { region: 'kr' }),
  E({ id: 'C04', title_ko: '급성 심근경색증 진료지침', title_en: 'Acute Myocardial Infarction Clinical Practice Guideline', society: { code: 'ksc', name_ko: '대한심장학회', name_en: 'Korean Society of Cardiology' }, specialty: 'cardiology', specialty_ko: '순환기', publication_year: 2024, version: '2024', official_url: 'https://m.circulation.or.kr/bbs/?code=guide', license_notes: 'KSC 가이드라인 목록 페이지.', priority: 2, icd10_codes: ['I21','I22'], keywords_ko: ['급성 심근경색','STEMI','NSTEMI','MI','흉통','재관류','PCI','fibrinolytic'] }, { region: 'kr' }),
  E({ id: 'C05', title_ko: '심부전 진료지침', title_en: 'Heart Failure Clinical Practice Guideline', society: { code: 'kshf', name_ko: '대한심부전학회', name_en: 'Korean Society of Heart Failure' }, specialty: 'cardiology', specialty_ko: '순환기', publication_year: 2022, version: '2022', official_url: 'https://www.kshf.or.kr/news/news_01.php?boardid=ksnotice&mode=view&idx=55', priority: 2, icd10_codes: ['I50'], keywords_ko: ['심부전','heart failure','HFrEF','HFpEF','ARNI','SGLT2i','베타차단제','이뇨제'] }, { region: 'kr' }),
  E({ id: 'C06', title_ko: '심방세동 진료지침', title_en: 'Atrial Fibrillation Clinical Practice Guideline', society: { code: 'khrs', name_ko: '대한부정맥학회', name_en: 'Korean Heart Rhythm Society' }, specialty: 'cardiology', specialty_ko: '순환기', publication_year: 2024, version: '2024', official_url: 'https://k-hrs.org/expert/guide/atrial', priority: 2, icd10_codes: ['I48'], keywords_ko: ['심방세동','atrial fibrillation','AF','AFib','CHA2DS2-VASc','HAS-BLED','DOAC'] }, { region: 'kr' }),
  E({ id: 'C07', title_ko: '정맥혈전색전증 진료지침', title_en: 'Venous Thromboembolism Clinical Practice Guideline', society: { code: 'kosth', name_ko: '대한혈전지혈학회', name_en: 'Korean Society on Thrombosis and Hemostasis' }, specialty: 'cardiology', specialty_ko: '순환기', publication_year: 2023, version: '2023', official_url: 'https://www.thrombo.or.kr/include/file/treatment_recommendation.pdf', license_notes: 'society 공식 권고안 PDF.', priority: 1, icd10_codes: ['I26','I80','I82'], keywords_ko: ['정맥혈전색전증','VTE','DVT','PE','심부정맥혈전증','폐색전증','Wells score','D-dimer'] }, { region: 'kr' }),
];
const KR_ENDO = [
  E({ id: 'E01', title_ko: '당뇨병 진료지침', title_en: 'Diabetes Mellitus Clinical Practice Guideline', society: { code: 'kda', name_ko: '대한당뇨병학회', name_en: 'Korean Diabetes Association' }, specialty: 'endocrinology', specialty_ko: '내분비', publication_year: 2023, version: '2023 (8th ed.)', official_url: 'https://www.diabetes.or.kr/bbs/?code=guide', priority: 3, icd10_codes: ['E10','E11','E13','E14'], keywords_ko: ['당뇨병','diabetes','DM','T2DM','당화혈색소','HbA1c','metformin','DPP-4','SGLT2i','GLP-1','인슐린'] }, { region: 'kr' }),
  E({ id: 'E02', title_ko: '갑상선기능항진증 진료권고안', title_en: 'Hyperthyroidism Clinical Practice Guideline', society: { code: 'kts', name_ko: '대한갑상선학회', name_en: 'Korean Thyroid Association' }, specialty: 'endocrinology', specialty_ko: '내분비', publication_year: 2023, version: '2023', official_url: 'https://www.ijthyroid.org/journal/view.html?doi=10.11106/ijt.2023.16.1.51', priority: 2, icd10_codes: ['E05'], keywords_ko: ['갑상선기능항진증','그레이브스병','Graves','hyperthyroidism','methimazole','PTU','방사성요오드'] }, { region: 'kr' }),
  E({ id: 'E03', title_ko: '갑상선기능저하증 진료권고안', title_en: 'Hypothyroidism Clinical Practice Guideline', society: { code: 'kts', name_ko: '대한갑상선학회', name_en: 'Korean Thyroid Association' }, specialty: 'endocrinology', specialty_ko: '내분비', publication_year: 2023, version: '2023', official_url: 'https://www.ijthyroid.org/journal/view.html?doi=10.11106/ijt.2023.16.1.32', priority: 2, icd10_codes: ['E03'], keywords_ko: ['갑상선기능저하증','hypothyroidism','TSH','levothyroxine','Hashimoto'] }, { region: 'kr' }),
  E({ id: 'E04', title_ko: '갑상선결절 및 분화 갑상선암 진료권고안', title_en: 'Thyroid Nodule and Differentiated Thyroid Cancer Guideline', society: { code: 'kts', name_ko: '대한갑상선학회', name_en: 'Korean Thyroid Association' }, specialty: 'endocrinology', specialty_ko: '내분비', publication_year: 2024, version: '2024', official_url: 'https://www.thyroid.kr/board/list.html?code=notice&num=848', priority: 2, icd10_codes: ['E04','C73'], keywords_ko: ['갑상선결절','갑상선암','thyroid nodule','thyroid cancer','Bethesda','초음파','K-TIRADS','FNA'] }, { region: 'kr' }),
  E({ id: 'E05', title_ko: '골다공증 진료지침', title_en: 'Osteoporosis Clinical Practice Guideline', society: { code: 'ksbmr', name_ko: '대한골대사학회', name_en: 'Korean Society for Bone and Mineral Research' }, specialty: 'endocrinology', specialty_ko: '내분비', publication_year: 2024, version: '2024', official_url: 'https://www.ksbmr.org/bbs/?number=1672&mode=view&code=notice', priority: 2, icd10_codes: ['M80','M81'], keywords_ko: ['골다공증','osteoporosis','T-score','BMD','비스포스포네이트','denosumab','테리파라타이드','FRAX'] }, { region: 'kr' }),
  E({ id: 'E06', title_ko: '비만 진료지침', title_en: 'Obesity Clinical Practice Guideline', society: { code: 'kosso', name_ko: '대한비만학회', name_en: 'Korean Society for the Study of Obesity' }, specialty: 'endocrinology', specialty_ko: '내분비', publication_year: 2024, version: '2024', official_url: 'https://www.kosso.or.kr/popup/obesity_cpg.html', priority: 2, icd10_codes: ['E66'], keywords_ko: ['비만','obesity','BMI','GLP-1','semaglutide','liraglutide','tirzepatide'] }, { region: 'kr' }),
  E({ id: 'E07', title_ko: '부신기능부전 진료지침', title_en: 'Adrenal Insufficiency Clinical Practice Guideline', society: { code: 'kes', name_ko: '대한내분비학회', name_en: 'Korean Endocrine Society' }, specialty: 'endocrinology', specialty_ko: '내분비', publication_year: 2023, version: '2023', official_url: 'https://www.endocrinology.or.kr/bbs/?code=guide_pds&category=3', priority: 1, icd10_codes: ['E27'], keywords_ko: ['부신기능부전','adrenal insufficiency','Addison','ACTH','cortisol','hydrocortisone'] }, { region: 'kr' }),
  E({ id: 'E08', title_ko: '쿠싱증후군 진료지침', title_en: 'Cushing Syndrome Clinical Practice Guideline', society: { code: 'kes', name_ko: '대한내분비학회', name_en: 'Korean Endocrine Society' }, specialty: 'endocrinology', specialty_ko: '내분비', publication_year: 2023, version: '2023', official_url: 'https://www.endocrinology.or.kr/bbs/?code=guide_pds&category=3', priority: 1, icd10_codes: ['E24'], keywords_ko: ['쿠싱증후군','Cushing','hypercortisolism','dexamethasone suppression','ACTH','cortisol'] }, { region: 'kr' }),
];
const KR_INF = [
  E({ id: 'I01', title_ko: '항생제 사용지침', title_en: 'Antibiotic Use Clinical Practice Guideline', society: { code: 'ksid', name_ko: '대한감염학회', name_en: 'Korean Society of Infectious Diseases' }, specialty: 'infectious_disease', specialty_ko: '감염', publication_year: 2024, version: '2024', official_url: 'https://www.ksid.or.kr/rang_board/list.html?cate=45&code=ncov_guide_do', priority: 3, icd10_codes: [], keywords_ko: ['항생제','antibiotic','antimicrobial','stewardship','감수성','내성'] }, { region: 'kr' }),
  E({ id: 'I02', title_ko: '지역사회획득 폐렴 진료지침', title_en: 'Community-Acquired Pneumonia Clinical Practice Guideline', society: { code: 'klung', name_ko: '대한결핵및호흡기학회', name_en: 'Korean Academy of Tuberculosis and Respiratory Diseases' }, specialty: 'pulmonology', specialty_ko: '호흡기', publication_year: 2024, version: '2024', official_url: 'https://www.lungkorea.org/bbs/?code=guide', priority: 3, icd10_codes: ['J18','J15'], keywords_ko: ['폐렴','지역사회획득폐렴','CAP','pneumonia','CURB-65','amoxicillin','macrolide','fluoroquinolone'] }, { region: 'kr' }),
  E({ id: 'I03', title_ko: '병원획득 폐렴 진료지침', title_en: 'Hospital-Acquired Pneumonia Clinical Practice Guideline', society: { code: 'klung', name_ko: '대한결핵및호흡기학회', name_en: 'Korean Academy of Tuberculosis and Respiratory Diseases' }, specialty: 'pulmonology', specialty_ko: '호흡기', publication_year: 2023, version: '2023', official_url: 'https://www.lungkorea.org/bbs/index.html?code=guide&number=13250&mode=view', priority: 2, icd10_codes: ['J15','J16'], keywords_ko: ['병원획득폐렴','HAP','VAP','ventilator-associated','pseudomonas','MRSA','vancomycin'] }, { region: 'kr' }),
  E({ id: 'I04', title_ko: '요로감염 항생제 사용지침', title_en: 'Urinary Tract Infection Antibiotic Guideline', society: { code: 'kauti', name_ko: '대한요로생식기감염학회', name_en: 'Korean Association of Urogenital Tract Infection and Inflammation' }, specialty: 'infectious_disease', specialty_ko: '감염', publication_year: 2018, version: '2018', official_url: 'https://www.uti.or.kr/', priority: 2, icd10_codes: ['N39','N30','N10'], keywords_ko: ['요로감염','UTI','방광염','신우신염','fosfomycin','nitrofurantoin','TMP-SMX'] }, { region: 'kr' }),
  E({ id: 'I05', title_ko: '결핵 진료지침 (5판)', title_en: 'Tuberculosis Clinical Practice Guideline (5th ed.)', society: { code: 'kdca', name_ko: '질병관리청', name_en: 'Korea Disease Control and Prevention Agency' }, specialty: 'infectious_disease', specialty_ko: '감염', publication_year: 2024, version: '2024 (5th ed.)', official_url: 'https://www.kdca.go.kr/board/board.es?mid=a20507020000&bid=0019&list_no=724490&act=view', priority: 3, icd10_codes: ['A15','A16','A17','A18','A19'], keywords_ko: ['결핵','TB','tuberculosis','isoniazid','rifampin','ethambutol','pyrazinamide','MDR-TB'] }, { region: 'kr', license_type: 'PUBLIC_NURI_CANDIDATE' }),
  E({ id: 'I06', title_ko: '성인 예방접종 가이드라인', title_en: 'Adult Immunization Guideline', society: { code: 'kdca', name_ko: '질병관리청', name_en: 'Korea Disease Control and Prevention Agency' }, specialty: 'infectious_disease', specialty_ko: '감염', publication_year: 2024, version: '2024', official_url: 'https://nip.kdca.go.kr/irhp/infm/goVcntInfo.do?menuLv=1&menuCd=162', priority: 2, icd10_codes: ['Z23','Z24','Z25','Z26','Z27'], keywords_ko: ['예방접종','백신','vaccination','immunization','독감백신','폐렴백신','대상포진백신','HPV','Tdap'] }, { region: 'kr', license_type: 'PUBLIC_NURI_CANDIDATE' }),
  E({ id: 'I07', title_ko: 'HIV 감염인 진료 가이드라인', title_en: 'HIV Infection Care Guideline', society: { code: 'kdca', name_ko: '질병관리청', name_en: 'Korea Disease Control and Prevention Agency' }, specialty: 'infectious_disease', specialty_ko: '감염', publication_year: 2024, version: '2024', official_url: 'https://www.kdca.go.kr/board/board.es?mid=a20507020000&bid=0019&list_no=724885&act=view', priority: 1, icd10_codes: ['B20','Z21'], keywords_ko: ['HIV','AIDS','antiretroviral','ART','tenofovir','emtricitabine','dolutegravir','PrEP','PEP'] }, { region: 'kr', license_type: 'PUBLIC_NURI_CANDIDATE' }),
  E({ id: 'I08', title_ko: '패혈증 가이드라인 (Korean Sepsis Alliance)', title_en: 'Korean Sepsis Alliance Sepsis Guideline', society: { code: 'ksa', name_ko: 'Korean Sepsis Alliance', name_en: 'Korean Sepsis Alliance' }, specialty: 'critical_care', specialty_ko: '중환자', publication_year: 2024, version: '2024', official_url: 'https://www.accjournal.org/journal/view.php?number=1561', priority: 2, icd10_codes: ['A41','R65'], keywords_ko: ['패혈증','sepsis','septic shock','qSOFA','SOFA','lactate'] }, { region: 'kr' }),
  E({ id: 'I09', title_ko: 'C. difficile 감염 진료지침', title_en: 'Clostridioides difficile Infection Clinical Practice Guideline', society: { code: 'ksid', name_ko: '대한감염학회', name_en: 'Korean Society of Infectious Diseases' }, specialty: 'infectious_disease', specialty_ko: '감염', publication_year: 2023, version: '2023', official_url: 'https://www.ksid.or.kr/rang_board/list.html?cate=45&code=ncov_guide_do', priority: 1, icd10_codes: ['A04.7'], keywords_ko: ['C. difficile','CDI','위막성 대장염','vancomycin','fidaxomicin','metronidazole','FMT'] }, { region: 'kr' }),
  E({ id: 'I10', title_ko: 'COVID-19 환자 관리지침', title_en: 'COVID-19 Patient Management Guideline', society: { code: 'kdca', name_ko: '질병관리청', name_en: 'Korea Disease Control and Prevention Agency' }, specialty: 'infectious_disease', specialty_ko: '감염', publication_year: 2024, version: '2024', official_url: 'https://www.kdca.go.kr/board/board.es?mid=a20507020000&bid=0019&list_no=725889&act=view', priority: 2, icd10_codes: ['U07.1','U07.2'], keywords_ko: ['COVID-19','코로나','SARS-CoV-2','remdesivir','paxlovid','dexamethasone','tocilizumab'] }, { region: 'kr', license_type: 'PUBLIC_NURI_CANDIDATE' }),
];

// ─── INTL: AHA/ACC + ESC + IDSA + KDIGO + ADA + ATA + ASH + WHO + ATS/GOLD/GINA + SCCM ─
// Compact rows; defaults applied via E()
const D_INTL_US = { region: 'intl', region_label_ko: '미국' };
const D_INTL_EU = { region: 'intl', region_label_ko: '유럽' };
const D_INTL_GLOBAL = { region: 'intl', region_label_ko: '국제' };

const INTL_AHA_ACC = [
  // 18 entries from AHA/ACC agent
  ['INT_C08','2025 ACC/AHA ACS Guideline','American College of Cardiology / American Heart Association',2025,'2025','https://www.ahajournals.org/doi/10.1161/CIR.0000000000001309','cardiology',2],
  ['INT_C09','2024 ACC/AHA Lower Extremity PAD Guideline','American College of Cardiology / American Heart Association',2024,'2024','https://www.ahajournals.org/doi/10.1161/CIR.0000000000001251','cardiology',2],
  ['INT_C10','2023 ACC/AHA Atrial Fibrillation Guideline','American College of Cardiology / American Heart Association',2023,'2023','https://www.ahajournals.org/doi/10.1161/CIR.0000000000001193','cardiology',2],
  ['INT_C11','2022 ACC/AHA Aortic Disease Guideline','American College of Cardiology / American Heart Association',2022,'2022','https://www.ahajournals.org/doi/10.1161/CIR.0000000000001106','cardiology',1],
  ['INT_C12','2023 AHA/ACC Chronic Coronary Disease Guideline','American Heart Association / American College of Cardiology',2023,'2023','https://www.ahajournals.org/doi/10.1161/CIR.0000000000001168','cardiology',2],
  ['INT_C13','2020 ACC/AHA Valvular Heart Disease Guideline','American College of Cardiology / American Heart Association',2020,'2020','https://www.ahajournals.org/doi/10.1161/CIR.0000000000000923','cardiology',2],
  ['INT_C14','2024 AHA/ACC Hypertrophic Cardiomyopathy Guideline','American Heart Association / American College of Cardiology',2024,'2024','https://www.ahajournals.org/doi/10.1161/CIR.0000000000001250','cardiology',1],
  ['INT_C15','2019 ACC/AHA Primary Prevention of CVD Guideline','American College of Cardiology / American Heart Association',2019,'2019','https://www.ahajournals.org/doi/10.1161/CIR.0000000000000678','cardiology',3],
  ['INT_C16','2019 AHA/ASA Acute Ischemic Stroke Update','American Heart Association / American Stroke Association',2019,'2019','https://www.ahajournals.org/doi/10.1161/STR.0000000000000211','neurology',3],
  ['INT_C17','2021 AHA/ASA Stroke Prevention in Stroke/TIA','American Heart Association / American Stroke Association',2021,'2021','https://www.ahajournals.org/doi/10.1161/STR.0000000000000375','neurology',2],
  ['INT_C18','2022 AHA/ASA Spontaneous ICH Guideline','American Heart Association / American Stroke Association',2022,'2022','https://www.ahajournals.org/doi/10.1161/STR.0000000000000407','neurology',2],
  ['INT_C19','2018 ACC/AHA/HRS Bradycardia Guideline','American College of Cardiology / American Heart Association / Heart Rhythm Society',2018,'2018','https://www.ahajournals.org/doi/10.1161/CIR.0000000000000628','cardiology',1],
  ['INT_C20','2017 AHA/ACC/HRS VA & SCD Guideline','American Heart Association / American College of Cardiology / Heart Rhythm Society',2017,'2017','https://www.ahajournals.org/doi/10.1161/CIR.0000000000000549','cardiology',1],
  ['INT_C21','2025 AHA CPR/ECC Guidelines','American Heart Association',2025,'2025','https://www.ahajournals.org/doi/10.1161/CIR.0000000000001372','critical_care',3],
  ['INT_C22','2025 ACC/AHA Adult Congenital Heart Disease Guideline','American College of Cardiology / American Heart Association',2025,'2025','https://www.ahajournals.org/doi/10.1161/CIR.0000000000001402','cardiology',1],
  ['INT_C23','2021 ACC/AHA/SCAI Coronary Revascularization Guideline','American College of Cardiology / American Heart Association / SCAI',2021,'2021','https://www.ahajournals.org/doi/10.1161/CIR.0000000000001038','cardiology',2],
  ['INT_C24','2023 AHA Cardiovascular-Kidney-Metabolic Health Advisory','American Heart Association',2023,'2023','https://www.ahajournals.org/doi/10.1161/CIR.0000000000001184','cardiology',1],
  ['INT_C25','2026 AHA/ACC Acute Pulmonary Embolism Guideline','American Heart Association / American College of Cardiology',2026,'2026','https://www.ahajournals.org/doi/10.1161/CIR.0000000000001415','pulmonology',2],
].map(([id,title_en,society,year,version,url,specialty,priority]) => E({ id, title_en, title_ko: title_en, society: { code: 'acc_aha', name_ko: society, name_en: society }, specialty, specialty_ko: specialtyKo(specialty), publication_year: year, version, official_url: url, priority, keywords_ko: keywordsFromTitle(title_en) }, D_INTL_US));

const INTL_ESC = [
  ['INT_C30','2025 ESC CV Disease & Pregnancy',2025,'2025','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/Cardiovascular-Diseases-during-Pregnancy-Management-of','cardiology',1],
  ['INT_C31','2025 ESC/EAS Dyslipidaemias Focused Update',2025,'2025','https://www.escardio.org/guidelines/clinical-practice-guidelines/all-esc-practice-guidelines/dyslipidaemias/','cardiology',2],
  ['INT_C32','2025 ESC Mental Health & CVD Consensus',2025,'2025','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/mental-health-and-cvd','cardiology',1],
  ['INT_C33','2025 ESC Myocarditis & Pericarditis',2025,'2025','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/myocarditis-and-pericarditis','cardiology',1],
  ['INT_C34','2025 ESC/EACTS Valvular Heart Disease',2025,'2025','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/valvular-heart-disease','cardiology',2],
  ['INT_C35','2024 ESC Hypertension Guideline',2024,'2024','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/elevated-blood-pressure-and-hypertension','cardiology',3],
  ['INT_C36','2024 ESC Peripheral Arterial & Aortic Diseases',2024,'2024','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/peripheral-arterial-and-aortic-diseases','cardiology',2],
  ['INT_C37','2023 ESC Cardiomyopathies',2023,'2023','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/cardiomyopathy-guidelines','cardiology',1],
  ['INT_C38','2023 ESC CV Disease in Diabetes',2023,'2023','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/cvd-and-diabetes-guidelines','endocrinology',2],
  ['INT_C39','2023 ESC Endocarditis',2023,'2023','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/endocarditis-guidelines','cardiology',1],
  ['INT_C40','2023 ESC Heart Failure Focused Update',2023,'2023','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/focused-update-on-heart-failure-guidelines','cardiology',2],
  ['INT_C41','2022 ESC Cardio-Oncology',2022,'2022','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/cardio-oncology-guidelines','cardiology',1],
  ['INT_C42','2022 ESC Non-Cardiac Surgery CV Assessment',2022,'2022','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/esc-guidelines-on-non-cardiac-surgery-cardiovascular-assessment-and-managem','cardiology',2],
  ['INT_C43','2022 ESC/ERS Pulmonary Hypertension',2022,'2022','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/pulmonary-hypertension-guidelines-on-diagnosis-and-treatment-of','cardiology',1],
  ['INT_C44','2022 ESC Ventricular Arrhythmias & SCD',2022,'2022','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/ventricular-arrhythmias-and-the-prevention-of-sudden-cardiac-death','cardiology',1],
  ['INT_C45','2021 ESC Heart Failure (full)',2021,'2021','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/acute-and-chronic-heart-failure','cardiology',2],
  ['INT_C46','2021 ESC Cardiac Pacing & CRT',2021,'2021','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/cardiac-pacing-and-cardiac-resynchronization-therapy','cardiology',1],
  ['INT_C47','2021 ESC CV Disease Prevention',2021,'2021','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/cvd-prevention-guidelines','cardiology',3],
  ['INT_C48','2020 ESC Adult Congenital Heart Disease',2020,'2020','https://www.escardio.org/guidelines/clinical-practice-guidelines/all-esc-practice-guidelines/adult-congenital-heart-disease/','cardiology',1],
  ['INT_C49','2020 ESC Sports Cardiology',2020,'2020','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/sports-cardiology-and-exercise-in-patients-with-cardiovascular-disease','cardiology',1],
  ['INT_C50','2019 ESC Acute Pulmonary Embolism',2019,'2019','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/acute-pulmonary-embolism-diagnosis-and-management-of','cardiology',2],
  ['INT_C51','2019 ESC SVT',2019,'2019','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/supraventricular-tachycardia','cardiology',1],
  ['INT_C52','2018 ESC Fourth Universal Definition of MI',2018,'2018','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/fourth-universal-definition-of-myocardial-infarction','cardiology',2],
  ['INT_C53','2018 ESC/EACTS Myocardial Revascularisation',2018,'2018','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/ESC-EACTS-Guidelines-in-Myocardial-Revascularisation-Guidelines-for','cardiology',2],
  ['INT_C54','2018 ESC Syncope',2018,'2018','https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/syncope-guidelines-on-diagnosis-and-management-of','cardiology',1],
].map(([id,title_en,year,version,url,specialty,priority]) => E({ id, title_en, title_ko: title_en, society: { code: 'esc', name_ko: 'ESC (유럽심장학회)', name_en: 'European Society of Cardiology' }, specialty, specialty_ko: specialtyKo(specialty), publication_year: year, version, official_url: url, priority, keywords_ko: keywordsFromTitle(title_en) }, D_INTL_EU));

const INTL_IDSA = [
  ['INT_I05','HAP/VAP',2016,'2016','https://www.idsociety.org/practice-guideline/hap_vap/','infectious_disease',2],
  ['INT_I06','Complicated UTI',2025,'2025','https://www.idsociety.org/practice-guideline/complicated-urinary-tract-infections/','infectious_disease',2],
  ['INT_I07','Uncomplicated Cystitis & Pyelonephritis',2011,'2011','https://www.idsociety.org/practice-guideline/uncomplicated-cystitis-and-pyelonephritis-uti/','infectious_disease',1],
  ['INT_I08','Asymptomatic Bacteriuria',2019,'2019','https://www.idsociety.org/practice-guideline/asymptomatic-bacteriuria/','infectious_disease',1],
  ['INT_I09','Catheter-Associated UTI',2010,'2010','https://www.idsociety.org/practice-guideline/catheter-associated-urinary-tract-infection/','infectious_disease',1],
  ['INT_I10','MRSA Infections',2011,'2011','https://www.idsociety.org/practice-guideline/mrsa/','infectious_disease',2],
  ['INT_I11','Vancomycin Therapeutic Monitoring',2020,'2020','https://www.idsociety.org/practice-guideline/vancomycin/','infectious_disease',2],
  ['INT_I12','Candidiasis',2015,'2015','https://www.idsociety.org/practice-guideline/candidiasis/','infectious_disease',1],
  ['INT_I13','Aspergillosis',2016,'2016','https://www.idsociety.org/practice-guideline/aspergillosis/','infectious_disease',1],
  ['INT_I14','Cryptococcosis',2024,'2024','https://www.idsociety.org/practice-guideline/Diagnosis-and-Management-of-Cryptococcosis/','infectious_disease',1],
  ['INT_I15','Histoplasmosis',2025,'2025','https://www.idsociety.org/practice-guideline/histoplasmosis-2025/','infectious_disease',1],
  ['INT_I16','Influenza',2018,'2018','https://www.idsociety.org/practice-guideline/influenza/','infectious_disease',2],
  ['INT_I17','COVID-19 Treatment',2025,'2025','https://www.idsociety.org/practice-guideline/covid-19-guideline-treatment-and-management/','infectious_disease',2],
  ['INT_I18','Lyme Disease',2020,'2020','https://www.idsociety.org/practice-guideline/lyme-disease/','infectious_disease',1],
  ['INT_I19','Drug-Resistant & Drug-Susceptible TB',2024,'2025 update','https://www.idsociety.org/practice-guideline/treatment-of-drug-susceptible-tb/treatment-of-drug-resistant-and-drug-susceptible-tb-2025-update/','infectious_disease',2],
  ['INT_I20','TB Diagnosis',2016,'2016','https://www.idsociety.org/practice-guideline/diagnosis-of-tb-in-adults-and-children/','infectious_disease',1],
  ['INT_I21','HIV Primary Care',2024,'2024','https://www.idsociety.org/practice-guideline/primary-care-management-of-people-with-hiv/','infectious_disease',1],
  ['INT_I22','HIV OI Prevention & Treatment',2020,'living','https://www.idsociety.org/practice-guideline/prevention-and-treatment-of-opportunistic-infections-among-adults-and-adolescents/','infectious_disease',2],
  ['INT_I23','SSTI',2014,'2014','https://www.idsociety.org/practice-guideline/skin-and-soft-tissue-infections/','infectious_disease',2],
  ['INT_I24','Diabetic Foot Infections',2023,'2023','https://www.idsociety.org/practice-guideline/diabetic-foot-infections/','infectious_disease',2],
  ['INT_I25','Cardiovascular Infection',2024,'2024','https://www.idsociety.org/practice-guideline/cardiovascular-infection/','infectious_disease',2],
  ['INT_I26','Bacterial Meningitis',2004,'2004','https://www.idsociety.org/practice-guideline/bacterial-meningitis/','infectious_disease',1],
  ['INT_I27','Healthcare-Associated Ventriculitis',2017,'2017','https://www.idsociety.org/practice-guideline/healthcare-associated-ventriculitis-and-meningitis/','infectious_disease',1],
  ['INT_I28','Intra-abdominal Infections',2024,'2024','https://www.idsociety.org/practice-guideline/intra-abdominal-infections/','infectious_disease',2],
  ['INT_I29','Infectious Diarrhea',2017,'2017','https://www.idsociety.org/practice-guideline/infectious-diarrhea/','infectious_disease',1],
  ['INT_I30','GAS Pharyngitis',2025,'2025','https://www.idsociety.org/practice-guideline/streptococcal-pharyngitis2/','infectious_disease',2],
  ['INT_I31','NTM Diseases',2020,'2020','https://www.idsociety.org/practice-guideline/nontuberculous-mycobacterial-ntm-diseases/','pulmonology',2],
  ['INT_I32','HCV Guidance',2023,'living','https://www.idsociety.org/practice-guideline/hcv-guidance/','infectious_disease',2],
  ['INT_I33','Hepatitis B',2025,'2025','https://www.idsociety.org/practice-guideline/hepatitis-b/hepatitis-b/','infectious_disease',2],
  ['INT_I34','AMR Guidance',2024,'living','https://www.idsociety.org/practice-guideline/amr-guidance/','infectious_disease',3],
].map(([id,title_en,year,version,url,specialty,priority]) => E({ id, title_en: `IDSA ${title_en}`, title_ko: `IDSA ${title_en}`, society: { code: 'idsa', name_ko: 'IDSA (미국감염학회)', name_en: 'Infectious Diseases Society of America' }, specialty, specialty_ko: specialtyKo(specialty), publication_year: year, version, official_url: url, priority, keywords_ko: keywordsFromTitle(title_en) }, D_INTL_US));

const INTL_KDIGO = [
  ['INT_E10','KDIGO 2012 AKI',2012,'2012','https://kdigo.org/guidelines/acute-kidney-injury/','nephrology',2],
  ['INT_E11','KDIGO 2021 Glomerular Diseases',2021,'2021','https://kdigo.org/guidelines/gd/','nephrology',2],
  ['INT_E12','KDIGO 2022 Diabetes in CKD',2022,'2022','https://kdigo.org/guidelines/diabetes-ckd/','endocrinology',2],
  ['INT_E13','KDIGO 2021 BP in CKD',2021,'2021','https://kdigo.org/guidelines/blood-pressure-in-ckd/','nephrology',2],
  ['INT_E14','KDIGO 2017 CKD-MBD Update',2017,'2017','https://kdigo.org/guidelines/ckd-mbd/','nephrology',1],
  ['INT_E15','KDIGO 2013 Lipids in CKD',2013,'2013','https://kdigo.org/guidelines/lipids/','nephrology',1],
  ['INT_E16','KDIGO 2018 HCV in CKD',2018,'2018','https://kdigo.org/guidelines/hepatitis-c-in-ckd/','nephrology',1],
  ['INT_E17','KDIGO 2017 Living Kidney Donor',2017,'2017','https://kdigo.org/guidelines/living-kidney-donor/','nephrology',1],
  ['INT_E18','KDIGO 2020 Transplant Candidate Eval',2020,'2020','https://kdigo.org/guidelines/transplant-candidate/','nephrology',1],
  ['INT_E19','KDIGO 2009 Transplant Recipient Care',2009,'2009','https://kdigo.org/guidelines/transplant-recipient/','nephrology',1],
  ['INT_E20','KDIGO 2025 ADPKD',2025,'2025','https://kdigo.org/guidelines/autosomal-dominant-polycystic-kidney-disease-adpkd/','nephrology',1],
  ['INT_E21','KDIGO 2025 IgAN & IgAV',2025,'2025','https://kdigo.org/guidelines/igan-igav/','nephrology',2],
].map(([id,title_en,year,version,url,specialty,priority]) => E({ id, title_en, title_ko: title_en, society: { code: 'kdigo', name_ko: 'KDIGO (국제신장학회)', name_en: 'Kidney Disease: Improving Global Outcomes' }, specialty, specialty_ko: specialtyKo(specialty), publication_year: year, version, official_url: url, priority, keywords_ko: keywordsFromTitle(title_en) }, D_INTL_GLOBAL));

const INTL_OTHERS = [
  // ATA, ASH, ATS, GOLD, GINA, WHO, SCCM, ADA
  E({ id: 'INT_E22', title_en: '2015 ATA Thyroid Nodule & DTC Guideline', title_ko: '2015 ATA 갑상선결절·분화갑상선암 가이드라인', society: { code: 'ata', name_ko: 'ATA (미국갑상선학회)', name_en: 'American Thyroid Association' }, specialty: 'endocrinology', specialty_ko: '내분비', publication_year: 2015, version: '2015', official_url: 'https://www.liebertpub.com/doi/10.1089/thy.2015.0020', priority: 1, keywords_ko: ['thyroid','DTC','갑상선암','ATA'] }, D_INTL_US),
  E({ id: 'INT_E23', title_en: '2016 ATA Hyperthyroidism Guideline', title_ko: '2016 ATA 갑상선기능항진증 가이드라인', society: { code: 'ata', name_ko: 'ATA (미국갑상선학회)', name_en: 'American Thyroid Association' }, specialty: 'endocrinology', specialty_ko: '내분비', publication_year: 2016, version: '2016', official_url: 'https://www.liebertpub.com/doi/full/10.1089/thy.2016.0229', priority: 1, keywords_ko: ['hyperthyroidism','Graves','ATA'] }, D_INTL_US),
  E({ id: 'INT_E24', title_en: '2017 ATA Thyroid in Pregnancy Guideline', title_ko: '2017 ATA 임신·산후 갑상선 가이드라인', society: { code: 'ata', name_ko: 'ATA (미국갑상선학회)', name_en: 'American Thyroid Association' }, specialty: 'endocrinology', specialty_ko: '내분비', publication_year: 2017, version: '2017', official_url: 'https://www.liebertpub.com/doi/10.1089/thy.2016.0457', priority: 1, keywords_ko: ['thyroid','pregnancy','postpartum','ATA'] }, D_INTL_US),

  E({ id: 'INT_E25', title_en: '2025 ADA Standards of Care', title_ko: '2025 ADA 당뇨병 진료 표준', society: { code: 'ada', name_ko: 'ADA (미국당뇨병학회)', name_en: 'American Diabetes Association' }, specialty: 'endocrinology', specialty_ko: '내분비', publication_year: 2025, version: '2025', official_url: 'https://diabetesjournals.org/care/issue/48/Supplement_1', priority: 3, keywords_ko: ['diabetes','ADA','Standards of Care'] }, D_INTL_US),

  E({ id: 'INT_H02', title_en: '2018 ASH VTE Prophylaxis (medical)', title_ko: '2018 ASH VTE 예방 (내과 입원)', society: { code: 'ash', name_ko: 'ASH (미국혈액학회)', name_en: 'American Society of Hematology' }, specialty: 'cardiology', specialty_ko: '순환기', publication_year: 2018, version: '2018', official_url: 'https://www.hematology.org/education/clinicians/guidelines-and-quality-care/clinical-practice-guidelines/venous-thromboembolism-guidelines/prophylaxis-for-medical-patients', priority: 2, keywords_ko: ['VTE','prophylaxis','ASH'] }, D_INTL_US),
  E({ id: 'INT_H03', title_en: '2019 ASH VTE Prevention (surgical)', title_ko: '2019 ASH VTE 수술 환자 예방', society: { code: 'ash', name_ko: 'ASH (미국혈액학회)', name_en: 'American Society of Hematology' }, specialty: 'cardiology', specialty_ko: '순환기', publication_year: 2019, version: '2019', official_url: 'https://www.hematology.org/education/clinicians/guidelines-and-quality-care/clinical-practice-guidelines/venous-thromboembolism-guidelines/prevention-in-hospitalized-surgical-patients', priority: 2, keywords_ko: ['VTE','surgical','prophylaxis'] }, D_INTL_US),
  E({ id: 'INT_H04', title_en: '2018 ASH HIT', title_ko: '2018 ASH 헤파린유발혈소판감소증', society: { code: 'ash', name_ko: 'ASH (미국혈액학회)', name_en: 'American Society of Hematology' }, specialty: 'cardiology', specialty_ko: '순환기', publication_year: 2018, version: '2018', official_url: 'https://www.hematology.org/education/clinicians/guidelines-and-quality-care/clinical-practice-guidelines/venous-thromboembolism-guidelines/heparin-induced-thrombocytopenia', priority: 1, keywords_ko: ['HIT','4Ts','argatroban'] }, D_INTL_US),
  E({ id: 'INT_H05', title_en: '2018 ASH VTE in Pregnancy', title_ko: '2018 ASH 임신 VTE', society: { code: 'ash', name_ko: 'ASH (미국혈액학회)', name_en: 'American Society of Hematology' }, specialty: 'cardiology', specialty_ko: '순환기', publication_year: 2018, version: '2018', official_url: 'https://www.hematology.org/education/clinicians/guidelines-and-quality-care/clinical-practice-guidelines/venous-thromboembolism-guidelines/pregnancy', priority: 2, keywords_ko: ['VTE','pregnancy'] }, D_INTL_US),
  E({ id: 'INT_H06', title_en: '2023 ASH Thrombophilia Testing', title_ko: '2023 ASH 혈전성향증 검사', society: { code: 'ash', name_ko: 'ASH (미국혈액학회)', name_en: 'American Society of Hematology' }, specialty: 'cardiology', specialty_ko: '순환기', publication_year: 2023, version: '2023', official_url: 'https://www.hematology.org/education/clinicians/guidelines-and-quality-care/clinical-practice-guidelines/venous-thromboembolism-guidelines/thrombophilia-testing', priority: 1, keywords_ko: ['thrombophilia'] }, D_INTL_US),
  E({ id: 'INT_H07', title_en: '2020 ASH Sickle Cell Pain', title_ko: '2020 ASH 겸상적혈구 통증', society: { code: 'ash', name_ko: 'ASH (미국혈액학회)', name_en: 'American Society of Hematology' }, specialty: 'cardiology', specialty_ko: '순환기', publication_year: 2020, version: '2020', official_url: 'https://www.hematology.org/education/clinicians/guidelines-and-quality-care/clinical-practice-guidelines/sickle-cell-disease-guidelines', priority: 1, keywords_ko: ['sickle cell','pain'] }, D_INTL_US),
  E({ id: 'INT_H08', title_en: '2019 ASH ITP', title_ko: '2019 ASH 면역혈소판감소증', society: { code: 'ash', name_ko: 'ASH (미국혈액학회)', name_en: 'American Society of Hematology' }, specialty: 'cardiology', specialty_ko: '순환기', publication_year: 2019, version: '2019', official_url: 'https://www.hematology.org/education/clinicians/guidelines-and-quality-care/clinical-practice-guidelines/immune-thrombocytopenia-guidelines', priority: 1, keywords_ko: ['ITP','platelet'] }, D_INTL_US),

  E({ id: 'INT_R01', title_en: '2024 ATS ARDS Update', title_ko: '2024 ATS ARDS 업데이트', society: { code: 'ats', name_ko: 'ATS (미국흉부의학회)', name_en: 'American Thoracic Society' }, specialty: 'pulmonology', specialty_ko: '호흡기', publication_year: 2024, version: '2024', official_url: 'https://www.atsjournals.org/doi/10.1164/rccm.202311-2011ST', priority: 2, keywords_ko: ['ARDS','ECMO','PEEP'] }, D_INTL_US),
  E({ id: 'INT_R02', title_en: '2022 ATS/ERS IPF/PPF Update', title_ko: '2022 ATS/ERS 특발성 폐섬유화증', society: { code: 'ats', name_ko: 'ATS/ERS (미·유럽)', name_en: 'American Thoracic Society / European Respiratory Society' }, specialty: 'pulmonology', specialty_ko: '호흡기', publication_year: 2022, version: '2022', official_url: 'https://www.thoracic.org/statements/guideline-implementation-tools/matrix-guidelines-and-derivatives-ipf-update.php', priority: 1, keywords_ko: ['IPF','PPF','UIP'] }, D_INTL_US),
  E({ id: 'INT_R04', title_en: '2025 GOLD COPD Report', title_ko: '2025 GOLD COPD 보고서', society: { code: 'gold', name_ko: 'GOLD (국제)', name_en: 'Global Initiative for Chronic Obstructive Lung Disease' }, specialty: 'pulmonology', specialty_ko: '호흡기', publication_year: 2025, version: '2025', official_url: 'https://goldcopd.org/2025-gold-report/', priority: 3, keywords_ko: ['COPD','GOLD','LABA','LAMA'] }, D_INTL_GLOBAL),
  E({ id: 'INT_R05', title_en: '2025 GINA Asthma Strategy', title_ko: '2025 GINA 천식 전략', society: { code: 'gina', name_ko: 'GINA (국제)', name_en: 'Global Initiative for Asthma' }, specialty: 'pulmonology', specialty_ko: '호흡기', publication_year: 2025, version: '2025', official_url: 'https://ginasthma.org/2025-gina-strategy-report/', priority: 3, keywords_ko: ['asthma','GINA','ICS-formoterol','MART','SMART'] }, D_INTL_GLOBAL),

  E({ id: 'INT_W02', title_en: '2021 WHO Consolidated HIV Guideline', title_ko: 'WHO HIV 통합 가이드라인 2021', society: { code: 'who', name_ko: 'WHO (세계보건기구)', name_en: 'World Health Organization' }, specialty: 'infectious_disease', specialty_ko: '감염', publication_year: 2021, version: '2021', official_url: 'https://www.who.int/publications/i/item/9789240031593', priority: 2, keywords_ko: ['HIV','ART','WHO'] }, D_INTL_GLOBAL),
  E({ id: 'INT_W03', title_en: '2025 WHO HIV Clinical Update', title_ko: 'WHO HIV 임상 업데이트 2025', society: { code: 'who', name_ko: 'WHO (세계보건기구)', name_en: 'World Health Organization' }, specialty: 'infectious_disease', specialty_ko: '감염', publication_year: 2025, version: '2025', official_url: 'https://www.who.int/publications/i/item/9789240119468', priority: 2, keywords_ko: ['HIV','injectable ART','WHO'] }, D_INTL_GLOBAL),
  E({ id: 'INT_W04', title_en: 'WHO HEARTS Technical Package', title_ko: 'WHO HEARTS 일차의료 CV 패키지', society: { code: 'who', name_ko: 'WHO (세계보건기구)', name_en: 'World Health Organization' }, specialty: 'cardiology', specialty_ko: '순환기', publication_year: 2016, version: '2016', official_url: 'https://www.who.int/publications/i/item/9789241511377', priority: 2, keywords_ko: ['HEARTS','hypertension','primary care'] }, D_INTL_GLOBAL),
  E({ id: 'INT_W05', title_en: 'WHO AWaRe Antibiotic Book', title_ko: 'WHO AWaRe 항생제 핸드북', society: { code: 'who', name_ko: 'WHO (세계보건기구)', name_en: 'World Health Organization' }, specialty: 'infectious_disease', specialty_ko: '감염', publication_year: 2022, version: '2022', official_url: 'https://www.who.int/publications/i/item/9789240062382', priority: 3, keywords_ko: ['AWaRe','antibiotic','stewardship'] }, D_INTL_GLOBAL),
  E({ id: 'INT_W06', title_en: 'WHO mhGAP Intervention Guide v2.0', title_ko: 'WHO mhGAP 정신건강 가이드 v2.0', society: { code: 'who', name_ko: 'WHO (세계보건기구)', name_en: 'World Health Organization' }, specialty: 'psychiatry', specialty_ko: '정신건강의학', publication_year: 2016, version: '2.0', official_url: 'https://www.who.int/publications/i/item/9789241549790', priority: 2, keywords_ko: ['mhGAP','depression','psychosis','suicide'] }, D_INTL_GLOBAL),
  E({ id: 'INT_W07', title_en: 'WHO Antenatal Care 2016', title_ko: 'WHO 산전관리 가이드 2016', society: { code: 'who', name_ko: 'WHO (세계보건기구)', name_en: 'World Health Organization' }, specialty: 'obstetrics_gynecology', specialty_ko: '산부인과', publication_year: 2016, version: '2016', official_url: 'https://www.who.int/publications/i/item/9789241549912', priority: 1, keywords_ko: ['ANC','antenatal','pregnancy'] }, D_INTL_GLOBAL),

  E({ id: 'INT_C61', title_en: 'SCCM 2026 Pediatric Sepsis (Surviving Sepsis Pediatric)', title_ko: 'SCCM 2026 소아 패혈증', society: { code: 'sccm', name_ko: 'SCCM/ESICM', name_en: 'Society of Critical Care Medicine / ESICM' }, specialty: 'critical_care', specialty_ko: '중환자', publication_year: 2026, version: '2026', official_url: 'https://www.sccm.org/clinical-resources/guidelines/guidelines/surviving-sepsis-campaign-international-guidelines-for-the-management-of-sepsis-and-septic-shock-in', priority: 2, keywords_ko: ['pediatric sepsis','SSC'] }, D_INTL_US),
  E({ id: 'INT_C62', title_en: 'SCCM PADIS 2018', title_ko: 'SCCM PADIS 2018 (통증·진정·섬망·부동·수면)', society: { code: 'sccm', name_ko: 'SCCM (미국중환자의학회)', name_en: 'Society of Critical Care Medicine' }, specialty: 'critical_care', specialty_ko: '중환자', publication_year: 2018, version: '2018', official_url: 'https://www.sccm.org/clinical-resources/guidelines/guidelines/guidelines-for-the-prevention-and-management-of-pa', priority: 2, keywords_ko: ['PADIS','ICU','sedation','delirium'] }, D_INTL_US),
  E({ id: 'INT_C63', title_en: 'SCCM PADIS 2025 Focused Update', title_ko: 'SCCM PADIS 2025 부분 업데이트', society: { code: 'sccm', name_ko: 'SCCM (미국중환자의학회)', name_en: 'Society of Critical Care Medicine' }, specialty: 'critical_care', specialty_ko: '중환자', publication_year: 2025, version: '2025', official_url: 'https://www.sccm.org/clinical-resources/guidelines/guidelines/focused-update-padis-guideline', priority: 2, keywords_ko: ['PADIS update','ICU'] }, D_INTL_US),
  E({ id: 'INT_C64', title_en: 'IDSA/SCCM 2023 New Fever in Critically Ill', title_ko: 'IDSA/SCCM 2023 중환자 발열', society: { code: 'idsa', name_ko: 'IDSA / SCCM', name_en: 'Infectious Diseases Society of America / Society of Critical Care Medicine' }, specialty: 'critical_care', specialty_ko: '중환자', publication_year: 2023, version: '2023', official_url: 'https://www.idsociety.org/practice-guideline/new-fever-in-critically-ill-patients/', priority: 2, keywords_ko: ['ICU fever','sepsis workup'] }, D_INTL_US),
];

// ─── KR additions: surgical, internal medicine, pediatrics/EM, rare-disease/KoMGi ─
// All KR additions condensed; specialty_ko derived from labelKo map
const KR_ADDITIONS = [
  // Surgical (48)
  ['KR_GS01','한국인 유방암 진료 권고안','Korean Breast Cancer Treatment Guidelines','kbcs','한국유방암학회','Korean Breast Cancer Society',2023,'9th ed','https://www.kbcs.or.kr/sub02/sub04.html','surgery','외과',2],
  ['KR_GS02','위암 진료권고안','Korean Gastric Cancer Guidelines','kgca','대한위암학회','Korean Gastric Cancer Association',2024,'v4','https://www.gastriccancer.or.kr/bbs/?code=guide','surgery','외과',2],
  ['KR_GS03','간세포암종 진료 가이드라인','Korean HCC Practice Guidelines','klca-ncc','대한간암학회·국립암센터','Korean Liver Cancer Assoc — National Cancer Center',2022,'2022','https://www.livercancer.or.kr/study/guidelines.php','surgery','외과',2],
  ['KR_GS04','췌장암 진료 권고안','Korean Pancreatic Cancer Guidelines','kpba','대한췌장담도학회','Korean Pancreatobiliary Association',2021,'v2','https://www.kpba.kr/library/guide.php','surgery','외과',1],
  ['KR_GS05','담낭/담도암 진료 가이드라인','Korean Biliary Tract Cancer Guidelines','kahbps','대한간담췌외과학회','Korean Association of HBP Surgery',2021,'v1','https://www.kahbps.or.kr/','surgery','외과',1],
  ['KR_CR01','대장암 진료 권고안','Korean Colorectal Cancer Guidelines','kscp','대한대장항문학회','Korean Society of Coloproctology',2022,'v3','https://www.colon.or.kr/bbs/index.html?code=guide','surgery','대장항문외과',2],
  ['KR_CR02','치핵 진료지침','Korean Hemorrhoid CPG','kscp','대한대장항문학회','Korean Society of Coloproctology',2022,'v1','https://www.colon.or.kr/','surgery','대장항문외과',1],
  ['KR_CR03','항문주위누공 진료지침','Korean Anal Fistula Guideline','kscp','대한대장항문학회','Korean Society of Coloproctology',2023,'v1','https://www.colon.or.kr/','surgery','대장항문외과',1],
  ['KR_OS01','슬관절 골관절염 진료지침','Knee Osteoarthritis Clinical Guideline','koa','대한정형외과학회','Korean Orthopaedic Association',2023,'v2','https://www.koa.or.kr/info/guideline.php','orthopedics','정형외과',2],
  ['KR_OS02','고관절 골관절염 및 인공관절치환술 가이드라인','Hip OA and THA Guideline','koa','대한정형외과학회','Korean Orthopaedic Association',2022,'v1','https://www.koa.or.kr/','orthopedics','정형외과',1],
  ['KR_OS03','회전근개 파열 진료지침','Rotator Cuff Tear Clinical Guideline','kse','대한견주관절학회','Korean Shoulder & Elbow Society',2022,'v1','https://www.shoulderelbow.or.kr/','orthopedics','정형외과',1],
  ['KR_OS04','척추 협착증 진료지침','Lumbar Spinal Stenosis Guideline','kss-ss','대한척추외과학회','Korean Spine Surgery Society',2023,'v2','https://www.spine.or.kr/','orthopedics','정형외과',1],
  ['KR_OS05','전방십자인대 손상 진료지침','ACL Injury Clinical Guideline','kossm','대한정형외과스포츠의학회','Korean Society of Sports Medicine',2022,'v1','https://www.kossm.or.kr/','orthopedics','정형외과',1],
  ['KR_NS01','뇌종양 진료 가이드라인 (교모세포종)','Korean Glioblastoma Guideline','ksno','대한뇌종양학회','Korean Society for Neuro-Oncology',2023,'v2','https://www.ksno.or.kr/bbs/?code=guideline','neurosurgery','신경외과',2],
  ['KR_NS02','비외상성 자발성 뇌출혈 진료지침','Spontaneous ICH Guideline','kns','대한신경외과학회','Korean Neurosurgical Society',2022,'v1','https://www.neurosurgery.or.kr/','neurosurgery','신경외과',1],
  ['KR_NS03','외상성 뇌손상 진료지침','TBI Guideline','knts','대한신경외상학회','Korean Society of Neurotraumatology',2021,'v1','https://www.neurosurgery.or.kr/','neurosurgery','신경외과',1],
  ['KR_NS04','비파열 뇌동맥류 진료지침','Unruptured Intracranial Aneurysm Guideline','kcvs','대한뇌혈관외과학회','Korean Cerebrovascular Surgery Society',2023,'v1','https://www.neurosurgery.or.kr/','neurosurgery','신경외과',1],
  ['KR_CT01','관상동맥우회술 진료지침','Korean CABG Practice Guideline','ksct','대한흉부심장혈관외과학회','Korean Society for Cardiothoracic and Vascular Surgery',2022,'v1','https://www.ktcvs.or.kr/bbs/?code=guide','cardiothoracic','흉부외과',1],
  ['KR_CT02','판막질환 수술 권고안','Korean Valvular Heart Disease Surgery Guideline','ksct','대한흉부심장혈관외과학회','KSCVS',2023,'v1','https://www.ktcvs.or.kr/','cardiothoracic','흉부외과',1],
  ['KR_CT03','폐암 수술 진료지침','Korean Lung Cancer Surgery Guideline','kalc','대한폐암학회','Korean Association for Lung Cancer',2024,'2024','https://www.lungca.or.kr/','cardiothoracic','흉부외과',2],
  ['KR_TX01','간이식 진료지침','Korean Liver Transplantation Guideline','kst','대한이식학회','Korean Society for Transplantation',2022,'v2','https://www.mykst.org/bbs/?code=guideline','transplant','이식외과',1],
  ['KR_TX02','신장이식 진료지침','Korean Kidney Transplantation Guideline','kst','대한이식학회','Korean Society for Transplantation',2023,'v2','https://www.mykst.org/','transplant','이식외과',1],
  ['KR_OG01','자궁경부암 진료 권고안','Cervical Cancer Practice Guideline','ksgo','대한부인종양학회','Korean Society of Gynecologic Oncology',2024,'v5','https://www.ksgo.or.kr/bbs/?code=guideline','obstetrics_gynecology','산부인과',2],
  ['KR_OG02','난소암 진료 권고안','Ovarian Cancer Practice Guideline','ksgo','대한부인종양학회','KSGO',2023,'v4','https://www.ksgo.or.kr/','obstetrics_gynecology','산부인과',2],
  ['KR_OG03','자궁내막암 진료 권고안','Endometrial Cancer Practice Guideline','ksgo','대한부인종양학회','KSGO',2023,'v3','https://www.ksgo.or.kr/','obstetrics_gynecology','산부인과',2],
  ['KR_OG04','산전관리 진료지침','Korean Prenatal Care Guideline','ksmfm','대한모체태아의학회','Korean Society of Maternal-Fetal Medicine',2022,'v2','https://www.ksmfm.or.kr/','obstetrics_gynecology','산부인과',1],
  ['KR_OG05','임신성 고혈압/전자간증 진료지침','Hypertensive Disorders of Pregnancy Guideline','ksmfm','대한모체태아의학회','KSMFM',2024,'2024','https://www.ksmfm.or.kr/','obstetrics_gynecology','산부인과',2],
  ['KR_UR01','전립선암 진료 권고안','Korean Prostate Cancer Guideline','kuos','대한비뇨기종양학회','Korean Urological Oncology Society',2023,'v3','https://www.urology.or.kr/bbs/?code=guideline','urology','비뇨의학과',2],
  ['KR_UR02','전립선비대증 진료 권고안','BPH CPG','kua','대한비뇨의학회','Korean Urological Association',2022,'v2','https://www.urology.or.kr/','urology','비뇨의학과',1],
  ['KR_UR03','요로결석 진료지침','Urolithiasis Clinical Guideline','kua','대한비뇨의학회','Korean Urological Association',2022,'v1','https://www.urology.or.kr/','urology','비뇨의학과',1],
  ['KR_UR04','방광암 진료 권고안','Korean Bladder Cancer Guideline','kua','대한비뇨의학회','Korean Urological Association',2023,'v2','https://www.urology.or.kr/','urology','비뇨의학과',1],
  ['KR_OPH01','원발개방각녹내장 진료지침','POAG Guideline','kgs','한국녹내장학회','Korean Glaucoma Society',2023,'v2','https://www.koreanglaucoma.org/','ophthalmology','안과',2],
  ['KR_OPH02','나이관련황반변성 진료지침','AMD Guideline','krs','한국망막학회','Korean Retina Society',2022,'v1','https://www.koreanretina.org/','ophthalmology','안과',1],
  ['KR_OPH03','당뇨망막병증 진료지침','DR Clinical Guideline','krs','한국망막학회','Korean Retina Society',2023,'v2','https://www.koreanretina.org/','ophthalmology','안과',2],
  ['KR_OPH04','백내장 수술 진료지침','Korean Cataract Surgery Guideline','kscrs','한국백내장굴절수술학회','KSCRS',2022,'v1','https://www.kscrs.or.kr/','ophthalmology','안과',1],
  ['KR_ENT01','두경부암 진료 권고안','Korean Head and Neck Cancer Guideline','khns','대한두경부외과학회','Korean Head & Neck Surgery Society',2023,'v2','https://www.korl.or.kr/bbs/?code=guideline','otolaryngology','이비인후과',2],
  ['KR_ENT02','폐쇄성 수면무호흡 진료지침','Korean OSA Clinical Guideline','kss-sl','대한수면학회','Korean Sleep Society',2022,'v1','https://www.korl.or.kr/','otolaryngology','이비인후과',1],
  ['KR_ENT03','만성비부비동염 진료지침','Korean Chronic Rhinosinusitis Guideline','krs-rh','대한비과학회','Korean Rhinologic Society',2023,'v2','https://www.korl.or.kr/','otolaryngology','이비인후과',1],
  ['KR_ENT04','알레르기비염 진료지침','Korean Allergic Rhinitis Guideline','kaaaci','대한천식알레르기학회','KAAACI',2024,'2024','https://www.korl.or.kr/','otolaryngology','이비인후과',2],
  ['KR_DM01','건선 진료지침','Korean Psoriasis Treatment Guideline','kps-derm','대한건선학회','Korean Society for Psoriasis',2023,'v3','https://www.derma.or.kr/bbs/?code=guideline','dermatology','피부과',2],
  ['KR_DM02','아토피피부염 진료지침','Korean Atopic Dermatitis Guideline','kad','대한아토피피부염학회','Korean Atopic Dermatitis Association',2023,'v2','https://www.derma.or.kr/','dermatology','피부과',2],
  ['KR_DM03','안드로젠탈모 진료지침','Korean Androgenetic Alopecia Guideline','khrs-derm','대한모발학회','Korean Hair Research Society',2022,'v2','https://www.derma.or.kr/','dermatology','피부과',1],
  ['KR_DM04','여드름 진료지침','Korean Acne Treatment Guideline','kacne','대한여드름학회','Korean Acne Society',2024,'2024','https://www.derma.or.kr/','dermatology','피부과',1],
];

// Internal medicine subspecialties (47)
const KR_IM = [
  ['KR_GI01','2022 KASL 만성 B형간염 진료 가이드라인','2022 KASL CHB Guidelines','kasl','대한간학회','Korean Association for the Study of the Liver',2022,'v3','https://www.kasl.org/bbs/?number=5349&mode=view&code=guide','hepatology','간',2],
  ['KR_GI02','2025 KASL C형간염 진료 가이드라인','2025 KASL HCV Guidelines','kasl','대한간학회','KASL',2025,'v3','https://www.kasl.org/bbs/?number=6192&mode=view&code=guide','hepatology','간',2],
  ['KR_GI03','2025 KASL MASLD 진료 가이드라인','2025 KASL MASLD Guidelines','kasl','대한간학회','KASL',2025,'v2','https://www.kasl.org/bbs/?number=6193&mode=view&code=guide','hepatology','간',2],
  ['KR_GI04','2022 KLCA-NCC 간세포암 진료 가이드라인','2022 KLCA-NCC HCC Guidelines','klca-ncc','대한간암학회·국립암센터','KLCA-NCC',2022,'v4','https://www.kasl.org/bbs/?number=5350&mode=view&code=guide','hepatology','간',2],
  ['KR_GI05','2022 KASL 자가면역간염 가이드라인','2022 KASL AIH Guidelines','kasl','대한간학회','KASL',2022,'v1','https://www.kasl.org/bbs/?number=5429&mode=view&code=guide','hepatology','간',1],
  ['KR_GI06','2019 KASL 간경변증 진료 가이드라인','2019 KASL Liver Cirrhosis Guidelines','kasl','대한간학회','KASL',2019,'v3','https://www.kasl.org/bbs/?number=3826&mode=view&code=guide','hepatology','간',2],
  ['KR_GI07','2024 KASL 비침습 간섬유화 평가 가이드라인','2024 KASL Non-invasive Liver Fibrosis Guidelines','kasl','대한간학회','KASL',2024,'v1','https://www.kasl.org/bbs/?number=5989&mode=view&code=guide','hepatology','간',1],
  ['KR_GI08','2022 KASID 궤양성 대장염 (생물학적제제)','2022 KASID UC Biologics CPG','kasid','대한장연구학회','KASID',2022,'v3','https://www.irjournal.org/journal/view.php?doi=10.5217/ir.2022.00007','gastroenterology','소화기',2],
  ['KR_GI09','한국 크론병 생물학적제제 진료지침','Korean Crohn Disease Biologics CPG','kasid','대한장연구학회','KASID',2023,'v1','https://eng.kasid.org/file/guideline_file_03.pdf','gastroenterology','소화기',2],
  ['KR_GI10','KASID 가이드라인 허브 (UC, CD, IBS)','KASID Guidelines Hub','kasid','대한장연구학회','KASID',2024,'hub','https://www.kasid.org/academic/education/guide/01','gastroenterology','소화기',2],
  ['KR_GI11','2020 H. pylori 치료 가이드라인','2020 H. pylori Treatment Guidelines','kchugr','대한상부위장관·헬리코박터학회','KCHUGR',2020,'v3','https://www.helicojournal.org/journal/view.php?number=656','gastroenterology','소화기',2],
  ['KR_GI12','2024 위염 임상진료지침','2024 KCHUGR Gastritis CPG','kchugr','대한상부위장관·헬리코박터학회','KCHUGR',2024,'v1','https://www.helicojournal.org/journal/view.php?number=838','gastroenterology','소화기',1],
  ['KR_GI13','서울 GERD 진료지침 2020','Seoul GERD Guidelines 2020','ksnm','대한소화기기능성질환·운동학회','KSNM',2022,'v2','https://www.ekjm.org/journal/view.php?number=25789','gastroenterology','소화기',2],
  ['KR_GI14','2017 IBS 임상진료 가이드라인','2017 KSNM IBS Guidelines','ksnm','대한소화기기능성질환·운동학회','KSNM',2017,'v2','https://m.gastrokorea.org/bbs/index.php?code=guide','gastroenterology','소화기',1],
  ['KR_GI15','2022 급성췌장염 임상진료지침','2022 KPBA Acute Pancreatitis CPG','kpba','대한췌장담도학회','KPBA',2022,'v2','https://www.kjpbt.org/journal/view.php?number=701','gastroenterology','소화기',1],
  ['KR_GI16','2023 총담관결석 임상진료지침','2023 KPBA CBD Stones CPG','kpba','대한췌장담도학회','KPBA',2023,'v2','https://www.kpba.kr/html/?pmode=guideline','gastroenterology','소화기',1],
  ['KR_GI18','2024 위암 진료 가이드라인 (다학제)','2024 Korean Gastric Cancer CPG','kgca','대한위암학회','Korean Gastric Cancer Association',2024,'v3','https://www.kgca-i.or.kr/html/?pmode=guide_2024','gastroenterology','소화기',2],
  ['KR_GI19','2023 결장암 다학제 진료 가이드라인','2023 Korean Colon Cancer CPG','kscp','대한대장항문학회','KSCP',2023,'v1','https://www.colon.or.kr/','gastroenterology','소화기',2],
  ['KR_NS-IM01','2024 당뇨병콩팥병 진료지침','2024 KSN DKD CPG','ksn','대한신장학회','Korean Society of Nephrology',2024,'v2.2','https://www.krcp-ksn.org/upload/pdf/j-krcp-23-232.pdf','nephrology','신장',2],
  ['KR_NS-IM02','2023 현미경혈뇨 진료지침','2023 KSN Microscopic Hematuria CPG','ksn','대한신장학회','KSN',2023,'v1','https://ksn.or.kr/bbs/?code=guideline_k','nephrology','신장',1],
  ['KR_NS-IM03','2025 고혈압콩팥병 진료지침','2025 KSN HTN-CKD Guidelines','ksn','대한신장학회','KSN',2025,'v1','https://ksn.or.kr/bbs/?code=guideline_k','nephrology','신장',2],
  ['KR_NS-IM04','2023 노인 ESRD 신대체요법 결정 지침','2023 KSN Elderly RRT CPG','ksn','대한신장학회','KSN',2023,'v1','https://ksn.or.kr/bbs/skin/publication/download.php?code=guideline_k&number=2143','nephrology','신장',1],
  ['KR_NS-IM05','2025 노인 CKD 혈압관리 지침','2025 KSN Elderly CKD BP CPG','ksn','대한신장학회','KSN',2025,'v1','https://ksn.or.kr/bbs/?code=guideline_k','nephrology','신장',1],
  ['KR_NS-IM06','복막투석 복막염 진료지침','KSN CAPD Peritonitis CPG','ksn','대한신장학회','KSN',2023,'v1','https://ksn.or.kr/bbs/skin/publication/download.php?code=g_guideline&number=1782','nephrology','신장',1],
  ['KR_RH01','대한류마티스학회 통풍 임상진료지침','Korean Gout CPG','kcr','대한류마티스학회','Korean College of Rheumatology',2022,'v1','https://www.rheum.or.kr/','rheumatology','류마티스',2],
  ['KR_RH02','대한류마티스학회 류마티스관절염 치료지침','Korean RA Treatment Guidelines','kcr','대한류마티스학회','KCR',2024,'update','https://ekjm.org/journal/view.php?number=25790','rheumatology','류마티스',2],
  ['KR_AL01','2023 KAAACI 알레르기비염 Part 1','2023 KAAACI AR Pharmacotherapy','kaaaci','대한천식알레르기학회','KAAACI',2023,'v2','https://e-aair.org/DOIx.php?id=10.4168/aair.2023.15.1.19','allergy','알레르기',2],
  ['KR_AL02','2023 KAAACI 알레르기비염 Part 2','2023 KAAACI AR Non-pharm','kaaaci','대한천식알레르기학회','KAAACI',2023,'v2','https://e-aair.org/DOIx.php?id=10.4168/aair.2023.15.2.145','allergy','알레르기',1],
  ['KR_AL03','2023 KAAACI 알레르기 면역요법 진료지침','2023 KAAACI AIT Guidelines','kaaaci','대한천식알레르기학회','KAAACI',2023,'v1','https://e-aair.org/DOIx.php?id=10.4168/aair.2023.15.6.725','allergy','알레르기',1],
  ['KR_AL04','2024 KAAACI 설하면역요법 진료지침','2024 KAAACI SLIT Guidelines','kaaaci','대한천식알레르기학회','KAAACI',2024,'v1','https://e-aair.org/DOIx.php?id=10.4168/aair.2024.16.1.9','allergy','알레르기',1],
  ['KR_AL05','KAAACI/KDA 만성 자발성 두드러기 진료지침','KAAACI/KDA CSU CPG','kaaaci','대한천식알레르기학회','KAAACI',2020,'v1','https://e-aair.org/DOIx.php?id=10.4168/aair.2020.12.4.563','allergy','알레르기',1],
  ['KR_AL06','2018 KAAACI 만성기침 진료지침','2018 KAAACI Chronic Cough Guidelines','kaaaci','대한천식알레르기학회','KAAACI',2018,'v1','https://e-aair.org/DOIx.php?id=10.4168/aair.2018.10.6.591','allergy','알레르기',1],
  ['KR_HM01','만성골수성백혈병 한국 치료 가이드라인','Korean CML Treatment Guidelines','ksh-blood','대한혈액학회 CML','KSH CML Working Party',2015,'v2','https://www.ekjm.org/upload/kjm-88-4-406.pdf','hematology','혈액',1],
  ['KR_HM02','다발골수종 한국 진료 가이드라인','Korean MM Treatment Guidelines','ksh-blood','대한혈액학회 다발골수종','KSH MM Working Party',2023,'update','https://jkma.org/upload/pdf/jkma-2023-66-4-245.pdf','hematology','혈액',1],
  ['KR_HM03','MDS 임상진료지침','Korean MDS CPG','ksh-blood','대한혈액학회 MDS','KSH MDS Working Party',2023,'update','https://ekjm.org/journal/view.php?number=25872','hematology','혈액',1],
  ['KR_ON01','한국 폐암 진료지침 3판','Korean Lung Cancer Practice Guidelines 3rd','kalc','대한폐암학회','Korean Association for Lung Cancer',2023,'v3','https://www.lungca.or.kr/bbs/?number=913&mode=view&code=guideline','oncology','종양',2],
  ['KR_ON02','제10차 한국 유방암 진료권고안','10th Korean Breast Cancer Guidelines','kbcs','한국유방암학회','Korean Breast Cancer Society',2023,'v10','https://ilsan.m.chamc.co.kr/asset/file/%EC%9C%A0%EB%B0%A9%EC%95%94_%EC%A7%84%EB%A3%8C%EA%B6%8C%EA%B3%A0%EC%95%88(2023).pdf','oncology','종양',2],
  ['KR_ON03','대한종양내과학회 가이드라인 허브','KSMO Guidelines Hub','ksmo','대한종양내과학회','Korean Society of Medical Oncology',2024,'hub','https://www.ksmo.or.kr/Pages/Publication/publication03.aspx','oncology','종양',1],
  ['KR_PN01','대한통증학회 아편유사제 처방지침 2023','Korean Pain Society Opioid Guidelines 2023','kps','대한통증학회','Korean Pain Society',2023,'v1','http://www.docdocdoc.co.kr/news/articleView.html?idxno=3011390','pain','통증',1],
  ['KR_RB01','뇌졸중 재활 한국형 표준 진료지침 4판','Korean Stroke Rehab CPG 4th ed','ksnr','대한신경계재활의학회','Korean Society of NeuroRehabilitation',2024,'4th ed','https://e-bnr.org/DOIx.php?id=10.12786/bn.2023.16.e18','rehabilitation','재활',1],
];

// Pediatrics, EM, FM, Anesthesia, CC, Radiology, Neurology, Psychiatry (~25 high-priority picks)
const KR_PED_EM = [
  ['KR_PED01','소아 요로감염 임상진료지침 (2차 개정)','Korean Pediatric UTI CPG 2nd rev','kspedid','대한소아신장학회/소아감염학회','Korean Pediatric Nephrology / Infectious Diseases',2021,'2nd rev','https://www.chikd.org/journal/view.php?number=625','pediatrics','소아청소년과',1],
  ['KR_PED02','소아청소년 천식 임상진료지침','Korean Pediatric Asthma CPG','kapard','대한소아알레르기호흡기학회','KAPARD',2023,'2023 ed','https://www.kapard.or.kr/','pediatrics','소아청소년과',1],
  ['KR_PED03','소아청소년 아토피피부염 진료지침 Part I','KAPARD AD Children Part I','kapard','대한소아알레르기호흡기학회','KAPARD',2024,'Part I','https://aard.or.kr/pdf/10.4168/aard.2024.12.4.170','pediatrics','소아청소년과',2],
  ['KR_PED04','가와사키병 급성기 치료 권고안','KD Acute Treatment Guidelines','kskd','대한소아심장학회/가와사키병학회','KSKD',2024,'2024','https://www.e-kd.org/archive/view_article?pid=kd-3-2-11','pediatrics','소아청소년과',2],
  ['KR_PED05','표준예방접종 일정표','Standard Vaccination Schedule Korea','kdca-vac','질병관리청','KDCA',2025,'2025','https://nip.kdca.go.kr/irhp/infm/goImgPopup.do?num=1','pediatrics','소아청소년과',2],
  ['KR_NEO01','신생아 황달 진료지침','Neonatal Hyperbilirubinemia CPG','ksn-neo','대한신생아학회','Korean Society of Neonatology',2021,'rev','https://www.neonatology.or.kr/','pediatrics','신생아',1],
  ['KR_EM01','2020 한국 심폐소생술 가이드라인','2020 Korean CPR Guidelines','kacpr','대한심폐소생협회','Korean Association of CPR',2020,'v5','https://www.kacpr.org/','critical_care','응급의학',2],
  ['KR_EM02','2025 한국 심폐소생술 가이드라인','2025 Korean CPR Guidelines','kacpr','대한심폐소생협회','Korean Association of CPR',2025,'v6 draft','https://www.kacpr.org/','critical_care','응급의학',3],
  ['KR_EM03','응급실 패혈증 초기치료 지침서','KDCA Adult Sepsis Initial Mgmt 2024','kdca-em','질병관리청/대한중환자의학회','KDCA / KSCCM',2024,'2024','https://www.ksccm.org/html/','critical_care','응급의학',2],
  ['KR_TRM01','경증외상 환자 진료지침','Minor Trauma CPG','kstm','대한외상학회','Korean Society of Traumatology',2021,'v1','https://www.guideline.or.kr/guide/view.php?number=1068&cate=A','critical_care','외상',1],
  ['KR_FM01','금연 진료지침','Smoking Cessation CPG','ksrnt','한국금연학회/대한가정의학회','Korean Society for Research on Nicotine and Tobacco',2023,'2023','https://www.guideline.or.kr/guide/view.php?number=1141&cate=A','family_medicine','가정의학',1],
  ['KR_FM06','2025 건강검진 실시기준','National Health Screening Standards 2025','mohw','보건복지부','MOHW',2025,'2025-5','https://www.kha.or.kr/kha_home/notice_list.do?mode=view&articleNo=43865','family_medicine','가정의학',2],
  ['KR_AN01','주술기 적혈구 수혈 진료지침','Perioperative RBC Transfusion CPG','ksa','대한마취통증의학회','Korean Society of Anesthesiologists',2019,'2019','https://www.guideline.or.kr/','critical_care','마취통증',1],
  ['KR_CC01','한국 성인 패혈증 임상진료지침','Korean Adult Sepsis CPG','ksccm','대한중환자의학회','KSCCM',2024,'1st','https://www.accjournal.org/journal/view.php?doi=10.4266/acc.2024.00920','critical_care','중환자',2],
  ['KR_CC02','기계환기 이탈 임상진료지침','Ventilator Weaning CPG','ksccm','대한중환자의학회','KSCCM',2023,'2023','https://www.ksccm.org/html/','critical_care','중환자',2],
  ['KR_RAD01','조영제 진료지침 (3판)','Iodinated/Gd Contrast CPG 3rd ed','ksr','대한영상의학회','Korean Society of Radiology',2022,'3rd','https://www.radiology.or.kr/','radiology','영상의학',1],
  ['KR_RAD02','영상진단 정당성 가이드라인','Imaging Justification Guideline','kdca-rad','질병관리청/대한영상의학회','KDCA / KSR',2022,'1st','https://www.kdca.go.kr/bbs/kdca/39/303867/download.do','radiology','영상의학',2],
  ['KR_NM01','종양환자 18F-FDG PET/CT v2.0','KSNM 18F-FDG PET/CT v2.0','ksnm','대한핵의학회','Korean Society of Nuclear Medicine',2025,'v2.0','https://www.ksnm.or.kr/','radiology','핵의학',1],
  ['KR_NEU01','한국 뇌졸중 임상진료지침 (2022 항혈전)','Korean Stroke CPG Antithrombotic 2022','kss','대한뇌졸중학회','Korean Stroke Society',2022,'2022','https://pmc.ncbi.nlm.nih.gov/articles/PMC8829490/','neurology','신경과',2],
  ['KR_NEU02','뇌졸중 혈압관리 (2025 update)','Korean Stroke BP CPG 2025','kss','대한뇌졸중학회','Korean Stroke Society',2025,'2025','https://thejcn.com/DOIx.php?id=10.3988/jcn.2025.0177','neurology','신경과',2],
  ['KR_NEU06','두통 진료지침','Korean Headache CPG','khs','대한두통학회/대한신경과학회','KHS / KNA',2023,'2023','https://www.guideline.or.kr/','neurology','신경과',2],
  ['KR_NEU09','한국 치매 임상진료지침','Korean Dementia CPG','kda-dem','대한치매학회','Korean Dementia Association',2021,'rev','https://www.dementia.or.kr/bbs/?code=guideline','neurology','신경과',2],
  ['KR_PSY01','한국형 우울장애 약물치료 알고리듬 KMAP-DD 2025','KMAP-DD 2025','kcnp','대한정신약물학회/대한우울조울병학회','KCNP / KSMD',2025,'5th rev','https://jknpa.org/DOIx.php?id=10.4306/jknpa.2025.64.3.178','psychiatry','정신건강의학',2],
  ['KR_PSY02','한국형 양극성장애 약물치료 알고리듬 KMAP-BP 2026','KMAP-BP 2026','kcnp','대한정신약물학회/대한우울조울병학회','KCNP / KSMD',2026,'6th rev','https://www.knpa.or.kr/','psychiatry','정신건강의학',1],
  ['KR_PSY05','자살예방 표준 진료지침 (수용개작)','Korean Suicide Prevention Standard CPG','knpa','대한신경정신의학회/MOHW','KNPA / SNUH',2024,'v1','https://www.mohw.go.kr/','psychiatry','정신건강의학',1],
];

// KoMGi rare-disease + cancer + multi-society highlights (~25)
const KR_KOMGI = [
  ['KR_NCC01','7대암 검진 권고안','7-Cancer Screening Recommendations','ncc','국립암센터','National Cancer Center',2015,'v1','https://www.cancer.go.kr/lay1/bbs/S1T261C263/B/35/list.do','oncology','암검진',2,'PUBLIC_NURI_CANDIDATE'],
  ['KR_NCC02','한국 췌장암 진료 가이드라인','Korean Pancreatic Cancer CPG','ncc','국립암센터·8개학회','NCC + 8 societies',2021,'v1','https://www.guideline.or.kr/guide/view.php?number=1115&cate=A','oncology','종양',1,'UNKNOWN'],
  ['KR_NCC03','임종 돌봄 임상진료지침','End-of-Life Care CPG','mohw-eol','보건복지부·NCC·KSHPC','MOHW / NCC / KSHPC',2019,'v1','https://www.guideline.or.kr/guide/view.php?number=1108&cate=A','palliative','임종돌봄',1,'PUBLIC_NURI_CANDIDATE'],
  ['KR_NECA01','코로나19 환자 치료 다학제 임상진료지침 (Living)','COVID-19 Multidisciplinary Living CPG','neca','한국보건의료연구원/KAMS','NECA / KAMS',2023,'v3','https://www.guideline.or.kr/guide/view.php?number=1149&cate=A','infectious_disease','감염',2,'PUBLIC_NURI_CANDIDATE'],
  ['KR_NECA02','2022년 근거기반 임상영상 가이드라인','2022 Evidence-Based Imaging Guideline','ksr-neca','대한영상의학회/NECA','KSR / NECA',2023,'2022 ed','https://www.guideline.or.kr/guide/view.php?number=1144&cate=A','radiology','영상의학',2,'PUBLIC_NURI_CANDIDATE'],
  ['KR_NECA03','환자혈액관리 가이드라인 2022','Patient Blood Management Guideline 2022','neca-pbm','환자혈액관리 가이드라인 위원회','NECA-PBM',2022,'v1','https://www.guideline.or.kr/guide/view.php?number=1138&cate=A','hematology','혈액관리',2,'PUBLIC_NURI_CANDIDATE'],
  ['KR_NECA04','검사 및 시술 진정진료지침','Procedural Sedation CPG','ksa-neca','대한마취통증의학회','KSA',2022,'v1','https://www.guideline.or.kr/guide/view.php?number=1136&cate=A','critical_care','마취통증',2,'PUBLIC_NURI_CANDIDATE'],
  ['KR_KAMS01','일차의료용 고혈압 권고요약본','Primary-Care HTN Recommendations Summary','kams-htn','대한의학회·질병관리청','KAMS / KDCA',2016,'v1','https://www.guideline.or.kr/guide/view.php?number=44&cate=B','primary_care','일차의료',2,'PUBLIC_NURI_CANDIDATE'],
  ['KR_KAMS02','일차의료용 당뇨병 권고요약본','Primary-Care Diabetes Recommendations','kams-dm','대한의학회·질병관리청','KAMS / KDCA',2016,'v1','https://www.guideline.or.kr/guide/view.php?number=47&cate=B','primary_care','일차의료',2,'PUBLIC_NURI_CANDIDATE'],
  ['KR_KAMS03','일차의료용 이상지질혈증 권고요약본','Primary-Care Dyslipidemia Recommendations','kams-dl','대한의학회·질병관리청','KAMS / KDCA',2017,'v1','https://www.guideline.or.kr/guide/view.php?number=57&cate=B','primary_care','일차의료',2,'PUBLIC_NURI_CANDIDATE'],
  ['KR_HEAD01','편두통 예방치료약제 진료지침 2021','Migraine Prevention Pharmacotherapy CPG 2021','khs','대한두통학회','Korean Headache Society',2021,'v1','https://www.guideline.or.kr/guide/view.php?number=1128&cate=A','neurology','신경과',1,'UNKNOWN'],
  ['KR_HERN01','성인 서혜부탈장의 치료 진료권고안','Adult Inguinal Hernia Treatment CPG','khers','대한탈장학회','Korean Hernia Society',2021,'v1','https://www.guideline.or.kr/guide/view.php?number=1124&cate=A','surgery','탈장',1,'UNKNOWN'],
  ['KR_VEIN01','하지정맥류 진단 초음파검사 진료지침','Lower-Extremity Varicose Vein US CPG','ksvs-v','대한정맥학회','Korean Society of Phlebology',2023,'v1','https://www.guideline.or.kr/guide/view.php?number=1148&cate=A','cardiology','정맥질환',1,'UNKNOWN'],
  ['KR_VAS01','복부대동맥류 임상진료지침','Abdominal Aortic Aneurysm CPG','ksvs','대한혈관외과학회','Korean Society for Vascular Surgery',2024,'v1','https://www.guideline.or.kr/guide/view.php?number=1154&cate=A','cardiology','혈관외과',2,'UNKNOWN'],
  ['KR_INF-S01','성매개감염 진료지침 2023','STI CPG 2023','ksgui','대한요로생식기감염학회','Korean Society of Genito-Urinary Infections',2023,'v1','https://www.guideline.or.kr/guide/view.php?number=1145&cate=A','infectious_disease','감염',2,'UNKNOWN'],
  ['KR_INF-S02','수술부위감염 예방 진료권고안','Surgical Site Infection Prevention CPG','kssi','대한수술감염학회','Korean Society of Surgical Infection',2022,'v1','https://www.guideline.or.kr/guide/view.php?number=1150&cate=A','infectious_disease','감염',2,'UNKNOWN'],
  ['KR_GER01','한국형 근감소증 임상진료지침','Korean Sarcopenia Consensus','kgs-sa','대한노인병학회·근감소증학회·KSBMR','KGS / KSS / KSBMR',2024,'v1','https://www.e-agmr.org/','geriatrics','노인의학',1,'UNKNOWN'],
  ['KR_GER02','고관절 골절 재활 진료지침','Hip Fracture Rehab CPG','karm','대한재활의학회','KARM',2020,'v1','https://www.guideline.or.kr/guide/view.php?number=1113&cate=A','rehabilitation','재활',1,'UNKNOWN'],
  ['KR_GER03','노인 암환자 건강평가 진료 권고안','Geriatric Oncology Decision-Making CPG','kcs','대한암학회','Korean Cancer Society',2024,'v1','https://www.guideline.or.kr/guide/view.php?number=1160&cate=A','geriatrics','노인종양',1,'UNKNOWN'],
  ['KR_NUTR01','KSPEN 한국형 경장영양 실무지침','KSPEN Enteral Nutrition Practice CPG','kspen','한국정맥경장영양학회','KSPEN',2024,'1st','https://www.kspen.org/','nutrition','경장영양',1,'UNKNOWN'],
  ['KR_NUTR02','성인 중환자 영양지원 진료지침','Critical-Care Nutrition CPG','kspen','한국정맥경장영양학회','KSPEN',2022,'v1','https://www.kspen.org/','nutrition','중환자영양',1,'UNKNOWN'],
  ['KR_RARE01','출생 후 염색체마이크로어레이 검사 임상진료지침','Postnatal Chromosomal Microarray CPG','ksmg','대한의학유전학회','Korean Society of Medical Genetics',2021,'v1','https://www.guideline.or.kr/guide/view.php?number=1125&cate=A','rare_disease','희귀질환',1,'UNKNOWN'],
  ['KR_RARE02','태아 염색체 선별검사·진단검사 진료지침','Prenatal Chromosomal Screening CPG','ksmfm','대한모체태아의학회','KSMFM',2018,'v1','https://www.guideline.or.kr/guide/view.php?number=1085&cate=A','rare_disease','산전진단',1,'UNKNOWN'],
  ['KR_RARE03','희귀질환 헬프라인','KDCA Rare Disease Helpline','kdca-rare','질병관리청','KDCA',2024,'rolling','https://helpline.kdca.go.kr/','rare_disease','희귀질환',2,'PUBLIC_NURI_CANDIDATE'],
  ['KR_PAIN02','난치성 PHN 통증관리 진료지침','Refractory PHN Pain Management CPG','kps','대한통증학회','Korean Pain Society',2024,'v1','https://www.guideline.or.kr/guide/view.php?number=1159&cate=A','pain','통증',1,'UNKNOWN'],
  ['KR_CVPREV01','한국 심혈관 질환 예방·관리 권고안','Korean CV Disease Prevention Recommendations','kscdp','대한심뇌혈관질환예방학회','KSCDP',2025,'v1','https://koreascp.or.kr:459/','cardiology','심뇌혈관예방',2,'UNKNOWN'],
  ['KR_CVR01','심장재활 임상진료지침','Cardiac Rehabilitation CPG','kscr','한국심장재활학회','Korean Society for Cardiac Rehabilitation',2018,'v1','https://www.guideline.or.kr/guide/view.php?number=1087&cate=A','cardiology','심장재활',1,'UNKNOWN'],
  ['KR_REHAB02','구인두 연하장애 임상진료지침','Oropharyngeal Dysphagia CPG','karm-d','대한재활의학회·연하장애학회','KARM / KDS',2021,'v1','https://www.guideline.or.kr/guide/view.php?number=1140&cate=A','rehabilitation','연하장애',1,'UNKNOWN'],
];

// helpers for tuple → entry
function specialtyKo(s) {
  const map = {
    cardiology: '순환기', endocrinology: '내분비', infectious_disease: '감염',
    pulmonology: '호흡기', critical_care: '중환자', nephrology: '신장',
    hepatology: '간', gastroenterology: '소화기', neurology: '신경과',
    psychiatry: '정신건강의학', surgery: '외과', orthopedics: '정형외과',
    neurosurgery: '신경외과', cardiothoracic: '흉부외과', transplant: '이식외과',
    obstetrics_gynecology: '산부인과', urology: '비뇨의학과', ophthalmology: '안과',
    otolaryngology: '이비인후과', dermatology: '피부과', allergy: '알레르기',
    rheumatology: '류마티스', hematology: '혈액', oncology: '종양',
    pain: '통증', rehabilitation: '재활', pediatrics: '소아청소년과',
    family_medicine: '가정의학', radiology: '영상의학', primary_care: '일차의료',
    geriatrics: '노인의학', nutrition: '영양', rare_disease: '희귀질환',
    palliative: '완화의료', vascular: '혈관'
  };
  return map[s] ?? s;
}

function keywordsFromTitle(t) {
  // Extract a few uppercase tokens / known initialisms as keyword stub
  return t.split(/[\s,/]+/).filter((w) => /^[A-Z][A-Za-z0-9-]+$/.test(w) || w.length >= 4).slice(0, 5);
}

const tupleToEntry = (defaults) => (row) => {
  const [id, title_ko, title_en, code, name_ko, name_en, year, version, url, specialty, specialty_ko, priority, license_type] = row;
  return E({
    id, title_ko, title_en,
    society: { code, name_ko, name_en },
    specialty, specialty_ko,
    publication_year: year, version,
    official_url: url,
    priority,
    keywords_ko: keywordsFromTitle(title_en),
  }, { ...defaults, ...(license_type ? { license_type } : {}) });
};

const krDefault = { region: 'kr' };

const KR_ADD_ENTRIES = KR_ADDITIONS.map(tupleToEntry(krDefault));
const KR_IM_ENTRIES = KR_IM.map(tupleToEntry(krDefault));
const KR_PED_ENTRIES = KR_PED_EM.map(tupleToEntry(krDefault));
const KR_KOMGI_ENTRIES = KR_KOMGI.map(tupleToEntry(krDefault));

// ─── Build final ──────────────────────────────────────────────────────────
const guidelines = [
  ...KR_CARD,
  ...KR_ENDO,
  ...KR_INF,
  ...INTL_AHA_ACC,
  ...INTL_ESC,
  ...INTL_IDSA,
  ...INTL_KDIGO,
  ...INTL_OTHERS,
  ...KR_ADD_ENTRIES,
  ...KR_IM_ENTRIES,
  ...KR_PED_ENTRIES,
  ...KR_KOMGI_ENTRIES,
];

// Sanity: check unique IDs
const seen = new Set();
const dups = [];
for (const g of guidelines) {
  if (seen.has(g.id)) dups.push(g.id);
  seen.add(g.id);
}
if (dups.length) {
  console.error('DUPLICATE IDs:', dups);
  process.exit(1);
}

const out = {
  _comment:
    'MVP guideline catalog — metadata only per ingo_clinical spec §1.1. KR (cardiology + endocrinology + infection + GI/hepato/nephro/rheum/allergy/hem/onc + surgical + pediatrics + EM + radiology + neurology + psychiatry + KoMGi/NECA/NCC + rare disease) + INTL (AHA/ACC + ESC + IDSA + KDIGO + ADA + ATA + ASH + WHO + ATS/GOLD/GINA + SCCM). License-tier strategy: Tier 1 PUBLIC_NURI/CC_BY → fulltext OK; Tier 2 UNKNOWN → partnership negotiation; Tier 3 PROPRIETARY → link only. See docs/GUIDELINE_LICENSE_TIERS.md.',
  _status: 'metadata-only',
  _revised_at: '2026-04-30',
  _total: guidelines.length,
  _builder: 'scripts/build-guidelines-index.mjs',
  guidelines,
};

writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n', 'utf-8');
console.log(`✓ Wrote ${guidelines.length} guidelines to ${OUT}`);

// Tier breakdown
const byTier = guidelines.reduce((acc, g) => {
  const t = g.license_type ?? 'UNKNOWN';
  acc[t] = (acc[t] ?? 0) + 1;
  return acc;
}, {});
console.log('License tiers:', byTier);

// Region breakdown
const byRegion = guidelines.reduce((acc, g) => {
  acc[g.region] = (acc[g.region] ?? 0) + 1;
  return acc;
}, {});
console.log('Regions:', byRegion);
