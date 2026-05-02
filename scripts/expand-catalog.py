#!/usr/bin/env python3
"""Round 31 — Catalog 확장: 유럽/미국/일본 주요 학회 가이드라인 100+ 추가.

기존 271 entries 에 빠진 분과 + 학회 채움. 대륙별 priority:
  - EU: ESC, EASD, ESH, EHA, EULAR, ESPGHAN, ESC, EASL, ESMO, ECCO, EAU, ERS, ESC HF
  - US: ACC/AHA, ACP, AAFP, ASCO, ATS/IDSA, AGA, AASLD, ASGE, ASCRS, ASCO, ASN, AUA, AAP, NCCN, NICE
  - JP: JCS, JSH, JSGE, JSN, JDA, JSE, JSGE
  - INTL: WHO, IDSA, NCCN, GINA, GOLD, KDIGO, ESPEN, IASLC

각 entry: id (자동), region, society, specialty, year, official_url, priority,
keywords. license_type 모두 UNKNOWN (개인 사용 — body는 별도 ingest).
"""
from __future__ import annotations
import json
import re
from pathlib import Path

CATALOG = Path(__file__).resolve().parent.parent / "content" / "samples" / "guidelines-index.json"

# Pre-existing catalog
data = json.loads(CATALOG.read_text(encoding="utf-8"))
existing_ids = {g["id"] for g in data["guidelines"]}
existing_titles = {g.get("title_en", "") for g in data["guidelines"]}

# Rich expansion list — society + topic + year
NEW: list[dict] = []

def add(prefix: str, title_ko: str, title_en: str, society_ko: str, society_en: str,
        society_code: str, region: str, specialty: str, specialty_ko: str,
        year: int, url: str, priority: int = 2, kws: list[str] | None = None,
        icd: list[str] | None = None):
    # Generate id from prefix + sequential
    base_idx = sum(1 for g in data["guidelines"] + NEW if g.get("id", "").startswith(prefix)) + 1
    gid = f"{prefix}{base_idx:02d}"
    while gid in existing_ids or any(n["id"] == gid for n in NEW):
        base_idx += 1
        gid = f"{prefix}{base_idx:02d}"
    if title_en in existing_titles:
        return  # avoid duplicate
    existing_titles.add(title_en)
    NEW.append({
        "id": gid,
        "region": region,
        "license_type": "UNKNOWN",
        "title_ko": title_ko,
        "title_en": title_en,
        "society": {"code": society_code, "name_ko": society_ko, "name_en": society_en},
        "specialty": specialty,
        "specialty_ko": specialty_ko,
        "publication_year": year,
        "version": str(year),
        "official_url": url,
        "priority": priority,
        "icd10_codes": icd or [],
        "keywords_ko": kws or [],
    })

# ────────── ESC / 유럽심장학회 ──────────
def esc_url(slug: str) -> str:
    return f"https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/{slug}"

esc_entries = [
    ("ESC AF 2024", "2024 ESC Atrial Fibrillation Guideline", "atrial-fibrillation", 2024, "cardiology", "순환기", ["AF","심방세동"], ["I48"]),
    ("ESC ACS 2023", "2023 ESC ACS Guideline", "acute-coronary-syndromes-guidelines", 2023, "cardiology", "순환기", ["ACS","STEMI","NSTEMI"], ["I20","I21"]),
    ("ESC HF 2023", "2023 ESC Heart Failure Guidelines (focused update)", "heart-failure", 2023, "cardiology", "순환기", ["HF","심부전","SGLT2"], ["I50"]),
    ("ESC HCM 2023", "2023 ESC Hypertrophic Cardiomyopathy Guidelines", "cardiomyopathy-hypertrophic", 2023, "cardiology", "순환기", ["HCM","비대성"], ["I42"]),
    ("ESC PE 2019", "2019 ESC Pulmonary Embolism Guidelines", "acute-pulmonary-embolism-diagnosis-and-management-of", 2019, "pulmonology", "호흡기", ["PE","폐색전"], ["I26"]),
    ("ESC Lipid 2019", "2019 ESC/EAS Dyslipidaemia Guidelines", "dyslipidaemias-management-of", 2019, "cardiology", "순환기", ["dyslipidaemia","LDL"], ["E78"]),
    ("ESC Endocarditis 2023", "2023 ESC Endocarditis Guideline", "endocarditis-guidelines", 2023, "infectious_disease", "감염", ["IE","감염성 심내막염"], ["I33"]),
    ("ESC SVT 2019", "2019 ESC Supraventricular Tachycardia", "supraventricular-tachycardia", 2019, "cardiology", "순환기", ["SVT"], ["I47"]),
    ("ESC Pericardial 2015", "2015 ESC Pericardial Diseases", "pericardial-diseases-guidelines", 2015, "cardiology", "순환기", ["pericarditis"], ["I30","I31"]),
    ("ESC PAH 2022", "2022 ESC/ERS Pulmonary Hypertension", "pulmonary-hypertension-guidelines", 2022, "pulmonology", "호흡기", ["PAH","폐고혈압"], ["I27"]),
    ("ESC Aortic 2024", "2024 ESC/EACTS Aortic and Peripheral Arterial Diseases", "aortic-and-peripheral-arterial-diseases", 2024, "cardiology", "순환기", ["aortic","aneurysm"], ["I71","I73"]),
    ("ESC Diabetes 2023", "2023 ESC Diabetes & CV Disease", "diabetes-pre-diabetes-and-cardiovascular-diseases-developed-with", 2023, "endocrinology", "내분비", ["DM","CV risk","SGLT2","GLP1"], ["E11"]),
]
for title_ko, title_en, slug, year, sp, sp_ko, kws, icd in esc_entries:
    add("INT_ESC", title_ko, title_en, "ESC (유럽심장학회)", "European Society of Cardiology",
        "esc", "intl", sp, sp_ko, year, esc_url(slug), priority=4, kws=kws, icd=icd)

# ────────── ACC/AHA / 미국 ──────────
acc_url = "https://www.acc.org/guidelines"
aha_url = "https://professional.heart.org/en/guidelines-and-statements"
acc_entries = [
    ("ACC/AHA HTN 2017", "2017 ACC/AHA Hypertension Guideline", 2017, "cardiology", "순환기", ["HTN","BP"], ["I10"]),
    ("ACC/AHA Cholesterol 2018", "2018 ACC/AHA Cholesterol Guideline", 2018, "cardiology", "순환기", ["statin","LDL"], ["E78"]),
    ("ACC/AHA HF 2022", "2022 AHA/ACC/HFSA Heart Failure", 2022, "cardiology", "순환기", ["HF"], ["I50"]),
    ("ACC/AHA SIHD 2023", "2023 AHA/ACC Stable Ischemic Heart Disease", 2023, "cardiology", "순환기", ["SIHD"], ["I25"]),
    ("ACC/AHA AF 2023", "2023 ACC/AHA Atrial Fibrillation", 2023, "cardiology", "순환기", ["AF"], ["I48"]),
    ("AHA Stroke 2023", "2023 AHA/ASA Acute Ischemic Stroke", 2023, "neurology", "신경", ["stroke","tPA","EVT"], ["I63"]),
    ("AHA CPR 2020", "2020 AHA CPR & ECC Guidelines", 2020, "emergency", "응급의학", ["CPR","ACLS"], []),
    ("AHA SCA 2017", "2017 AHA Sudden Cardiac Arrest", 2017, "cardiology", "순환기", ["SCA","arrhythmia"], ["I46"]),
    ("ACC SCAD 2021", "2021 ACC/AHA SCAI Coronary Revascularization", 2021, "cardiology", "순환기", ["PCI","CABG"], ["I25"]),
]
for title_ko, title_en, year, sp, sp_ko, kws, icd in acc_entries:
    add("INT_ACC", title_ko, title_en, "ACC / AHA", "American College of Cardiology / American Heart Association",
        "accaha", "intl", sp, sp_ko, year, acc_url, priority=4, kws=kws, icd=icd)

# ────────── ADA — 당뇨 ──────────
ada_url = "https://diabetesjournals.org/care/issue/47/Supplement_1"
ada_entries = [
    ("ADA SoC 2024", "ADA Standards of Care in Diabetes 2024", 2024, "endocrinology", "내분비", ["DM","T2DM","HbA1c"], ["E11"]),
    ("ADA SoC 2025", "ADA Standards of Care in Diabetes 2025", 2025, "endocrinology", "내분비", ["DM"], ["E11"]),
    ("ADA Pregnancy 2024", "ADA Diabetes in Pregnancy", 2024, "endocrinology", "내분비", ["GDM","임신성당뇨"], ["O24"]),
]
for title_ko, title_en, year, sp, sp_ko, kws, icd in ada_entries:
    add("INT_ADA", title_ko, title_en, "ADA (미국당뇨병학회)", "American Diabetes Association",
        "ada", "intl", sp, sp_ko, year, ada_url, priority=4, kws=kws, icd=icd)

# ────────── KDIGO — 신장 ──────────
kdigo_entries = [
    ("KDIGO CKD 2024", "KDIGO 2024 CKD Evaluation & Management", "ckd-evaluation-and-management", 2024, "nephrology", "신장", ["CKD","eGFR"], ["N18"]),
    ("KDIGO Diabetes 2022", "KDIGO 2022 Diabetes in CKD", "diabetes-ckd", 2022, "nephrology", "신장", ["DM CKD","SGLT2"], ["E11","N18"]),
    ("KDIGO BP 2021", "KDIGO 2021 BP in CKD", "blood-pressure-in-ckd", 2021, "nephrology", "신장", ["HTN CKD"], ["N18"]),
    ("KDIGO Anemia 2026", "KDIGO 2026 Anemia in CKD", "anemia-in-ckd", 2026, "nephrology", "신장", ["anemia"], ["D63"]),
    ("KDIGO Lipids 2013", "KDIGO 2013 Lipids in CKD", "lipids", 2013, "nephrology", "신장", ["statin"], ["E78","N18"]),
    ("KDIGO AKI 2012", "KDIGO 2012 Acute Kidney Injury", "aki", 2012, "nephrology", "신장", ["AKI"], ["N17"]),
    ("KDIGO Glomerular 2021", "KDIGO 2021 Glomerular Diseases", "gd", 2021, "nephrology", "신장", ["FSGS","IgA"], ["N04"]),
    ("KDIGO ADPKD 2025", "KDIGO 2025 ADPKD", "adpkd", 2025, "nephrology", "신장", ["ADPKD"], ["Q61"]),
    ("KDIGO Transplant 2020", "KDIGO 2020 Transplant Care", "transplantation", 2020, "nephrology", "신장", ["KT","이식"], ["Z94"]),
]
for title_ko, title_en, slug, year, sp, sp_ko, kws, icd in kdigo_entries:
    add("INT_KDIGO", title_ko, title_en, "KDIGO", "Kidney Disease: Improving Global Outcomes",
        "kdigo", "intl", sp, sp_ko, year, f"https://kdigo.org/guidelines/{slug}/", priority=4, kws=kws, icd=icd)

# ────────── IDSA — 감염 ──────────
idsa_entries = [
    ("IDSA UTI 2010", "IDSA Uncomplicated UTI", 2010, "infectious_disease", "감염", ["UTI"], ["N39"]),
    ("IDSA Sepsis 2021", "SCCM/IDSA Surviving Sepsis 2021", 2021, "critical_care", "중환자", ["sepsis","qSOFA"], ["A41"]),
    ("IDSA C. diff 2021", "IDSA Clostridioides difficile 2021", 2021, "infectious_disease", "감염", ["C. diff"], ["A04"]),
    ("IDSA Aspergillosis 2019", "IDSA Aspergillosis 2019", 2019, "infectious_disease", "감염", ["aspergillus"], ["B44"]),
    ("IDSA Candidiasis 2016", "IDSA Candidiasis 2016", 2016, "infectious_disease", "감염", ["candida"], ["B37"]),
    ("IDSA HIV PrEP 2024", "IDSA/CDC HIV PrEP 2024", 2024, "infectious_disease", "감염", ["HIV","PrEP"], ["Z20"]),
    ("IDSA TB 2016", "IDSA Active TB 2016", 2016, "infectious_disease", "감염", ["TB","결핵"], ["A15","A16"]),
    ("IDSA Bone Joint 2020", "IDSA Bone & Joint Infection 2020", 2020, "infectious_disease", "감염", ["osteomyelitis"], ["M86"]),
]
for title_ko, title_en, year, sp, sp_ko, kws, icd in idsa_entries:
    add("INT_IDSA", title_ko, title_en, "IDSA", "Infectious Diseases Society of America",
        "idsa", "intl", sp, sp_ko, year, "https://www.idsociety.org/practice-guideline/", priority=4, kws=kws, icd=icd)

# ────────── GOLD / GINA ──────────
add("INT_GOLD", "GOLD 2025 COPD", "GOLD 2025 Global Strategy for COPD", "GOLD", "Global Initiative for COPD",
    "gold", "intl", "pulmonology", "호흡기", 2025, "https://goldcopd.org/", priority=4, kws=["COPD"], icd=["J44"])
add("INT_GINA", "GINA 2025 Asthma", "GINA 2025 Global Strategy for Asthma", "GINA", "Global Initiative for Asthma",
    "gina", "intl", "pulmonology", "호흡기", 2025, "https://ginasthma.org/", priority=4, kws=["asthma","천식"], icd=["J45"])

# ────────── NICE ──────────
nice_url = "https://www.nice.org.uk/guidance"
nice_entries = [
    ("NICE Hypertension 2019", "NICE Hypertension in Adults (NG136)", 2019, "cardiology", "순환기", ["HTN"], ["I10"]),
    ("NICE Diabetes 2022", "NICE Type 2 Diabetes (NG28)", 2022, "endocrinology", "내분비", ["T2DM"], ["E11"]),
    ("NICE COPD 2018", "NICE COPD (NG115)", 2018, "pulmonology", "호흡기", ["COPD"], ["J44"]),
    ("NICE Asthma 2024", "NICE Asthma (NG244)", 2024, "pulmonology", "호흡기", ["asthma"], ["J45"]),
    ("NICE CKD 2021", "NICE CKD (NG203)", 2021, "nephrology", "신장", ["CKD"], ["N18"]),
    ("NICE Sepsis 2024", "NICE Sepsis (NG51)", 2024, "critical_care", "중환자", ["sepsis"], ["A41"]),
    ("NICE Stroke 2022", "NICE Stroke (NG128)", 2022, "neurology", "신경", ["stroke"], ["I63"]),
]
for title_ko, title_en, year, sp, sp_ko, kws, icd in nice_entries:
    add("INT_NICE", title_ko, title_en, "NICE", "National Institute for Health and Care Excellence",
        "nice", "intl", sp, sp_ko, year, nice_url, priority=4, kws=kws, icd=icd)

# ────────── JSC / 일본 ──────────
add("INT_JCS", "JCS Heart Failure 2021", "JCS 2021 Heart Failure (Japan)", "Japanese Circulation Society",
    "Japanese Circulation Society", "jcs", "intl", "cardiology", "순환기", 2021,
    "https://www.j-circ.or.jp/cms/wp-content/uploads/2022/03/JCS2021_Tsutsui.pdf", 3, ["HF Japan"], ["I50"])
add("INT_JSH", "JSH HTN 2019", "JSH 2019 Hypertension Guideline (Japan)", "Japanese Society of Hypertension",
    "Japanese Society of Hypertension", "jsh", "intl", "cardiology", "순환기", 2019,
    "https://www.jpnsh.jp/data/jsh2019/JSH2019_hp.pdf", 3, ["HTN Japan"], ["I10"])
add("INT_JDA", "JDS Diabetes 2024", "JDS 2024 Diabetes Treatment Guide", "Japan Diabetes Society",
    "Japan Diabetes Society", "jds", "intl", "endocrinology", "내분비", 2024,
    "https://www.jds.or.jp/", 3, ["DM Japan"], ["E11"])
add("INT_JSGE", "JSGE GERD 2022", "JSGE GERD 2022 (Japan)", "Japanese Society of Gastroenterology",
    "Japanese Society of Gastroenterology", "jsge", "intl", "gastroenterology", "소화기", 2022,
    "https://www.jsge.or.jp/", 3, ["GERD"], ["K21"])
add("INT_JSN", "JSN CKD 2023", "JSN CKD Clinical Practice Guideline 2023 (Japan)", "Japanese Society of Nephrology",
    "Japanese Society of Nephrology", "jsn", "intl", "nephrology", "신장", 2023,
    "https://www.jsn.or.jp/", 3, ["CKD Japan"], ["N18"])

# ────────── ASCO / NCCN — 종양 ──────────
asco_entries = [
    ("ASCO Breast 2024", "ASCO Breast Cancer Treatment 2024", 2024, "hematology_oncology", "혈액종양", ["breast"], ["C50"]),
    ("ASCO Lung 2023", "ASCO NSCLC IO 2023", 2023, "hematology_oncology", "혈액종양", ["NSCLC","IO"], ["C34"]),
    ("ASCO CRC 2023", "ASCO Colorectal Adjuvant 2023", 2023, "hematology_oncology", "혈액종양", ["CRC"], ["C18"]),
    ("ASCO Prostate 2023", "ASCO Prostate Cancer 2023", 2023, "hematology_oncology", "혈액종양", ["prostate"], ["C61"]),
]
for title_ko, title_en, year, sp, sp_ko, kws, icd in asco_entries:
    add("INT_ASCO", title_ko, title_en, "ASCO", "American Society of Clinical Oncology",
        "asco", "intl", sp, sp_ko, year, "https://www.asco.org/practice-guidelines", priority=3, kws=kws, icd=icd)

nccn_entries = [
    ("NCCN Breast 2025", "NCCN Breast Cancer 2025", 2025, "hematology_oncology", "혈액종양", ["breast"], ["C50"]),
    ("NCCN NSCLC 2025", "NCCN NSCLC 2025", 2025, "hematology_oncology", "혈액종양", ["NSCLC"], ["C34"]),
    ("NCCN CRC 2025", "NCCN Colon Cancer 2025", 2025, "hematology_oncology", "혈액종양", ["CRC"], ["C18"]),
    ("NCCN Lymphoma 2025", "NCCN B-Cell Lymphoma 2025", 2025, "hematology_oncology", "혈액종양", ["DLBCL"], ["C83"]),
    ("NCCN AML 2025", "NCCN AML 2025", 2025, "hematology_oncology", "혈액종양", ["AML"], ["C92"]),
]
for title_ko, title_en, year, sp, sp_ko, kws, icd in nccn_entries:
    add("INT_NCCN", title_ko, title_en, "NCCN", "National Comprehensive Cancer Network",
        "nccn", "intl", sp, sp_ko, year, "https://www.nccn.org/guidelines", priority=3, kws=kws, icd=icd)

# ────────── EULAR — 류마티스 ──────────
eular_entries = [
    ("EULAR RA 2022", "EULAR RA 2022 Update", 2022, "rheumatology", "류마티스", ["RA","biologic"], ["M05","M06"]),
    ("EULAR SLE 2023", "EULAR SLE 2023 Update", 2023, "rheumatology", "류마티스", ["SLE"], ["M32"]),
    ("EULAR Gout 2016", "EULAR Gout 2016", 2016, "rheumatology", "류마티스", ["gout"], ["M10"]),
    ("EULAR PsA 2023", "EULAR PsA 2023", 2023, "rheumatology", "류마티스", ["PsA"], ["L40.5"]),
]
for title_ko, title_en, year, sp, sp_ko, kws, icd in eular_entries:
    add("INT_EULAR", title_ko, title_en, "EULAR", "European Alliance of Associations for Rheumatology",
        "eular", "intl", sp, sp_ko, year, "https://www.eular.org/recommendations.cfm", priority=3, kws=kws, icd=icd)

# ────────── EASL — 간 ──────────
easl_entries = [
    ("EASL Cirrhosis 2018", "EASL Decompensated Cirrhosis 2018", 2018, "gastroenterology", "소화기", ["cirrhosis"], ["K70","K74"]),
    ("EASL HCC 2018", "EASL HCC 2018", 2018, "hematology_oncology", "혈액종양", ["HCC"], ["C22"]),
    ("EASL HCV 2020", "EASL HCV 2020 Update", 2020, "infectious_disease", "감염", ["HCV","DAA"], ["B17.1","B18.2"]),
    ("EASL HBV 2017", "EASL HBV 2017", 2017, "infectious_disease", "감염", ["HBV"], ["B16"]),
    ("EASL NAFLD 2024", "EASL NAFLD 2024", 2024, "gastroenterology", "소화기", ["NAFLD","MASLD"], ["K76.0"]),
]
for title_ko, title_en, year, sp, sp_ko, kws, icd in easl_entries:
    add("INT_EASL", title_ko, title_en, "EASL", "European Association for the Study of the Liver",
        "easl", "intl", sp, sp_ko, year, "https://easl.eu/publications/clinical-practice-guidelines/", priority=3, kws=kws, icd=icd)

# ────────── ACG / AGA / AASLD ──────────
add("INT_ACG", "ACG UGI Bleeding 2021", "ACG Upper GI Bleeding 2021", "ACG (American College of Gastroenterology)",
    "American College of Gastroenterology", "acg", "intl", "gastroenterology", "소화기", 2021,
    "https://gi.org/guidelines/", 3, ["UGIB","Glasgow-Blatchford"], ["K92"])
add("INT_AGA", "AGA IBD 2024", "AGA IBD 2024", "AGA", "American Gastroenterological Association",
    "aga", "intl", "gastroenterology", "소화기", 2024,
    "https://gastro.org/practice-guidance/", 3, ["IBD","Crohn","UC"], ["K50","K51"])
add("INT_AASLD", "AASLD Cirrhosis 2021", "AASLD Cirrhosis 2021", "AASLD", "American Association for the Study of Liver Diseases",
    "aasld", "intl", "gastroenterology", "소화기", 2021,
    "https://www.aasld.org/practice-guidelines", 3, ["cirrhosis"], ["K74"])

# ────────── ATS / 호흡기 ──────────
ats_entries = [
    ("ATS/IDSA CAP 2019", "ATS/IDSA Community-Acquired Pneumonia 2019", 2019, "pulmonology", "호흡기", ["CAP"], ["J18"]),
    ("ATS HAP/VAP 2016", "ATS HAP/VAP 2016", 2016, "pulmonology", "호흡기", ["HAP","VAP"], ["J15","J18"]),
    ("ATS IPF 2022", "ATS IPF 2022", 2022, "pulmonology", "호흡기", ["IPF","폐섬유화"], ["J84"]),
    ("ATS Sleep Apnea 2019", "ATS OSA 2019", 2019, "pulmonology", "호흡기", ["OSA","수면무호흡"], ["G47.3"]),
]
for title_ko, title_en, year, sp, sp_ko, kws, icd in ats_entries:
    add("INT_ATS", title_ko, title_en, "ATS", "American Thoracic Society",
        "ats", "intl", sp, sp_ko, year, "https://www.thoracic.org/statements/", priority=3, kws=kws, icd=icd)

# ────────── AAN / 신경 ──────────
aan_entries = [
    ("AAN Migraine 2024", "AAN Migraine Treatment 2024", 2024, "neurology", "신경", ["migraine","CGRP"], ["G43"]),
    ("AAN Epilepsy 2024", "AAN First Seizure 2024", 2024, "neurology", "신경", ["seizure","epilepsy"], ["G40"]),
    ("AAN Dementia 2018", "AAN Dementia 2018", 2018, "neurology", "신경", ["dementia","Alzheimer"], ["F03","G30"]),
    ("AAN MS 2018", "AAN Multiple Sclerosis 2018", 2018, "neurology", "신경", ["MS","DMT"], ["G35"]),
]
for title_ko, title_en, year, sp, sp_ko, kws, icd in aan_entries:
    add("INT_AAN", title_ko, title_en, "AAN", "American Academy of Neurology",
        "aan", "intl", sp, sp_ko, year, "https://www.aan.com/Guidelines", priority=3, kws=kws, icd=icd)

# ────────── ACP — 일반 내과 ──────────
acp_entries = [
    ("ACP HTN 2017", "ACP/AAFP Hypertension 2017", 2017, "cardiology", "순환기", ["HTN"], ["I10"]),
    ("ACP DM 2018", "ACP T2DM A1c Targets 2018", 2018, "endocrinology", "내분비", ["A1c","T2DM"], ["E11"]),
    ("ACP DVT 2016", "ACP DVT/PE 2016", 2016, "cardiology", "순환기", ["DVT","PE"], ["I80","I26"]),
    ("ACP Low Back Pain 2017", "ACP Low Back Pain 2017", 2017, "rheumatology", "류마티스", ["LBP"], ["M54"]),
]
for title_ko, title_en, year, sp, sp_ko, kws, icd in acp_entries:
    add("INT_ACP", title_ko, title_en, "ACP", "American College of Physicians",
        "acp", "intl", sp, sp_ko, year, "https://www.acponline.org/clinical-information/guidelines", priority=3, kws=kws, icd=icd)

# ────────── ESPGHAN / ESPEN / 영양 ──────────
add("INT_ESPEN", "ESPEN Surgery 2021", "ESPEN Clinical Nutrition in Surgery 2021", "ESPEN", "European Society for Clinical Nutrition and Metabolism",
    "espen", "intl", "general_surgery", "외과", 2021, "https://www.espen.org/guidelines-home", priority=3, kws=["nutrition"], icd=[])
add("INT_ESPEN_ICU", "ESPEN ICU 2023", "ESPEN ICU Nutrition 2023", "ESPEN", "European Society for Clinical Nutrition and Metabolism",
    "espen", "intl", "critical_care", "중환자", 2023, "https://www.espen.org/guidelines-home", priority=3, kws=["ICU nutrition"], icd=[])

# Write back
data["guidelines"].extend(NEW)
data["_revision_note"] = f"Round 31 — international catalog 확장 271 → {len(data['guidelines'])}"
CATALOG.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Added {len(NEW)} new entries. Total: {len(data['guidelines'])}")
