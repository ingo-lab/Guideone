# Community + Hospital Adaptations — Gap Research

> **2026-08-12 · Research track** · Sources: `LEGAL.md`, `ROADMAP_ADDUP.md` (F-AU-16/17), `PUBLISH_PLAN.md` §6, `HOSPITAL_MODES.md` (§1–2, tip cards), `KR_APP_PATTERNS.md` §3, `communityCategories.ts`, `hospitalProtocols.ts` types

---

## Gap vs shipped

**Shipped (mostly Phase 0 / device-local)**  
Community categories `note|board|case|quiz|career|anonymous`; tip→community bridge shipped. Hospital: HM01 tiers, HM02 timers, HM03 dept presets, HM04 tenant scaffold; `HospitalProtocol` with `visibility: hospital|department|draft` in secureStorage. Roadmap/Publish intend F-AU-16 verify, F-AU-17 specialty board, comments on `card_id|guideline_id` — not live-synced. HOSPITAL_MODES: tip cards = UGC separate from society GL; tips must not override; share content badges, not Kakao chat.

**Gaps vs request**  
(1) No guideline-**point** threads (“feels wrong” / patient context mismatch). (2) `case` exists but no Tier-2 gate, PHI scrub, or network publish. (3) Protocols are free-form `body_md`, not point-level adaptations on a guideline id. (4) No person-targeted selective share beyond coarse visibility.

---

## Competitor signals (MediGate, Doximity, UpToDate comments, hospital intranet patterns)

- **MediGate**: verified-doctor boards = trust hook; GuideOne wins by anchoring discussion to guideline metadata/deep links, not general gossip.  
- **Doximity**: credentialed network; avoid messaging arms race — keep Kakao for chat, GuideOne for content share (HOSPITAL_MODES).  
- **UpToDate-style comments**: point-level “contested / outdated” is valuable as **opinion UGC**; never replace society text (LEGAL: no body storage, ≤15-word quotes).  
- **Hospital intranet / tip sheets**: protocol divergence (D2B, sepsis) already motivates HM02; host tip/adaptation layer with gray badge + disclaimer, not intranet PDF mirrors.  
- **KR_APP_PATTERNS §3**: verified-anonymous nicknames; clinical reactions (`도움됨`/`의문`/`최신화 필요`); concentric visibility; report→human review; no v1 live chat/story; share via system sheet.

---

## Risk matrix (copyright / SaMD / PHI / trust / moderation) — severity H/M/L + mitigation one-liner each

| Risk | Sev | Mitigation |
|---|---|---|
| Copyright — body paste into posts/protocols | **H** | Deep link + ≤15-word quote; strip society paste on compose. |
| SaMD — tip/thread reads as advice | **H** | F250 on UGC; labels “적용 메모/토론”; society wins on conflict. |
| PHI — case images/text | **H** | Anonymize checklist + client mask; Tier-2 publish only. |
| Trust — unverified “wrong GL” claims | **M** | Write gated on HM01/F-AU-16 Tier-2+; segment+hospital display. |
| Moderation — wrong dose / vandalism | **M** | Report→hide; champion approve adaptations; human clinical review. |
| Tip vs society liability | **H** | Separate badge; F120; audit versions; dispute → society-first. |
| Selective share leakage | **M** | Named/dept ACL; default draft; revocable expiry links. |

---

## Must-have vs nice-to-have

**Must-have**  
- Tier-2 write gate (F-AU-16/HM01) for point threads + cases.  
- Point threads: `guideline_id` + stable `point_key`.  
- Case: PHI scrub + F120 + action-verb lint.  
- Hospital adaptation linked to guideline/point; never replaces society card.  
- Selective share ACL (people/dept) beyond hospital|department|draft.  
- Report/hide + tip visual separation + society-first conflict UI.

**Nice-to-have**  
- Full F-AU-17 anonymous specialty board; reaction/mention trees; collection decks (Publish §6); intranet sync; Kakao bot push; “본 의국원 N” without names.

---

## Recommended phasing (P0/P1/P2 feature IDs as CM01… and HP05… suggestions — no calendar time)

**P0** — **CM01** guideline-point thread (`guideline_id`+`point_key`, ≤15-word quote); **CM02** verified writer gate on note/case/point; **CM03** case anonymize + F250 lint + F120; **HP05** guideline-linked hospital adaptation (gray badge, society card untouched); **HP06** selective share ACL + link expiry.

**P1** — **CM04** network sync + specialty filter + report queue; **CM05** point reactions; **HP07** champion approve + version/stale badges; **HP08** conflict UI (society-first + dispute); finish **F-AU-16** at scale for CM02.

**P2** — **CM06** F-AU-17 verified-anonymous board; **CM07** collections + revision social; **HP09** opt-in cross-hospital adaptation gallery (no PHI); **HP10** intranet sync / message-free E2E content-share.

**Deps**: no wide network write without CM02; HP05 must not outrank society guidelines in UI.
