# RADSAFE Medical Physics Research Plan

**Project:** Patient-Centric Longitudinal CT Radiation Dose Tracking & Cumulative Exposure Analysis System  
**Version:** 1.0 | **Date:** 2026-12-01  
**Status:** Working plan. Scientific parameters must be verified against the selected references and institutional protocol before implementation.

## 1. Purpose

This plan defines the medical-physics research and validation needed for the RADSAFE MVP. RADSAFE is a dose-tracking and decision-support tool for authorized medical-physics staff. It is not a diagnostic system, does not prescribe scan parameters, and must not label an individual examination or patient as safe/unsafe based on a dose threshold.

## 2. MVP research scope

1. CT Radiation Dose Structured Report (RDSR) content and extraction.
2. CTDIvol and DLP meaning, units, and event-level handling.
3. Patient examination history and longitudinal aggregation.
4. Effective-dose estimation using an applicable DLP-to-effective-dose coefficient.
5. Diagnostic Reference Level (DRL) concepts and valid group comparisons.
6. Data quality, missing values, provenance, and scientific validation.
7. Report wording and limitations.

**Out of scope for MVP:** patient-specific organ-dose calculation or cancer-risk prediction; automated clinical optimization recommendations; PACS/scanner auto-sync; claiming effective dose is an exact individual dose; treating DRLs as individual patient limits. Pediatric calculations remain excluded unless an appropriate, verified method and coefficients are explicitly added and validated.

## 3. Research questions

The research owner must answer and document:

- Which RDSR objects/coded content identify a CT examination and its irradiation events?
- Where are CTDIvol and DLP recorded, and what units and scope apply?
- How should event-level values be distinguished from examination-level summaries?
- Under what conditions can DLP be aggregated across events and examinations?
- Which published conversion coefficient is appropriate for each supported body region and patient category?
- Which DRL publication or locally approved reference is used, and what group does it define?
- Which data-quality conditions produce a warning, withheld calculation, or rejected upload?

Record answers, exact references, and unresolved decisions in a research log.

## 4. Core quantities and scientific handling

### 4.1 CTDIvol

- Preserve CTDIvol as an event-level value whenever supplied by the RDSR.
- Preserve original value/unit; normalize only after a documented unit check.
- CTDIvol is a standardized scanner output index under defined phantom conditions, not a direct measurement of an individual patient's absorbed dose.
- Never sum CTDIvol across irradiation events or examinations and call it cumulative patient dose.
- If an examination-level value is displayed, state which event/value or documented summary rule it represents.

### 4.2 DLP

- Preserve the scope supplied by the source (event-level or examination-level); do not silently change it.
- Preserve original value, unit, and relationship to the RDSR record.
- Cumulative DLP may be calculated only from eligible, non-duplicate values with compatible units and known aggregation scope.
- Never add an examination total to its component event DLPs; this double-counts.
- If event data are incomplete, units uncertain, or duplicates cannot be ruled out, withhold the total or mark it incomplete.

### 4.3 Estimated effective dose

For an eligible examination, the MVP may use:

\[
E \approx DLP \times k
\]

where E is estimated effective dose (commonly mSv), DLP uses the unit expected by the coefficient (commonly mGy·cm), and k is a published region-/method-specific coefficient with compatible units.

Required safeguards:

- The coefficient must be supported by a cited source and match the body region and patient category/method for which it is intended.
- Never apply an adult coefficient to a pediatric examination.
- Do not calculate if DLP, unit, body region, or patient category is missing or incompatible.
- Store coefficient value/unit, reference, applicability, method/version, and calculation timestamp.
- Label the result **Estimated Effective Dose**, not measured dose or exact patient dose.
- Unsupported estimates remain **Not Available**, never zero.
- For patient summaries, disclose included examinations and exclusions.

The research owner must approve the coefficient table before use with real data. Unverified internet tables or demo seed values are not production references.

## 5. Longitudinal patient aggregation

A patient summary is a longitudinal summary of eligible examinations, not a new physical measurement.

- List selected examinations and dates.
- Show CTDIvol per event; do not sum CTDIvol.
- Show cumulative DLP only when all included values satisfy documented aggregation rules.
- Show cumulative estimated effective dose only when estimates are valid and compatible. If partial, label it partial and list exclusions.
- Display included/excluded examination counts and data-quality notes.
- Make the selected date range and selected examination set visible.
- Never silently treat missing data as zero.

Explain that DLP-derived effective dose is an estimate with limitations, not a patient-specific risk prediction.

## 6. DRL research and comparison

### 6.1 Meaning

A Diagnostic Reference Level is an optimization tool for typical examinations performed on groups of patients. It is not an individual patient dose limit and must not be used to declare an individual examination unsafe.

### 6.2 Required reference metadata

For each DRL value record: title/issuing organization; publication year/edition/version; country/region or institution; body region and examination/protocol category; patient category/size basis where specified; metric (CTDIvol or DLP), value and unit; stated conditions/exclusions/phantom basis; bibliographic citation or URL; date accessed.

### 6.3 Local comparison rules

- Compare like with like: body region, protocol category, patient category/size basis, metric, and unit must match.
- Show local median and local 75th percentile only where sample adequacy and calculation method are documented.
- Compare the local 75th percentile with the matching DRL value.
- Show the number of eligible examinations contributing to each group.
- If no valid match or adequate sample exists, show **No eligible comparison**.
- Do not use Effective Dose as a standard CT DRL comparison metric.
- A locally calculated 75th percentile is a local statistic, not an official national DRL.

The Dashboard may summarize eligible matched groups whose local 75th percentile is above the selected reference. The denominator is eligible matched groups, not patients. Show contributing examination count and reference. Avoid patient-level safety labels.

## 7. RDSR extraction research and test data

Create a small, authorized, anonymized validation set with the backend developer. For each test file record a synthetic test ID, modality/report type, CT-RDSR validity, anonymization status, irradiation-event count, CTDIvol/DLP availability and units, body-region/protocol availability, anomalies, and independently checked expected results.

Include test cases where available:
1. Valid CT RDSR with multiple irradiation events.
2. Missing CTDIvol or DLP.
3. Incomplete body-region/protocol information.
4. Duplicate upload.
5. Non-RDSR or non-CT object.
6. Ambiguous units or suspicious values.
7. Coefficient not applicable, so effective dose must remain unavailable.

Do not upload identifiable patient data to public repositories or use real patient files without institutional authorization and appropriate anonymization. Keep test data outside Git when redistribution rights are unclear.

## 8. Scientific validation and acceptance criteria

| Area | Acceptance criterion |
|---|---|
| RDSR identification | Unsupported/non-CT-RDSR files are rejected or clearly marked unsupported. |
| Event extraction | Extracted event count matches independent source inspection. |
| CTDIvol | Value, unit, and event association match source; no cross-event summation. |
| DLP | Value, unit, and scope match source; no event/exam double counting. |
| Effective dose | Calculated only with an approved applicable coefficient; labeled estimated. |
| Missing values | Missing/invalid values remain unavailable, never zero. |
| Duplicate handling | Re-upload does not silently duplicate examinations/events. |
| DRL grouping | Only compatible groups are compared; count and reference are shown. |
| Patient summary | Selected exams belong to one patient; limitations and exclusions are visible. |
| Auditability | Derived values trace to source, method, coefficient/reference, and calculation version. |

Compare RADSAFE output with an independently inspected source record or separately calculated reference. Define rounding rules and tolerances before testing.

## 9. Research workflow and deliverables

| Phase | Work | Deliverable |
|---|---|---|
| 1. Source review | Review authoritative RDSR, CT dose, DRL, and effective-dose references. | `references.md` |
| 2. Data dictionary | Define required RDSR fields, meanings, units, scope, optionality. | `rdsr-data-dictionary.md` |
| 3. Calculation specification | Approve DLP aggregation and effective-dose eligibility. | `dose-calculation-spec.md` |
| 4. DRL specification | Select references and define homogeneous groups. | `drl-reference-and-grouping.md` |
| 5. Test dataset | Assemble authorized anonymized/synthetic test cases. | Test-case inventory |
| 6. Validation | Compare extracted/calculated outputs independently. | `medical-physics-validation-report.md` |
| 7. Sign-off | Review labels, caveats, unresolved limitations. | Research sign-off |

## 10. Suggested source hierarchy

Use current authoritative sources and record exact edition/version:

- ICRP publications relevant to effective dose and radiation protection.
- DICOM/IEC/ICRU standards and documentation relevant to CT dose quantities and RDSR.
- IAEA guidance on patient radiation protection and DRLs.
- National/regional DRL publications from the relevant competent authority.
- Peer-reviewed CT dose literature for conversion coefficients, with applicability checked carefully.

Official starting points (not a pre-approved coefficient table):
- DICOM: https://www.dicomstandard.org/current
- IAEA Radiation Protection of Patients: https://www.iaea.org/resources/rpop
- ICRP: https://www.icrp.org/
- IEC: https://www.iec.ch/

Identify the exact relevant publication and verify applicability before implementation.

## 11. Responsibilities

**Medical Physics / Research teammate:** own reference log and data dictionary; verify quantities, units, aggregation; select and justify coefficients and DRLs; review test outputs and scientific wording.

**Backend developer:** implement only approved rules; preserve source values/units/provenance; implement missing-data and duplicate safeguards; provide testable outputs.

**Coordinator / QA:** convert rules into acceptance tests; verify UI/report wording; track unresolved decisions and prevent unapproved values entering production.

## 12. Decisions requiring approval before real-data use

- [ ] Exact RDSR fields/codes and extraction approach.
- [ ] Supported CT examination categories for MVP.
- [ ] Unit normalization rules.
- [ ] DLP aggregation and duplicate-detection rules.
- [ ] Effective-dose coefficient source, values, units, and applicability.
- [ ] Whether pediatric cases are excluded from MVP.
- [ ] DRL source/version and supported homogeneous groups.
- [ ] Minimum sample size and percentile method.
- [ ] Test dataset authorization and anonymization.
- [ ] Report disclaimers and research sign-off.

**Release rule:** If a scientific decision is not approved or an input does not satisfy its conditions, show the value as unavailable or the comparison as ineligible, with a reason. Do not guess.
