
    let usersList = [
      { id: 'ADM-001', name: 'System Admin', email: 'admin@radsafe.demo', role: 'System Admin', hospital: 'System-wide', status: 'Active' },
      { id: 'MP-001', name: 'Medical Physicist 1', email: 'mp-001@hospital-a.demo', role: 'Medical Physicist', hospital: 'Demo Hospital A', status: 'Active' },
      { id: 'MP-002', name: 'Medical Physicist 2', email: 'mp-002@hospital-b.demo', role: 'Medical Physicist', hospital: 'Demo Hospital B', status: 'Active' }
    ];

    let pendingStatusUserIndex = -1;

    const urlParams = new URLSearchParams(window.location.search);
    const initialHospitalFilter = urlParams.get('hospital');
    if (initialHospitalFilter) {
      document.getElementById('filter-hospital-select').value = initialHospitalFilter;
    }

    const userModal = new bootstrap.Modal(document.getElementById('userModal'));
    const adminLockModal = new bootstrap.Modal(document.getElementById('adminLockModal'));
    const confirmStatusModal = new bootstrap.Modal(document.getElementById('confirmStatusModal'));
    const accountUpdatedModal = new bootstrap.Modal(document.getElementById('accountUpdatedModal'));
    const resetPassModal = new bootstrap.Modal(document.getElementById('resetPassModal'));

    const nameInp = document.getElementById('modal-user-name');
    const idInp = document.getElementById('modal-user-id');
    const emailInp = document.getElementById('modal-user-email');
    const hospSelect = document.getElementById('modal-user-hospital-select');
    const hospLocked = document.getElementById('modal-user-hospital-locked');
    const passInp = document.getElementById('modal-user-password');
    const validationMsg = document.getElementById('modal-validation-msg');

    function clearModalValidation() {
      [nameInp, idInp, emailInp, hospSelect, passInp].forEach(el => el.classList.remove('input-error'));
      validationMsg.classList.add('d-none');
    }

    [nameInp, idInp, emailInp, hospSelect, passInp].forEach(el => {
      el.addEventListener('input', () => el.classList.remove('input-error'));
      el.addEventListener('change', () => el.classList.remove('input-error'));
    });

    function syncRoleUI(selectedRole) {
      const adminLabel = document.getElementById('label-role-admin');
      const physLabel = document.getElementById('label-role-physicist');

      if (selectedRole === 'System Admin') {
        adminLabel.className = 'role-radio-item selected-dark';
        physLabel.className = 'role-radio-item';
        hospSelect.classList.add('d-none');
        hospSelect.classList.remove('input-error');
        hospLocked.classList.remove('d-none');
      } else {
        adminLabel.className = 'role-radio-item';
        physLabel.className = 'role-radio-item selected';
        hospSelect.classList.remove('d-none');
        hospLocked.classList.add('d-none');
      }
    }

    document.querySelectorAll('input[name="userRoleRadio"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        syncRoleUI(e.target.value);
      });
    });

    function renderUsers() {
      const search = document.getElementById('search-user-input').value.trim().toLowerCase();
      const roleFilter = document.getElementById('filter-role-select').value;
      const hospitalFilter = document.getElementById('filter-hospital-select').value;
      const statusFilter = document.getElementById('filter-status-select').value;

      const filtered = usersList.filter(u => {
        const matchSearch = u.id.toLowerCase().includes(search) || u.name.toLowerCase().includes(search);
        const matchRole = roleFilter === 'all' || u.role === roleFilter;
        const matchHosp = hospitalFilter === 'all' || u.hospital === hospitalFilter;
        const matchStat = statusFilter === 'all' || u.status === statusFilter;
        return matchSearch && matchRole && matchHosp && matchStat;
      });

      const tbody = document.getElementById('users-table-body');
      tbody.innerHTML = filtered.map((u) => {
        const originalIndex = usersList.findIndex(item => item.id === u.id);
        const isActive = u.status === 'Active';
        return `
          <tr>
            <td class="fw-bold">${u.id}</td>
            <td>${u.name}</td>
            <td>${u.role}</td>
            <td>${u.hospital}</td>
            <td><span class="status-pill ${isActive ? 'active' : 'inactive'}">${u.status}</span></td>
            <td>
              <button type="button" class="action-link" onclick="openEditUserModal(${originalIndex})">Edit User</button>
              <button type="button" class="action-link" onclick="handleToggleUserStatus(${originalIndex})">${isActive ? 'Deactivate' : 'Reactivate'}</button>
              <button type="button" class="action-link" onclick="openResetPassword('${u.id}')">Reset Password</button>
            </td>
          </tr>
        `;
      }).join('');

      const activeCount = usersList.filter(u => u.status === 'Active').length;
      document.getElementById('accounts-summary-top').textContent = `${usersList.length} accounts · ${activeCount} active`;
      document.getElementById('accounts-showing-text').textContent = filtered.length > 0
        ? `Showing 1–${filtered.length} of ${filtered.length} accounts`
        : 'No matching accounts found';
    }

    function openAddUserModal() {
      clearModalValidation();
      document.getElementById('userModalTitle').textContent = 'Add User';
      document.getElementById('userModalSubmitBtn').textContent = 'Create Account';
      document.getElementById('edit-user-index').value = '-1';

      nameInp.value = '';
      idInp.value = '';
      idInp.readOnly = false;
      emailInp.value = '';
      emailInp.placeholder = 'name@hospital.org';

      document.querySelector('input[name="userRoleRadio"][value="Medical Physicist"]').checked = true;
      syncRoleUI('Medical Physicist');

      hospSelect.value = '';
      passInp.value = '';
      passInp.placeholder = 'Enter a temporary password';
      passInp.readOnly = false;

      userModal.show();
    }

    function openEditUserModal(index) {
      clearModalValidation();
      const u = usersList[index];
      document.getElementById('userModalTitle').textContent = `Edit User · ${u.id}`;
      document.getElementById('userModalSubmitBtn').textContent = 'Save Changes';
      document.getElementById('edit-user-index').value = index;

      nameInp.value = u.name;
      idInp.value = u.id;
      idInp.readOnly = true;

      emailInp.value = u.email || '';
      emailInp.placeholder = 'Enter account email';

      document.querySelector(`input[name="userRoleRadio"][value="${u.role}"]`).checked = true;
      syncRoleUI(u.role);

      if (u.role === 'Medical Physicist') {
        hospSelect.value = u.hospital;
      }

      passInp.value = 'Unchanged — use Reset Password';
      passInp.readOnly = true;

      userModal.show();
    }

    document.getElementById('userForm').addEventListener('submit', (e) => {
      e.preventDefault();
      clearModalValidation();

      const idx = parseInt(document.getElementById('edit-user-index').value, 10);
      const id = idInp.value.trim();
      const name = nameInp.value.trim();
      const email = emailInp.value.trim();
      const role = document.querySelector('input[name="userRoleRadio"]:checked').value;
      const hospital = role === 'System Admin' ? 'System-wide' : hospSelect.value;
      const password = passInp.value.trim();

      let hasError = false;

      if (!name) {
        nameInp.classList.add('input-error');
        hasError = true;
      }
      if (!id) {
        idInp.classList.add('input-error');
        hasError = true;
      }
      if (!email || !email.includes('@')) {
        emailInp.classList.add('input-error');
        hasError = true;
      }
      if (role === 'Medical Physicist' && !hospital) {
        hospSelect.classList.add('input-error');
        hasError = true;
      }
      if (idx === -1 && !password) {
        passInp.classList.add('input-error');
        hasError = true;
      }

      const isDuplicateId = usersList.some((u, i) => i !== idx && u.id.toLowerCase() === id.toLowerCase());
      const isDuplicateEmail = usersList.some((u, i) => i !== idx && u.email && u.email.toLowerCase() === email.toLowerCase());

      if (isDuplicateId) {
        idInp.classList.add('input-error');
        hasError = true;
      }
      if (isDuplicateEmail) {
        emailInp.classList.add('input-error');
        hasError = true;
      }

      if (hasError) {
        validationMsg.classList.remove('d-none');
        return;
      }

      if (idx === -1) {
        usersList.push({ id, name, email, role, hospital, status: 'Active' });
      } else {
        usersList[idx] = { ...usersList[idx], name, email, role, hospital };
      }
      userModal.hide();
      renderUsers();
    });

    // فتح مودال التأكيد المناسب عند الضغط على Deactivate أو Reactivate
    function handleToggleUserStatus(index) {
      const u = usersList[index];
      if (u.id === 'ADM-001') {
        adminLockModal.show();
        return;
      }

      pendingStatusUserIndex = index;
      const isActive = u.status === 'Active';

      document.getElementById('confirmStatusTitle').textContent = isActive
        ? `Deactivate ${u.id}?`
        : `Reactivate ${u.id}?`;

      document.getElementById('confirmStatusBody').textContent = isActive
        ? 'This account will lose sign-in access. Its hospital assignment and examination records will be retained.'
        : 'This account will regain sign-in access to its assigned hospital records.';

      document.getElementById('confirmStatusActionBtn').textContent = isActive
        ? 'Deactivate'
        : 'Reactivate';

      confirmStatusModal.show();
    }

    // تنفيذ التغيير وعرض مودال Account updated عند الضغط على زر التأكيد
    document.getElementById('confirmStatusActionBtn').addEventListener('click', () => {
      if (pendingStatusUserIndex === -1) return;

      const u = usersList[pendingStatusUserIndex];
      const wasActive = u.status === 'Active';
      u.status = wasActive ? 'Inactive' : 'Active';

      confirmStatusModal.hide();
      renderUsers();

      document.getElementById('accountUpdatedBody').textContent = wasActive
        ? `${u.id} deactivated. Hospital assignment and records retained.`
        : `${u.id} reactivated. Sign-in access restored.`;

      accountUpdatedModal.show();
      pendingStatusUserIndex = -1;
    });

    function openResetPassword(userId) {
      document.getElementById('reset-pass-desc').textContent = `Temporary password generated for ${userId}:`;
      document.getElementById('temp-pass-input').value = `RadSafe@${Math.floor(1000 + Math.random() * 9000)}`;
      resetPassModal.show();
    }

    ['search-user-input', 'filter-role-select', 'filter-hospital-select', 'filter-status-select'].forEach(id => {
      document.getElementById(id).addEventListener('input', renderUsers);
      document.getElementById(id).addEventListener('change', renderUsers);
    });

    renderUsers();
