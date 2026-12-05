 const urlParams = new URLSearchParams(window.location.search);
    const reportType = urlParams.get('reportType') || 'Examination Dose Report';
    const patientId = urlParams.get('patient') || 'PT-0001';
    const examId = urlParams.get('exam') || 'EX-0001';
    const selectedCount = urlParams.get('count') || '0';

    document.getElementById('strip-report-title').textContent = reportType;
    document.getElementById('fs-report-title').textContent = reportType;

    // ترويسة المستند المتكررة في أعلى كل صفحة PDF
    function getDocHeaderHTML(title, eyebrowText) {
      return `
        <div class="d-flex justify-content-between align-items-start pb-4 mb-4 border-bottom">
          <div class="d-flex align-items-center gap-2">
            <i class="bi bi-shield-fill-check fs-3" style="color: var(--primary-color);"></i>
            <div>
              <div class="fw-bold" style="color: var(--text-main); font-size: 16px; letter-spacing: 0.3px;">RADSAFE</div>
              <div style="font-size: 11px; color: var(--text-muted);">CT Dose Monitoring System</div>
            </div>
          </div>
          <div class="text-end">
            <div class="fw-bold small" style="color: var(--text-main);">Demo Hospital A</div>
            <div style="font-size: 11px; color: var(--text-muted);">Institution: HSP-001</div>
          </div>
        </div>
        <h4 class="fw-bold mb-1" style="color: var(--text-main);">${title}</h4>
        <div class="fw-bold mb-4" style="font-size: 11px; color: var(--primary-color); letter-spacing: 0.4px;">
          ${eyebrowText}
        </div>
      `;
    }

    // تذييل المستند المتكرر في أسفل كل صفحة PDF
    function getDocFooterHTML(sourceLine, pageLabel) {
      return `
        <div class="d-flex justify-content-between align-items-end pt-3 mt-4 border-top" style="font-size: 11px; color: var(--text-muted); line-height: 1.7;">
          <div>
            <div>Institution contact: Not Available</div>
            <div>Source: ${sourceLine}</div>
          </div>
          <div class="fw-medium">${pageLabel}</div>
        </div>
      `;
    }

    const pagesContainer = document.getElementById('pdf-pages-container');

    if (reportType === 'Examination Dose Report') {
      // ============================================================
      // 1. Examination Dose Report (2 Pages)
      // ============================================================
      pagesContainer.innerHTML = `
        <!-- Page 1 of 2 -->
        <div class="pdf-page-card">
          ${getDocHeaderHTML('Examination Dose Report', 'PROFESSIONAL REPORT · SOURCE DATA')}

          <div class="row g-3 mb-4">
            <div class="col-sm-6">
              <div class="mb-1" style="font-size: 12px; color: var(--text-muted);">Patient identifier</div>
              <div class="fw-bold small" style="color: var(--text-main);">${patientId}</div>
            </div>
            <div class="col-sm-6">
              <div class="mb-1" style="font-size: 12px; color: var(--text-muted);">Examination source record</div>
              <div class="fw-bold small" style="color: var(--text-main);">${examId}</div>
            </div>
            <div class="col-sm-6">
              <div class="mb-1" style="font-size: 12px; color: var(--text-muted);">Examination date / type</div>
              <div class="fw-bold small" style="color: var(--text-main);">Not Available / Not Available</div>
            </div>
            <div class="col-sm-6">
              <div class="mb-1" style="font-size: 12px; color: var(--text-muted);">Scanner / protocol</div>
              <div class="fw-bold small" style="color: var(--text-main);">Not Available / Not Available</div>
            </div>
            <div class="col-sm-6">
              <div class="mb-1" style="font-size: 12px; color: var(--text-muted);">Body region</div>
              <div class="fw-bold small" style="color: var(--text-main);">Not Available</div>
            </div>
            <div class="col-sm-6">
              <div class="mb-1" style="font-size: 12px; color: var(--text-muted);">RDSR source document</div>
              <div class="fw-bold small" style="color: var(--text-main);">Not Available</div>
            </div>
          </div>

          <div class="pdf-section-box">
            <div class="pdf-eyebrow">EXTRACTED RDSR DATA</div>
            <div class="fw-bold small mb-2" style="color: var(--text-main);">Dose indices</div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.8;">
              <div>CTDIvol (mGy): Not Available</div>
              <div>DLP (mGy·cm): Not Available</div>
            </div>
          </div>

          <div class="pdf-section-box">
            <div class="pdf-eyebrow">EXTRACTED RDSR DATA</div>
            <div class="fw-bold small mb-1" style="color: var(--text-main);">Irradiation Events</div>
            <div style="font-size: 12px; color: var(--text-muted);">Not Available — no processed RDSR irradiation event data.</div>
          </div>

          <div class="pdf-section-box">
            <div class="pdf-eyebrow">EXTRACTED RDSR DATA</div>
            <div class="fw-bold small mb-1" style="color: var(--text-main);">Acquisition Parameters</div>
            <div style="font-size: 12px; color: var(--text-muted);">Not Available — no scanner acquisition parameters have been extracted.</div>
          </div>

          <div class="pdf-section-box mb-3">
            <div class="pdf-eyebrow">EXTRACTED RDSR DATA</div>
            <div class="fw-bold small mb-1" style="color: var(--text-main);">Documented RDSR Notification Events</div>
            <div style="font-size: 12px; color: var(--text-muted);">Not Available — no source RDSR notification event data. No warning is inferred.</div>
          </div>

          <div style="font-size: 12px; color: var(--text-muted);">
            Source availability: Placeholder examination record only. No fabricated measurements are used.
          </div>

          ${getDocFooterHTML('Demo Hospital A · HSP-001 · Examination record and available RDSR data.', 'Page 1 of 2')}
        </div>

        <!-- Page 2 of 2 -->
        <div class="pdf-page-card">
          ${getDocHeaderHTML('Examination Dose Report', 'PROFESSIONAL REPORT · CALCULATIONS & HUMAN REVIEW')}

          <div class="pdf-section-box">
            <div class="pdf-eyebrow">SYSTEM-GENERATED CALCULATIONS</div>
            <div class="fw-bold small mb-2" style="color: var(--text-main);">Calculation results & methodology</div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.8;">
              <div>CTDIvol: event-level values are kept separate and never summed.</div>
              <div>Cumulative DLP: Not Available — eligible events / units not validated.</div>
              <div>Estimated Effective Dose: Not Available. Calculation not performed.</div>
              <div>k-factor: Not Available mSv / (mGy·cm); reference: Not Available.</div>
              <div>Requires valid DLP, region, units and a matching patient-category factor.</div>
            </div>
          </div>

          <div class="pdf-section-box">
            <div class="pdf-eyebrow">SYSTEM DATA QUALITY</div>
            <div class="fw-bold small mb-1" style="color: var(--text-main);">Data quality & missing information</div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.7;">
              RDSR source, examination metadata and dose indices are Not Available. Validation checks have not run; no automated warning is inferred. Research / education only; not for clinical decisions.
            </div>
          </div>

          <div class="pdf-section-box">
            <div class="pdf-eyebrow">SYSTEM METHODOLOGY</div>
            <div class="fw-bold small mb-1" style="color: var(--text-main);">Interpretation limits</div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.7;">
              CTDIvol and DLP describe scanner output, not individual absorbed dose. No patient-level DRL compliance or unsupported radiation-risk estimate is provided.
            </div>
          </div>

          <div class="pdf-section-box mb-4">
            <div class="pdf-eyebrow">HUMAN-AUTHORED MEDICAL PHYSICIST ASSESSMENT</div>
            <div class="fw-bold small mb-1" style="color: var(--text-main);">Medical Physicist review notes</div>
            <div style="font-size: 12px; color: var(--text-muted);">No human-authored assessment has been entered.</div>
          </div>

          <div class="row g-3 mb-2">
            <div class="col-6">
              <div class="mb-1" style="font-size: 12px; color: var(--text-muted);">Reviewer name</div>
              <div id="doc-p2-reviewer" class="fw-bold small" style="color: var(--text-main);">Not Available</div>
            </div>
            <div class="col-6">
              <div class="mb-1" style="font-size: 12px; color: var(--text-muted);">Review date</div>
              <div id="doc-p2-date" class="fw-bold small" style="color: var(--text-main);">Not Available</div>
            </div>
            <div class="col-6">
              <div class="mb-1" style="font-size: 12px; color: var(--text-muted);">Approval status</div>
              <div id="doc-p2-status" class="fw-bold small" style="color: var(--text-main);">Draft</div>
            </div>
            <div class="col-6">
              <div style="font-size: 11px; color: var(--text-muted);">Approval is a separate action restricted to authorized approvers.</div>
            </div>
          </div>

          ${getDocFooterHTML('Demo Hospital A · HSP-001 · Examination record and available RDSR data.', 'Page 2 of 2')}
        </div>
      `;

    } else if (reportType === 'Patient Dose Summary') {
      // ============================================================
      // 2. Patient Dose Summary (1 Page + Simplified Workflow)
      // ============================================================
      document.getElementById('wf-full-approval-block').classList.add('d-none');
      document.getElementById('wf-patient-summary-block').classList.remove('d-none');
      document.getElementById('wf-bottom-note').textContent = 'Preview only · No report saved or exported.';

      pagesContainer.innerHTML = `
        <div class="pdf-page-card">
          ${getDocHeaderHTML('Patient Dose Summary', 'Report generation date: Not Available · Preview not yet saved')}

          <h6 class="fw-bold small mb-1" style="color: var(--text-main);">Patient & Examination History</h6>
          <p class="mb-3" style="font-size: 12px; color: var(--text-muted);">Patient identification follows institutional privacy policy. One patient per summary.</p>

          <div class="row g-3 mb-2">
            <div class="col-sm-4">
              <div class="mb-1" style="font-size: 12px; color: var(--text-muted);">Patient identifier</div>
              <div class="fw-bold small" style="color: var(--text-main);">${patientId}</div>
            </div>
            <div class="col-sm-4">
              <div class="mb-1" style="font-size: 12px; color: var(--text-muted);">Included examinations</div>
              <div class="fw-bold small" style="color: var(--text-main);">${selectedCount}</div>
            </div>
            <div class="col-sm-4">
              <div class="mb-1" style="font-size: 12px; color: var(--text-muted);">Date range</div>
              <div class="fw-bold small" style="color: var(--text-main);">Not Available</div>
            </div>
          </div>

          <div class="mb-4" style="font-size: 12px; color: var(--text-muted);">
            Included body regions: Not Available · Data completeness: Incomplete
          </div>

          <h6 class="fw-bold small mb-2" style="color: var(--text-main);">Selected Examination History</h6>
          <div class="table-responsive mb-2">
            <table class="table align-middle mb-0" style="font-size: 11px;">
              <thead>
                <tr>
                  <th class="py-2">Examination</th>
                  <th class="py-2">Date</th>
                  <th class="py-2">Body Region</th>
                  <th class="py-2">CTDIvol (mGy)</th>
                  <th class="py-2">DLP (mGy·cm)</th>
                </tr>
              </thead>
            </table>
          </div>
          <div class="mb-3 px-2" style="font-size: 12px; color: var(--text-muted);">
            ${selectedCount === '0'
              ? 'No examinations selected. This empty preview contains no calculated dose results.'
              : `${selectedCount} examination(s) selected · Dose indices are Not Available (no RDSR processed).`}
          </div>
          <div class="mb-4" style="font-size: 11px; color: var(--text-muted);">
            Each examination / event retains its own CTDIvol; values are never summed.
          </div>

          <div class="pdf-section-box mb-4">
            <div class="fw-bold small mb-2" style="color: var(--text-main);">Longitudinal Dose Summary & Methodology</div>
            <div class="fw-semibold mb-1" style="font-size: 12px; color: var(--text-main);">Eligible cumulative DLP (mGy·cm): Not Available</div>
            <div class="fw-semibold mb-3" style="font-size: 12px; color: var(--text-main);">Estimated cumulative Effective Dose (mSv): Not Available</div>
            <div style="font-size: 11px; color: var(--text-muted); line-height: 1.8;">
              <div>Cumulative results are incomplete: 0 eligible dose datasets; no calculation performed.</div>
              <div>Sum DLP only for eligible compatible records with validated units; list exclusions.</div>
              <div>Estimate Effective Dose only with valid DLP, body region and patient-category factors.</div>
              <div>k-factor: Not Available mSv / (mGy·cm) · Conversion-factor reference: Not Available.</div>
            </div>
          </div>

          <h6 class="fw-bold small mb-1" style="color: var(--text-main);">Understanding Your Results</h6>
          <p class="mb-4" style="font-size: 12px; color: var(--text-muted); line-height: 1.7;">
            CTDIvol describes standardized scanner output for each event, not a cumulative patient dose.<br>
            DLP reflects scanner output and scan length. Neither measures the dose absorbed by you.
          </p>

          <div class="pdf-section-box mb-3">
            <div class="fw-bold small mb-2" style="color: var(--text-main);">Important Information</div>
            <div style="font-size: 11px; color: var(--text-muted); line-height: 1.8;">
              <div class="mb-2">Effective Dose is an estimate, not a direct measurement of individual patient risk. This summary is informational, not diagnostic, and does not replace professional medical advice.</div>
              <div>Missing data: dates, body regions, protocols and dose indices are Not Available.<br>Incomplete / invalid records are identified and excluded from cumulative calculations.</div>
            </div>
          </div>

          ${getDocFooterHTML('Selected patient history · Missing information is never treated as zero.', 'Page 1 of 1')}
        </div>
      `;

    } else {
      // ============================================================
      // 3. Dose Analytics & DRL Report (2 Pages)
      // ============================================================
      document.getElementById('wf-bottom-note').textContent = 'Preview only · No report saved or exported.';

      pagesContainer.innerHTML = `
        <!-- Page 1 of 2 -->
        <div class="pdf-page-card">
          ${getDocHeaderHTML('Dose Analytics & DRL Report', 'PROFESSIONAL REPORT · SOURCE DATA')}

          <div class="row g-3 mb-4">
            <div class="col-sm-6">
              <div class="mb-1" style="font-size: 12px; color: var(--text-muted);">Reporting period</div>
              <div class="fw-bold small" style="color: var(--text-main);">All available dates</div>
            </div>
            <div class="col-sm-6">
              <div class="mb-1" style="font-size: 12px; color: var(--text-muted);">Scanner / protocol</div>
              <div class="fw-bold small" style="color: var(--text-main);">All scanners / All protocols</div>
            </div>
            <div class="col-sm-6">
              <div class="mb-1" style="font-size: 12px; color: var(--text-muted);">Body region</div>
              <div class="fw-bold small" style="color: var(--text-main);">All body regions</div>
            </div>
            <div class="col-sm-6">
              <div class="mb-1" style="font-size: 12px; color: var(--text-muted);">Measurement availability</div>
              <div class="fw-bold small" style="color: var(--text-main);">No usable measurements</div>
            </div>
          </div>

          <p class="small mb-4" style="color: var(--text-muted);">
            Institution-scoped group analysis. No individual patient DRL compliance result is provided.
          </p>

          <div class="pdf-section-box">
            <div class="fw-bold small mb-2" style="color: var(--text-main);">LOCAL HOSPITAL STATISTICS · n = 0 eligible examinations</div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.9;">
              <div>Local Median CTDIvol (mGy): Not Available</div>
              <div>Local 75th Percentile CTDIvol (mGy): Not Available</div>
              <div>Local Median DLP (mGy·cm): Not Available</div>
              <div>Local 75th Percentile DLP (mGy·cm): Not Available</div>
            </div>
          </div>

          <div class="pdf-section-box mb-3">
            <div class="fw-bold small mb-1" style="color: var(--text-main);">CTDIvol (mGy) and DLP (mGy·cm) comparison</div>
            <div class="mb-3" style="font-size: 11px; color: var(--text-muted);">Local median / local 75th percentile · Selected DRL Reference</div>
            <div class="fw-bold small mb-2" style="color: var(--text-main);">No matched group or documented reference available; no chart is plotted.</div>
            <div style="font-size: 11px; color: var(--text-muted); line-height: 1.7;">
              <div class="mb-2">Selected patient category / body region / protocol: Not Available. Compare only compatible groups with a documented applicable reference.</div>
              <div>The local 75th percentile is not an official National DRL. Effective Dose is not a standard DRL comparison metric.</div>
            </div>
          </div>

          <div style="font-size: 12px; color: var(--text-muted);">
            Source availability: Placeholder examination record only. No fabricated measurements are used.
          </div>

          ${getDocFooterHTML('Demo Hospital A · HSP-001 · Examination record and available RDSR data.', 'Page 1 of 2')}
        </div>

        <!-- Page 2 of 2 -->
        <div class="pdf-page-card">
          ${getDocHeaderHTML('Dose Analytics & DRL Report', 'PROFESSIONAL REPORT · CALCULATIONS & HUMAN REVIEW')}

          <div class="pdf-section-box">
            <div class="pdf-eyebrow">SYSTEM-GENERATED CALCULATIONS</div>
            <div class="fw-bold small mb-2" style="color: var(--text-main);">Calculation results & methodology</div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.8;">
              <div>CTDIvol: event-level values are kept separate and never summed.</div>
              <div>Cumulative DLP: Not Available — eligible events / units not validated.</div>
              <div>Estimated Effective Dose: Not Available. Calculation not performed.</div>
              <div>k-factor: Not Available mSv / (mGy·cm); reference: Not Available.</div>
              <div>Requires valid DLP, region, units and a matching patient-category factor.</div>
            </div>
          </div>

          <div class="pdf-section-box">
            <div class="pdf-eyebrow">SYSTEM DATA QUALITY</div>
            <div class="fw-bold small mb-1" style="color: var(--text-main);">Data quality & missing information</div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.7;">
              RDSR source, examination metadata and dose indices are Not Available. Validation checks have not run; no automated warning is inferred. Research / education only; not for clinical decisions.
            </div>
          </div>

          <div class="pdf-section-box">
            <div class="pdf-eyebrow">SYSTEM-GENERATED CALCULATIONS</div>
            <div class="fw-bold small mb-1" style="color: var(--text-main);">DRL context</div>
            <div style="font-size: 12px; color: var(--text-muted); line-height: 1.7;">
              Not Available — no compatible measurements, phantom or documented DRL source. Cohort context only; no individual pass/fail assessment.
            </div>
          </div>

          <div class="pdf-section-box mb-4">
            <div class="pdf-eyebrow">HUMAN-AUTHORED MEDICAL PHYSICIST ASSESSMENT</div>
            <div class="fw-bold small mb-1" style="color: var(--text-main);">Medical Physicist review notes</div>
            <div style="font-size: 12px; color: var(--text-muted);">No human-authored assessment has been entered.</div>
          </div>

          <div class="row g-3 mb-2">
            <div class="col-6">
              <div class="mb-1" style="font-size: 12px; color: var(--text-muted);">Reviewer name</div>
              <div id="doc-p2-reviewer" class="fw-bold small" style="color: var(--text-main);">Not Available</div>
            </div>
            <div class="col-6">
              <div class="mb-1" style="font-size: 12px; color: var(--text-muted);">Review date</div>
              <div id="doc-p2-date" class="fw-bold small" style="color: var(--text-main);">Not Available</div>
            </div>
            <div class="col-6">
              <div class="mb-1" style="font-size: 12px; color: var(--text-muted);">Approval status</div>
              <div id="doc-p2-status" class="fw-bold small" style="color: var(--text-main);">Draft</div>
            </div>
            <div class="col-6">
              <div style="font-size: 11px; color: var(--text-muted);">Approval is a separate action restricted to authorized approvers.</div>
            </div>
          </div>

          ${getDocFooterHTML('Demo Hospital A · HSP-001 · Examination record and available RDSR data.', 'Page 2 of 2')}
        </div>
      `;
    }

    // إدارة أزرار الـ Workflow (Save -> Submit for Review -> Approve)
    function handleSaveReport(btn) {
      btn.textContent = '✓ Report Saved';
      btn.disabled = true;
      document.getElementById('wf-bottom-note').innerHTML = '<span style="color: #166534; font-weight: 500;">✓ Saved in Generated Reports.</span>';
    }

    function handleSubmitReview() {
      document.getElementById('strip-report-status').textContent = 'Reviewed';
      document.getElementById('wf-status-badge').textContent = 'Reviewed';
      document.getElementById('wf-status-badge').style.backgroundColor = '#fef3c7';
      document.getElementById('wf-status-badge').style.color = '#92400e';

      const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      document.getElementById('wf-reviewer').textContent = 'Medical Physicist 1';
      document.getElementById('wf-review-date').textContent = today;

      if (document.getElementById('doc-p2-reviewer')) {
        document.getElementById('doc-p2-reviewer').textContent = 'Medical Physicist 1';
        document.getElementById('doc-p2-date').textContent = today;
        document.getElementById('doc-p2-status').textContent = 'Reviewed';
      }

      const btnReview = document.getElementById('btn-submit-review');
      btnReview.textContent = '✓ Submitted for Review';
      btnReview.disabled = true;

      const btnApprove = document.getElementById('btn-approve-report');
      btnApprove.disabled = false;
      document.getElementById('wf-bottom-note').textContent = 'Report reviewed · Ready for authorized approval.';
    }

    function handleApproveReport() {
      document.getElementById('strip-report-status').textContent = 'Approved';
      document.getElementById('strip-report-status').style.color = '#166534';
      document.getElementById('wf-status-badge').textContent = '✓ Approved';
      document.getElementById('wf-status-badge').style.backgroundColor = '#dcfce7';
      document.getElementById('wf-status-badge').style.color = '#166534';

      if (document.getElementById('doc-p2-status')) {
        document.getElementById('doc-p2-status').textContent = 'Approved';
      }

      const btnApprove = document.getElementById('btn-approve-report');
      btnApprove.textContent = '✓ Approved';
      btnApprove.disabled = true;
      document.getElementById('wf-bottom-note').innerHTML = '<span style="color: #166534; font-weight: 600;">Report officially approved for export.</span>';
    }

    // تكبير وتصغير معاينة المستند (Fullscreen Preview)
    function toggleFullscreenPreview() {
      const shell = document.getElementById('pdf-viewer-shell');
      const fsBar = document.getElementById('fullscreen-topbar');
      const normalBar = document.getElementById('normal-viewer-bar');

      shell.classList.toggle('fullscreen-active');
      fsBar.classList.toggle('d-none');
      fsBar.classList.toggle('d-flex');
      normalBar.classList.toggle('d-none');
    }