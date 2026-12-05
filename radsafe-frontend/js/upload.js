 const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('rdsr-file-input');
    const browseBtn = document.getElementById('browse-btn');
    const fileNameDisplay = document.getElementById('selected-file-name');
    const clearFileBtn = document.getElementById('clear-file-btn');
    const uploadBtn = document.getElementById('upload-submit-btn');

    let selectedFile = null;

    // فتح نافذة اختيار الملف
    browseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      fileInput.click();
    });
    dropZone.addEventListener('click', () => fileInput.click());

    // التعامل مع اختيار الملف
    fileInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        handleFileSelection(e.target.files[0]);
      }
    });

    // السحب والإفلات (Drag & Drop)
    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('dragover');
    });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('dragover');
      if (e.dataTransfer.files.length > 0) {
        handleFileSelection(e.dataTransfer.files[0]);
      }
    });

    function handleFileSelection(file) {
      selectedFile = file;
      const sizeKB = (file.size / 1024).toFixed(1);
      fileNameDisplay.innerHTML = `<strong style="color: var(--text-main);">${file.name}</strong> <span class="ms-1">(${sizeKB} KB)</span>`;
      clearFileBtn.classList.remove('d-none');
      uploadBtn.disabled = false;
    }

    // مسح الملف المختار
    clearFileBtn.addEventListener('click', () => {
      selectedFile = null;
      fileInput.value = '';
      fileNameDisplay.textContent = 'No file selected yet.';
      clearFileBtn.classList.add('d-none');
      uploadBtn.disabled = true;
    });

    // محاكاة عملية الرفع والمعالجة (Prototype Preview)
    uploadBtn.addEventListener('click', () => {
      if (!selectedFile) return;

      uploadBtn.disabled = true;
      uploadBtn.textContent = 'Processing...';
      document.getElementById('processing-overall-status').innerHTML = '<span style="color: var(--primary-color); font-weight: 600;">Processing...</span>';

      const steps = ['step-1-status', 'step-2-status', 'step-3-status', 'step-4-status'];
      steps.forEach((stepId, index) => {
        setTimeout(() => {
          const el = document.getElementById(stepId);
          el.innerHTML = '<span style="color: #166534; font-weight: 600;">✓ Completed</span>';
        }, (index + 1) * 400);
      });

      setTimeout(() => {
        uploadBtn.textContent = 'Upload RDSR';
        document.getElementById('uploaded-count-badge').textContent = '1 uploaded file';
        document.getElementById('processing-overall-status').innerHTML = '<span style="color: #166534; font-weight: 600;">Processed Successfully</span>';
        
        // عرض بيانات تجريبية بعد الرفع
        document.getElementById('res-patient-id').textContent = 'PT-0005 (Masked)';
        document.getElementById('res-exam-date').textContent = '2026-12-03';
        document.getElementById('res-body-region').textContent = 'Chest';
        document.getElementById('res-events-count').textContent = '3 Events';
      }, 1800);
    });