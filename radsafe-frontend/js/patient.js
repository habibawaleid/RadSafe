 let patientsData = [
      { id: 'PT-0001', age: 'Not Available', sex: 'Not Available', exams: '1 demo record', latestDate: 'Not Available', status: 'Processing Required' },
      { id: 'PT-0002', age: 'Not Available', sex: 'Not Available', exams: '1 demo record', latestDate: 'Not Available', status: 'Processing Required' },
      { id: 'PT-0003', age: 'Not Available', sex: 'Not Available', exams: '1 demo record', latestDate: 'Not Available', status: 'Processing Required' },
      { id: 'PT-0004', age: 'Not Available', sex: 'Not Available', exams: '1 demo record', latestDate: 'Not Available', status: 'Processing Required' }
    ];

    const rowsPerPage = 10; // عدد المرضى في كل صفحة
    let currentPage = 1;
    let filteredPatients = [...patientsData];

    const tbody = document.getElementById('patients-tbody');
    const searchInput = document.getElementById('search-patient-input');
    const dateSelect = document.getElementById('filter-date-select');
    const regionSelect = document.getElementById('filter-region-select');
    const clearBtn = document.getElementById('clear-filters-btn');
    const recordsLabel = document.getElementById('records-count-label');
    const paginationInfo = document.getElementById('pagination-info');
    const prevBtn = document.getElementById('prev-page-btn');
    const nextBtn = document.getElementById('next-page-btn');

    function renderTable() {
      const totalRecords = filteredPatients.length;
      const totalPages = Math.max(1, Math.ceil(totalRecords / rowsPerPage));
      if (currentPage > totalPages) currentPage = totalPages;

      const startIndex = (currentPage - 1) * rowsPerPage;
      const endIndex = Math.min(startIndex + rowsPerPage, totalRecords);
      const pageItems = filteredPatients.slice(startIndex, endIndex);

      if (pageItems.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">No matching patients found.</td></tr>`;
      } else {
        tbody.innerHTML = pageItems.map(p => `
          <tr>
            <td class="py-3 fw-semibold" style="color: var(--text-main);">${p.id}</td>
            <td class="py-3" style="color: var(--text-muted);">${p.age}</td>
            <td class="py-3" style="color: var(--text-muted);">${p.sex}</td>
            <td class="py-3" style="color: var(--text-muted);">${p.exams}</td>
            <td class="py-3" style="color: var(--text-muted);">${p.latestDate}</td>
            <td class="py-3" style="color: var(--text-muted);">${p.status}</td>
            <td class="py-3 text-end">
              <a href="patient-profile.html?id=${p.id}" class="btn-view-profile">View Profile</a>
            </td>
          </tr>
        `).join('');
      }

      // تحديث العدادات وحالة أزرار Previous / Next
      recordsLabel.textContent = `${totalRecords} records`;
      paginationInfo.textContent = `Showing ${pageItems.length} of ${totalRecords} records · Page ${currentPage} of ${totalPages}`;
      prevBtn.disabled = currentPage <= 1;
      nextBtn.disabled = currentPage >= totalPages;
    }

    function applyFilters() {
      const query = searchInput.value.trim().toLowerCase();
      filteredPatients = patientsData.filter(p => p.id.toLowerCase().includes(query));
      currentPage = 1;
      renderTable();
    }

    searchInput.addEventListener('input', applyFilters);

    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      dateSelect.value = '';
      regionSelect.value = '';
      applyFilters();
    });

    prevBtn.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        renderTable();
      }
    });

    nextBtn.addEventListener('click', () => {
      const totalPages = Math.ceil(filteredPatients.length / rowsPerPage);
      if (currentPage < totalPages) {
        currentPage++;
        renderTable();
      }
    });

    // تشغيل الجدول عند فتح الصفحة
    renderTable();