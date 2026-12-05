const bodyRegionSelect = document.getElementById('drl-body-region');
    const patientCatSelect = document.getElementById('drl-patient-cat');
    const refSourceSelect = document.getElementById('drl-ref-source');

    bodyRegionSelect.addEventListener('change', () => {
      document.getElementById('context-body-region').textContent = bodyRegionSelect.value;
    });

    patientCatSelect.addEventListener('change', () => {
      document.getElementById('context-patient-cat').textContent = patientCatSelect.value;
    });

    refSourceSelect.addEventListener('change', () => {
      document.getElementById('ref-selected-source-label').textContent = refSourceSelect.value;
    });