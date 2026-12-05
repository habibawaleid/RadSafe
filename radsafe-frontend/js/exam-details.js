    const urlParams = new URLSearchParams(window.location.search);
    const examId = urlParams.get('examId') || 'EX-0001';
    const patientId = urlParams.get('patientId') || urlParams.get('id') || 'PT-0001';

    document.getElementById('exam-subtitle').textContent = `${examId} · Demo record · No processed source RDSR`;
    document.getElementById('detail-patient-id').textContent = patientId;
    document.getElementById('detail-exam-id').textContent = examId;
    document.getElementById('back-to-profile-link').href = `patient-profile.html?id=${encodeURIComponent(patientId)}`;
    document.getElementById('gen-physicist-report-btn').href = `reports.html?type=physicist&exam=${encodeURIComponent(examId)}`;
    document.getElementById('gen-patient-summary-btn').href = `reports.html?type=summary&patient=${encodeURIComponent(patientId)}`;

    // تفاعل حفظ ملاحظات الفيزيائي الطبي
    const notesInput = document.getElementById('physicist-notes-input');
    const saveNotesBtn = document.getElementById('save-notes-btn');
    const notesMetaInfo = document.getElementById('notes-meta-info');

    saveNotesBtn.addEventListener('click', () => {
      const noteText = notesInput.value.trim();
      if (!noteText) {
        notesMetaInfo.innerHTML = '<span class="text-danger">Please enter a note before saving.</span>';
        return;
      }
      const now = new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
      notesMetaInfo.innerHTML = `<span style="color: #166534; font-weight: 500;">✓ Saved by Medical Physicist 1 (MP-001) · ${now}</span>`;
    });