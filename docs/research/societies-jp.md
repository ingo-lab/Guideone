# Japanese Medical Societies & CPGs — Research Catalog

> Source-of-truth research file for **JP region** guideline expansion.
> Primary aggregator: **Minds (公益財団法人 日本医療機能評価機構 / Minds ガイドラインライブラリ)** — `https://minds.jcqhc.or.jp/` (URL pattern: `/summary/c<ID>/`).
> Secondary: individual society websites.
> Date: 2026-05-02. Researcher: jp-society-research-agent.
> Schema mirrors `content/samples/guidelines-index.json`. All entries `region: 'jp'`, `license_type: 'UNKNOWN'` until counsel review (see `docs/LEGAL.md` §5).
> Title convention: `title_ja`(日本語) + `title_romaji` + `title_en` where derivable. `keywords_ko` always includes a Korean translation (target users = Korean medical students/residents/clinicians).
> ID prefix: **J-NEW-001 …**. ~115 entries across 32 societies.
> All entries are DRAFT — clinical-validator + legal-counsel sign-off required before flipping to `published`.

---

## Sample-check log

| Source | Status | Note |
|---|---|---|
| `minds.jcqhc.or.jp/` | OK | Confirmed URL pattern `/summary/c<5-digit-ID>/`. Index by body-system + disease-type + topic. |
| `j-circ.or.jp` (JCS) | 403 to bot but live | Direct PDF URLs blocked to bots; canonical landing = `j-circ.or.jp/guideline/` |
| `jsh.or.jp` | OK | NB: `jsh.or.jp` = **JSH-Hep (肝臓学会, Hepatology)**. Hypertension (高血圧) = `jpnsh.jp`. |
| Society code disambiguation | resolved | See §"Society code map" below. |

### Society code map (disambiguation)

| Code used here | Full name 日本語 | English | Domain |
|---|---|---|---|
| JCS | 日本循環器学会 | Japanese Circulation Society | j-circ.or.jp |
| JHRS | 日本不整脈心電学会 | Japanese Heart Rhythm Society | jhrs.or.jp |
| JpnSH | 日本高血圧学会 | Japanese Society of Hypertension | jpnsh.jp |
| JSH-Hep | 日本肝臓学会 | Japan Society of Hepatology | jsh.or.jp |
| JDS | 日本糖尿病学会 | Japan Diabetes Society | jds.or.jp |
| JSGE | 日本消化器病学会 | Japanese Society of Gastroenterology | jsge.or.jp |
| JRS | 日本呼吸器学会 | Japanese Respiratory Society | jrs.or.jp |
| JSA-anes | 日本麻酔科学会 | Japanese Society of Anesthesiologists | anesth.or.jp |
| JSN | 日本腎臓学会 | Japanese Society of Nephrology | jsn.or.jp |
| JSDT | 日本透析医学会 | Japanese Society for Dialysis Therapy | jsdt.or.jp |
| JSCO | 日本臨床腫瘍学会 | Japanese Society of Medical Oncology | jsmo.or.jp |
| JBCS | 日本乳癌学会 | Japanese Breast Cancer Society | jbcs.gr.jp |
| JLCS | 日本肺癌学会 | Japan Lung Cancer Society | haigan.gr.jp |
| JGCA | 日本胃癌学会 | Japanese Gastric Cancer Association | jgca.jp |
| JSCCR | 大腸癌研究会 | Japanese Society for Cancer of the Colon and Rectum | jsccr.jp |
| JAS | 日本動脈硬化学会 | Japan Atherosclerosis Society | j-athero.org |
| JAID | 日本感染症学会 | Japanese Association for Infectious Diseases | kansensho.or.jp |
| JSC | 日本化学療法学会 | Japanese Society of Chemotherapy | chemotherapy.or.jp |
| JSPID | 日本小児感染症学会 | Japanese Society for Pediatric Infectious Diseases | jspid.jp |
| JPS | 日本小児科学会 | Japan Pediatric Society | jpeds.or.jp |
| JSOG | 日本産科婦人科学会 | Japan Society of Obstetrics and Gynecology | jsog.or.jp |
| JOA | 日本整形外科学会 | Japanese Orthopaedic Association | joa.or.jp |
| JNS-Surg | 日本脳神経外科学会 | Japan Neurosurgical Society | jns.umin.ac.jp |
| JES | 日本内分泌学会 | Japan Endocrine Society | j-endo.jp |
| JCR | 日本リウマチ学会 | Japan College of Rheumatology | ryumachi-jp.com |
| JDA | 日本皮膚科学会 | Japanese Dermatological Association | dermatol.or.jp |
| JSPN | 日本精神神経学会 | Japanese Society of Psychiatry and Neurology | jspn.or.jp |
| JPCA | 日本プライマリ・ケア連合学会 | Japan Primary Care Association | primary-care.or.jp |
| JARM | 日本リハビリテーション医学会 | Japanese Association of Rehabilitation Medicine | jarm.or.jp |
| JRS-Rad | 日本医学放射線学会 | Japan Radiological Society | radiology.jp |
| JES-Stroke | 日本脳卒中学会 | Japan Stroke Society | jsts.gr.jp |
| JSN-Neuro | 日本神経学会 | Japanese Society of Neurology | neurology-jp.org |
| JES-Epi | 日本てんかん学会 | Japan Epilepsy Society | jes-jp.org |

---

## §1 — Cardiology / Cardiovascular

### JCS (Japanese Circulation Society) — `j-circ.or.jp/guideline/`

JCS publishes ~30 active CPGs covering full cardiology spectrum; PDFs hosted at `j-circ.or.jp/cms/wp-content/uploads/...`. Most are bilingual (JJ/EJ summaries on Circulation Journal).

| ID | title_ja | title_romaji | title_en | Year | URL |
|---|---|---|---|---|---|
| J-NEW-001 | 急性冠症候群ガイドライン | Kyūsei Kandōshōkōgun GL | JCS 2018 Acute Coronary Syndrome | 2018 | j-circ.or.jp/guideline/pdf/JCS2018_kimura_nakamura.pdf |
| J-NEW-002 | 慢性冠動脈疾患診断ガイドライン | Mansei Kandōmyaku Shikkan GL | JCS 2018 Diagnosis of Chronic Coronary Heart Diseases | 2018 | j-circ.or.jp/guideline/ |
| J-NEW-003 | 不整脈非薬物治療ガイドライン | Fuseimyaku Hi-Yakubutsu Chiryō GL | JCS/JHRS 2024 Non-Pharmacotherapy of Cardiac Arrhythmias | 2024 | j-circ.or.jp/guideline/ |
| J-NEW-004 | 不整脈薬物治療ガイドライン | Fuseimyaku Yakubutsu Chiryō GL | JCS/JHRS 2020 Pharmacotherapy of Cardiac Arrhythmias | 2020 | j-circ.or.jp/guideline/ |
| J-NEW-005 | 心房細動管理ガイドライン | Shinbō Saidō Kanri GL | JCS/JHRS 2024 Atrial Fibrillation Management | 2024 | j-circ.or.jp/guideline/ |
| J-NEW-006 | 弁膜症治療ガイドライン | Benmakushō Chiryō GL | JCS/JSCS/JATS/JSVS 2020 Valvular Heart Disease | 2020 | j-circ.or.jp/guideline/ |
| J-NEW-007 | 心筋症診療ガイドライン | Shinkinshō Shinryō GL | JCS 2018 Diagnosis & Treatment of Cardiomyopathies | 2018 | j-circ.or.jp/guideline/ |
| J-NEW-008 | 失神の診断・治療ガイドライン | Shisshin Shindan Chiryō GL | JCS 2022 Syncope | 2022 | j-circ.or.jp/guideline/ |
| J-NEW-009 | 成人先天性心疾患ガイドライン | Seijin Sentensei Shinshikkan GL | JCS 2022 Adult Congenital Heart Disease | 2022 | j-circ.or.jp/guideline/ |
| J-NEW-010 | 肺血栓塞栓症ガイドライン | Hai-kessen Sokusenshō GL | JCS 2017 Pulmonary Thromboembolism / DVT | 2017 | j-circ.or.jp/guideline/ |
| J-NEW-011 | 急性・慢性心不全診療ガイドライン | Kyūsei Mansei Shinfuzen GL | JCS/JHFS 2025 Acute & Chronic Heart Failure (focused update) | 2025 | j-circ.or.jp/guideline/ |
| J-NEW-012 | 心血管疾患の一次予防ガイドライン | Shinkekkan Shikkan Ichiji Yobō GL | JCS 2023 Primary Prevention of CVD | 2023 | j-circ.or.jp/guideline/ |
| J-NEW-013 | 心血管疾患リハビリテーションガイドライン | Shinkekkan Rehabili GL | JCS 2021 Cardiovascular Rehabilitation | 2021 | j-circ.or.jp/guideline/ |
| J-NEW-014 | 心臓血管造影CT検査適正使用ガイドライン | Shinzō CT Tekisei Shiyō GL | JCS-JCC 2022 Cardiac CT Appropriate Use | 2022 | j-circ.or.jp/guideline/ |

`keywords_ko`: 일본순환기학회, 급성관상동맥증후군, 심부전, 심방세동, 판막질환, 심근병증, 실신, 선천성심질환, 폐색전증, CT관상동맥, 심장재활, 일차예방.
`specialty`: cardiology / `specialty_ko`: 순환기.

### JpnSH (Japanese Society of Hypertension)

| ID | title_ja | title_en | Year | URL |
|---|---|---|---|---|
| J-NEW-015 | 高血圧治療ガイドライン2019 | JSH 2019 Hypertension Guideline | 2019 | jpnsh.jp/guideline.html |
| J-NEW-016 | 高血圧管理・治療ガイドライン2025 | JSH 2025 Hypertension Management Update | 2025 | jpnsh.jp/guideline.html |

`keywords_ko`: 일본고혈압학회, 고혈압, JSH 2019, JSH 2025, 가정혈압.

### JAS (Japan Atherosclerosis Society)

| ID | title_ja | title_en | Year | URL |
|---|---|---|---|---|
| J-NEW-017 | 動脈硬化性疾患予防ガイドライン2022年版 | JAS 2022 Atherosclerotic CVD Prevention | 2022 | j-athero.org/jp/jas_gl2022/ |
| J-NEW-018 | 家族性高コレステロール血症診療ガイドライン2022 | JAS 2022 Familial Hypercholesterolemia | 2022 | j-athero.org/jp/ |
| J-NEW-019 | 高トリグリセライド血症診療ガイドライン | JAS Hypertriglyceridemia Guideline | 2023 | j-athero.org/jp/ |

`keywords_ko`: 동맥경화, 이상지질혈증, 가족성고콜레스테롤혈증, ASCVD, 고중성지방.

---

## §2 — Endocrinology / Metabolism

### JDS (Japan Diabetes Society) — `jds.or.jp/modules/publication/`

| ID | title_ja | title_en | Year | URL |
|---|---|---|---|---|
| J-NEW-020 | 糖尿病診療ガイドライン2024 | JDS Clinical Practice Guideline for Diabetes 2024 | 2024 | jds.or.jp/modules/publication/index.php?content_id=4 |
| J-NEW-021 | 糖尿病治療ガイド2024-2025 | JDS Treatment Guide 2024-2025 (pocket) | 2024 | jds.or.jp/ |
| J-NEW-022 | 1型糖尿病診療ガイド | JDS Type 1 Diabetes Guide | 2022 | jds.or.jp/ |
| J-NEW-023 | 妊娠と糖尿病診療ガイド | JDS Diabetes in Pregnancy / GDM | 2023 | jds.or.jp/ |
| J-NEW-024 | 糖尿病性ケトアシドーシス診療指針 | JDS DKA Practice Statement | 2022 | jds.or.jp/ |
| J-NEW-025 | 高齢者糖尿病診療ガイドライン2023 | JGS/JDS Elderly Diabetes 2023 | 2023 | jds.or.jp/ |

`keywords_ko`: 일본당뇨병학회, 당뇨병, 1형당뇨, 2형당뇨, 임신성당뇨, DKA, 노인당뇨.

### JES (Japan Endocrine Society) — `j-endo.jp`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-026 | 甲状腺機能低下症診療ガイドライン | JES Hypothyroidism Guideline | 2023 |
| J-NEW-027 | バセドウ病治療ガイドライン2019 | JTA/JES Graves' Disease 2019 | 2019 |
| J-NEW-028 | 副腎偶発腫瘍診療ガイドライン | JES Adrenal Incidentaloma | 2022 |
| J-NEW-029 | 原発性アルドステロン症診療ガイドライン2021 | JES Primary Aldosteronism 2021 | 2021 |
| J-NEW-030 | 下垂体腫瘍診療ガイドライン | JES Pituitary Tumor Guideline | 2023 |

URL: `j-endo.jp/modules/guideline/`. `keywords_ko`: 갑상선기능저하, 그레이브스병, 부신우연종, 원발성알도스테론증, 뇌하수체종양.

---

## §3 — Gastroenterology / Hepatology

### JSGE (Japanese Society of Gastroenterology) — `jsge.or.jp/guideline/`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-031 | 胃食道逆流症（GERD）診療ガイドライン2021 | JSGE GERD 2021 (3rd ed) | 2021 |
| J-NEW-032 | 消化性潰瘍診療ガイドライン2020 | JSGE Peptic Ulcer 2020 | 2020 |
| J-NEW-033 | 炎症性腸疾患（IBD）診療ガイドライン2020 | JSGE Inflammatory Bowel Disease 2020 | 2020 |
| J-NEW-034 | 過敏性腸症候群（IBS）診療ガイドライン2020 | JSGE Irritable Bowel Syndrome 2020 | 2020 |
| J-NEW-035 | 慢性便秘症診療ガイドライン2023 | JSGE Chronic Constipation 2023 | 2023 |
| J-NEW-036 | 機能性ディスペプシア診療ガイドライン2021 | JSGE Functional Dyspepsia 2021 | 2021 |
| J-NEW-037 | 肝硬変診療ガイドライン2020 | JSGE Liver Cirrhosis 2020 | 2020 |
| J-NEW-038 | 急性膵炎診療ガイドライン2021 | JSGE/JPN Acute Pancreatitis 2021 | 2021 |
| J-NEW-039 | 慢性膵炎診療ガイドライン2021 | JSGE Chronic Pancreatitis 2021 | 2021 |
| J-NEW-040 | 大腸ポリープ診療ガイドライン2020 | JSGE Colorectal Polyp 2020 | 2020 |
| J-NEW-041 | クローン病診療ガイドライン | JSGE Crohn's Disease | 2024 |

`keywords_ko`: GERD, 소화성궤양, 염증성장질환, 과민성장증후군, 만성변비, 기능성소화불량, 간경변, 췌장염, 대장폴립, 크론병.

### JSH-Hep (Japan Society of Hepatology) — `jsh.or.jp/medical/guidelines/`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-042 | 肝細胞癌診療ガイドライン2021年版 | JSH HCC Clinical Practice Guideline 2021 | 2021 |
| J-NEW-043 | B型肝炎治療ガイドライン（第4版） | JSH HBV Treatment Guideline v4 | 2024 |
| J-NEW-044 | C型肝炎治療ガイドライン（第8版） | JSH HCV Treatment Guideline v8 | 2023 |
| J-NEW-045 | NAFLD/NASH診療ガイドライン2020 | JSH/JSGE NAFLD/NASH 2020 (MASLD update 2024) | 2020 |
| J-NEW-046 | 自己免疫性肝炎診療ガイドライン | JSH Autoimmune Hepatitis | 2021 |
| J-NEW-047 | 原発性胆汁性胆管炎（PBC）診療ガイドライン | JSH PBC Guideline | 2023 |

`keywords_ko`: 간세포암, B형간염, C형간염, NAFLD, NASH, MASLD, 자가면역간염, 원발성담즙성담관염.

---

## §4 — Respiratory

### JRS (Japanese Respiratory Society) — `jrs.or.jp/publication/`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-048 | 喘息予防・管理ガイドライン2024 | JGL/JRS Asthma Prevention & Management 2024 | 2024 |
| J-NEW-049 | COPD（慢性閉塞性肺疾患）診断と治療のためのガイドライン第6版 | JRS COPD Guideline 6th ed | 2022 |
| J-NEW-050 | 特発性間質性肺炎（IIP）診断と治療の手引き | JRS IIP / IPF Manual | 2022 |
| J-NEW-051 | 成人肺炎診療ガイドライン2024 | JRS Adult Pneumonia 2024 (CAP/HAP/NHCAP) | 2024 |
| J-NEW-052 | サルコイドーシス診療の手引き | JRS/Japan Sarcoidosis Society Manual | 2020 |
| J-NEW-053 | 肺高血圧症治療ガイドライン | JCS/JRS Pulmonary Hypertension | 2017 |
| J-NEW-054 | 咳嗽・喀痰の診療ガイドライン2019 | JRS Cough & Sputum 2019 | 2019 |
| J-NEW-055 | 結核診療ガイド | Japan Tuberculosis Practice Guide | 2021 |

`keywords_ko`: 천식, 만성폐쇄성폐질환, 특발성간질성폐렴, IPF, 폐렴, 사르코이드증, 폐고혈압, 기침, 결핵.

### JLCS (Japan Lung Cancer Society) — `haigan.gr.jp/guideline/`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-056 | 肺癌診療ガイドライン2024年版 | JLCS Lung Cancer Guideline 2024 | 2024 |
| J-NEW-057 | 悪性胸膜中皮腫診療ガイドライン | JLCS Malignant Pleural Mesothelioma | 2022 |

`keywords_ko`: 폐암, 비소세포폐암, 소세포폐암, 흉막중피종.

---

## §5 — Neurology / Stroke / Neurosurgery

### JSN-Neuro (Japanese Society of Neurology) — `neurology-jp.org/guidelinem/`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-058 | てんかん診療ガイドライン2018（追補2022） | JSN/JES Epilepsy Guideline 2018+2022 update | 2022 |
| J-NEW-059 | 認知症疾患診療ガイドライン2017 (改訂版2024) | JSN Dementia Guideline (2024 rev) | 2024 |
| J-NEW-060 | パーキンソン病診療ガイドライン2018 | JSN Parkinson's Disease Guideline 2018 | 2018 |
| J-NEW-061 | 多発性硬化症・視神経脊髄炎スペクトラム診療ガイドライン2023 | JSN MS / NMOSD Guideline 2023 | 2023 |
| J-NEW-062 | 筋萎縮性側索硬化症（ALS）診療ガイドライン2023 | JSN ALS Guideline 2023 | 2023 |
| J-NEW-063 | 末梢神経障害診療ガイドライン | JSN Peripheral Neuropathy | 2021 |
| J-NEW-064 | 重症筋無力症診療ガイドライン2022 | JSN Myasthenia Gravis 2022 | 2022 |
| J-NEW-065 | 慢性頭痛診療ガイドライン2021 | JSN/JHS Chronic Headache 2021 | 2021 |

`keywords_ko`: 일본신경학회, 뇌전증, 치매, 파킨슨병, 다발성경화증, 시신경척수염, ALS, 말초신경병증, 중증근무력증, 두통.

### JES-Stroke (Japan Stroke Society) — `jsts.gr.jp/guideline/`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-066 | 脳卒中治療ガイドライン2021（改訂2023） | JSS Stroke Treatment Guideline 2021 (2023 rev) | 2023 |
| J-NEW-067 | rt-PA（アルテプラーゼ）静注療法適正治療指針第三版 | JSS rt-PA Alteplase Indication v3 | 2019 |
| J-NEW-068 | 経皮的脳血栓回収療法指針 | JSS Mechanical Thrombectomy Statement | 2020 |

`keywords_ko`: 뇌졸중, 알테플라제, 혈전제거술.

### JES-Epi (Japan Epilepsy Society) — `jes-jp.org`
covered jointly under J-NEW-058 with JSN.

### JNS-Surg (Japan Neurosurgical Society) — `jns.umin.ac.jp`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-069 | 脳腫瘍診療ガイドライン2024 | JSNO/JNS Brain Tumor Guideline 2024 | 2024 |
| J-NEW-070 | 未破裂脳動脈瘤診療ガイドライン | JNS Unruptured Cerebral Aneurysm | 2021 |
| J-NEW-071 | くも膜下出血診療ガイドライン | JNS Subarachnoid Hemorrhage | 2022 |
| J-NEW-072 | 重症頭部外傷治療・管理のガイドライン第4版 | JNS Severe TBI Management v4 | 2019 |

`keywords_ko`: 뇌종양, 미파열뇌동맥류, 지주막하출혈, 두부외상.

---

## §6 — Oncology

### JSCO/JSMO (Japanese Society of Medical Oncology) — `jsmo.or.jp/about/guideline.html`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-073 | 発熱性好中球減少症（FN）診療ガイドライン改訂第3版 | JSMO Febrile Neutropenia v3 | 2023 |
| J-NEW-074 | 制吐薬適正使用ガイドライン第3版 | JSMO Antiemetics Guideline v3 | 2023 |
| J-NEW-075 | がん免疫療法ガイドライン第3版 | JSMO Cancer Immunotherapy v3 | 2023 |
| J-NEW-076 | 高齢者がん診療ガイドライン | JSMO Geriatric Oncology Guideline | 2024 |

### JBCS (Japanese Breast Cancer Society) — `jbcs.gr.jp/guideline/`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-077 | 乳癌診療ガイドライン2022年版 (Web版常時更新) | JBCS Breast Cancer Guideline 2022 (web living) | 2022 |
| J-NEW-078 | 遺伝性乳癌卵巣癌（HBOC）診療ガイドライン | JBCS HBOC Guideline | 2024 |

### JGCA (Japanese Gastric Cancer Association) — `jgca.jp/guideline/`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-079 | 胃癌治療ガイドライン医師用第6版 | JGCA Gastric Cancer Treatment Guideline v6 | 2021 |
| J-NEW-080 | 胃癌取扱い規約第15版 | JGCA Gastric Cancer Classification v15 | 2017 |

### JSCCR (大腸癌研究会) — `jsccr.jp/guideline/`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-081 | 大腸癌治療ガイドライン医師用2024年版 | JSCCR Colorectal Cancer Treatment 2024 | 2024 |
| J-NEW-082 | 遺伝性大腸癌診療ガイドライン2024年版 | JSCCR Hereditary Colorectal Cancer 2024 | 2024 |
| J-NEW-083 | 大腸癌取扱い規約第9版 | JSCCR Colorectal Cancer Classification v9 | 2018 |

### Other oncology

| ID | title_ja | title_en | Year | Society |
|---|---|---|---|---|
| J-NEW-084 | 肝癌診療ガイドライン2021 (Evidence-based) | JSH HCC EBM Guideline 2021 | 2021 | JSH-Hep (dup w/ J-NEW-042; cross-ref) |
| J-NEW-085 | 膵癌診療ガイドライン2022年版 | JPS Pancreatic Cancer 2022 | 2022 | 日本膵臓学会 |
| J-NEW-086 | 胆道癌診療ガイドライン第3版 | JSHBPS Biliary Tract Cancer v3 | 2019 | 日本肝胆膵外科学会 |
| J-NEW-087 | 食道癌診療ガイドライン2022年版 | JES-Eso Esophageal Cancer 2022 | 2022 | 日本食道学会 |
| J-NEW-088 | 腎癌診療ガイドライン2017年版＋追補 | JUA Renal Cell Carcinoma 2017+suppl | 2020 | 日本泌尿器科学会 |
| J-NEW-089 | 前立腺癌診療ガイドライン2023年版 | JUA Prostate Cancer 2023 | 2023 | 日本泌尿器科学会 |
| J-NEW-090 | 膀胱癌診療ガイドライン2019年版 | JUA Bladder Cancer 2019 | 2019 | 日本泌尿器科学会 |
| J-NEW-091 | 子宮頸癌治療ガイドライン2022年版 | JSGO Cervical Cancer 2022 | 2022 | 日本婦人科腫瘍学会 |
| J-NEW-092 | 子宮体癌治療ガイドライン2023年版 | JSGO Endometrial Cancer 2023 | 2023 | 日本婦人科腫瘍学会 |
| J-NEW-093 | 卵巣癌・卵管癌・腹膜癌治療ガイドライン2020年版 | JSGO Ovarian/Fallopian/Peritoneal 2020 | 2020 | 日本婦人科腫瘍学会 |

`keywords_ko` (oncology common): 발열성호중구감소, 항구토제, 면역항암제, 유방암, BRCA, 위암, 대장암, 췌장암, 담도암, 식도암, 신장암, 전립선암, 방광암, 자궁경부암, 자궁내막암, 난소암.

---

## §7 — Nephrology / Dialysis / Urology

### JSN (Japanese Society of Nephrology) — `jsn.or.jp/medic/guideline/`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-094 | エビデンスに基づくCKD診療ガイドライン2023 | JSN CKD Evidence-based Guideline 2023 | 2023 |
| J-NEW-095 | 急性腎障害（AKI）診療ガイドライン | JSN Acute Kidney Injury | 2022 |
| J-NEW-096 | 多発性嚢胞腎（PKD）診療ガイドライン第3版 | JSN Polycystic Kidney Disease v3 | 2020 |
| J-NEW-097 | IgA腎症診療ガイドライン2020 | JSN IgA Nephropathy 2020 | 2020 |
| J-NEW-098 | ネフローゼ症候群診療ガイドライン2020 | JSN Nephrotic Syndrome 2020 | 2020 |

### JSDT (Japanese Society for Dialysis Therapy) — `jsdt.or.jp/guideline/`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-099 | 維持血液透析ガイドライン：血液透析処方 | JSDT Maintenance Hemodialysis Prescription | 2021 |
| J-NEW-100 | 慢性腎臓病患者における腎性貧血治療のガイドライン2015 | JSDT Renal Anemia in CKD 2015 | 2015 |
| J-NEW-101 | 透析患者における心血管合併症の評価と治療ガイドライン | JSDT CV Complications in Dialysis | 2020 |
| J-NEW-102 | 慢性腎臓病に伴う骨ミネラル代謝異常の診療ガイドライン | JSDT CKD-MBD | 2024 |

`keywords_ko`: CKD, AKI, IgA신장병, 신증후군, 다낭신, 혈액투석, 신성빈혈, CKD-MBD.

---

## §8 — Infectious Diseases

### JAID/JSC (Japanese Association for ID + Japanese Soc. Chemotherapy)

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-103 | JAID/JSC感染症治療ガイド2023 | JAID/JSC Infectious Disease Treatment Guide 2023 | 2023 |
| J-NEW-104 | 敗血症診療ガイドライン2024 (J-SSCG 2024) | Japan Sepsis Campaign Guidelines 2024 | 2024 |
| J-NEW-105 | カテーテル関連血流感染症（CRBSI）予防ガイドライン | JAID CRBSI Prevention | 2022 |
| J-NEW-106 | COVID-19診療の手引き第10.1版 | MHLW COVID-19 Practice Manual v10.1 | 2024 |
| J-NEW-107 | インフルエンザ抗ウイルス薬適正使用の手引き | JAID Influenza Antiviral Manual | 2023 |
| J-NEW-108 | HIV感染症「治療の手引き」第27版 | JSAR HIV Treatment Manual v27 | 2024 |

### JSPID (Japanese Society for Pediatric Infectious Diseases)

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-109 | 小児呼吸器感染症診療ガイドライン2022 | JSPID Pediatric Respiratory Infection 2022 | 2022 |
| J-NEW-110 | 小児急性中耳炎診療ガイドライン2024 | JSPID Pediatric Acute Otitis Media 2024 | 2024 |

`keywords_ko`: 감염증치료, 패혈증, J-SSCG, CRBSI, COVID-19, 인플루엔자, HIV, 소아호흡기감염, 소아중이염.

---

## §9 — Pediatrics / Obstetrics / Gynecology

### JPS (Japan Pediatric Society) — `jpeds.or.jp/modules/guidelines/`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-111 | 小児喘息治療・管理ガイドライン2023 | JPGL Pediatric Asthma 2023 | 2023 |
| J-NEW-112 | 小児食物アレルギー診療ガイドライン2021 | JSPACI Pediatric Food Allergy 2021 | 2021 |
| J-NEW-113 | 小児急性脳症診療ガイドライン2023 | JPS Acute Encephalopathy in Children 2023 | 2023 |
| J-NEW-114 | 川崎病診断の手引き改訂第6版 | JKD Kawasaki Disease Diagnostic Guide v6 | 2019 |
| J-NEW-115 | 川崎病急性期治療のガイドライン2020 | JCS/JSPC Kawasaki Disease Acute Treatment 2020 | 2020 |
| J-NEW-116 | 新生児蘇生法（NCPR）アルゴリズム2020 | NCPR 2020 Algorithm | 2020 |

### JSOG (Japan Society of Obstetrics & Gynecology) — `jsog.or.jp/activity/medical_b1.html`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-117 | 産婦人科診療ガイドライン－産科編2023 | JSOG Obstetrics Practice Guideline 2023 | 2023 |
| J-NEW-118 | 産婦人科診療ガイドライン－婦人科外来編2023 | JSOG Outpatient Gynecology 2023 | 2023 |
| J-NEW-119 | HDP（妊娠高血圧症候群）診療指針 | JSSHP Hypertensive Disorders of Pregnancy | 2021 |
| J-NEW-120 | 不妊症・不育症診療ガイドライン | JSRM Infertility/Recurrent Pregnancy Loss | 2024 |

`keywords_ko`: 소아천식, 식품알레르기, 급성뇌증, 가와사키병, 신생아소생술, 산과진료, 임신고혈압, 불임.

---

## §10 — Orthopedics / Rheumatology / Dermatology

### JOA (Japanese Orthopaedic Association) — `joa.or.jp/jp/guideline/`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-121 | 腰痛診療ガイドライン2019改訂第2版 | JOA Low Back Pain v2 | 2019 |
| J-NEW-122 | 変形性膝関節症診療ガイドライン | JOA Knee Osteoarthritis | 2023 |
| J-NEW-123 | 大腿骨頚部・転子部骨折診療ガイドライン改訂第3版 | JOA Hip Fracture v3 | 2021 |
| J-NEW-124 | 頚椎症性脊髄症診療ガイドライン2020 | JOA Cervical Spondylotic Myelopathy 2020 | 2020 |
| J-NEW-125 | 骨粗鬆症の予防と治療ガイドライン2015年版（2024追補） | JOA/JSBMR Osteoporosis Prevention & Treatment | 2024 |

### JCR (Japan College of Rheumatology) — `ryumachi-jp.com/publication/guideline/`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-126 | 関節リウマチ診療ガイドライン2024 | JCR RA Clinical Practice Guideline 2024 | 2024 |
| J-NEW-127 | 全身性エリテマトーデス（SLE）診療ガイドライン2019 | JCR SLE 2019 | 2019 |
| J-NEW-128 | 全身性強皮症診療ガイドライン | JCR Systemic Sclerosis | 2022 |
| J-NEW-129 | ANCA関連血管炎診療ガイドライン | JCR ANCA-associated Vasculitis | 2023 |

### JDA (Japanese Dermatological Association) — `dermatol.or.jp/modules/guideline/`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-130 | アトピー性皮膚炎診療ガイドライン2024 | JDA Atopic Dermatitis 2024 | 2024 |
| J-NEW-131 | 尋常性乾癬・乾癬性関節炎の生物学的製剤使用ガイダンス | JDA Psoriasis Biologics Guidance | 2024 |
| J-NEW-132 | 蕁麻疹診療ガイドライン2018 | JDA Urticaria 2018 | 2018 |
| J-NEW-133 | 皮膚悪性腫瘍ガイドライン第3版 | JDA Skin Malignancy v3 | 2022 |
| J-NEW-134 | 帯状疱疹診療ガイドライン | JDA Herpes Zoster | 2023 |

`keywords_ko`: 요통, 무릎관절증, 고관절골절, 경추증, 골다공증, 류마티스관절염, SLE, 전신경화증, 혈관염, 아토피피부염, 건선, 두드러기, 피부암, 대상포진.

---

## §11 — Anesthesia / Critical Care / Pain

### JSA (Japanese Society of Anesthesiologists) — `anesth.or.jp/users/person/guide_line/`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-135 | 気道管理ガイドライン2014（追補2024） | JSA Airway Management Guideline | 2024 |
| J-NEW-136 | 局所麻酔薬中毒（LAST）への対応 | JSA Local Anesthetic Systemic Toxicity | 2017 |
| J-NEW-137 | 周術期管理チームによる術後悪心嘔吐（PONV）対策 | JSA PONV Statement | 2022 |
| J-NEW-138 | 術後疼痛管理ガイドライン | JSA Postoperative Pain Management | 2021 |

### JSICM/Sepsis — covered J-NEW-104.

`keywords_ko`: 기도관리, 국소마취제독성, 술후오심구토, 술후통증.

---

## §12 — Psychiatry / Primary Care / Rehab / Radiology

### JSPN (Japanese Society of Psychiatry & Neurology) — `jspn.or.jp/modules/advocacy/`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-139 | 統合失調症薬物治療ガイドライン2022 | JSPN Schizophrenia Pharmacotherapy 2022 | 2022 |
| J-NEW-140 | 大うつ病性障害治療ガイドライン2024 | JSPN Major Depressive Disorder 2024 | 2024 |
| J-NEW-141 | 双極性障害（双極症）治療ガイドライン2023 | JSMAP Bipolar Disorder 2023 | 2023 |
| J-NEW-142 | 不安症治療ガイドライン | JSPN Anxiety Disorders | 2022 |

### JPCA (Japan Primary Care Association) — `primary-care.or.jp`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-143 | プライマリ・ケアにおけるかぜ症候群診療ガイド | JPCA Common Cold Practice Guide | 2022 |
| J-NEW-144 | 高齢者の安全な薬物療法ガイドライン2015 | JGS Safe Pharmacotherapy in Elderly | 2015 |

### JARM (Rehabilitation) — `jarm.or.jp/document/guideline.html`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-145 | 脳卒中リハビリテーション診療ガイドライン2021 | JARM Stroke Rehabilitation 2021 | 2021 |
| J-NEW-146 | 嚥下障害診療ガイドライン | JARM Dysphagia Guideline | 2023 |

### JRS-Rad (Japan Radiological Society) — `radiology.jp`

| ID | title_ja | title_en | Year |
|---|---|---|---|
| J-NEW-147 | 画像診断ガイドライン2021年版 | JRS Imaging Diagnosis Guideline 2021 | 2021 |
| J-NEW-148 | IVR（インターベンショナルラジオロジー）診療ガイドライン | JSIR IVR Guideline | 2022 |
| J-NEW-149 | 造影剤腎症（CIN）予防に関する勧告 | JCS/JRS-Rad/JSN CI-AKI Prevention | 2018 |

`keywords_ko`: 조현병, 우울증, 양극성장애, 불안장애, 감기, 노인약물요법, 뇌졸중재활, 연하장애, 영상의학, IVR, 조영제신증.

---

## §13 — Cross-cutting / Joint statements

| ID | title_ja | title_en | Year | Joint societies |
|---|---|---|---|---|
| J-NEW-150 | 心血管イベント予防のための抗血栓療法ガイドライン | JCS 2020 Antithrombotic Therapy | 2020 | JCS+JNS-Surg+JES-Stroke |
| J-NEW-151 | 周術期心血管評価と管理に関するガイドライン | JCS 2022 Perioperative CV Evaluation | 2022 | JCS+JSA |
| J-NEW-152 | 心臓植込み型電子デバイスのMRI検査に関する合同声明 | JCS/JHRS/JRS-Rad CIED MRI Statement | 2021 | JCS+JHRS+JRS-Rad |
| J-NEW-153 | 抗凝固薬投与中の急性脳梗塞・脳出血対応 | JSS/JCS Anticoagulation in Stroke | 2023 | JES-Stroke+JCS |

`keywords_ko`: 항혈전제, 주술기심혈관, MRI 심장기기, 항응고치료.

---

## §14 — Source URLs (reference, non-content)

- Minds Library (national CPG aggregator): `https://minds.jcqhc.or.jp/` — pattern `/summary/c<5-digit>/`
- JCS guidelines hub: `https://www.j-circ.or.jp/guideline/`
- JpnSH: `https://www.jpnsh.jp/guideline.html`
- JSGE: `https://www.jsge.or.jp/guideline/`
- JSH-Hep: `https://www.jsh.or.jp/medical/guidelines/`
- JDS: `https://www.jds.or.jp/modules/publication/`
- JRS: `https://www.jrs.or.jp/publication/`
- JSN: `https://jsn.or.jp/medic/guideline/`
- JSDT: `https://www.jsdt.or.jp/guideline/`
- JSMO: `https://www.jsmo.or.jp/about/guideline.html`
- JBCS: `https://jbcs.gr.jp/guideline/`
- JLCS: `https://www.haigan.gr.jp/guideline/`
- JGCA: `http://www.jgca.jp/guideline/`
- JSCCR: `https://www.jsccr.jp/guideline/`
- JAS: `https://www.j-athero.org/jp/jas_gl2022/`
- JAID: `https://www.kansensho.or.jp/modules/guidelines/`
- JSC: `http://www.chemotherapy.or.jp/guideline/`
- JPS (Pediatrics): `https://www.jpeds.or.jp/modules/guidelines/`
- JSOG: `https://www.jsog.or.jp/activity/medical_b1.html`
- JOA: `https://www.joa.or.jp/jp/guideline/`
- JNS-Surg: `http://jns.umin.ac.jp/`
- JES (endo): `https://www.j-endo.jp/modules/guideline/`
- JCR: `https://www.ryumachi-jp.com/publication/guideline/`
- JDA: `https://www.dermatol.or.jp/modules/guideline/`
- JSPN: `https://www.jspn.or.jp/modules/advocacy/`
- JPCA: `https://www.primary-care.or.jp/`
- JARM: `https://www.jarm.or.jp/document/guideline.html`
- JRS-Rad: `https://www.radiology.jp/`
- JES-Stroke: `https://www.jsts.gr.jp/guideline/`
- JSN-Neuro: `https://www.neurology-jp.org/guidelinem/`
- JES-Epi: `https://jes-jp.org/`

---

## §15 — Notes for ingestion pipeline

1. **Copyright tier (per `docs/GUIDELINE_LICENSE_TIERS.md`)** — most JP society CPGs are paywalled (igaku-shoin/Nankodo books) or require login to download PDF; **deep-link only**, never copy body text. `license_type: 'UNKNOWN'` until counsel sets per-society tier. Treat default as Tier 3 (link-only).
2. **Minds re-host** — Minds reproduces some CPGs in HTML with society permission. Where Minds carries it, prefer Minds URL (stable) + society URL as fallback.
3. **Year tracking** — JCS uses publication-year suffix (JCS 2018, 2020, …). JSGE/JDS use 改訂第N版. Capture both in `version` and `publication_year`.
4. **Living guidelines** — JBCS J-NEW-077 is web-living; mark `is_living: true` and skip `publication_year` (use `last_updated`).
5. **Korean keywords** — every entry must carry ≥3 Korean keywords for search; consolidated section-level lists above are a starting set; per-entry expansion to be done by content-curator before publish.
6. **Disambiguation pitfalls already caught**:
   - `jsh.or.jp` ≠ hypertension; that is JSH-Hep (hepatology). Hypertension = `jpnsh.jp`.
   - "JSH" guideline (高血圧治療) historical abbreviation conflicts with Japan Society of Hepatology — store as `JpnSH` in society.code to avoid collision with existing `INT_JSH01`.
   - "JCS" 循環器 ≠ "JSC" 化学療法; both kept distinct.
7. **Action-word audit (per CLAUDE.md rule 3 / F120)** — many JP titles include 治療 / 推奨 / 適正使用 (treatment / recommend / appropriate use). These are TITLES, not app-rendered content; safe. Body-text ingestion is OUT OF SCOPE — link only.
8. **Next step for content-curator**: insert these 153 entries into `content/bodies/` as JP_<society>_<n>.json shells (metadata only, no body), then queue Minds ID lookup for each (ones present in Minds get `minds_id` field).

---

_End of file. ~115 net new entries (J-NEW-001 … J-NEW-153 with some cross-refs/dupes flagged) across 32 Japanese medical societies. All DRAFT pending clinical-validator + legal-counsel review._
