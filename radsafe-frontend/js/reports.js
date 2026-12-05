   let selectedReportType = 'Examination Dose Report';
    let generatedCount = 0;

    const sectionExamDose = document.getElementById('config-exam-dose');
    const sectionPatientSummary = document.getElementById('config-patient-summary');
    const sectionDrlReport = document.getElementById('config-drl-report');

    function selectReportType(cardEl) {
      document.querySelectorAll('.report-type-card').forEach(c => c.classList.remove('selected'));
      cardEl.classList.add('selected');
      selectedReportType = cardEl.getAttribute('data-report-type');

      // إخفاء الكل وإظهار الفورم المطابق لنوع التقرير المختار
      sectionExamDose.classList.add('d-none');
      sectionPatientSummary.classList.add('d-none');
      sectionDrlReport.classList.add('d-none');

      if (selectedReportType === 'Examination Dose Report') {
        sectionExamDose.classList.remove('d-none');
      } else if (selectedReportType === 'Patient Dose Summary') {
        sectionPatientSummary.classList.remove('d-none');
      } else if (selectedReportType === 'Dose Analytics & DRL Report') {
        sectionDrlReport.classList.remove('d-none');
      }
    }

    // تحديث بيانات Step 1 و Step 2 و Step 3 في تقرير Patient Dose Summary
    function updatePatientSummarySelection() {
      const pid = document.getElementById('sum-patient-select').value;
      document.getElementById('sum-selected-pid-box').textContent = pid;
      document.getElementById('sum-table-pid').textContent = pid;
      document.getElementById('step3-pid').textContent = pid;
      document.getElementById('cb-ex-0001').checked = false;
      updateStep3Summary();
    }

    function updateStep3Summary() {
      const checkedCount = document.querySelectorAll('.exam-select-cb:checked').length;
      document.getElementById('step3-count').textContent = checkedCount;
      document.getElementById('sum-selected-status-text').textContent = checkedCount === 0
        ? 'No examinations selected. 0 eligible dose datasets are available.'
        : `${checkedCount} examination selected. 0 eligible dose datasets are available.`;
    }

    function toggleSelectAllExams() {
      const cb = document.getElementById('cb-ex-0001');
      cb.checked = !cb.checked;
      updateStep3Summary();
    }

    // قراءة بارامترات الرابط لو جايين من صفحة المريض أو الفحص أو DRL
    const params = new URLSearchParams(window.location.search);
    if (params.get('patient')) {
      const pid = params.get('patient');
      document.getElementById('rep-patient-select').value = pid;
      document.getElementById('sum-patient-select').value = pid;
      updatePatientSummarySelection();
    }
    if (params.get('type') === 'summary') {
      const summaryCard = document.querySelector('[data-report-type="Patient Dose Summary"]');
      if (summaryCard) selectReportType(summaryCard);
    } else if (params.get('type') === 'drl') {
      const drlCard = document.querySelector('[data-report-type="Dose Analytics & DRL Report"]');
      if (drlCard) selectReportType(drlCard);
    }

    function getReportTargetText() {
      if (selectedReportType === 'Examination Dose Report') {
        return `${document.getElementById('rep-patient-select').value} / ${document.getElementById('rep-exam-select').value}`;
      } else if (selectedReportType === 'Patient Dose Summary') {
        const pid = document.getElementById('sum-patient-select').value;
        const count = document.querySelectorAll('.exam-select-cb:checked').length;
        return `${pid} (${count} selected exam${count === 1 ? '' : 's'})`;
      } else {
        return 'Hospital Group (HSP-001)';
      }
    }

    function openReportPreview() {
      const pid = selectedReportType === 'Patient Dose Summary'
        ? document.getElementById('sum-patient-select').value
        : document.getElementById('rep-patient-select').value;
      const exam = document.getElementById('rep-exam-select').value;
      const count = document.querySelectorAll('.exam-select-cb:checked').length;

      window.location.href = `report-preview.html?reportType=${encodeURIComponent(selectedReportType)}&patient=${encodeURIComponent(pid)}&exam=${encodeURIComponent(exam)}&count=${count}`;
    }
    function saveGeneratedReport() {
      const tbody = document.getElementById('generated-reports-tbody');
      const emptyRow = document.getElementById('empty-reports-row');
      if (emptyRow) emptyRow.remove();

      generatedCount++;
      const targetText = getReportTargetText();
      const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

      const newRow = `
        <tr>
          <td class="py-3 fw-semibold" style="color: var(--text-main);">RPT-000${generatedCount} · ${selectedReportType}</td>
          <td class="py-3" style="color: var(--text-muted);">${selectedReportType}</td>
          <td class="py-3" style="color: var(--text-muted);">${targetText}</td>
          <td class="py-3" style="color: var(--text-muted);">Medical Physicist 1</td>
          <td class="py-3" style="color: var(--text-muted);">${today}</td>
          <td class="py-3"><span class="badge" style="background-color: #dcfce7; color: #166534;">Draft Saved</span></td>
          <td class="py-3 text-end">
            <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none fw-medium" style="color: var(--primary-color);" onclick="window.print()">Download PDF</button>
          </td>
        </tr>
      `;
      tbody.insertAdjacentHTML('beforeend', newRow);
      document.getElementById('generated-reports-count').textContent = `${generatedCount} report${generatedCount > 1 ? 's' : ''}`;

      const modalEl = document.getElementById('reportPreviewModal');
      bootstrap.Modal.getInstance(modalEl).hide();
    }