// Logout function
function logout() {
    sessionStorage.clear();
  
    // Return to login page
    if (window.location.pathname.includes("/pages/")) {
      window.location.href = "../index.html";
    } else {
      window.location.href = "index.html";
    }
  }
  
  
  // Format dose values
  function formatDoseValue(value, unit = "") {
    if (value === null || value === undefined || value === "") {
      return '<span class="text-muted fst-italic">Not Available</span>';
    }
  
    return `${value} ${unit}`.trim();
  }