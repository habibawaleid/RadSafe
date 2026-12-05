 let hospitalsList = [
      { id: 'HSP-001', name: 'Demo Hospital A', physicistId: 'MP-001', physicistName: 'Medical Physicist 1', usersCount: 1, status: 'Active' },
      { id: 'HSP-002', name: 'Demo Hospital B', physicistId: 'MP-002', physicistName: 'Medical Physicist 2', usersCount: 1, status: 'Active' }
    ];

    const allPhysicists = [
      { id: 'MP-001', name: 'Medical Physicist 1' },
      { id: 'MP-002', name: 'Medical Physicist 2' }
    ];

    let pendingHospitalStatusIndex = -1;

    const hospitalModal = new bootstrap.Modal(document.getElementById('hospitalModal'));
    const assignedUserModal = new bootstrap.Modal(document.getElementById('assignedUserModal'));
    const confirmHospitalStatusModal = new bootstrap.Modal(document.getElementById('confirmHospitalStatusModal'));
    const hospitalUpdatedModal = new bootstrap.Modal(document.getElementById('hospitalUpdatedModal'));

    const hospNameInp = document.getElementById('modal-hospital-name');
    const hospIdInp = document.getElementById('modal-hospital-id');
    const hospStatusSelect = document.getElementById('modal-hospital-status');
    const hospPhysSelect = document.getElementById('modal-hospital-physicist');
    const hospValidationMsg = document.getElementById('hospital-validation-msg');

    function clearHospitalValidation() {
      [hospNameInp, hospIdInp].forEach(el => el.classList.remove('input-error'));
      hospValidationMsg.classList.add('d-none');
    }

    [hospNameInp, hospIdInp].forEach(el => {
      el.addEventListener('input', () => el.classList.remove('input-error'));
    });

    function populatePhysicistDropdown(editIndex) {
      const currentHosp = editIndex !== -1 ? hospitalsList[editIndex] : null;
      const assignedIds = hospitalsList
        .filter((_, i) => i !== editIndex && _.physicistId)
        .map(h => h.physicistId);

      const availablePhysicists = allPhysicists.filter(p => !assignedIds.includes(p.id));

      let optionsHTML = '';
      if (editIndex === -1) {
        optionsHTML += `<option value="Unassigned">None — assign later</option>`;
      } else {
        optionsHTML += `<option value="Unassigned">None — unassign</option>`;
      }

      availablePhysicists.forEach(p => {
        const selected = currentHosp && currentHosp.physicistId === p.id ? 'selected' : '';
        optionsHTML += `<option value="${p.id}|${p.name}" ${selected}>${p.id} · ${p.name}</option>`;
      });

      hospPhysSelect.innerHTML = optionsHTML;

      const availNote = document.getElementById('physicist-availability-note');
      const mapNote = document.getElementById('physicist-mapping-note');

      if (editIndex === -1) {
        availNote.textContent = availablePhysicists.length === 0
          ? 'No unassigned Medical Physicists available.'
          : `${availablePhysicists.length} unassigned Medical Physicist(s) available.`;
        const mappings = hospitalsList
          .filter(h => h.physicistId)
          .map(h => `${h.physicistId} → ${h.name}`)
          .join(' · ');
        mapNote.textContent = mappings || 'No current hospital assignments.';
      } else {
        availNote.textContent = currentHosp.physicistId
          ? 'Current assignment retained. No other available Medical Physicists.'
          : 'No Medical Physicist currently assigned.';
        mapNote.textContent = 'Only the current or an available Medical Physicist may be selected.';
      }
    }

    function renderHospitals() {
      const search = document.getElementById('search-hospital-input').value.trim().toLowerCase();
      const statusFilter = document.getElementById('filter-hospital-status').value;

      const filtered = hospitalsList.filter(h => {
        const matchSearch = h.id.toLowerCase().includes(search) || h.name.toLowerCase().includes(search);
        const matchStatus = statusFilter === 'all' || h.status === statusFilter;
        return matchSearch && matchStatus;
      });

      const tbody = document.getElementById('hospitals-table-body');
      tbody.innerHTML = filtered.map(h => {
        const originalIndex = hospitalsList.findIndex(item => item.id === h.id);
        const isActive = h.status === 'Active';
        const physicistHTML = h.physicistId
          ? `<div class="fw-medium">${h.physicistId}</div><div style="font-size: 11px; color: var(--text-muted);">${h.physicistName}</div>`
          : `<span class="text-muted">Unassigned</span>`;

        return `
          <tr>
            <td class="fw-bold">${h.id}</td>
            <td>${h.name}</td>
            <td>${physicistHTML}</td>
            <td>${h.usersCount} ${h.usersCount === 1 ? 'user' : 'users'}</td>
            <td><span class="status-pill ${isActive ? 'active' : 'inactive'}">${h.status}</span></td>
            <td>
              <div class="actions-inline-group">
                <button type="button" class="action-link" onclick="openEditHospitalModal(${originalIndex})">Edit Hospital</button>
                <button type="button" class="action-link" onclick="handleToggleHospitalStatus(${originalIndex})">${isActive ? 'Deactivate' : 'Reactivate'}</button>
                <button type="button" class="action-link" onclick="openAssignedUserModal(${originalIndex})">View Assigned Users</button>
              </div>
            </td>
          </tr>
        `;
      }).join('');

      const activeCount = hospitalsList.filter(h => h.status === 'Active').length;
      document.getElementById('hospitals-summary-top').textContent = `${hospitalsList.length} hospitals · ${activeCount} active`;
      document.getElementById('hospitals-showing-text').textContent = filtered.length > 0
        ? `Showing 1–${filtered.length} of ${filtered.length} hospitals`
        : 'No matching hospitals found';
    }

    function openAddHospitalModal() {
      clearHospitalValidation();
      document.getElementById('hospitalModalTitle').textContent = 'Add Hospital';
      document.getElementById('hospitalModalSubtitle').textContent = 'Create a hospital and optionally assign a Medical Physicist.';
      document.getElementById('edit-hospital-index').value = '-1';

      hospNameInp.value = '';
      hospIdInp.value = '';
      hospIdInp.placeholder = 'e.g. HSP-003';
      hospIdInp.readOnly = false;
      hospStatusSelect.value = 'Active';

      populatePhysicistDropdown(-1);
      hospitalModal.show();
    }

    function openEditHospitalModal(index) {
      clearHospitalValidation();
      const h = hospitalsList[index];
      document.getElementById('hospitalModalTitle').textContent = `Edit Hospital · ${h.id}`;
      document.getElementById('hospitalModalSubtitle').textContent = 'Update basic information without changing hospital ownership.';
      document.getElementById('edit-hospital-index').value = index;

      hospNameInp.value = h.name;
      hospIdInp.value = `${h.id} — read-only`;
      hospIdInp.readOnly = true;
      hospStatusSelect.value = h.status;

      populatePhysicistDropdown(index);
      hospitalModal.show();
    }

    document.getElementById('hospitalForm').addEventListener('submit', (e) => {
      e.preventDefault();
      clearHospitalValidation();

      const idx = parseInt(document.getElementById('edit-hospital-index').value, 10);
      const name = hospNameInp.value.trim();
      const rawId = hospIdInp.value.trim();
      const id = idx === -1 ? rawId : hospitalsList[idx].id;
      const status = hospStatusSelect.value;
      const physVal = hospPhysSelect.value;

      let hasError = false;

      if (!name) {
        hospNameInp.classList.add('input-error');
        hasError = true;
      }
      if (idx === -1 && !rawId) {
        hospIdInp.classList.add('input-error');
        hasError = true;
      }

      const isDuplicateId = idx === -1 && hospitalsList.some(h => h.id.toLowerCase() === id.toLowerCase());
      const isDuplicateName = hospitalsList.some((h, i) => i !== idx && h.name.toLowerCase() === name.toLowerCase());

      if (isDuplicateId) {
        hospIdInp.classList.add('input-error');
        hasError = true;
      }
      if (isDuplicateName) {
        hospNameInp.classList.add('input-error');
        hasError = true;
      }

      if (hasError) {
        hospValidationMsg.classList.remove('d-none');
        return;
      }

      let physicistId = '';
      let physicistName = '';
      let usersCount = 0;

      if (physVal !== 'Unassigned') {
        const parts = physVal.split('|');
        physicistId = parts[0];
        physicistName = parts[1];
        usersCount = 1;
      }

      if (idx === -1) {
        hospitalsList.push({ id, name, physicistId, physicistName, usersCount, status });
      } else {
        hospitalsList[idx] = { ...hospitalsList[idx], name, physicistId, physicistName, usersCount, status };
      }
      hospitalModal.hide();
      renderHospitals();
    });

    // فتح مودال التأكيد المناسب عند الضغط على Deactivate أو Reactivate
    function handleToggleHospitalStatus(index) {
      pendingHospitalStatusIndex = index;
      const h = hospitalsList[index];
      const isActive = h.status === 'Active';

      document.getElementById('confirmHospStatusTitle').textContent = isActive
        ? `Deactivate ${h.id}?`
        : `Reactivate ${h.id}?`;

      document.getElementById('confirmHospStatusBody').textContent = isActive
        ? `Suspend access to ${h.name} for its assigned Medical Physicist. No records will be transferred between hospitals.`
        : `Restore access to ${h.name} for its assigned Medical Physicist only. No records will be transferred between hospitals.`;

      document.getElementById('confirmHospStatusBtn').textContent = isActive
        ? 'Deactivate'
        : 'Reactivate';

      confirmHospitalStatusModal.show();
    }

    // تنفيذ التغيير وعرض مودال Hospital updated
    document.getElementById('confirmHospStatusBtn').addEventListener('click', () => {
      if (pendingHospitalStatusIndex === -1) return;

      const h = hospitalsList[pendingHospitalStatusIndex];
      const wasActive = h.status === 'Active';
      h.status = wasActive ? 'Inactive' : 'Active';

      confirmHospitalStatusModal.hide();
      renderHospitals();

      document.getElementById('hospitalUpdatedBody').textContent = wasActive
        ? `${h.id} deactivated. Examination history retained.`
        : `${h.id} reactivated. Access remains hospital-scoped.`;

      hospitalUpdatedModal.show();
      pendingHospitalStatusIndex = -1;
    });

    function openAssignedUserModal(index) {
      const h = hospitalsList[index];
      document.getElementById('assignedUserModalTitle').textContent = `Assigned user · ${h.id}`;

      const bodyEl = document.getElementById('assignedUserModalBody');
      if (h.physicistId) {
        bodyEl.innerHTML = `
          <div>${h.physicistId} — ${h.physicistName}</div>
          <div>Assigned hospital: ${h.name}</div>
          <div>Scope: ${h.id} records only. No cross-hospital access.</div>
        `;
      } else {
        bodyEl.innerHTML = `
          <div>No Medical Physicist assigned yet.</div>
          <div>Assigned hospital: ${h.name}</div>
          <div>Scope: ${h.id} records only.</div>
        `;
      }
      assignedUserModal.show();
    }

    document.getElementById('search-hospital-input').addEventListener('input', renderHospitals);
    document.getElementById('filter-hospital-status').addEventListener('change', renderHospitals);

    renderHospitals();