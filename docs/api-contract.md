# RADSAFE API Contract

**Project:** Patient-Centric Longitudinal CT Radiation Dose Tracking & Cumulative Exposure Analysis System  
**Version:** 1.0 | **Date:** 2026-12-01  
**Status:** Proposed MVP contract. Align implementation with the confirmed MySQL schema before coding.

## 1. Purpose and conventions

This document defines proposed REST endpoints and JSON shapes so frontend work can use mock data while backend work proceeds. These endpoints are a contract proposal, not a claim that the APIs already exist.

- Base path: `/api`
- JSON for ordinary requests/responses; `multipart/form-data` for file upload.
- Use HTTPS in deployment.
- IDs are opaque strings; frontend must not depend on MySQL auto-increment values.
- Dates/times use ISO 8601 with offset or a documented UTC convention.
- Pagination: zero-based `page`, positive `size` (default 20).
- Include units explicitly. Missing values are `null` with status/reason, never zero.
- Protected endpoints require authenticated and authorized institutional staff.
- Do not expose stack traces, SQL details, server file paths, credentials, or unnecessary patient identifiers.

## 2. Shared response shapes

### Quantity

```json
{
  "value": 12.4,
  "unit": "mGy",
  "status": "AVAILABLE"
}
```

Unavailable value:

```json
{
  "value": null,
  "unit": "mGy",
  "status": "NOT_AVAILABLE",
  "reason": "Value was not present in the source RDSR."
}
```

### Paginated response

```json
{
  "items": [],
  "page": 0,
  "size": 20,
  "totalItems": 0,
  "totalPages": 0
}
```

### Common error response

```json
{
  "timestamp": "2026-12-01T19:00:00Z",
  "status": 400,
  "code": "VALIDATION_ERROR",
  "message": "The request contains invalid data.",
  "fieldErrors": [
    {
      "field": "patientId",
      "message": "Patient was not found."
    }
  ],
  "traceId": "optional-correlation-id"
}
```

## 3. Shared enums

Upload status: `UPLOADED`, `VALIDATING`, `PROCESSING`, `PROCESSED`, `VALIDATION_WARNING`, `FAILED`.

Availability: `AVAILABLE`, `NOT_AVAILABLE`, `PARTIAL`, `NOT_APPLICABLE`.

Report type: `EXAMINATION_DOSE`, `PATIENT_DOSE_SUMMARY`, `DOSE_ANALYTICS_DRL`.

Report status: `DRAFT`, `GENERATING`, `GENERATED`, `FAILED`. Add `APPROVED`/`REJECTED` only if an approval workflow is actually implemented.

## 4. Endpoint summary

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/login` | Authenticate staff user |
| POST | `/auth/logout` | End session, if session auth is used |
| GET | `/auth/me` | Current user |
| GET | `/dashboard/summary` | Dashboard cards and recent activity |
| POST | `/rdsr/upload` | Upload and process an RDSR |
| GET | `/rdsr/{documentId}` | Processing status and validation messages |
| GET | `/patients` | Search/list patients |
| GET | `/patients/{patientId}` | Patient profile |
| GET | `/patients/{patientId}/examinations` | Patient examination history |
| GET | `/examinations/{examinationId}` | Examination details and irradiation events |
| GET | `/drl/comparison` | Compatible group-level DRL comparisons |
| POST | `/reports` | Generate a report |
| GET | `/reports` | List reports |
| GET | `/reports/{reportId}` | Report metadata/preview |
| GET | `/reports/{reportId}/download` | Secure report download, if export is implemented |

## 5. Endpoint contracts

### 5.1 Authentication

`POST /api/auth/login`

Request:
```json
{
  "username": "physicist@example.org",
  "password": "user-supplied-password"
}
```

Example success response:
```json
{
  "user": {
    "id": "usr_123",
    "displayName": "Medical Physicist",
    "role": "MEDICAL_PHYSICIST",
    "institution": {
      "id": "inst_01",
      "name": "Demo Hospital"
    }
  }
}
```

Document the chosen session-cookie or token mechanism separately. Never return the password or store it in frontend code.

`GET /api/auth/me` returns the current authenticated user's profile and role. `POST /api/auth/logout` ends the session if supported by the chosen mechanism.

### 5.2 Dashboard

`GET /api/dashboard/summary?from=YYYY-MM-DD&to=YYYY-MM-DD`

Example:
```json
{
  "cards": {
    "totalPatients": 120,
    "totalExaminations": 340,
    "processedRdsrFiles": 315,
    "doseReviewRequired": 8
  },
  "recentExaminations": [
    {
      "id": "exam_1001",
      "patientId": "pat_001",
      "patientDisplayId": "P-001",
      "examDateTime": "2026-11-30T10:20:00+02:00",
      "bodyRegion": "CHEST",
      "protocolName": "CT Chest",
      "processingStatus": "PROCESSED",
      "dataQualityStatus": "AVAILABLE"
    }
  ],
  "drlSummary": {
    "eligibleGroupCount": 1,
    "groupsAboveReferenceCount": 1,
    "groups": [
      {
        "groupId": "grp_chest_adult",
        "label": "Adult Chest CT",
        "local75thPercentile": {"value": 13.2, "unit": "mGy"},
        "referenceValue": {"value": 12.0, "unit": "mGy"},
        "contributingExaminationCount": 28,
        "comparisonStatus": "ABOVE_REFERENCE"
      }
    ]
  }
}
```

Rules: DRL denominator is eligible matched groups, not patients. Include only valid homogeneous groups and show contributing examination counts. With no eligible groups, return an empty list and zero eligible groups; UI should explain that no eligible comparison is available. Values above are illustrative only.

### 5.3 RDSR upload

`POST /api/rdsr/upload` — `multipart/form-data`

Fields:
- `file` (required): RDSR file.
- `patientId` (optional): existing patient ID only if staff-assisted linking is supported.
- `notes` (optional): staff note.

Example `202 Accepted`:
```json
{
  "documentId": "rdsr_9001",
  "processingStatus": "UPLOADED",
  "message": "File uploaded. Validation and extraction have been queued."
}
```

Validation requirements:
- Validate actual DICOM content, not filename extension alone.
- Reject empty, unsupported, non-DICOM, or unsupported/non-CT-RDSR objects with a clear error.
- Apply authorization and upload-size limits.
- Do not expose server storage paths.
- Avoid duplicate examinations/events on re-upload.
- Do not log raw patient identifiers or file contents.
- Preserve traceability to the source under the institution's retention policy.

`GET /api/rdsr/{documentId}`

Example:
```json
{
  "documentId": "rdsr_9001",
  "processingStatus": "PROCESSED",
  "examinationId": "exam_1001",
  "uploadedAt": "2026-12-01T18:30:00Z",
  "completedAt": "2026-12-01T18:30:04Z",
  "validationMessages": [],
  "extractionSummary": {
    "irradiationEventCount": 3,
    "ctdivolAvailableEventCount": 3,
    "dlpAvailableEventCount": 3
  }
}
```

A warning item should include `code`, `severity`, and `message`. The MVP frontend may poll this endpoint until a terminal processing status.

### 5.4 Patients

`GET /api/patients?q=search&page=0&size=20&sort=displayId,asc`

Example:
```json
{
  "items": [
    {
      "id": "pat_001",
      "displayId": "P-001",
      "sex": "UNKNOWN",
      "dateOfBirth": null,
      "examinationCount": 4,
      "lastExaminationDate": "2026-11-30"
    }
  ],
  "page": 0,
  "size": 20,
  "totalItems": 1,
  "totalPages": 1
}
```

Return only the minimum information needed by authorized staff. Avoid unnecessary direct identifiers in list views.

`GET /api/patients/{patientId}` returns permitted profile information and longitudinal summary metadata.

`GET /api/patients/{patientId}/examinations?from=...&to=...&page=0&size=20` returns a paginated list of the patient's examinations. Each item includes ID, date/time, body region, protocol, processing/data-quality status, and compact dose quantities with units and availability status.

### 5.5 Examination details

`GET /api/examinations/{examinationId}`

Example:
```json
{
  "id": "exam_1001",
  "patient": {"id": "pat_001", "displayId": "P-001"},
  "examDateTime": "2026-11-30T10:20:00+02:00",
  "bodyRegion": "CHEST",
  "protocolName": "CT Chest",
  "scanner": {"id": "scanner_01", "displayName": "CT Scanner 1"},
  "processingStatus": "PROCESSED",
  "doseSummary": {
    "dlp": {"value": 420.0, "unit": "mGy.cm", "status": "AVAILABLE"},
    "estimatedEffectiveDose": {
      "value": 7.56,
      "unit": "mSv",
      "status": "AVAILABLE",
      "method": "DLP_K_FACTOR",
      "coefficientReference": "approved-reference-id",
      "isEstimate": true
    }
  },
  "irradiationEvents": [
    {
      "id": "evt_01",
      "eventNumber": 1,
      "eventType": "LOCALIZER",
      "ctdivol": {"value": 0.2, "unit": "mGy", "status": "AVAILABLE"},
      "dlp": {"value": 3.0, "unit": "mGy.cm", "status": "AVAILABLE"}
    }
  ],
  "dataQualityMessages": []
}
```

CTDIvol belongs to irradiation events and must not be summed. Any examination-level DLP must have documented scope and must not double-count event values. Effective dose is an estimate and appears only when approved calculation conditions are satisfied. Example values are illustrative only.

### 5.6 DRL comparison

`GET /api/drl/comparison?from=...&to=...&bodyRegion=CHEST&protocolCategory=CHEST_ROUTINE&patientCategory=ADULT&scannerId=...&referenceId=...`

Example:
```json
{
  "groups": [
    {
      "groupId": "grp_chest_adult",
      "groupLabel": "Adult Chest CT — Routine",
      "metric": "CTDIVOL",
      "unit": "mGy",
      "localMedian": 10.1,
      "local75thPercentile": 13.2,
      "referenceValue": 12.0,
      "reference": {
        "id": "drl_01",
        "name": "Selected DRL reference",
        "issuingOrganization": "Reference organization",
        "year": 2023,
        "version": "edition/version",
        "source": "bibliographic citation or URL"
      },
      "contributingExaminationCount": 28,
      "comparisonStatus": "ABOVE_REFERENCE"
    }
  ],
  "excludedRecordCount": 5,
  "exclusionReasons": [
    {"code": "NO_COMPATIBLE_REFERENCE", "count": 3},
    {"code": "INSUFFICIENT_DATA", "count": 2}
  ]
}
```

Compare only compatible homogeneous groups and units. Compare local 75th percentile with the matching DRL. Effective Dose is not a standard CT DRL metric. Groups without valid reference or adequate data are ineligible, not assigned an invented status. Define the minimum sample size and percentile method before release.

### 5.7 Reports

`POST /api/reports` accepts one of the following request shapes.

**Examination Dose Report**
```json
{
  "reportType": "EXAMINATION_DOSE",
  "examinationId": "exam_1001",
  "title": "Examination Dose Report",
  "format": "PDF"
}
```

**Patient Dose Summary**
```json
{
  "reportType": "PATIENT_DOSE_SUMMARY",
  "patientId": "pat_001",
  "examinationIds": ["exam_1001", "exam_1002"],
  "dateRange": {"from": "2026-01-01", "to": "2026-12-01"},
  "title": "Patient Dose Summary",
  "format": "PDF"
}
```

Backend validation for Patient Dose Summary:
- `patientId` is required.
- At least one unique examination ID is required.
- Every selected examination must belong to the specified patient.
- Verify authorization for the patient and all examinations.
- Disclose unavailable/partial data; never silently convert missing values to zero.
- UI should clear selected examinations when the patient changes, but backend validation is mandatory.

**Dose Analytics / DRL Report**
```json
{
  "reportType": "DOSE_ANALYTICS_DRL",
  "filters": {
    "from": "2026-01-01",
    "to": "2026-12-01",
    "bodyRegion": "CHEST",
    "protocolCategory": "CHEST_ROUTINE",
    "patientCategory": "ADULT",
    "referenceId": "drl_01"
  },
  "title": "CT Dose Analytics and DRL Comparison",
  "format": "PDF"
}
```

Choose supported export formats explicitly. If PDF generation is not implemented, return preview metadata only; do not claim a file is downloadable.

Example creation response (`201 Created` for synchronous generation or `202 Accepted` for queued generation):
```json
{
  "reportId": "rep_5001",
  "reportType": "PATIENT_DOSE_SUMMARY",
  "status": "GENERATED",
  "createdAt": "2026-12-01T19:00:00Z",
  "patientId": "pat_001",
  "examinationCount": 2
}
```

`GET /api/reports?reportType=...&status=...&from=...&to=...&page=0&size=20` returns paginated report metadata.

`GET /api/reports/{reportId}` returns metadata and structured preview data or a secure preview URL.

`GET /api/reports/{reportId}/download` returns an authenticated download only if export is implemented. Enforce access control on every request.

## 6. Frontend integration rules

- Build pages against these shapes with clearly labeled mock data.
- Centralize HTTP calls in `frontend/js/api.js`.
- Handle loading, empty, success, warning, and error states.
- Do not duplicate hardcoded response data across pages.
- Do not show success until the backend confirms it.
- After upload, display `documentId` and poll the status endpoint.
- For Patient Dose Summary, fetch exams for the selected patient and submit selected IDs; backend revalidates membership.
- Display unavailable values as **Not Available**, including reason when supplied.

## 7. Security and privacy

- Enforce authorization on backend endpoints; hiding UI controls is not security.
- Restrict access to records according to institution and role.
- Validate uploaded file content and size server-side.
- Store files outside the public web root with controlled access.
- Never commit identifiable DICOM/RDSR files, credentials, tokens, or production patient data to GitHub.
- Avoid logging patient identifiers, credentials, or raw DICOM metadata unnecessarily.
- Use parameterized database access and input validation.
- Audit uploads, report generation, approvals (if implemented), and data changes.
- Follow institutional retention, backup, and anonymization requirements.

## 8. Recommended implementation order

1. Confirm the actual MySQL schema and map API fields to real tables.
2. Agree enums and common error response.
3. Implement authentication and current-user endpoint.
4. Implement patient list/profile and exam list/detail using synthetic data.
5. Implement RDSR upload/status lifecycle.
6. Implement extraction and persistence.
7. Implement dashboard summary.
8. Implement validated DRL comparison.
9. Implement reports, starting with Examination Dose and Patient Dose Summary.
10. Add authorization, audit, integration tests, and error/empty states throughout.

## 9. Contract decisions to confirm

- [ ] Session cookie or token authentication.
- [ ] ID format and pagination defaults.
- [ ] Patient matching/creation workflow after RDSR extraction.
- [ ] Upload size and accepted RDSR constraints.
- [ ] Duplicate-file/examination detection.
- [ ] Exact event-level and examination-level CTDIvol/DLP representation.
- [ ] Approved effective-dose coefficient and provenance fields.
- [ ] DRL grouping and minimum sample size.
- [ ] PDF generation and synchronous/asynchronous workflow.
- [ ] Whether report approval is MVP scope or reports are attributed only to `generatedBy`.

## Appendix A — Frontend mock-data checklist

Prepare mock responses for: dashboard with recent exam and eligible DRL group; dashboard with no eligible DRL groups; upload success/warning/processing/failure; searchable patient list; patient with multiple exams; examination with multiple irradiation events; unavailable dose values; eligible and excluded DRL groups; Patient Dose Summary with selected exams and missing-data warning; report list/preview/failure.

Mark mock data clearly as demo data, never as real clinical data.
