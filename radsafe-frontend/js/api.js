// Get data from server
async function apiGet(endpoint) {
    const token = sessionStorage.getItem("token");
  
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });
  
    if (!response.ok) {
      throw new Error("حدث خطأ أثناء تحميل البيانات");
    }
  
    return response.json();
  }
  
  
  // Send data to server
  async function apiPostJson(endpoint, data) {
    const token = sessionStorage.getItem("token");
  
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
  
    if (!response.ok) {
      throw new Error("حدث خطأ أثناء إرسال البيانات");
    }
  
    return response.json();
  }
  
  
  // Upload RDSR file
  async function apiUploadRDSR(endpoint, file) {
    const token = sessionStorage.getItem("token");
  
    const formData = new FormData();
    formData.append("file", file);
  
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`
      },
      body: formData
    });
  
    if (!response.ok) {
      throw new Error("فشل رفع الملف");
    }
  
    return response.json();
  }