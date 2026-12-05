const emailInput = document.getElementById('login-email');
    const passwordInput = document.getElementById('login-password');
    const toggleBtn = document.getElementById('toggle-password-btn');
    const toggleIcon = document.getElementById('toggle-password-icon');
    const errorBanner = document.getElementById('login-error-banner');
    // إظهار وإخفاء الباسورد
    toggleBtn.addEventListener('click', () => {
      const isPassword = passwordInput.type === 'password';
      passwordInput.type = isPassword ? 'text' : 'password';
      toggleIcon.className = isPassword ? 'bi bi-eye-slash' : 'bi bi-eye';
    });
    // إزالة حالة الخطأ من الحقلين بمجرد الكتابة
    [emailInput, passwordInput].forEach(inp => {
      inp.addEventListener('input', () => {
        emailInput.classList.remove('input-error');
        passwordInput.classList.remove('input-error');
        errorBanner.classList.add('d-none');
      });
    });
    // التحقق من البيانات وتوجيه المستخدم حسب دوره
    document.getElementById('login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = emailInput.value.trim();
      const password = passwordInput.value.trim();
      if (!email || !password || password.length < 4 || password.toLowerCase() === 'wrong') {
        emailInput.classList.add('input-error');
        passwordInput.classList.add('input-error');
        errorBanner.classList.remove('d-none');
        return;
      }
      const isAdmin = email.toLowerCase().includes('admin');
      localStorage.setItem('radsafe_user', JSON.stringify({
        email: email,
        role: isAdmin ? 'System Admin' : 'Medical Physicist',
        name: isAdmin ? 'System Admin 1' : 'Medical Physicist 1',
        userId: isAdmin ? 'ADM-001' : 'MP-001',
        hospital: 'Demo Hospital A',
        hospitalId: 'HSP-001'
      }));
      window.location.href = isAdmin ? 'pages/admin-dashboard.html' : 'pages/dashboard.html';
    });