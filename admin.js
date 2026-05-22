document.addEventListener("DOMContentLoaded", () => {
  // Ensure we have access to propertiesData
  let propertiesData = JSON.parse(localStorage.getItem("propertiesData")) || {};

  const tableBody = document.getElementById("adminTableBody");
  const formContainer = document.getElementById("adminFormContainer");
  const propertyForm = document.getElementById("adminPropertyForm");
  const addBtn = document.getElementById("addPropertyBtn");
  const cancelBtn = document.getElementById("cancelFormBtn");
  const formTitle = document.getElementById("formTitle");

  // Function to render table
  function renderAdminTable() {
    tableBody.innerHTML = "";
    
    if (Object.keys(propertiesData).length === 0) {
      tableBody.innerHTML = "<tr><td colspan='6' class='text-center'>No properties found.</td></tr>";
      return;
    }

    for (const [title, prop] of Object.entries(propertiesData)) {
      const tr = document.createElement("tr");
      
      tr.innerHTML = `
        <td><img src="${prop.image}" alt="${title}" onerror="this.src='hero.jpg'"></td>
        <td><strong>${title}</strong></td>
        <td style="text-transform: capitalize;">${prop.type}</td>
        <td>${prop.price}</td>
        <td>${prop.location}</td>
        <td>
          <div class="action-btns">
            <button class="btn btn-outline edit-btn" data-title="${title}" style="padding: 0.3rem 0.6rem; font-size: 0.9rem;">
              <i class="fas fa-edit"></i> Edit
            </button>
            <button class="btn btn-primary delete-btn" data-title="${title}" style="padding: 0.3rem 0.6rem; font-size: 0.9rem; background-color: #dc3545; border-color: #dc3545;">
              <i class="fas fa-trash"></i> Delete
            </button>
          </div>
        </td>
      `;
      
      tableBody.appendChild(tr);
    }

    // Attach event listeners to new buttons
    attachTableEvents();
  }

  function attachTableEvents() {
    document.querySelectorAll(".edit-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const title = e.currentTarget.getAttribute("data-title");
        openFormForEdit(title);
      });
    });

    document.querySelectorAll(".delete-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const title = e.currentTarget.getAttribute("data-title");
        if (confirm(`Are you sure you want to delete "${title}"?`)) {
          deleteProperty(title);
        }
      });
    });
  }

  // Show form for new property
  addBtn.addEventListener("click", () => {
    propertyForm.reset();
    document.getElementById("originalTitle").value = "";
    formTitle.textContent = "Add New Property";
    formContainer.classList.add("active");
    formContainer.scrollIntoView({ behavior: "smooth" });
  });

  // Hide form
  cancelBtn.addEventListener("click", () => {
    formContainer.classList.remove("active");
  });

  // Open form to edit existing property
  function openFormForEdit(title) {
    const prop = propertiesData[title];
    if (!prop) return;

    propertyForm.reset();
    document.getElementById("originalTitle").value = title;
    formTitle.textContent = "Edit Property";

    document.getElementById("propTitle").value = title;
    document.getElementById("propType").value = prop.type || "house";
    document.getElementById("propPrice").value = prop.price || "";
    document.getElementById("propLocation").value = prop.location || "";
    document.getElementById("propImage").value = prop.image || "";
    document.getElementById("propDescription").value = prop.description || "";
    
    // Extract features array to comma-separated string
    if (prop.features && Array.isArray(prop.features)) {
      document.getElementById("propFeatures").value = prop.features.join(", ");
    } else {
      document.getElementById("propFeatures").value = "";
    }

    // Extract specs (beds, baths, area)
    if (prop.specs && Array.isArray(prop.specs)) {
      prop.specs.forEach(spec => {
        if (spec.icon === "fa-bed") {
          document.getElementById("propBeds").value = parseInt(spec.text) || "";
        } else if (spec.icon === "fa-bath") {
          document.getElementById("propBaths").value = parseFloat(spec.text) || "";
        } else if (spec.icon === "fa-expand-arrows-alt") {
          document.getElementById("propArea").value = spec.text || "";
        }
      });
    }

    formContainer.classList.add("active");
    formContainer.scrollIntoView({ behavior: "smooth" });
  }

  // Handle Form Submit (Add/Edit)
  propertyForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const originalTitle = document.getElementById("originalTitle").value;
    const title = document.getElementById("propTitle").value.trim();
    
    if (!title) {
      alert("Title is required!");
      return;
    }

    // Build specs array
    const specs = [];
    const beds = document.getElementById("propBeds").value;
    const baths = document.getElementById("propBaths").value;
    const area = document.getElementById("propArea").value;

    if (beds) specs.push({ icon: "fa-bed", text: `${beds} beds` });
    if (baths) specs.push({ icon: "fa-bath", text: `${baths} baths` });
    if (area) specs.push({ icon: "fa-expand-arrows-alt", text: area });
    
    // Fallback if land or no beds/baths
    if (specs.length === 0 && document.getElementById("propType").value === "land" && area) {
        specs.push({ icon: "fa-expand-arrows-alt", text: area });
        specs.push({ icon: "fa-road", text: "Paved road" });
        specs.push({ icon: "fa-tint", text: "Water available" });
    }

    // Build features array
    const featuresStr = document.getElementById("propFeatures").value;
    const features = featuresStr ? featuresStr.split(",").map(s => s.trim()).filter(s => s) : [];

    const newProp = {
      type: document.getElementById("propType").value,
      price: document.getElementById("propPrice").value,
      location: document.getElementById("propLocation").value,
      image: document.getElementById("propImage").value,
      description: document.getElementById("propDescription").value,
      specs: specs,
      features: features
    };

    // If editing and title changed, delete the old key
    if (originalTitle && originalTitle !== title) {
      delete propertiesData[originalTitle];
    }

    // Add/Update
    propertiesData[title] = newProp;
    
    // Save to localStorage
    saveData();
    
    // Reset and hide form
    propertyForm.reset();
    formContainer.classList.remove("active");
    
    // Re-render table
    renderAdminTable();
    alert("Property saved successfully!");
  });

  // Delete property
  function deleteProperty(title) {
    delete propertiesData[title];
    saveData();
    renderAdminTable();
  }

  // Helper to save to localStorage
  function saveData() {
    localStorage.setItem("propertiesData", JSON.stringify(propertiesData));
    // Update the window variable used by script.js if it's there
    window.propertiesData = propertiesData;
  }

  // Initial render
  renderAdminTable();
});
