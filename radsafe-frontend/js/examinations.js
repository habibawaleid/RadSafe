 let examinationsData = [
      { examId: 'EX-0001', patientId: 'PT-0001', date: 'Not Available', region: 'Not Available', scanner: 'Not Available', ctdivol: 'Not Available', dlp: 'Not Available', effDose: 'Not Available', status: 'Processing Required' },
      { examId: 'EX-0001', patientId: 'PT-0002', date: 'Not Available', region: 'Not Available', scanner: 'Not Available', ctdivol: 'Not Available', dlp: 'Not Available', effDose: 'Not Available', status: 'Processing Required' },
      { examId: 'EX-0001', patientId: 'PT-0003', date: 'Not Available', region: 'Not Available', scanner: 'Not Available', ctdivol: 'Not Available', dlp: 'Not Available', effDose: 'Not Available', status: 'Processing Required' },
      { examId: 'EX-0001', patientId: 'PT-0004', date: 'Not Available', region: 'Not Available', scanner: 'Not Available', ctdivol: 'Not Available', dlp: 'Not Available', effDose: 'Not Available', status: 'Processing Required' }
    ];

    const rowsPerPage = 10;
    let currentPage = 1;
    let filteredExams = [...examinationsData];

    const tbody = document.getElementById('examinations-tbody');
    const searchInput = document.getElementById('search-exam-patient-input');
    const paginationInfo = document.getElementById('exams-pagination-info');
    const prevBtn = document.getElementById('exams-prev-btn');
    const nextBtn = document.getElementById('exams-next-btn');

    function renderExamsTable() {
      const totalRecords = filteredExams.length;
      const totalPages = Math.max(1, Math.ceil(totalRecords / rowsPerPage));
      if (currentPage > totalPages) currentPage = totalPages;

      const startIndex = (currentPage - 1) * rowsPerPage;
      const endIndex = Math.min(startIndex + rowsPerPage, totalRecords);
      const pageItems = filteredExams.slice(startIndex, endIndex);

      if (pageItems.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="text-center py-4 text-muted">No matching examinations found.</td></tr>`;
      } else {
        tbody.innerHTML = pageItems.map(item => `
          <tr>
            <td class="py-3">
              <div class="fw-semibold" style="color: var(--text-main);">${item.examId}</div>
              <div style="font-size: 11px; color: var(--text-muted);">${item.patientId}</div>
            </td>
            <td class="py-3" style="color: var(--text-muted);">${item.date}</td>
            <td class="py-3" style="color: var(--text-muted);">${item.region}</td>
            <td class="py-3" style="color: var(--text-muted);">${item.scanner}</td>
            <td class="py-3" style="color: var(--text-muted);">${item.ctdivol}</td>
            <td class="py-3" style="color: var(--text-muted);">${item.dlp}</td>
            <td class="py-3" style="color: var(--text-muted);">${item.effDose}</td>
            <td class="py-3" style="color: var(--text-muted);">${item.status}</td>
            <td class="py-3 text-end">
              <a href="exam-details.html?examId=${item.examId}&patientId=${item.patientId}" class="text-decoration-none fw-medium" style="color: var(--primary-color);">
                View →
              </a>
            </td>
          </tr>
        `).join('');
      }

      paginationInfo.textContent = `Showing ${pageItems.length} of ${totalRecords} records · Page ${currentPage} of ${totalPages}`;
      prevBtn.disabled = currentPage <= 1;
      nextBtn.disabled = currentPage >= totalPages;
    }

    searchInput.addEventListener('input', () => {
      const query = searchInput.value.trim().toLowerCase();
      filteredExams = examinationsData.filter(item =>
        item.patientId.toLowerCase().includes(query) || item.examId.toLowerCase().includes(query)
      );
      currentPage = 1;
      renderExamsTable();
    });

    prevBtn.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        renderExamsTable();
      }
    });

    nextBtn.addEventListener('click', () => {
      const totalPages = Math.ceil(filteredExams.length / rowsPerPage);
      if (currentPage < totalPages) {
        currentPage++;
        renderExamsTable();
      }
    });

    renderExamsTable();
