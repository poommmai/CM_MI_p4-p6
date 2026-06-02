// app.js - Lanna Multiple Intelligences Web Application Logic Engine

// Initialize Application
document.addEventListener("DOMContentLoaded", () => {
  renderActivityGrid();
  setupFilterEventListeners();
  setupGlobalActions();
  showToast("🌿 โหลดแผนกิจกรรมทั้งหมดเรียบร้อยแล้ว");
});

// Render the 15 activities as beautiful cards
function renderActivityGrid(filteredActivities = activities) {
  const grid = document.getElementById("activityGrid");
  grid.innerHTML = "";
  
  if (filteredActivities.length === 0) {
    grid.innerHTML = `
      <div class="empty-table-state" style="grid-column: 1 / -1; background: white; border: 1px solid var(--border-color); border-radius: var(--radius-lg); text-align: center; padding: 4rem 2rem;">
        <svg width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" style="margin: 0 auto 1rem; color: var(--text-muted);">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
        <p style="font-size: 1rem; font-weight: 600; color: var(--text-dark);">ไม่พบกิจกรรมการเรียนรู้ตามตัวเลือกที่เลือก</p>
        <span style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.25rem; display: block;">กรุณาลองเปลี่ยนคำค้นหาหรือตัวกรองใหม่อีกครั้ง</span>
      </div>
    `;
    document.getElementById("activityCount").textContent = "0";
    return;
  }
  
  document.getElementById("activityCount").textContent = filteredActivities.length;
  
  filteredActivities.forEach(act => {
    const card = document.createElement("div");
    card.className = "activity-card animate-card";
    card.addEventListener("click", () => openActivityModal(act));
    
    // Core Subject tags formatting
    const subjectBadges = act.subjects.slice(0, 2).map(sub => `<span class="badge badge-grade">${sub}</span>`).join("");
    const gradeBadge = `<span class="badge badge-time">${act.grades.join("/")}</span>`;
    const durationBadge = `<span class="badge badge-theme">${act.duration}</span>`;
    
    // MI icon badges rendering
    const miBadgesHTML = Array.from(new Set(act.missions.flatMap(m => m.miCodes)))
      .map(code => {
        const prefix = code.split(".")[0];
        const miClassMap = {
          "1": { name: "ภาษา", class: "mi-ling" },
          "2": { name: "ตรรกะ", class: "mi-log" },
          "3": { name: "มิติ", class: "mi-vis" },
          "4": { name: "ร่างกาย", class: "mi-bod" },
          "5": { name: "ดนตรี", class: "mi-mus" },
          "6": { name: "สังคม", class: "mi-inter" },
          "7": { name: "เข้าใจตน", class: "mi-intra" },
          "8": { name: "ธรรมชาติ", class: "mi-nat" }
        };
        const mapped = miClassMap[prefix];
        return `<span class="mi-mini-badge ${mapped.class}" title="${mapped.name}">${prefix}</span>`;
      }).join("");

    card.innerHTML = `
      <div class="card-header">
        <div class="card-tags">
          ${subjectBadges}
          ${gradeBadge}
        </div>
        <h3>${act.title}</h3>
        <span class="developer-tag">โดย ${act.developer}</span>
      </div>
      <p class="story-preview">${act.storytelling}</p>
      <div class="card-footer">
        <div class="mi-icons">
          ${miBadgesHTML}
        </div>
        <span class="btn-card-enter">
          ดูรายละเอียด 
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </svg>
        </span>
      </div>
    `;
    grid.appendChild(card);
  });
}

// Grids & Search filters listeners
function setupFilterEventListeners() {
  const searchInput = document.getElementById("searchQuery");
  const gradePills = document.querySelectorAll("#gradeFilters .filter-pill");
  const themePills = document.querySelectorAll("#themeFilters .filter-pill");
  const miCheckboxes = document.querySelectorAll(".checkbox-item input");
  
  let activeFilters = {
    search: "",
    grade: "ALL",
    theme: "ALL",
    mi: []
  };

  const applyFilters = () => {
    const filtered = activities.filter(act => {
      // Search check
      const query = activeFilters.search.toLowerCase();
      const matchSearch = act.title.toLowerCase().includes(query) || 
                          act.developer.toLowerCase().includes(query) || 
                          act.school.toLowerCase().includes(query) ||
                          act.storytelling.toLowerCase().includes(query);
      
      // Grade check
      const matchGrade = activeFilters.grade === "ALL" || act.grades.includes(activeFilters.grade);
      
      // Soft Power theme check
      const matchTheme = activeFilters.theme === "ALL" || act.softPower.some(tp => tp.includes(activeFilters.theme));
      
      // MI domains check
      const matchMI = activeFilters.mi.length === 0 || activeFilters.mi.every(miPrefix => {
        return act.missions.some(m => m.miCodes.some(code => code.startsWith(miPrefix)));
      });
      
      return matchSearch && matchGrade && matchTheme && matchMI;
    });
    
    renderActivityGrid(filtered);
  };

  searchInput.addEventListener("input", (e) => {
    activeFilters.search = e.target.value.trim();
    applyFilters();
  });

  gradePills.forEach(pill => {
    pill.addEventListener("click", () => {
      gradePills.forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      activeFilters.grade = pill.getAttribute("data-grade");
      applyFilters();
    });
  });

  themePills.forEach(pill => {
    pill.addEventListener("click", () => {
      themePills.forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      activeFilters.theme = pill.getAttribute("data-theme");
      applyFilters();
    });
  });

  miCheckboxes.forEach(box => {
    box.addEventListener("change", () => {
      const activeBoxes = Array.from(miCheckboxes)
        .filter(b => b.checked)
        .map(b => b.value);
      activeFilters.mi = activeBoxes;
      applyFilters();
    });
  });
}

// Global actions setup
function setupGlobalActions() {
  const closeBtn = document.getElementById("closeModalBtn");
  closeBtn.addEventListener("click", closeActivityModal);
  
  // Close modal clicking outside
  document.getElementById("modalOverlay").addEventListener("click", (e) => {
    if (e.target === document.getElementById("modalOverlay")) {
      closeActivityModal();
    }
  });

  // Esc key closes modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeActivityModal();
  });
}

// Show active overlay details modal
function openActivityModal(activity) {
  const overlay = document.getElementById("modalOverlay");
  
  // Reset tabs
  const tabButtons = document.querySelectorAll(".modal-tab-btn");
  const panes = document.querySelectorAll(".tab-pane");
  tabButtons.forEach(btn => btn.classList.remove("active"));
  panes.forEach(pane => pane.classList.remove("active"));
  
  document.getElementById("tabBtnOverview").classList.add("active");
  document.getElementById("overview").classList.add("active");
  
  // Tab change handlers
  tabButtons.forEach(btn => {
    btn.onclick = () => {
      tabButtons.forEach(b => b.classList.remove("active"));
      panes.forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      const targetPaneId = btn.id.replace("tabBtn", "").toLowerCase();
      document.getElementById(targetPaneId).classList.add("active");
    };
  });
  
  // Set content titles
  document.getElementById("modalActivityTitle").textContent = activity.title;
  document.getElementById("modalActivitySubtitle").textContent = `โดย ${activity.developer} • ${activity.school}`;
  
  // Populate overview pane
  document.getElementById("ovStory").textContent = activity.storytelling;
  document.getElementById("ovDeveloper").textContent = activity.developer;
  document.getElementById("ovSchool").textContent = activity.school;
  document.getElementById("ovGrades").textContent = activity.grades.join(", ");
  document.getElementById("ovDuration").textContent = activity.duration;
  
  const subjectsContainer = document.getElementById("ovSubjects");
  subjectsContainer.innerHTML = activity.subjects.map(s => `<span class="badge badge-grade">${s}</span>`).join(" ");
  
  const themesContainer = document.getElementById("ovSoftPower");
  themesContainer.innerHTML = activity.softPower.map(t => `<span class="badge badge-theme" style="margin-right: 4px; display:inline-block; margin-bottom: 4px;">${t}</span>`).join("");
  
  const materialsList = document.getElementById("ovMaterials");
  materialsList.innerHTML = activity.materials.map(m => `<li>${m}</li>`).join("");

  // Populate missions timeline pane
  const timeline = document.getElementById("missionsTimeline");
  timeline.innerHTML = "";
  
  activity.missions.forEach(mission => {
    const card = document.createElement("div");
    card.className = "mission-step-card";
    
    const miBadges = mission.miCodes.map(code => {
      const prefix = code.split(".")[0];
      const miMapping = {
        "1": { name: "ภาษา (Linguistic)", class: "mi-ling" },
        "2": { name: "ตรรกะ (Logical)", class: "mi-log" },
        "3": { name: "มิติ (Visual)", class: "mi-vis" },
        "4": { name: "ร่างกาย (Bodily)", class: "mi-bod" },
        "5": { name: "ดนตรี (Musical)", class: "mi-mus" },
        "6": { name: "สังคม (Interpersonal)", class: "mi-inter" },
        "7": { name: "เข้าใจตน (Intrapersonal)", class: "mi-intra" },
        "8": { name: "ธรรมชาติ (Naturalistic)", class: "mi-nat" }
      };
      const mi = miMapping[prefix];
      return `<span class="mi-mini-badge ${mi.class}" title="${mi.name} (${code})">${mi.name} (${code})</span>`;
    }).join(" ");

    card.innerHTML = `
      <div class="step-number-circle">${mission.step}</div>
      <div class="step-details">
        <h4>${mission.name}</h4>
        <p class="step-description">${mission.description}</p>
        <div class="step-info-grid">
          <div class="step-info-item">
            <strong>🎯 มิติพหุปัญญา & เกณฑ์สังเกตเด่น:</strong>
            <span>${mission.criteria}</span>
          </div>
          <div class="step-info-item">
            <strong>📋 หลักฐานการเรียนรู้:</strong>
            <span>${mission.evidence}</span>
          </div>
        </div>
        <div style="display:flex; gap:0.5rem; margin-top:0.75rem; align-items:center; flex-wrap: wrap;">
          <span style="font-size:0.75rem; font-weight:700; color:var(--text-muted);">เน้นประเมินด้าน:</span>
          ${miBadges}
        </div>
      </div>
    `;
    timeline.appendChild(card);
  });

  // Populate codebreaker guidelines box
  const cbGrid = document.getElementById("codebreakerGrid");
  cbGrid.innerHTML = "";
  
  activity.ratingCriteria.forEach(rc => {
    const cbCard = document.createElement("div");
    cbCard.className = "codebreaker-card";
    cbCard.innerHTML = `
      <div class="codebreaker-title">${rc.label}</div>
      <div class="codebreaker-desc">${rc.observation}</div>
    `;
    cbGrid.appendChild(cbCard);
  });

  // Show Modal Overlay
  overlay.classList.add("active");
  document.body.style.overflow = "hidden"; // Disable background scrolling
}

// Close overlay
function closeActivityModal() {
  const overlay = document.getElementById("modalOverlay");
  overlay.classList.remove("active");
  document.body.style.overflow = ""; // Re-enable background scrolling
}

// Custom Toast notification drawer
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  
  setTimeout(() => {
    toast.classList.remove("show");
  }, 3500);
}
