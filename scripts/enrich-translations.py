#!/usr/bin/env python3
"""Enrich Korean translation fields in guidelines-index.json.

For every guideline whose `title_ko` lacks Hangul (or equals `title_en`), build
a Korean title prefix from a domain term map; for entries whose `keywords_ko`
is empty or short (<3), generate keywords from the matched Korean disease term,
society code, and a small set of common Korean clinical synonyms.

Constraints:
- No external API calls. Pure rule-based mapping.
- Only modifies `title_ko` and `keywords_ko`. Never touches region / society /
  url / icd10 / etc.
- Idempotent: re-running will not duplicate keywords or re-prefix titles that
  already start with the canonical Korean term.
- Conservative: if no term matches, the title is left unchanged and only
  generic society/keyword fallbacks are added.

Usage:
    python3 scripts/enrich-translations.py [path]
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

DEFAULT_PATH = Path(__file__).resolve().parent.parent / "content" / "samples" / "guidelines-index.json"

HANGUL_RE = re.compile(r"[가-힯]")


def has_hangul(s: str | None) -> bool:
    return bool(HANGUL_RE.search(s or ""))


# -----------------------------------------------------------------------------
# Term map: matched against title_en (case-insensitive, word-boundary-ish).
# Order matters — longer / more specific phrases first so they win over short
# substrings (e.g. "heart failure" before "heart").
# Each entry: (regex_pattern, korean_term, list_of_extra_korean_keywords)
# -----------------------------------------------------------------------------
TERM_MAP: list[tuple[re.Pattern, str, list[str]]] = [
    # --- Cardiology -----------------------------------------------------------
    (re.compile(r"\bheart failure\b|\bHF\b(?! ref)", re.I), "심부전", ["심부전", "HF", "울혈성심부전"]),
    (re.compile(r"\bhypertension\b|\bHTN\b", re.I), "고혈압", ["고혈압", "혈압", "HTN"]),
    (re.compile(r"\batrial fibrillation\b|\bAFib\b|\bAF\b(?!\w)", re.I), "심방세동", ["심방세동", "AF", "부정맥"]),
    (re.compile(r"\bsupraventricular tachycardia\b|\bSVT\b", re.I), "상심실성 빈맥", ["상심실성빈맥", "SVT", "부정맥"]),
    (re.compile(r"\bventricular arrhythmia|\bventricular tachycardia\b|\bVT\b", re.I), "심실성 부정맥", ["심실성부정맥", "VT", "부정맥"]),
    (re.compile(r"\bACS\b|acute coronary syndrome", re.I), "급성관상동맥증후군", ["급성관상동맥증후군", "ACS", "심근경색"]),
    (re.compile(r"\bSTEMI\b|ST.elevation", re.I), "ST분절상승 심근경색", ["STEMI", "심근경색", "급성관상동맥증후군"]),
    (re.compile(r"\bNSTEMI\b|non.ST.elevation", re.I), "비ST분절상승 심근경색", ["NSTEMI", "심근경색", "급성관상동맥증후군"]),
    (re.compile(r"\bmyocardial infarction\b|\bMI\b(?!\w)", re.I), "심근경색", ["심근경색", "MI", "허혈성심질환"]),
    (re.compile(r"\bdyslipid", re.I), "이상지질혈증", ["이상지질혈증", "고지혈증", "콜레스테롤"]),
    (re.compile(r"\bcholesterol\b|\blipid", re.I), "이상지질혈증", ["이상지질혈증", "콜레스테롤", "고지혈증"]),
    (re.compile(r"\bcardiomyopath", re.I), "심근병증", ["심근병증", "cardiomyopathy"]),
    (re.compile(r"\bvalvular heart|valve disease|valvular", re.I), "판막질환", ["판막질환", "valvular"]),
    (re.compile(r"\bpulmonary hypertension\b|\bPH\b(?!\w)", re.I), "폐고혈압", ["폐고혈압", "pulmonary hypertension"]),
    (re.compile(r"\bpericard", re.I), "심막질환", ["심막염", "심막질환"]),
    (re.compile(r"\bperipheral arterial|\bPAD\b", re.I), "말초동맥질환", ["말초동맥질환", "PAD"]),
    (re.compile(r"\baortic\b", re.I), "대동맥질환", ["대동맥질환", "대동맥"]),
    (re.compile(r"\bcardio.oncology", re.I), "심장종양학", ["심장종양학", "cardio-oncology"]),
    (re.compile(r"\bsports cardiology|\bexercise\b.*cardio", re.I), "스포츠 심장학", ["스포츠심장학", "운동"]),
    (re.compile(r"\bsyncope\b", re.I), "실신", ["실신", "syncope"]),
    (re.compile(r"\bendocarditis\b", re.I), "심내막염", ["심내막염", "endocarditis"]),
    (re.compile(r"\bDVT\b|deep vein thromb|venous thromboembol|\bVTE\b|\bPE\b(?!\w)|pulmonary embol", re.I), "정맥혈전색전증", ["정맥혈전색전증", "VTE", "DVT", "PE", "폐색전증"]),
    (re.compile(r"\banticoagulat", re.I), "항응고", ["항응고", "anticoagulation"]),
    (re.compile(r"\bcardiovascular (disease|prevention)|\bCV (disease|prevention)|CVD prevention", re.I), "심혈관질환 예방", ["심혈관질환", "예방", "CVD"]),
    (re.compile(r"\bpregnancy\b.*cardio|cardio.*pregnancy|CV Disease & Pregnancy|cardiovascular.*pregnan", re.I), "임신 중 심혈관질환", ["임신", "심혈관질환", "산과"]),
    (re.compile(r"\bnon.cardiac surgery", re.I), "비심장수술 심혈관 평가", ["비심장수술", "심혈관", "수술전평가"]),

    # --- Endocrine ------------------------------------------------------------
    (re.compile(r"\btype 2 diabetes\b|\bT2DM\b|type 2 DM", re.I), "제2형 당뇨병", ["제2형당뇨병", "T2DM", "당뇨"]),
    (re.compile(r"\btype 1 diabetes\b|\bT1DM\b", re.I), "제1형 당뇨병", ["제1형당뇨병", "T1DM", "당뇨"]),
    (re.compile(r"\bDKA\b|diabetic ketoacidosis", re.I), "당뇨병성 케톤산증", ["DKA", "케톤산증", "당뇨"]),
    (re.compile(r"\bgestational diabetes\b|\bGDM\b", re.I), "임신성 당뇨병", ["임신성당뇨", "GDM", "당뇨"]),
    (re.compile(r"\bdiabetes\b|\bDM\b(?!\w)", re.I), "당뇨병", ["당뇨", "당뇨병", "DM"]),
    (re.compile(r"\bobesity\b", re.I), "비만", ["비만", "obesity"]),
    (re.compile(r"\bthyroid\b|\bhypothyroid|hyperthyroid", re.I), "갑상선 질환", ["갑상선", "thyroid"]),
    (re.compile(r"\bosteoporosis\b", re.I), "골다공증", ["골다공증", "osteoporosis"]),
    (re.compile(r"\badrenal\b", re.I), "부신질환", ["부신", "adrenal"]),

    # --- Pulmonology ----------------------------------------------------------
    (re.compile(r"\bCOPD\b", re.I), "만성폐쇄성폐질환", ["COPD", "만성폐쇄성폐질환"]),
    (re.compile(r"\basthma\b", re.I), "천식", ["천식", "asthma"]),
    (re.compile(r"\bIPF\b|idiopathic pulmonary fibrosis|interstitial lung", re.I), "특발성 폐섬유증", ["IPF", "폐섬유증", "간질성폐질환"]),
    (re.compile(r"\bbronchiectasis\b", re.I), "기관지확장증", ["기관지확장증"]),
    (re.compile(r"\bsleep.disordered breathing|sleep apnea|\bOSA\b", re.I), "수면호흡장애", ["수면무호흡", "OSA", "수면호흡장애"]),
    (re.compile(r"\bCAP\b|community.acquired pneumonia", re.I), "지역사회획득폐렴", ["CAP", "폐렴", "지역사회획득폐렴"]),
    (re.compile(r"\bHAP\b|hospital.acquired pneumonia|\bVAP\b|ventilator.associated", re.I), "병원획득폐렴", ["HAP", "VAP", "폐렴"]),
    (re.compile(r"\bpneumonia\b", re.I), "폐렴", ["폐렴", "pneumonia"]),
    (re.compile(r"\btuberculosis\b|\bTB\b(?!\w)", re.I), "결핵", ["결핵", "TB"]),

    # --- Infectious disease ---------------------------------------------------
    (re.compile(r"\bsepsis\b|surviving sepsis|septic shock", re.I), "패혈증", ["패혈증", "sepsis", "패혈성쇼크"]),
    (re.compile(r"\bMRSA\b", re.I), "메티실린 내성 황색포도알균 감염", ["MRSA", "감염", "항생제내성"]),
    (re.compile(r"\bC\.? difficile|clostridioides difficile|\bCDI\b", re.I), "클로스트리디움 디피실 감염", ["C.difficile", "CDI", "감염"]),
    (re.compile(r"\bHIV\b|opportunistic infection", re.I), "HIV 감염", ["HIV", "감염"]),
    (re.compile(r"\bcryptococc", re.I), "크립토코쿠스증", ["크립토코쿠스", "진균"]),
    (re.compile(r"\bcandidiasis\b|\bcandida\b", re.I), "칸디다증", ["칸디다", "진균"]),
    (re.compile(r"\baspergill", re.I), "아스페르길루스증", ["아스페르길루스", "진균"]),
    (re.compile(r"\bUTI\b|urinary tract infection|asymptomatic bacteriuria", re.I), "요로감염", ["요로감염", "UTI"]),
    (re.compile(r"\bpharyngitis\b|\bGAS\b.*pharyng|streptococcal", re.I), "인두염", ["인두염", "연쇄구균"]),
    (re.compile(r"\botitis media\b", re.I), "중이염", ["중이염", "otitis media"]),
    (re.compile(r"\bherpes zoster\b|shingles", re.I), "대상포진", ["대상포진", "herpes zoster"]),
    (re.compile(r"\bkawasaki\b", re.I), "가와사키병", ["가와사키병", "kawasaki"]),
    (re.compile(r"\banaphylaxis\b", re.I), "아나필락시스", ["아나필락시스", "anaphylaxis"]),

    # --- Nephrology -----------------------------------------------------------
    (re.compile(r"\bAKI\b|acute kidney injury", re.I), "급성신손상", ["AKI", "급성신손상"]),
    (re.compile(r"\bCKD.MBD\b|CKD mineral", re.I), "만성신장병 무기질골질환", ["CKD-MBD", "만성신장병", "골질환"]),
    (re.compile(r"\bCKD\b|chronic kidney disease", re.I), "만성신장병", ["CKD", "만성신장병"]),
    (re.compile(r"\banemia\b.*CKD|CKD.*anemia", re.I), "만성신장병 빈혈", ["빈혈", "CKD", "만성신장병"]),
    (re.compile(r"\bglomerulonephrit|\bGN\b", re.I), "사구체신염", ["사구체신염", "glomerulonephritis"]),
    (re.compile(r"\bdialysis\b|hemodialysis", re.I), "투석", ["투석", "dialysis"]),

    # --- Neurology ------------------------------------------------------------
    (re.compile(r"\bischemic stroke|acute stroke|stroke\b", re.I), "뇌졸중", ["뇌졸중", "stroke", "뇌경색"]),
    (re.compile(r"\bsubarachnoid|\bSAH\b|cerebral aneurysm", re.I), "뇌동맥류 / 지주막하출혈", ["뇌동맥류", "SAH", "지주막하출혈"]),
    (re.compile(r"\bepilepsy\b|seizure", re.I), "뇌전증", ["뇌전증", "epilepsy", "발작"]),
    (re.compile(r"\bmigraine\b|headache", re.I), "편두통", ["편두통", "두통", "migraine"]),
    (re.compile(r"\bmultiple sclerosis\b|\bMS\b(?!\w)", re.I), "다발성 경화증", ["다발성경화증", "MS"]),
    (re.compile(r"\bparkinson", re.I), "파킨슨병", ["파킨슨병", "parkinson"]),
    (re.compile(r"\balzheimer|\bdementia\b", re.I), "치매", ["치매", "알츠하이머", "dementia"]),
    (re.compile(r"\bdysphagia\b", re.I), "연하장애", ["연하장애", "dysphagia"]),

    # --- Oncology -------------------------------------------------------------
    (re.compile(r"\bHCC\b|hepatocellular carcinoma", re.I), "간세포암", ["간세포암", "HCC", "간암"]),
    (re.compile(r"\bbreast cancer\b", re.I), "유방암", ["유방암", "breast cancer"]),
    (re.compile(r"\blung cancer\b|\bNSCLC\b|\bSCLC\b", re.I), "폐암", ["폐암", "lung cancer"]),
    (re.compile(r"\bcolorectal cancer\b|\bCRC\b", re.I), "대장암", ["대장암", "CRC", "colorectal"]),
    (re.compile(r"\bgastric cancer\b|stomach cancer", re.I), "위암", ["위암", "gastric cancer"]),
    (re.compile(r"\bprostate cancer\b", re.I), "전립선암", ["전립선암", "prostate cancer"]),
    (re.compile(r"\bimmunotherapy\b|immune.related|checkpoint inhibitor", re.I), "면역치료", ["면역치료", "immunotherapy", "면역관련부작용"]),
    (re.compile(r"\bchemotherapy\b", re.I), "항암화학요법", ["항암치료", "chemotherapy"]),

    # --- GI / Hepatology ------------------------------------------------------
    (re.compile(r"\bIBD\b|inflammatory bowel|crohn|ulcerative colitis", re.I), "염증성 장질환", ["염증성장질환", "IBD", "크론병", "궤양성대장염"]),
    (re.compile(r"\bGERD\b|gastroesophageal reflux", re.I), "위식도역류질환", ["GERD", "위식도역류"]),
    (re.compile(r"\bpeptic ulcer|\bPUD\b", re.I), "소화성궤양", ["소화성궤양", "PUD"]),
    (re.compile(r"\bcirrhosis\b|hepatic cirrhosis", re.I), "간경변", ["간경변", "cirrhosis"]),
    (re.compile(r"\bhepatitis B\b|\bHBV\b", re.I), "B형 간염", ["B형간염", "HBV"]),
    (re.compile(r"\bhepatitis C\b|\bHCV\b", re.I), "C형 간염", ["C형간염", "HCV"]),
    (re.compile(r"\bNAFLD\b|\bMAFLD\b|fatty liver", re.I), "비알코올성 지방간", ["NAFLD", "지방간"]),
    (re.compile(r"\bpancreatitis\b", re.I), "췌장염", ["췌장염", "pancreatitis"]),

    # --- Rheum / immuno -------------------------------------------------------
    (re.compile(r"\brheumatoid arthritis\b|\bRA\b(?!\w)", re.I), "류마티스 관절염", ["류마티스관절염", "RA"]),
    (re.compile(r"\blupus\b|\bSLE\b", re.I), "전신홍반루푸스", ["루푸스", "SLE"]),
    (re.compile(r"\bgout\b", re.I), "통풍", ["통풍", "gout"]),
    (re.compile(r"\bspondyloarthrit|ankylosing", re.I), "척추관절염", ["척추관절염", "강직성척추염"]),

    # --- Hematology -----------------------------------------------------------
    (re.compile(r"\banemia\b", re.I), "빈혈", ["빈혈", "anemia"]),
    (re.compile(r"\bleukemia\b", re.I), "백혈병", ["백혈병", "leukemia"]),
    (re.compile(r"\blymphoma\b", re.I), "림프종", ["림프종", "lymphoma"]),

    # --- Additional cardiology ------------------------------------------------
    (re.compile(r"chronic coronary disease|stable ischemic heart|chronic coronary heart|stable angina|\bSIHD\b", re.I), "만성 관상동맥질환", ["만성관상동맥질환", "협심증", "허혈성심질환"]),
    (re.compile(r"primary prevention.*CV|primary prevention.*cardiovascular", re.I), "심혈관질환 일차예방", ["심혈관질환", "예방", "primary prevention"]),
    (re.compile(r"intracerebral hemorrhage|spontaneous ICH|\bICH\b", re.I), "뇌출혈", ["뇌출혈", "ICH", "출혈성뇌졸중"]),
    (re.compile(r"\bbradycardia\b|conduction.*delay", re.I), "서맥", ["서맥", "bradycardia", "부정맥"]),
    (re.compile(r"\bSCD\b|sudden cardiac death|sudden cardiac arrest|\bVA\b.*SCD|ventricular arrhythmia.*SCD", re.I), "심정지 / 심장돌연사", ["심정지", "심장돌연사", "SCD"]),
    (re.compile(r"\bCPR\b|cardiopulmonary resuscitation|\bECC\b", re.I), "심폐소생술", ["CPR", "심폐소생술", "ECC"]),
    (re.compile(r"adult congenital heart|congenital heart disease", re.I), "선천성 심장질환", ["선천성심장질환", "congenital heart"]),
    (re.compile(r"coronary revascular|myocardial revascularisation|\bPCI\b|\bCABG\b", re.I), "관상동맥 재관류", ["관상동맥재관류", "PCI", "CABG"]),
    (re.compile(r"cardiovascular.kidney.metabolic|\bCKM\b", re.I), "심혈관-신장-대사 건강", ["CKM", "심혈관", "신장", "대사"]),
    (re.compile(r"cardiac pacing|\bCRT\b|resynchronization", re.I), "심장 박동조율 / CRT", ["CRT", "박동조율기", "pacing"]),
    (re.compile(r"perioperative.*cardio|perioperative CV", re.I), "주술기 심혈관 평가", ["주술기", "심혈관평가"]),

    # --- Additional infectious disease ----------------------------------------
    (re.compile(r"\bcystitis\b|pyelonephritis", re.I), "방광염 / 신우신염", ["방광염", "신우신염", "요로감염"]),
    (re.compile(r"\bvancomycin\b", re.I), "반코마이신 치료적 약물 모니터링", ["반코마이신", "TDM", "vancomycin"]),
    (re.compile(r"histoplasm", re.I), "히스토플라스마증", ["히스토플라스마", "진균"]),
    (re.compile(r"\binfluenza\b", re.I), "인플루엔자", ["인플루엔자", "독감", "influenza"]),
    (re.compile(r"\bCOVID.19\b|\bSARS.CoV.2\b", re.I), "코로나19", ["COVID-19", "코로나19"]),
    (re.compile(r"\blyme\b", re.I), "라임병", ["라임병", "Lyme"]),
    (re.compile(r"\bSSTI\b|skin and soft tissue infection", re.I), "피부 연조직 감염", ["SSTI", "피부감염", "연조직감염"]),
    (re.compile(r"diabetic foot", re.I), "당뇨병성 족부 감염", ["당뇨병성족부", "족부감염", "당뇨"]),
    (re.compile(r"meningitis", re.I), "수막염", ["수막염", "meningitis"]),
    (re.compile(r"ventriculitis", re.I), "뇌실염", ["뇌실염", "ventriculitis", "수막염"]),
    (re.compile(r"intra.abdominal infection", re.I), "복강내 감염", ["복강내감염", "intra-abdominal"]),
    (re.compile(r"infectious diarrhea|\bdiarrhea\b", re.I), "감염성 설사", ["감염성설사", "diarrhea"]),
    (re.compile(r"\bNTM\b|nontuberculous mycobacter", re.I), "비결핵 항산균 감염", ["NTM", "비결핵항산균"]),
    (re.compile(r"\bAMR\b|antimicrobial resistance", re.I), "항생제 내성", ["AMR", "항생제내성"]),
    (re.compile(r"bone (and|&) joint|osteomyelitis|septic arthritis", re.I), "골관절 감염", ["골관절감염", "osteomyelitis"]),
    (re.compile(r"urological infection", re.I), "비뇨기계 감염", ["비뇨기감염", "요로감염"]),

    # --- KDIGO / nephro extras ------------------------------------------------
    (re.compile(r"glomerular disease", re.I), "사구체질환", ["사구체질환", "glomerular"]),
    (re.compile(r"living kidney donor|transplant candidate|transplant recipient|kidney transplant|transplant care", re.I), "신장 이식", ["신장이식", "kidney transplant"]),
    (re.compile(r"\bADPKD\b|polycystic kidney", re.I), "상염색체 우성 다낭신", ["ADPKD", "다낭신"]),
    (re.compile(r"\bIgAN\b|IgA neph|\bIgAV\b", re.I), "IgA 신증", ["IgA신증", "IgAN"]),
    (re.compile(r"nephrotic syndrome", re.I), "신증후군", ["신증후군", "nephrotic"]),

    # --- Oncology extras ------------------------------------------------------
    (re.compile(r"\bAML\b", re.I), "급성 골수성 백혈병", ["AML", "급성골수성백혈병", "백혈병"]),
    (re.compile(r"\bCML\b", re.I), "만성 골수성 백혈병", ["CML", "만성골수성백혈병", "백혈병"]),
    (re.compile(r"\bCLL\b", re.I), "만성 림프구성 백혈병", ["CLL", "만성림프구성백혈병", "백혈병"]),
    (re.compile(r"multiple myeloma", re.I), "다발성 골수종", ["다발성골수종", "multiple myeloma"]),
    (re.compile(r"immune thrombocytopenia|\bITP\b", re.I), "면역혈소판감소증", ["ITP", "면역혈소판감소증"]),
    (re.compile(r"melanoma", re.I), "흑색종", ["흑색종", "melanoma"]),
    (re.compile(r"bladder cancer", re.I), "방광암", ["방광암", "bladder cancer"]),
    (re.compile(r"renal cell carcinoma|\bRCC\b", re.I), "신세포암", ["신세포암", "RCC"]),
    (re.compile(r"testicular cancer", re.I), "고환암", ["고환암"]),
    (re.compile(r"pancreatic cancer", re.I), "췌장암", ["췌장암"]),
    (re.compile(r"esophageal cancer", re.I), "식도암", ["식도암"]),
    (re.compile(r"cervical cancer", re.I), "자궁경부암", ["자궁경부암"]),
    (re.compile(r"ovarian cancer|fallopian|peritoneal cancer", re.I), "난소암", ["난소암"]),
    (re.compile(r"mesothelioma", re.I), "중피종", ["중피종", "mesothelioma"]),
    (re.compile(r"familial hypercholesterolemia|\bFH\b(?!\w)", re.I), "가족성 고콜레스테롤혈증", ["가족성고콜레스테롤혈증", "FH"]),

    # --- GI / Hepatology extras -----------------------------------------------
    (re.compile(r"upper GI bleeding|UGIB", re.I), "상부위장관 출혈", ["상부위장관출혈", "UGIB"]),
    (re.compile(r"chronic constipation|constipation", re.I), "만성 변비", ["변비", "constipation"]),
    (re.compile(r"cholecystitis", re.I), "담낭염", ["담낭염", "cholecystitis"]),

    # --- Critical care / surgery / nutrition ---------------------------------
    (re.compile(r"\bARDS\b|acute respiratory distress", re.I), "급성호흡곤란증후군", ["ARDS", "급성호흡곤란증후군"]),
    (re.compile(r"cardiogenic shock|inotrope|vasopressor", re.I), "심인성 쇼크", ["심인성쇼크", "혈관수축제"]),
    (re.compile(r"clinical nutrition|\bICU nutrition\b|parenteral nutrition", re.I), "임상 영양", ["임상영양", "영양"]),

    # --- Neurology extras -----------------------------------------------------
    (re.compile(r"\bALS\b|amyotrophic lateral", re.I), "근위축성 측삭경화증", ["ALS", "루게릭병"]),
    (re.compile(r"\brt.PA\b|alteplase", re.I), "tPA 정맥내 혈전용해", ["tPA", "alteplase", "혈전용해"]),
    (re.compile(r"sarcoidosis", re.I), "사르코이드증", ["사르코이드증", "sarcoidosis"]),
    (re.compile(r"low back pain", re.I), "요통", ["요통", "low back pain"]),
    (re.compile(r"knee osteoarthritis|osteoarthritis", re.I), "골관절염", ["골관절염", "osteoarthritis"]),

    # --- Derm / allergy -------------------------------------------------------
    (re.compile(r"psoriasis|psoriatic", re.I), "건선", ["건선", "psoriasis"]),
    (re.compile(r"food allergy", re.I), "식품 알레르기", ["식품알레르기", "food allergy"]),
    (re.compile(r"chronic urticaria|urticaria", re.I), "만성 두드러기", ["두드러기", "urticaria"]),

    # --- Ob/Gyn / fertility ---------------------------------------------------
    (re.compile(r"\bPCOS\b|polycystic ovary", re.I), "다낭성 난소 증후군", ["PCOS", "다낭성난소증후군"]),
    (re.compile(r"endometriosis", re.I), "자궁내막증", ["자궁내막증", "endometriosis"]),
    (re.compile(r"\bIVF\b|ovarian stimulation|fertility preservation|\bICSI\b", re.I), "보조생식 / 가임력 보존", ["IVF", "보조생식", "가임력"]),
    (re.compile(r"antenatal care|prenatal care", re.I), "산전관리", ["산전관리", "antenatal"]),
    (re.compile(r"outpatient gynecology", re.I), "부인과 외래", ["부인과", "산부인과"]),
    (re.compile(r"\bHBOC\b|hereditary breast and ovarian", re.I), "유전성 유방난소암", ["HBOC", "유전성유방난소암"]),

    # --- Imaging / decision support -------------------------------------------
    (re.compile(r"appropriateness criteria|imaging decision", re.I), "영상검사 적정성 기준", ["영상검사", "appropriateness"]),
    (re.compile(r"colonography|MRI staging|focal liver lesion", re.I), "영상의학", ["영상의학", "imaging"]),
    (re.compile(r"\bIVR\b|interventional radiology", re.I), "영상중재시술", ["IVR", "interventional radiology"]),

    # --- Misc -----------------------------------------------------------------
    (re.compile(r"\bPsA\b|psoriatic arthritis", re.I), "건선성 관절염", ["건선성관절염", "PsA"]),
    (re.compile(r"cardiovascular infection", re.I), "심혈관 감염", ["심혈관감염", "심내막염"]),
    (re.compile(r"marginal donor|donor kidney", re.I), "신장 기증 / 한계 공여자", ["신장이식", "donor"]),
    (re.compile(r"suspected cancer|cancer.*referral|recognition and referral", re.I), "암 의심 환자 의뢰", ["암", "조기진단"]),
    (re.compile(r"治療ガイド|診療ガイドライン.*糖尿|糖尿病治療", re.I), "당뇨병 치료", ["당뇨병", "당뇨", "치료"]),
    (re.compile(r"urolithiasis|kidney stone", re.I), "요로결석", ["요로결석", "urolithiasis"]),
    (re.compile(r"\bLUTS\b|lower urinary tract sym", re.I), "하부요로증상", ["LUTS", "하부요로증상"]),
    (re.compile(r"local anesthetic.*toxicity|\bLAST\b", re.I), "국소마취제 전신독성", ["LAST", "국소마취제독성"]),
    (re.compile(r"major depressive|depression", re.I), "주요우울장애", ["주요우울장애", "우울증"]),
    (re.compile(r"antiemetic", re.I), "항구토제", ["항구토제", "antiemetic"]),
    (re.compile(r"pituitary tumor", re.I), "뇌하수체 종양", ["뇌하수체종양"]),
    (re.compile(r"graves", re.I), "그레이브스병", ["그레이브스병", "갑상선기능항진증"]),

    # --- Other / cross-cutting ------------------------------------------------
    (re.compile(r"\bpregnancy\b", re.I), "임신 관련", ["임신", "산과"]),
    (re.compile(r"\bpediatric|\bchildren\b", re.I), "소아", ["소아", "pediatric"]),
    (re.compile(r"\belderly\b|\bgeriatric|older adults", re.I), "노인 의학", ["노인", "geriatric"]),
    (re.compile(r"\bpharmacotherap", re.I), "약물치료", ["약물치료", "pharmacotherapy"]),
    (re.compile(r"\bvaccin|immunization", re.I), "예방접종", ["예방접종", "백신"]),
    (re.compile(r"\bpalliative\b", re.I), "완화의료", ["완화의료", "palliative"]),
    (re.compile(r"\brehabilitation\b", re.I), "재활", ["재활", "rehabilitation"]),
    (re.compile(r"\bmental health\b|depression|psychiatr", re.I), "정신건강", ["정신건강", "우울증"]),
]

# Society code -> short Korean tag
SOCIETY_KO: dict[str, str] = {
    "esc": "ESC 유럽심장학회",
    "acc_aha": "ACC/AHA",
    "aha": "AHA 미국심장협회",
    "acc": "ACC 미국심장학회",
    "nice": "NICE 영국",
    "idsa": "IDSA 미국감염학회",
    "ats": "ATS 미국흉부학회",
    "ers": "ERS 유럽호흡기학회",
    "easl": "EASL 유럽간학회",
    "esmo": "ESMO 유럽종양학회",
    "kdigo": "KDIGO",
    "acp": "ACP 미국내과학회",
    "jcs": "JCS 일본순환기학회",
    "jds": "JDS 일본당뇨병학회",
    "ksh": "KSH 대한고혈압학회",
    "ksc": "KSC 대한심장학회",
    "kda": "KDA 대한당뇨병학회",
    "eaaci": "EAACI",
    "ean": "EAN 유럽신경과학회",
    "eso": "ESO 유럽뇌졸중학회",
    "esrs": "ESRS",
    "easd": "EASD 유럽당뇨병학회",
    "ada": "ADA 미국당뇨병학회",
    "sccm": "SCCM",
    "jns": "JNS 일본뇌신경외과학회",
    "jss": "JSS",
    "jspid": "JSPID",
    "jda": "JDA",
    "jspc": "JSPC",
    "jarm": "JARM",
    "jgs": "JGS 일본노년의학회",
}


def find_term(title_en: str) -> tuple[str | None, list[str]]:
    """Return (korean_term, extra_keywords) for the first matching term, else (None, [])."""
    for pattern, term, extras in TERM_MAP:
        if pattern.search(title_en):
            return term, list(extras)
    return None, []


def build_korean_title(orig_title_ko: str, title_en: str, term: str | None) -> str:
    """Build/update title_ko. Idempotent: if title_ko already starts with term, return it."""
    if term is None:
        return orig_title_ko or title_en
    if has_hangul(orig_title_ko) and orig_title_ko.startswith(term):
        return orig_title_ko
    # Compose: "<korean term> — <english source>"
    # We keep the English title as a tail to retain society/year info.
    en_clean = title_en.strip().lstrip("|").strip()
    return f"{term} — {en_clean}"


def merge_keywords(existing: list[str], new_kws: list[str]) -> list[str]:
    """Append new keywords (preserving order) without duplicates (case-insensitive)."""
    out: list[str] = []
    seen: set[str] = set()
    for kw in (existing or []) + new_kws:
        if not kw:
            continue
        key = kw.strip().lower()
        if key in seen:
            continue
        seen.add(key)
        out.append(kw.strip())
    return out


def enrich(path: Path) -> dict:
    data = json.loads(path.read_text(encoding="utf-8"))
    guidelines = data["guidelines"]

    stats = {
        "title_updated": 0,
        "title_skipped_no_match": 0,
        "title_already_korean": 0,
        "kw_appended": 0,
        "samples": [],
    }

    for g in guidelines:
        title_ko = (g.get("title_ko") or "").strip()
        title_en = (g.get("title_en") or "").strip()
        kws = list(g.get("keywords_ko") or [])
        society_code = ((g.get("society") or {}).get("code") or "").lower()

        already_korean = has_hangul(title_ko) and title_ko != title_en and not title_ko.startswith("—")

        # Match a term — search both en and the existing ko (often is en).
        term, extras = find_term(title_en or "")
        if term is None and title_ko and title_ko != title_en:
            term, extras = find_term(title_ko)

        before_title = title_ko
        before_kws = list(kws)

        # 1) Title update
        if term and not already_korean:
            new_title = build_korean_title(title_ko, title_en, term)
            if new_title != title_ko:
                g["title_ko"] = new_title
                stats["title_updated"] += 1
        elif already_korean:
            stats["title_already_korean"] += 1
        else:
            stats["title_skipped_no_match"] += 1

        # 2) Keyword enrichment — only when we matched a real term, OR when kws is empty
        new_kws: list[str] = []
        if term:
            new_kws.extend(extras)
        if society_code and society_code in SOCIETY_KO:
            new_kws.append(SOCIETY_KO[society_code])
        # ICD-10 letter prefix synonyms (very broad, only when matched)
        icd_codes = g.get("icd10_codes") or []
        if icd_codes and term:
            # already covered by term keywords; do not invent more
            pass

        merged = merge_keywords(kws, new_kws)
        if merged != kws:
            g["keywords_ko"] = merged
            stats["kw_appended"] += 1

        # Capture a few sample diffs for the report
        if (
            len(stats["samples"]) < 8
            and (g["title_ko"] != before_title or merged != before_kws)
            and term is not None
        ):
            stats["samples"].append(
                {
                    "id": g.get("id"),
                    "region": g.get("region"),
                    "title_before": before_title,
                    "title_after": g["title_ko"],
                    "kw_before": before_kws,
                    "kw_after": merged,
                }
            )

    # Bump revision note (additive, no destruction).
    note = data.get("_revision_note") or ""
    stamp = "Round-36 enrich-translations: term-map driven title_ko + keywords_ko"
    if stamp not in note:
        data["_revision_note"] = (note + " | " if note else "") + stamp

    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    return stats


if __name__ == "__main__":
    p = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_PATH
    stats = enrich(p)
    print("=== enrich-translations stats ===")
    print(f"Titles updated:          {stats['title_updated']}")
    print(f"Titles already Korean:   {stats['title_already_korean']}")
    print(f"Titles skipped (no match): {stats['title_skipped_no_match']}")
    print(f"Keyword lists appended:  {stats['kw_appended']}")
    print()
    print("Sample diffs:")
    for s in stats["samples"]:
        print(f"  [{s['region']} {s['id']}]")
        print(f"    title: {s['title_before']!r}")
        print(f"        -> {s['title_after']!r}")
        print(f"    kws:   {s['kw_before']}")
        print(f"        -> {s['kw_after']}")
