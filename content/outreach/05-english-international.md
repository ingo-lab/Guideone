# 05 · International Societies — Content Licence Request (English)

> **Use**: English adaptation of `01-tier2-license-request.md` for non-Korean societies (`region` ≠ `kr` in `content/societies-canonical.json`).
> **Tone**: International correspondence, not Korean official-letter format. Shorter, direct, one ask per paragraph. No numbered 공문 clauses.
> **Before sending**: This is not legal advice. Obtain counsel review before the first send (`docs/OUTREACH_PLAN.md` §0).
> **Reality check**: Many international bodies (AHA/ACC, ESC, IDSA, NCCN, ASH …) route reuse through a publisher's permissions desk or RightsLink. For those, use §3 below instead of the letter — a society-level email will simply be forwarded.

---

## 0. Route the request first

| Publisher / route | Signal | What to send |
|---|---|---|
| Society permissions desk exists | `Permissions` page on society site | §1 letter to that address |
| Journal publisher owns the guideline | Guideline published in a society journal | §3 permissions-desk enquiry, via RightsLink if offered |
| Open licence already applies | CC BY / CC BY-ND / WHO-IGO / US federal work | **Do not send.** Verify the licence, record it, proceed under Tier 1 |
| No reuse channel published | No permissions page, no publisher | §1 letter, expect no reply; default to link-only |

## Fill-in checklist (internal — delete before sending)

- [ ] Confirmed the guideline is not already under an open licence (would make this letter unnecessary)
- [ ] Identified the actual rights holder — society vs. publisher vs. joint task force
- [ ] Attached the exact list of the society's works currently indexed
- [ ] Numeric placeholders filled only with known values; unknowns stated as "none yet"

---

## 1. Letter

### Subject

```
Permission enquiry — in-app display of {{SOCIETY_NAME_EN}} clinical practice guidelines (GuideOne, Republic of Korea)
```

### Body

```
To:   {{SOCIETY_NAME_EN}} — {{RECIPIENT_DEPARTMENT}}
Attn: {{RECIPIENT_TITLE}} {{RECIPIENT_NAME}}
From: {{SENDER_NAME}}, {{SENDER_ORGANISATION}}
Date: {{SEND_DATE}}

Dear {{RECIPIENT_TITLE}} {{RECIPIENT_NAME}},

I am writing on behalf of {{SENDER_ORGANISATION}}, based in the Republic of Korea.
We build GuideOne, a mobile application that helps medical students, residents and
practising clinicians locate clinical practice guidelines. I would like to ask
whether {{SOCIETY_NAME_EN}} would consider granting permission for a narrowly
defined in-app display of {{GUIDELINE_TITLE}} ({{PUBLICATION_YEAR}}).

About us, stated plainly
GuideOne is a commercial product. Search and outbound linking are free of charge,
while institutional subscriptions and paid individual features are our intended
revenue model. We are not a non-profit or an academic project. The app is currently
pre-launch: our user base is {{CURRENT_USER_COUNT}} and our existing society
partnerships are {{CURRENT_PARTNERSHIPS}}. Where we have no track record, we have
said so rather than estimate.

GuideOne is not a medical device. It does not generate diagnostic or treatment
output, and every screen carries a persistent notice that the content is for
reference and education only and that clinical judgement rests with the treating
clinician.

What we do today
For {{SOCIETY_NAME_EN}} publications we hold bibliographic metadata only — title,
issuing body, year and edition, specialty classification, and the official URL.
We store no guideline text, no tables and no figures. Users tap through to your
own site to read the document.

What we are asking for
1. Work: {{GUIDELINE_TITLE}} ({{PUBLICATION_YEAR}}), and the further titles listed
   in the attached index.
2. Form of use: display of the text as published, without abridgement, adaptation,
   restructuring or translation.
3. Placement: a single guideline detail screen inside the app. Search results would
   continue to show metadata only.
4. Technical handling: the text may be cached on the user's device for reading and
   is purged after {{CACHE_RETENTION}}. Any server-side storage is limited to the
   scope set out in the attached draft agreement.
5. Explicitly excluded from this request: screenshots of tables or figures,
   redistribution, exposure through any external API, and any promotional use.
6. Term: {{LICENCE_TERM}}, renewable by agreement.

What we would undertake
- Attribution: "© {{SOCIETY_NAME_EN}}, {{GUIDELINE_TITLE}} ({{PUBLICATION_YEAR}})"
  displayed persistently with the text. Use of your logo only with separate approval.
- Source link shown alongside the text on every screen.
- Version currency: when a revision is published we replace the in-app text within
  {{REVISION_SLA}} of becoming aware of it, and notify users who viewed the
  superseded edition.
- Withdrawal: on written notice from you, we remove the text from the app and our
  servers within {{TAKEDOWN_SLA}}, revert to metadata and link only, and confirm
  completion in writing. No justification would be requested.
- Corrections: reported errors fixed within {{CORRECTION_SLA}}, with confirmation.

What this may offer you
These are expectations, not guarantees. Discoverability: clinicians in Korea
frequently reach older or unofficial copies of international guidance; indexing
points them to the current official version. Usage reporting: we can provide
periodic aggregate view counts, inbound search terms and audience composition by
training stage, containing no personally identifying data, at {{REPORTING_CADENCE}}.
Feedback: we can forward user-reported typographical errors and broken links.

If permission is not available
We will continue exactly as we do now, with metadata and a link to your official
page. If you would prefer that we not index your publications at all, please say
so and we will remove them.

Fee arrangements, territorial scope and reporting obligations are open to
discussion, and we are happy to work from your standard licence terms rather than
ours if you have them.

If a reply by {{RESPONSE_DEADLINE}} is convenient, that would be very helpful; if
not, simply pointing us to the right office would already be useful.

With thanks for your time,

{{SENDER_NAME}}
{{SENDER_ORGANISATION}}
{{CONTACT_EMAIL}} · {{CONTACT_PHONE}}
{{WEBSITE_URL}}

Enclosures
1. Index of {{SOCIETY_NAME_EN}} titles currently listed (bibliographic data)
2. Draft licence agreement
3. Screenshots — guideline detail screen and attribution placement
```

---

## 2. Short follow-up (one only, 14–21 days later)

```
Subject: Following up — permission enquiry of {{ORIGINAL_SEND_DATE}} ({{SOCIETY_NAME_EN}})

Dear {{RECIPIENT_TITLE}} {{RECIPIENT_NAME}},

I wrote on {{ORIGINAL_SEND_DATE}} regarding in-app display of {{GUIDELINE_TITLE}}
({{PUBLICATION_YEAR}}) in GuideOne, and am resending in case the message did not
reach the right desk. If it is already under review, please disregard this note.

Any one of the following would be a complete answer for us:
- under review, expected around {{EXPECTED_REPLY_DATE}}
- the correct office or permissions contact is {{REFERRAL_CONTACT}}
- permission is not available (we would keep metadata and link only)
- please remove your publications from the index entirely

If we do not hear from you by {{SECOND_DEADLINE}} we will keep the current
link-only arrangement and will not write again, though we remain glad to hear from
you at any point.

Kind regards,
{{SENDER_NAME}} · {{SENDER_ORGANISATION}} · {{CONTACT_EMAIL}}
```

---

## 3. Publisher permissions desk (when the journal holds the rights)

```
Subject: Permission request — {{GUIDELINE_TITLE}}, {{JOURNAL_NAME}} {{CITATION}}

To the Permissions Department,

I request permission to reproduce the full text of the article below within a
mobile application.

Article:      {{GUIDELINE_TITLE}}
Authors:      {{AUTHORS}}
Publication:  {{JOURNAL_NAME}}, {{CITATION}}, DOI {{DOI}}
Rights holder as listed: {{RIGHTS_HOLDER}}

Requested use
Medium:       mobile application (iOS/Android), single detail screen
Product:      GuideOne — {{WEBSITE_URL}}
Nature:       commercial; free tier plus paid subscriptions
Territory:    {{TERRITORY}}
Term:         {{LICENCE_TERM}}
Format:       text as published; no adaptation, translation or abridgement
Excluded:     tables and figures, redistribution, external API exposure
Circulation:  {{CURRENT_USER_COUNT}}
Attribution:  full citation and DOI link displayed with the text

Please advise on applicable fees and on the licence form you require. If this
request should be submitted through RightsLink or another portal instead, please
let me know and I will refile there.

{{SENDER_NAME}} · {{SENDER_ORGANISATION}} · {{CONTACT_EMAIL}}
```

---

## After sending

1. Record the send date in the tracking table in `docs/OUTREACH_PLAN.md`
2. File the reply verbatim under `legal/outreach/{{SOCIETY_CODE}}/`
3. Map the outcome to a `license_type` value strictly per `docs/OUTREACH_PLAN.md` §4 — never by inference
4. A quoted fee is a decision point, not an approval: route it to the budget owner before accepting

## Do not

- Describe the product as academic, educational-only or non-profit
- Fill user counts or partnership figures with estimates
- Interpret silence as consent
- Add clinical commentary on the guideline's content (F250)
