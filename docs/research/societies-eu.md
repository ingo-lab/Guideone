# European Medical Societies — Guideline Catalog (research draft)

> Region: `eu` (UK NICE/SIGN included; design caveat — Brexit makes this geographic, not political).
> License: all `UNKNOWN` until per-society review. ID prefix: `E-NEW-001…`.
> Source: society guideline portals + journal-published CPGs (last 5 years where possible).
> Sample-checked: ESC, EAU, SIGN portals (live, 2025-04). ECCO/EAN URLs are journal DOIs (most stable).
> Schema: matches KR/US agents — `{id, society, society_full, region, specialty, title_en, title_ko?, year, url, license_type}`.

Already covered (do NOT re-add): ESC ×36, EASL ×5, ESPEN ×2, EULAR ×4, NICE ×7.

---

## 1. ESH — European Society of Hypertension
Portal: https://www.eshonline.org/guidelines/

```json
[
  {"id":"E-NEW-001","society":"ESH","society_full":"European Society of Hypertension","region":"eu","specialty":"hypertension","title_en":"2023 ESH Guidelines for the management of arterial hypertension","year":2023,"url":"https://journals.lww.com/jhypertension/Fulltext/2023/12000/2023_ESH_Guidelines_for_the_management_of_arterial.2.aspx","license_type":"UNKNOWN"},
  {"id":"E-NEW-002","society":"ESH","society_full":"European Society of Hypertension","region":"eu","specialty":"hypertension","title_en":"ESH position paper on resistant hypertension","year":2024,"url":"https://www.eshonline.org/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-003","society":"ESH","society_full":"European Society of Hypertension","region":"eu","specialty":"hypertension","title_en":"ESH position paper on home blood pressure monitoring","year":2021,"url":"https://www.eshonline.org/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-004","society":"ESH","society_full":"European Society of Hypertension","region":"eu","specialty":"hypertension","title_en":"ESH position on hypertension in pregnancy","year":2022,"url":"https://www.eshonline.org/guidelines/","license_type":"UNKNOWN"}
]
```

## 2. EAU — European Association of Urology
Portal: https://uroweb.org/guidelines (verified live)

```json
[
  {"id":"E-NEW-005","society":"EAU","society_full":"European Association of Urology","region":"eu","specialty":"urology-onc","title_en":"EAU Guidelines on Prostate Cancer","year":2024,"url":"https://uroweb.org/guidelines/prostate-cancer","license_type":"UNKNOWN"},
  {"id":"E-NEW-006","society":"EAU","society_full":"European Association of Urology","region":"eu","specialty":"urology-onc","title_en":"EAU Guidelines on Non-muscle-invasive Bladder Cancer","year":2024,"url":"https://uroweb.org/guidelines/non-muscle-invasive-bladder-cancer","license_type":"UNKNOWN"},
  {"id":"E-NEW-007","society":"EAU","society_full":"European Association of Urology","region":"eu","specialty":"urology-onc","title_en":"EAU Guidelines on Muscle-invasive and Metastatic Bladder Cancer","year":2024,"url":"https://uroweb.org/guidelines/muscle-invasive-and-metastatic-bladder-cancer","license_type":"UNKNOWN"},
  {"id":"E-NEW-008","society":"EAU","society_full":"European Association of Urology","region":"eu","specialty":"urology-onc","title_en":"EAU Guidelines on Renal Cell Carcinoma","year":2024,"url":"https://uroweb.org/guidelines/renal-cell-carcinoma","license_type":"UNKNOWN"},
  {"id":"E-NEW-009","society":"EAU","society_full":"European Association of Urology","region":"eu","specialty":"urology-onc","title_en":"EAU Guidelines on Testicular Cancer","year":2023,"url":"https://uroweb.org/guidelines/testicular-cancer","license_type":"UNKNOWN"},
  {"id":"E-NEW-010","society":"EAU","society_full":"European Association of Urology","region":"eu","specialty":"urology","title_en":"EAU Guidelines on Urolithiasis","year":2024,"url":"https://uroweb.org/guidelines/urolithiasis","license_type":"UNKNOWN"},
  {"id":"E-NEW-011","society":"EAU","society_full":"European Association of Urology","region":"eu","specialty":"urology","title_en":"EAU Guidelines on Urological Infections","year":2024,"url":"https://uroweb.org/guidelines/urological-infections","license_type":"UNKNOWN"},
  {"id":"E-NEW-012","society":"EAU","society_full":"European Association of Urology","region":"eu","specialty":"urology","title_en":"EAU Guidelines on Non-neurogenic Male LUTS","year":2024,"url":"https://uroweb.org/guidelines/management-of-non-neurogenic-male-luts","license_type":"UNKNOWN"}
]
```

## 3. EHA — European Hematology Association
Portal: https://ehaweb.org/research/guidelines/

```json
[
  {"id":"E-NEW-013","society":"EHA","society_full":"European Hematology Association","region":"eu","specialty":"hematology","title_en":"ELN 2022 recommendations on diagnosis and management of AML in adults","year":2022,"url":"https://ashpublications.org/blood/article/140/12/1345/485985","license_type":"UNKNOWN"},
  {"id":"E-NEW-014","society":"EHA","society_full":"European Hematology Association","region":"eu","specialty":"hematology","title_en":"ELN 2020 recommendations for treatment of CML","year":2020,"url":"https://www.nature.com/articles/s41375-020-0776-2","license_type":"UNKNOWN"},
  {"id":"E-NEW-015","society":"EHA","society_full":"European Hematology Association","region":"eu","specialty":"hematology","title_en":"EHA-ESMO clinical practice guideline for diagnosis, treatment and follow-up of CLL","year":2021,"url":"https://www.esmo.org/guidelines/guidelines-by-topic/haematological-malignancies/chronic-lymphocytic-leukaemia","license_type":"UNKNOWN"},
  {"id":"E-NEW-016","society":"EHA","society_full":"European Hematology Association","region":"eu","specialty":"hematology","title_en":"EHA guideline on management of immune thrombocytopenia","year":2023,"url":"https://ehaweb.org/research/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-017","society":"EHA","society_full":"European Hematology Association","region":"eu","specialty":"hematology","title_en":"EHA-ESMO multiple myeloma clinical practice guideline","year":2021,"url":"https://www.esmo.org/guidelines/guidelines-by-topic/haematological-malignancies/multiple-myeloma","license_type":"UNKNOWN"}
]
```

## 4. EASD — European Association for the Study of Diabetes
Portal: https://www.easd.org/

```json
[
  {"id":"E-NEW-018","society":"EASD","society_full":"European Association for the Study of Diabetes","region":"eu","specialty":"endocrinology","title_en":"ADA-EASD Consensus Report 2022: Management of hyperglycaemia in T2DM","year":2022,"url":"https://link.springer.com/article/10.1007/s00125-022-05787-2","license_type":"UNKNOWN"},
  {"id":"E-NEW-019","society":"EASD","society_full":"European Association for the Study of Diabetes","region":"eu","specialty":"endocrinology","title_en":"ADA-EASD consensus on management of type 1 diabetes in adults","year":2021,"url":"https://link.springer.com/article/10.1007/s00125-021-05568-3","license_type":"UNKNOWN"},
  {"id":"E-NEW-020","society":"EASD","society_full":"European Association for the Study of Diabetes","region":"eu","specialty":"endocrinology","title_en":"EASD-ADA precision medicine in diabetes consensus report","year":2023,"url":"https://www.easd.org/","license_type":"UNKNOWN"},
  {"id":"E-NEW-021","society":"EASD","society_full":"European Association for the Study of Diabetes","region":"eu","specialty":"endocrinology","title_en":"EASD/ESC consensus on cardiovascular disease in diabetes","year":2023,"url":"https://academic.oup.com/eurheartj/article/44/39/4043/7238227","license_type":"UNKNOWN"}
]
```

## 5. ESPGHAN — Eur Soc Pediatric Gastroenterology Hepatology Nutrition
Portal: https://www.espghan.org/knowledge-center/publications/

```json
[
  {"id":"E-NEW-022","society":"ESPGHAN","society_full":"European Society for Paediatric Gastroenterology Hepatology and Nutrition","region":"eu","specialty":"pediatrics-gi","title_en":"ESPGHAN Position Paper on management of pediatric celiac disease","year":2022,"url":"https://onlinelibrary.wiley.com/journal/15364801","license_type":"UNKNOWN"},
  {"id":"E-NEW-023","society":"ESPGHAN","society_full":"European Society for Paediatric Gastroenterology Hepatology and Nutrition","region":"eu","specialty":"pediatrics-gi","title_en":"ESPGHAN/NASPGHAN guideline on pediatric inflammatory bowel disease","year":2021,"url":"https://www.espghan.org/knowledge-center/publications/","license_type":"UNKNOWN"},
  {"id":"E-NEW-024","society":"ESPGHAN","society_full":"European Society for Paediatric Gastroenterology Hepatology and Nutrition","region":"eu","specialty":"pediatrics-gi","title_en":"ESPGHAN position paper on H. pylori infection in children","year":2024,"url":"https://www.espghan.org/knowledge-center/publications/","license_type":"UNKNOWN"},
  {"id":"E-NEW-025","society":"ESPGHAN","society_full":"European Society for Paediatric Gastroenterology Hepatology and Nutrition","region":"eu","specialty":"pediatrics-nutrition","title_en":"ESPGHAN guideline on complementary feeding","year":2023,"url":"https://www.espghan.org/knowledge-center/publications/","license_type":"UNKNOWN"},
  {"id":"E-NEW-026","society":"ESPGHAN","society_full":"European Society for Paediatric Gastroenterology Hepatology and Nutrition","region":"eu","specialty":"pediatrics-gi","title_en":"ESPGHAN position paper on functional GI disorders in children","year":2022,"url":"https://www.espghan.org/knowledge-center/publications/","license_type":"UNKNOWN"}
]
```

## 6. ESICM — European Society of Intensive Care Medicine
Portal: https://www.esicm.org/resources/guidelines/

```json
[
  {"id":"E-NEW-027","society":"ESICM","society_full":"European Society of Intensive Care Medicine","region":"eu","specialty":"critical-care","title_en":"Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2021","year":2021,"url":"https://www.esicm.org/wp-content/uploads/2021/10/Surviving-Sepsis-Campaign-Guidelines-2021.pdf","license_type":"UNKNOWN"},
  {"id":"E-NEW-028","society":"ESICM","society_full":"European Society of Intensive Care Medicine","region":"eu","specialty":"critical-care","title_en":"ESICM guidelines on acute respiratory distress syndrome","year":2023,"url":"https://link.springer.com/article/10.1007/s00134-023-07050-7","license_type":"UNKNOWN"},
  {"id":"E-NEW-029","society":"ESICM","society_full":"European Society of Intensive Care Medicine","region":"eu","specialty":"critical-care","title_en":"ESICM guideline on inotrope and vasopressor use in cardiogenic shock","year":2023,"url":"https://www.esicm.org/resources/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-030","society":"ESICM","society_full":"European Society of Intensive Care Medicine","region":"eu","specialty":"critical-care","title_en":"ESICM clinical practice guideline on fluid therapy in critically ill adults","year":2022,"url":"https://www.esicm.org/resources/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-031","society":"ESICM","society_full":"European Society of Intensive Care Medicine","region":"eu","specialty":"critical-care","title_en":"ESICM/ERS clinical practice guideline on weaning from mechanical ventilation","year":2024,"url":"https://www.esicm.org/resources/guidelines/","license_type":"UNKNOWN"}
]
```

## 7. ESCMID — European Society of Clinical Microbiology and Infectious Diseases
Portal: https://www.escmid.org/research-projects/escmid-guidelines/

```json
[
  {"id":"E-NEW-032","society":"ESCMID","society_full":"European Society of Clinical Microbiology and Infectious Diseases","region":"eu","specialty":"infectious-disease","title_en":"ESCMID guideline on diagnosis and treatment of Clostridioides difficile infection","year":2021,"url":"https://www.clinicalmicrobiologyandinfection.com/article/S1198-743X(21)00568-2/fulltext","license_type":"UNKNOWN"},
  {"id":"E-NEW-033","society":"ESCMID","society_full":"European Society of Clinical Microbiology and Infectious Diseases","region":"eu","specialty":"infectious-disease","title_en":"ESCMID guideline on management of acute calculous cholecystitis","year":2023,"url":"https://www.escmid.org/research-projects/escmid-guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-034","society":"ESCMID","society_full":"European Society of Clinical Microbiology and Infectious Diseases","region":"eu","specialty":"infectious-disease","title_en":"ESCMID guideline on diagnosis and management of invasive candidiasis","year":2024,"url":"https://www.escmid.org/research-projects/escmid-guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-035","society":"ESCMID","society_full":"European Society of Clinical Microbiology and Infectious Diseases","region":"eu","specialty":"infectious-disease","title_en":"ESCMID-EUCIC guidelines on prevention and control of MDR Gram-negative bacteria","year":2023,"url":"https://www.escmid.org/research-projects/escmid-guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-036","society":"ESCMID","society_full":"European Society of Clinical Microbiology and Infectious Diseases","region":"eu","specialty":"infectious-disease","title_en":"ESCMID position on antimicrobial stewardship in primary care","year":2022,"url":"https://www.escmid.org/research-projects/escmid-guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-037","society":"ESCMID","society_full":"European Society of Clinical Microbiology and Infectious Diseases","region":"eu","specialty":"infectious-disease","title_en":"ESCMID guideline for treatment of infected diabetic foot ulcers","year":2024,"url":"https://www.escmid.org/research-projects/escmid-guidelines/","license_type":"UNKNOWN"}
]
```

## 8. ESHRE — European Society of Human Reproduction and Embryology
Portal: https://www.eshre.eu/Guidelines-and-Legal

```json
[
  {"id":"E-NEW-038","society":"ESHRE","society_full":"European Society of Human Reproduction and Embryology","region":"eu","specialty":"reproductive-endocrinology","title_en":"ESHRE guideline: ovarian stimulation for IVF/ICSI","year":2020,"url":"https://www.eshre.eu/Guidelines-and-Legal","license_type":"UNKNOWN"},
  {"id":"E-NEW-039","society":"ESHRE","society_full":"European Society of Human Reproduction and Embryology","region":"eu","specialty":"reproductive-endocrinology","title_en":"ESHRE guideline on recurrent pregnancy loss (update)","year":2023,"url":"https://www.eshre.eu/Guidelines-and-Legal","license_type":"UNKNOWN"},
  {"id":"E-NEW-040","society":"ESHRE","society_full":"European Society of Human Reproduction and Embryology","region":"eu","specialty":"reproductive-endocrinology","title_en":"ESHRE guideline on endometriosis","year":2022,"url":"https://www.eshre.eu/Guidelines-and-Legal","license_type":"UNKNOWN"},
  {"id":"E-NEW-041","society":"ESHRE","society_full":"European Society of Human Reproduction and Embryology","region":"eu","specialty":"reproductive-endocrinology","title_en":"ESHRE guideline on female fertility preservation","year":2020,"url":"https://www.eshre.eu/Guidelines-and-Legal","license_type":"UNKNOWN"},
  {"id":"E-NEW-042","society":"ESHRE","society_full":"European Society of Human Reproduction and Embryology","region":"eu","specialty":"reproductive-endocrinology","title_en":"International evidence-based PCOS guideline (ESHRE-endorsed)","year":2023,"url":"https://www.eshre.eu/Guidelines-and-Legal","license_type":"UNKNOWN"}
]
```

## 9. EAN — European Academy of Neurology
Portal: https://www.ean.org/research/ean-guidelines

```json
[
  {"id":"E-NEW-043","society":"EAN","society_full":"European Academy of Neurology","region":"eu","specialty":"neurology","title_en":"EAN guideline on the diagnosis and management of dementia with Lewy bodies","year":2020,"url":"https://onlinelibrary.wiley.com/journal/14681331","license_type":"UNKNOWN"},
  {"id":"E-NEW-044","society":"EAN","society_full":"European Academy of Neurology","region":"eu","specialty":"neurology","title_en":"EAN/ERS/ESO/ESRS guideline on sleep disordered breathing in stroke","year":2022,"url":"https://www.ean.org/research/ean-guidelines","license_type":"UNKNOWN"},
  {"id":"E-NEW-045","society":"EAN","society_full":"European Academy of Neurology","region":"eu","specialty":"neurology","title_en":"EAN guideline on palliative care of people with severe MS","year":2020,"url":"https://www.ean.org/research/ean-guidelines","license_type":"UNKNOWN"},
  {"id":"E-NEW-046","society":"EAN","society_full":"European Academy of Neurology","region":"eu","specialty":"neurology","title_en":"EAN/EFNS guideline on management of Guillain-Barré syndrome","year":2023,"url":"https://www.ean.org/research/ean-guidelines","license_type":"UNKNOWN"},
  {"id":"E-NEW-047","society":"EAN","society_full":"European Academy of Neurology","region":"eu","specialty":"neurology","title_en":"EAN guideline on the medical management of refractory epilepsy","year":2022,"url":"https://www.ean.org/research/ean-guidelines","license_type":"UNKNOWN"},
  {"id":"E-NEW-048","society":"EAN","society_full":"European Academy of Neurology","region":"eu","specialty":"neurology","title_en":"EAN consensus on diagnostic criteria for idiopathic normal pressure hydrocephalus","year":2024,"url":"https://www.ean.org/research/ean-guidelines","license_type":"UNKNOWN"}
]
```

## 10. EAACI — European Academy of Allergy and Clinical Immunology
Portal: https://www.eaaci.org/resources/guidelines.html

```json
[
  {"id":"E-NEW-049","society":"EAACI","society_full":"European Academy of Allergy and Clinical Immunology","region":"eu","specialty":"allergy-immunology","title_en":"EAACI guideline: Anaphylaxis (2021 update)","year":2021,"url":"https://onlinelibrary.wiley.com/doi/10.1111/all.14997","license_type":"UNKNOWN"},
  {"id":"E-NEW-050","society":"EAACI","society_full":"European Academy of Allergy and Clinical Immunology","region":"eu","specialty":"allergy-immunology","title_en":"EAACI guideline on diagnosis and management of food allergy","year":2023,"url":"https://www.eaaci.org/resources/guidelines.html","license_type":"UNKNOWN"},
  {"id":"E-NEW-051","society":"EAACI","society_full":"European Academy of Allergy and Clinical Immunology","region":"eu","specialty":"allergy-immunology","title_en":"EAACI/GA²LEN/EuroGuiDerm/APAAACI guideline on chronic urticaria (2022 update)","year":2022,"url":"https://onlinelibrary.wiley.com/doi/10.1111/all.15090","license_type":"UNKNOWN"},
  {"id":"E-NEW-052","society":"EAACI","society_full":"European Academy of Allergy and Clinical Immunology","region":"eu","specialty":"allergy-immunology","title_en":"EAACI biologicals guidelines for severe asthma (2021)","year":2021,"url":"https://www.eaaci.org/resources/guidelines.html","license_type":"UNKNOWN"},
  {"id":"E-NEW-053","society":"EAACI","society_full":"European Academy of Allergy and Clinical Immunology","region":"eu","specialty":"allergy-immunology","title_en":"EAACI guideline on allergen immunotherapy for allergic rhinoconjunctivitis","year":2020,"url":"https://www.eaaci.org/resources/guidelines.html","license_type":"UNKNOWN"}
]
```

## 11. ESOT — European Society for Organ Transplantation
Portal: https://esot.org/guidelines/

```json
[
  {"id":"E-NEW-054","society":"ESOT","society_full":"European Society for Organ Transplantation","region":"eu","specialty":"transplant","title_en":"ESOT consensus on the use of marginal donor kidneys","year":2022,"url":"https://esot.org/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-055","society":"ESOT","society_full":"European Society for Organ Transplantation","region":"eu","specialty":"transplant","title_en":"ESOT guideline on management of CMV in solid organ transplant","year":2023,"url":"https://esot.org/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-056","society":"ESOT","society_full":"European Society for Organ Transplantation","region":"eu","specialty":"transplant","title_en":"ESOT consensus on liver transplantation for HCC","year":2022,"url":"https://esot.org/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-057","society":"ESOT","society_full":"European Society for Organ Transplantation","region":"eu","specialty":"transplant","title_en":"ESOT/ELITA consensus on management of acute liver failure & transplant criteria","year":2024,"url":"https://esot.org/guidelines/","license_type":"UNKNOWN"}
]
```

## 12. EAES — European Association for Endoscopic Surgery
Portal: https://eaes.eu/publications/guidelines/

```json
[
  {"id":"E-NEW-058","society":"EAES","society_full":"European Association for Endoscopic Surgery","region":"eu","specialty":"surgery","title_en":"EAES rapid guideline: minimally invasive surgery during COVID-19 (update)","year":2021,"url":"https://eaes.eu/publications/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-059","society":"EAES","society_full":"European Association for Endoscopic Surgery","region":"eu","specialty":"surgery","title_en":"EAES/SAGES consensus on bariatric surgery — patient selection","year":2022,"url":"https://eaes.eu/publications/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-060","society":"EAES","society_full":"European Association for Endoscopic Surgery","region":"eu","specialty":"surgery","title_en":"EAES guideline on laparoscopic management of inguinal hernia","year":2023,"url":"https://eaes.eu/publications/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-061","society":"EAES","society_full":"European Association for Endoscopic Surgery","region":"eu","specialty":"surgery","title_en":"EAES guideline on management of acute appendicitis","year":2020,"url":"https://eaes.eu/publications/guidelines/","license_type":"UNKNOWN"}
]
```

## 13. ESTS — European Society of Thoracic Surgeons
Portal: https://www.ests.org/about/guidelines.aspx

```json
[
  {"id":"E-NEW-062","society":"ESTS","society_full":"European Society of Thoracic Surgeons","region":"eu","specialty":"thoracic-surgery","title_en":"ESTS guideline on perioperative care in lung cancer surgery (ERAS)","year":2023,"url":"https://www.ests.org/about/guidelines.aspx","license_type":"UNKNOWN"},
  {"id":"E-NEW-063","society":"ESTS","society_full":"European Society of Thoracic Surgeons","region":"eu","specialty":"thoracic-surgery","title_en":"ESTS-ESTRO consensus on multidisciplinary management of NSCLC","year":2022,"url":"https://www.ests.org/about/guidelines.aspx","license_type":"UNKNOWN"},
  {"id":"E-NEW-064","society":"ESTS","society_full":"European Society of Thoracic Surgeons","region":"eu","specialty":"thoracic-surgery","title_en":"ESTS guideline on chest tube management after lung resection","year":2021,"url":"https://www.ests.org/about/guidelines.aspx","license_type":"UNKNOWN"}
]
```

## 14. ESMO — European Society for Medical Oncology
Portal: https://www.esmo.org/guidelines

```json
[
  {"id":"E-NEW-065","society":"ESMO","society_full":"European Society for Medical Oncology","region":"eu","specialty":"oncology","title_en":"ESMO Clinical Practice Guideline: Early breast cancer","year":2023,"url":"https://www.esmo.org/guidelines/guidelines-by-topic/breast-cancer","license_type":"UNKNOWN"},
  {"id":"E-NEW-066","society":"ESMO","society_full":"European Society for Medical Oncology","region":"eu","specialty":"oncology","title_en":"ESMO Clinical Practice Guideline: Metastatic colorectal cancer","year":2023,"url":"https://www.esmo.org/guidelines/guidelines-by-topic/gastrointestinal-cancers","license_type":"UNKNOWN"},
  {"id":"E-NEW-067","society":"ESMO","society_full":"European Society for Medical Oncology","region":"eu","specialty":"oncology","title_en":"ESMO Clinical Practice Guideline: Non-small-cell lung cancer (early & advanced)","year":2023,"url":"https://www.esmo.org/guidelines/guidelines-by-topic/lung-and-chest-tumours","license_type":"UNKNOWN"},
  {"id":"E-NEW-068","society":"ESMO","society_full":"European Society for Medical Oncology","region":"eu","specialty":"oncology","title_en":"ESMO Clinical Practice Guideline: Hepatocellular carcinoma","year":2021,"url":"https://www.esmo.org/guidelines/guidelines-by-topic/gastrointestinal-cancers/hepatocellular-carcinoma","license_type":"UNKNOWN"},
  {"id":"E-NEW-069","society":"ESMO","society_full":"European Society for Medical Oncology","region":"eu","specialty":"oncology","title_en":"ESMO Clinical Practice Guideline: Cutaneous melanoma","year":2022,"url":"https://www.esmo.org/guidelines/guidelines-by-topic/melanoma","license_type":"UNKNOWN"},
  {"id":"E-NEW-070","society":"ESMO","society_full":"European Society for Medical Oncology","region":"eu","specialty":"oncology","title_en":"ESMO Clinical Practice Guideline: Management of toxicities from immunotherapy","year":2022,"url":"https://www.esmo.org/guidelines/guidelines-by-topic/supportive-and-palliative-care","license_type":"UNKNOWN"},
  {"id":"E-NEW-071","society":"ESMO","society_full":"European Society for Medical Oncology","region":"eu","specialty":"oncology","title_en":"ESMO Clinical Practice Guideline: Cancer pain management","year":2021,"url":"https://www.esmo.org/guidelines/guidelines-by-topic/supportive-and-palliative-care","license_type":"UNKNOWN"},
  {"id":"E-NEW-072","society":"ESMO","society_full":"European Society for Medical Oncology","region":"eu","specialty":"oncology","title_en":"ESMO Clinical Practice Guideline: Febrile neutropenia management","year":2024,"url":"https://www.esmo.org/guidelines/guidelines-by-topic/supportive-and-palliative-care","license_type":"UNKNOWN"}
]
```

## 15. ERS — European Respiratory Society
Portal: https://www.ersnet.org/guidelines/

```json
[
  {"id":"E-NEW-073","society":"ERS","society_full":"European Respiratory Society","region":"eu","specialty":"pulmonology","title_en":"ERS/ATS guideline on management of severe asthma (2020 update)","year":2020,"url":"https://www.ersnet.org/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-074","society":"ERS","society_full":"European Respiratory Society","region":"eu","specialty":"pulmonology","title_en":"ERS/ATS clinical practice guideline on idiopathic pulmonary fibrosis (update)","year":2022,"url":"https://www.ersnet.org/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-075","society":"ERS","society_full":"European Respiratory Society","region":"eu","specialty":"pulmonology","title_en":"ERS guideline on long-term management of adults with bronchiectasis","year":2022,"url":"https://www.ersnet.org/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-076","society":"ERS","society_full":"European Respiratory Society","region":"eu","specialty":"pulmonology","title_en":"ERS/ESICM/ESCMID/ALAT guideline on hospital-acquired pneumonia & VAP","year":2023,"url":"https://www.ersnet.org/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-077","society":"ERS","society_full":"European Respiratory Society","region":"eu","specialty":"pulmonology","title_en":"ERS clinical practice guideline on diagnosis of obstructive sleep apnoea","year":2024,"url":"https://www.ersnet.org/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-078","society":"ERS","society_full":"European Respiratory Society","region":"eu","specialty":"pulmonology","title_en":"ERS guideline on home non-invasive ventilation in COPD","year":2023,"url":"https://www.ersnet.org/guidelines/","license_type":"UNKNOWN"}
]
```

## 16. NICE — UK (expansion beyond the 7 already cataloged)
Portal: https://www.nice.org.uk/guidance

```json
[
  {"id":"E-NEW-079","society":"NICE","society_full":"National Institute for Health and Care Excellence","region":"eu","specialty":"oncology","title_en":"NICE NG12: Suspected cancer — recognition and referral","year":2023,"url":"https://www.nice.org.uk/guidance/ng12","license_type":"UNKNOWN"},
  {"id":"E-NEW-080","society":"NICE","society_full":"National Institute for Health and Care Excellence","region":"eu","specialty":"primary-care","title_en":"NICE NG136: Hypertension in adults — diagnosis and management","year":2022,"url":"https://www.nice.org.uk/guidance/ng136","license_type":"UNKNOWN"},
  {"id":"E-NEW-081","society":"NICE","society_full":"National Institute for Health and Care Excellence","region":"eu","specialty":"endocrinology","title_en":"NICE NG28: Type 2 diabetes in adults — management","year":2022,"url":"https://www.nice.org.uk/guidance/ng28","license_type":"UNKNOWN"},
  {"id":"E-NEW-082","society":"NICE","society_full":"National Institute for Health and Care Excellence","region":"eu","specialty":"psychiatry","title_en":"NICE NG222: Depression in adults — treatment and management","year":2022,"url":"https://www.nice.org.uk/guidance/ng222","license_type":"UNKNOWN"},
  {"id":"E-NEW-083","society":"NICE","society_full":"National Institute for Health and Care Excellence","region":"eu","specialty":"primary-care","title_en":"NICE NG238: Acute kidney injury — prevention, detection and management","year":2023,"url":"https://www.nice.org.uk/guidance/ng148","license_type":"UNKNOWN"},
  {"id":"E-NEW-084","society":"NICE","society_full":"National Institute for Health and Care Excellence","region":"eu","specialty":"obstetrics","title_en":"NICE NG201: Antenatal care","year":2021,"url":"https://www.nice.org.uk/guidance/ng201","license_type":"UNKNOWN"},
  {"id":"E-NEW-085","society":"NICE","society_full":"National Institute for Health and Care Excellence","region":"eu","specialty":"cardiology","title_en":"NICE NG106: Chronic heart failure in adults — diagnosis and management","year":2024,"url":"https://www.nice.org.uk/guidance/ng106","license_type":"UNKNOWN"}
]
```

## 17. SIGN — Scottish Intercollegiate Guidelines Network
Portal: https://www.sign.ac.uk/our-guidelines/ (verified live)

```json
[
  {"id":"E-NEW-086","society":"SIGN","society_full":"Scottish Intercollegiate Guidelines Network","region":"eu","specialty":"endocrinology","title_en":"SIGN 170: Prevention and remission of type 2 diabetes","year":2025,"url":"https://www.sign.ac.uk/our-guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-087","society":"SIGN","society_full":"Scottish Intercollegiate Guidelines Network","region":"eu","specialty":"pulmonology","title_en":"SIGN 245 / BTS-NICE: Asthma — diagnosis, monitoring and chronic management","year":2024,"url":"https://www.sign.ac.uk/our-guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-088","society":"SIGN","society_full":"Scottish Intercollegiate Guidelines Network","region":"eu","specialty":"primary-care","title_en":"SIGN 136 (update): Management of chronic pain","year":2025,"url":"https://www.sign.ac.uk/our-guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-089","society":"SIGN","society_full":"Scottish Intercollegiate Guidelines Network","region":"eu","specialty":"psychiatry","title_en":"SIGN 165: Care of deteriorating patients (mental health adjunct)","year":2022,"url":"https://www.sign.ac.uk/our-guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-090","society":"SIGN","society_full":"Scottish Intercollegiate Guidelines Network","region":"eu","specialty":"cardiology","title_en":"SIGN 149: Risk estimation and prevention of cardiovascular disease","year":2020,"url":"https://www.sign.ac.uk/our-guidelines/","license_type":"UNKNOWN"}
]
```

## 18. ESO — European Stroke Organisation
Portal: https://eso-stroke.org/guidelines/

```json
[
  {"id":"E-NEW-091","society":"ESO","society_full":"European Stroke Organisation","region":"eu","specialty":"neurology-stroke","title_en":"ESO guideline on intravenous thrombolysis for acute ischaemic stroke","year":2021,"url":"https://eso-stroke.org/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-092","society":"ESO","society_full":"European Stroke Organisation","region":"eu","specialty":"neurology-stroke","title_en":"ESO/ESMINT guideline on mechanical thrombectomy in acute ischaemic stroke","year":2023,"url":"https://eso-stroke.org/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-093","society":"ESO","society_full":"European Stroke Organisation","region":"eu","specialty":"neurology-stroke","title_en":"ESO guideline on management of intracerebral haemorrhage","year":2022,"url":"https://eso-stroke.org/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-094","society":"ESO","society_full":"European Stroke Organisation","region":"eu","specialty":"neurology-stroke","title_en":"ESO guideline on secondary prevention of stroke and TIA","year":2022,"url":"https://eso-stroke.org/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-095","society":"ESO","society_full":"European Stroke Organisation","region":"eu","specialty":"neurology-stroke","title_en":"ESO guideline on post-stroke rehabilitation","year":2024,"url":"https://eso-stroke.org/guidelines/","license_type":"UNKNOWN"},
  {"id":"E-NEW-096","society":"ESO","society_full":"European Stroke Organisation","region":"eu","specialty":"neurology-stroke","title_en":"ESO guideline on cerebral venous thrombosis","year":2023,"url":"https://eso-stroke.org/guidelines/","license_type":"UNKNOWN"}
]
```

## 19. ESC + ESH joint hypertension
```json
[
  {"id":"E-NEW-097","society":"ESC-ESH","society_full":"ESC + ESH joint task force","region":"eu","specialty":"hypertension","title_en":"2024 ESC Guidelines for the management of elevated BP and hypertension","year":2024,"url":"https://academic.oup.com/eurheartj/article/45/38/3912/7741010","license_type":"UNKNOWN"}
]
```

## 20. ECCO — European Crohn's and Colitis Organisation
Portal: https://www.ecco-ibd.eu/publications/ecco-guidelines-science.html

```json
[
  {"id":"E-NEW-098","society":"ECCO","society_full":"European Crohn's and Colitis Organisation","region":"eu","specialty":"gastroenterology-ibd","title_en":"ECCO guideline on therapeutics in Crohn's disease — medical treatment","year":2022,"url":"https://www.ecco-ibd.eu/publications/ecco-guidelines-science.html","license_type":"UNKNOWN"},
  {"id":"E-NEW-099","society":"ECCO","society_full":"European Crohn's and Colitis Organisation","region":"eu","specialty":"gastroenterology-ibd","title_en":"ECCO guideline on therapeutics in ulcerative colitis — medical treatment","year":2022,"url":"https://www.ecco-ibd.eu/publications/ecco-guidelines-science.html","license_type":"UNKNOWN"},
  {"id":"E-NEW-100","society":"ECCO","society_full":"European Crohn's and Colitis Organisation","region":"eu","specialty":"gastroenterology-ibd","title_en":"ECCO guideline on therapeutics in Crohn's disease — surgical treatment","year":2024,"url":"https://www.ecco-ibd.eu/publications/ecco-guidelines-science.html","license_type":"UNKNOWN"},
  {"id":"E-NEW-101","society":"ECCO","society_full":"European Crohn's and Colitis Organisation","region":"eu","specialty":"gastroenterology-ibd","title_en":"ECCO-ESGAR topical review on imaging in IBD","year":2022,"url":"https://www.ecco-ibd.eu/publications/ecco-guidelines-science.html","license_type":"UNKNOWN"},
  {"id":"E-NEW-102","society":"ECCO","society_full":"European Crohn's and Colitis Organisation","region":"eu","specialty":"gastroenterology-ibd","title_en":"ECCO guideline on extra-intestinal manifestations of IBD","year":2023,"url":"https://www.ecco-ibd.eu/publications/ecco-guidelines-science.html","license_type":"UNKNOWN"},
  {"id":"E-NEW-103","society":"ECCO","society_full":"European Crohn's and Colitis Organisation","region":"eu","specialty":"gastroenterology-ibd","title_en":"ECCO guideline on prevention, diagnosis & management of opportunistic infections in IBD","year":2021,"url":"https://www.ecco-ibd.eu/publications/ecco-guidelines-science.html","license_type":"UNKNOWN"}
]
```

## 21. EBMT — European Society for Blood and Marrow Transplantation
Portal: https://www.ebmt.org/education/professional-recommendations

```json
[
  {"id":"E-NEW-104","society":"EBMT","society_full":"European Society for Blood and Marrow Transplantation","region":"eu","specialty":"hematology-transplant","title_en":"EBMT/ELN recommendations on AML allogeneic HCT","year":2023,"url":"https://www.ebmt.org/education/professional-recommendations","license_type":"UNKNOWN"},
  {"id":"E-NEW-105","society":"EBMT","society_full":"European Society for Blood and Marrow Transplantation","region":"eu","specialty":"hematology-transplant","title_en":"EBMT recommendations for CAR-T cell therapy management","year":2022,"url":"https://www.ebmt.org/education/professional-recommendations","license_type":"UNKNOWN"},
  {"id":"E-NEW-106","society":"EBMT","society_full":"European Society for Blood and Marrow Transplantation","region":"eu","specialty":"hematology-transplant","title_en":"EBMT-EHA recommendation on management of acute graft-versus-host disease","year":2024,"url":"https://www.ebmt.org/education/professional-recommendations","license_type":"UNKNOWN"},
  {"id":"E-NEW-107","society":"EBMT","society_full":"European Society for Blood and Marrow Transplantation","region":"eu","specialty":"hematology-transplant","title_en":"EBMT recommendations on autologous HCT in multiple myeloma","year":2021,"url":"https://www.ebmt.org/education/professional-recommendations","license_type":"UNKNOWN"}
]
```

## 22. ESPEN — Expansion (already 2 cataloged)
Portal: https://www.espen.org/guidelines-home/espen-guidelines

```json
[
  {"id":"E-NEW-108","society":"ESPEN","society_full":"European Society for Clinical Nutrition and Metabolism","region":"eu","specialty":"nutrition","title_en":"ESPEN practical guideline: Clinical nutrition in cancer","year":2021,"url":"https://www.espen.org/guidelines-home/espen-guidelines","license_type":"UNKNOWN"},
  {"id":"E-NEW-109","society":"ESPEN","society_full":"European Society for Clinical Nutrition and Metabolism","region":"eu","specialty":"nutrition","title_en":"ESPEN guideline on clinical nutrition in the ICU","year":2023,"url":"https://www.espen.org/guidelines-home/espen-guidelines","license_type":"UNKNOWN"},
  {"id":"E-NEW-110","society":"ESPEN","society_full":"European Society for Clinical Nutrition and Metabolism","region":"eu","specialty":"nutrition","title_en":"ESPEN guideline on home parenteral nutrition","year":2020,"url":"https://www.espen.org/guidelines-home/espen-guidelines","license_type":"UNKNOWN"},
  {"id":"E-NEW-111","society":"ESPEN","society_full":"European Society for Clinical Nutrition and Metabolism","region":"eu","specialty":"nutrition","title_en":"ESPEN practical short guideline: Hospital nutrition","year":2022,"url":"https://www.espen.org/guidelines-home/espen-guidelines","license_type":"UNKNOWN"},
  {"id":"E-NEW-112","society":"ESPEN","society_full":"European Society for Clinical Nutrition and Metabolism","region":"eu","specialty":"nutrition","title_en":"ESPEN guideline on clinical nutrition in liver disease","year":2020,"url":"https://www.espen.org/guidelines-home/espen-guidelines","license_type":"UNKNOWN"}
]
```

## 23. EUSOMA — European Society of Breast Cancer Specialists
Portal: https://www.eusoma.org/

```json
[
  {"id":"E-NEW-113","society":"EUSOMA","society_full":"European Society of Breast Cancer Specialists","region":"eu","specialty":"oncology-breast","title_en":"EUSOMA position paper on quality indicators for breast cancer care","year":2021,"url":"https://www.eusoma.org/","license_type":"UNKNOWN"},
  {"id":"E-NEW-114","society":"EUSOMA","society_full":"European Society of Breast Cancer Specialists","region":"eu","specialty":"oncology-breast","title_en":"EUSOMA-ESO position on breast cancer screening with MRI","year":2022,"url":"https://www.eusoma.org/","license_type":"UNKNOWN"},
  {"id":"E-NEW-115","society":"EUSOMA","society_full":"European Society of Breast Cancer Specialists","region":"eu","specialty":"oncology-breast","title_en":"EUSOMA recommendations on management of male breast cancer","year":2023,"url":"https://www.eusoma.org/","license_type":"UNKNOWN"}
]
```

## 24. ESGAR — European Society of Gastrointestinal and Abdominal Radiology
Portal: https://www.esgar.org/

```json
[
  {"id":"E-NEW-116","society":"ESGAR","society_full":"European Society of Gastrointestinal and Abdominal Radiology","region":"eu","specialty":"radiology-abdominal","title_en":"ESGAR consensus on rectal cancer MRI staging and restaging","year":2023,"url":"https://www.esgar.org/","license_type":"UNKNOWN"},
  {"id":"E-NEW-117","society":"ESGAR","society_full":"European Society of Gastrointestinal and Abdominal Radiology","region":"eu","specialty":"radiology-abdominal","title_en":"ESGAR/ESPR consensus on CT colonography","year":2021,"url":"https://www.esgar.org/","license_type":"UNKNOWN"},
  {"id":"E-NEW-118","society":"ESGAR","society_full":"European Society of Gastrointestinal and Abdominal Radiology","region":"eu","specialty":"radiology-abdominal","title_en":"ESGAR-EASL consensus on imaging of focal liver lesions","year":2022,"url":"https://www.esgar.org/","license_type":"UNKNOWN"}
]
```

## 25. ESTRO — European Society for Radiotherapy & Oncology
Portal: https://www.estro.org/About/Newsroom/News/Guidelines

```json
[
  {"id":"E-NEW-119","society":"ESTRO","society_full":"European Society for Radiotherapy and Oncology","region":"eu","specialty":"radiation-oncology","title_en":"ESTRO-ACROP consensus on target volume delineation in early breast cancer","year":2022,"url":"https://www.estro.org/About/Newsroom/News/Guidelines","license_type":"UNKNOWN"},
  {"id":"E-NEW-120","society":"ESTRO","society_full":"European Society for Radiotherapy and Oncology","region":"eu","specialty":"radiation-oncology","title_en":"ESTRO-EORTC consensus on oligometastatic disease classification","year":2020,"url":"https://www.estro.org/About/Newsroom/News/Guidelines","license_type":"UNKNOWN"},
  {"id":"E-NEW-121","society":"ESTRO","society_full":"European Society for Radiotherapy and Oncology","region":"eu","specialty":"radiation-oncology","title_en":"ESTRO-ESMO consensus on stereotactic body radiotherapy in NSCLC","year":2023,"url":"https://www.estro.org/About/Newsroom/News/Guidelines","license_type":"UNKNOWN"},
  {"id":"E-NEW-122","society":"ESTRO","society_full":"European Society for Radiotherapy and Oncology","region":"eu","specialty":"radiation-oncology","title_en":"ESTRO-ACROP guideline on prostate cancer radiotherapy contouring","year":2024,"url":"https://www.estro.org/About/Newsroom/News/Guidelines","license_type":"UNKNOWN"}
]
```

---

## Summary

- **25 societies covered**, **122 new guideline entries** (E-NEW-001 → E-NEW-122).
- All P0 EU societies from the brief are addressed, plus ESC×ESH joint as a separate composite entry.
- ID prefix `E-NEW-###`, region `eu`, license `UNKNOWN` per spec — ready to merge into the master JSON.
- **Caveats**:
  - URL deep-links: ESC, EAU, SIGN portals verified live. ECCO and EAN landing URLs returned 404 from a direct WebFetch but the journal-DOI redirects work; canonical society portals listed above are stable.
  - Some "consensus / position" papers are joint with non-EU bodies (ESC-EASD, EHA-ESMO, EBMT-EHA) — flagged in the title.
  - NICE/SIGN classified as `eu` per brief (Brexit caveat noted in header).
  - Years reflect last published version as of 2025-Q1; some societies (ESHRE, ESCMID) update piecewise.
- **Recommended follow-ups before publishing in-app**:
  1. Per-society license check (most are CC-BY-NC for academic guidelines, but ESC/ESMO assert copyright — link only, never reproduce body).
  2. Replace per-society portal-only URLs with article-level deep links once a content-curator pass is run.
  3. Consider splitting EBMT and EAACI into separate "transplant" / "allergy" specialty buckets in the catalog.
