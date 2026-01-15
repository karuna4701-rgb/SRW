/* ===================================
   Thai Waterplan Part 6 - Additional Projects
   =================================== */

const CONFIG = {
    APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbwozj3hgix78MjQbUtjFWqq8Dycq9mpQ7r9nIDWurdQMZQYj2ZIqYcrw5Mek98LRDR5/exec'
};

// Location Data - comprehensive data from Google Sheet
const LOCATION_DATA = {
    provinces: ['เชียงใหม่', 'แม่ฮ่องสอน', 'ตาก'],
    amphoes: {
        'เชียงใหม่': ['อมก๋อย', 'ฮอด'],
        'แม่ฮ่องสอน': ['เมืองแม่ฮ่องสอน', 'แม่ลาน้อย', 'แม่สะเรียง', 'ขุนยวม', 'ปางมะผ้า', 'ปาย', 'สบเมย'],
        'ตาก': ['เมืองตาก', 'แม่ระมาด', 'แม่สอด', 'ท่าสองยาง', 'พบพระ']
    },
    tambons: {
        'อมก๋อย': ['นาเกียน', 'สบโขง', 'อมก๋อย'],
        'ฮอด': ['บ่อสลี', 'บ่อหลวง'],
        'เมืองแม่ฮ่องสอน': ['จองคำ', 'ปางหมู', 'ผาบ่อง', 'หมอกจำแป่', 'ห้วยโป่ง', 'ห้วยปูลิง'],
        'แม่ลาน้อย': ['แม่โถ', 'แม่นาจาง', 'แม่ลาน้อย', 'แม่ลาหลวง', 'ขุนแม่ลาน้อย', 'ท่าผาปุ้ม', 'สันติคีรี', 'ห้วยห้อม'],
        'แม่สะเรียง': ['เสาหิน', 'แม่เหาะ', 'แม่คง', 'แม่ยวม', 'แม่สะเรียง', 'บ้านกาศ', 'ป่าแป๋'],
        'ขุนยวม': ['เมืองปอน', 'แม่เงา', 'แม่กิ๊', 'แม่ยวมน้อย', 'แม่อูคอ', 'ขุนยวม'],
        'ปางมะผ้า': ['ถ้ำลอด', 'นาปู่ป้อม', 'ปางมะผ้า', 'สบป่อง'],
        'ปาย': ['เมืองแปง', 'เวียงเหนือ', 'เวียงใต้', 'แม่นาเติง', 'แม่ฮี้', 'โป่งสา', 'ทุ่งยาว'],
        'สบเมย': ['แม่คะตวน', 'แม่สวด', 'แม่สามแลบ', 'กองก๋อย', 'ป่าโปง', 'สบเมย'],
        'เมืองตาก': ['แม่ท้อ'],
        'แม่ระมาด': ['แม่จะเรา', 'แม่ระมาด', 'ขะเนจื้อ', 'พระธาตุ'],
        'แม่สอด': ['แม่กาษา', 'แม่กุ', 'แม่ตาว', 'แม่ปะ', 'แม่สอด', 'ด่านแม่ละเมา', 'ท่าสายลวด', 'พระธาตุผาแดง', 'พะวอ', 'มหาวัน'],
        'ท่าสองยาง': ['แม่ต้าน', 'แม่วะหลวง', 'แม่สอง', 'แม่หละ', 'แม่อุสุ', 'ท่าสองยาง'],
        'พบพระ': ['คีรีราษฎร์', 'ช่องแคบ', 'พบพระ', 'รวมไทยพัฒนา', 'วาเล่ย์']
    }
};

// State
let state = {
    projects: [],
    projectCounter: 0,
    currentEditingProjectId: null,
    selectedCoord: { lat: null, lng: null }
};

// DOM Elements
let elements = {};

// Map
let leafletMap = null;
let mapMarker = null;

// ==========================================
// Initialization
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    initElements();
    populateProvinces();
    setupEventListeners();
    loadLocationFromPart5();
    console.log('✅ Part 6 initialized');
});

function initElements() {
    elements = {
        provinceSelect: document.getElementById('province-select'),
        amphoeSelect: document.getElementById('amphoe-select'),
        tambonSelect: document.getElementById('tambon-select'),
        obtName: document.getElementById('obt-name'),
        projectsContainer: document.getElementById('projects-container'),
        projectCount: document.getElementById('project-count'),
        addProjectBtn: document.getElementById('add-project-btn'),
        backBtn: document.getElementById('back-btn'),
        saveBtn: document.getElementById('save-btn'),
        nextBtn: document.getElementById('next-btn'),
        mapModal: document.getElementById('map-modal'),
        closeMapModal: document.getElementById('close-map-modal'),
        cancelMapBtn: document.getElementById('cancel-map-btn'),
        applyCoordBtn: document.getElementById('apply-coord-btn'),
        selectedLat: document.getElementById('selected-lat'),
        selectedLng: document.getElementById('selected-lng'),
        successModal: document.getElementById('success-modal'),
        savedSheetName: document.getElementById('saved-sheet-name'),
        closeSuccessBtn: document.getElementById('close-success-btn'),
        projectTemplate: document.getElementById('project-template')
    };
}

function populateProvinces() {
    // Try to load location data from Part 5 localStorage
    const savedLocationData = localStorage.getItem('twp_location_data');
    if (savedLocationData) {
        try {
            const data = JSON.parse(savedLocationData);
            if (data.provinces && data.provinces.length > 0) {
                LOCATION_DATA.provinces = data.provinces;
                LOCATION_DATA.amphoes = data.amphoes || {};
                LOCATION_DATA.tambons = data.tambons || {};
                console.log('📍 Loaded location data from Part 5');
            }
        } catch (e) {
            console.error('Error loading location data:', e);
        }
    }

    elements.provinceSelect.innerHTML = '<option value="">-- เลือก --</option>';
    LOCATION_DATA.provinces.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p;
        opt.textContent = p;
        elements.provinceSelect.appendChild(opt);
    });
}

function loadLocationFromPart5() {
    const savedProvince = localStorage.getItem('twp_province');
    const savedAmphoe = localStorage.getItem('twp_amphoe');
    const savedTambon = localStorage.getItem('twp_tambon');
    const savedObtName = localStorage.getItem('twp_obtName');

    if (savedProvince && savedProvince !== 'undefined' && savedProvince !== 'null') {
        elements.provinceSelect.value = savedProvince;
        handleProvinceChange();

        if (savedAmphoe && savedAmphoe !== 'undefined' && savedAmphoe !== 'null') {
            elements.amphoeSelect.value = savedAmphoe;
            handleAmphoeChange();

            if (savedTambon && savedTambon !== 'undefined' && savedTambon !== 'null') {
                const tambons = savedTambon.split(',');
                if (tambons.length > 0) {
                    elements.tambonSelect.value = tambons[0];
                }
            }
        }
    }

    if (savedObtName && savedObtName !== 'undefined' && savedObtName !== 'null') {
        elements.obtName.value = savedObtName;
    }

    console.log('📍 Loaded location from Part 5:', { savedProvince, savedAmphoe, savedTambon, savedObtName });
}

// ==========================================
// Event Listeners
// ==========================================
function setupEventListeners() {
    elements.provinceSelect.addEventListener('change', handleProvinceChange);
    elements.amphoeSelect.addEventListener('change', handleAmphoeChange);
    elements.addProjectBtn.addEventListener('click', addProject);
    elements.backBtn.addEventListener('click', goBack);
    elements.saveBtn.addEventListener('click', saveData);
    elements.nextBtn.addEventListener('click', goNext);
    elements.closeMapModal.addEventListener('click', closeMapModal);
    elements.cancelMapBtn.addEventListener('click', closeMapModal);
    elements.applyCoordBtn.addEventListener('click', applyCoordinates);
    elements.closeSuccessBtn.addEventListener('click', closeSuccessModal);
    elements.mapModal.addEventListener('click', e => { if (e.target === elements.mapModal) closeMapModal(); });
}

function handleProvinceChange() {
    const prov = elements.provinceSelect.value;
    elements.amphoeSelect.innerHTML = '<option value="">-- เลือกอำเภอ --</option>';
    elements.tambonSelect.innerHTML = '<option value="">-- เลือกตำบล --</option>';
    elements.amphoeSelect.disabled = true;
    elements.tambonSelect.disabled = true;

    if (prov && LOCATION_DATA.amphoes[prov]) {
        LOCATION_DATA.amphoes[prov].forEach(a => {
            const opt = document.createElement('option');
            opt.value = a;
            opt.textContent = a;
            elements.amphoeSelect.appendChild(opt);
        });
        elements.amphoeSelect.disabled = false;
    }
}

function handleAmphoeChange() {
    const amph = elements.amphoeSelect.value;
    elements.tambonSelect.innerHTML = '<option value="">-- เลือกตำบล --</option>';
    elements.tambonSelect.disabled = true;

    if (amph && LOCATION_DATA.tambons[amph]) {
        LOCATION_DATA.tambons[amph].forEach(t => {
            const opt = document.createElement('option');
            opt.value = t;
            opt.textContent = t;
            elements.tambonSelect.appendChild(opt);
        });
        elements.tambonSelect.disabled = false;
    }
}

// ==========================================
// Project Management
// ==========================================
function addProject() {
    state.projectCounter++;
    const projectId = 'project-' + state.projectCounter;

    const template = elements.projectTemplate.content.cloneNode(true);
    const card = template.querySelector('.project-card');
    card.dataset.projectId = projectId;
    card.querySelector('.project-number').textContent = state.projectCounter;

    // Fix radio button names
    const radioNames = ['land-impact', 'conservation', 'area-ready'];
    radioNames.forEach(name => {
        card.querySelectorAll(`input[name="${name}-{id}"]`).forEach(input => {
            input.name = `${name}-${projectId}`;
        });
    });

    // Add event listeners
    card.querySelector('.delete-project-btn').addEventListener('click', () => deleteProject(projectId));
    card.querySelector('.select-coord-btn').addEventListener('click', () => openMapModal(projectId));
    card.querySelectorAll(`input[name="area-ready-${projectId}"]`).forEach(r => {
        r.addEventListener('change', (e) => {
            card.querySelector('.obstacle-group').classList.toggle('hidden', e.target.value !== 'no');
        });
    });

    elements.projectsContainer.appendChild(card);
    updateProjectCount();

    // Scroll to new project
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function deleteProject(projectId) {
    const card = document.querySelector(`.project-card[data-project-id="${projectId}"]`);
    if (card && confirm('ต้องการลบโครงการนี้หรือไม่?')) {
        card.remove();
        updateProjectNumbers();
        updateProjectCount();
    }
}

function updateProjectNumbers() {
    const cards = elements.projectsContainer.querySelectorAll('.project-card');
    cards.forEach((card, index) => {
        card.querySelector('.project-number').textContent = index + 1;
    });
}

function updateProjectCount() {
    const count = elements.projectsContainer.querySelectorAll('.project-card').length;
    elements.projectCount.textContent = `${count} โครงการ`;
}

// ==========================================
// Map Functions
// ==========================================
function openMapModal(projectId) {
    state.currentEditingProjectId = projectId;
    const card = document.querySelector(`.project-card[data-project-id="${projectId}"]`);
    const lat = parseFloat(card.querySelector('.project-lat').value) || 16.8;
    const lng = parseFloat(card.querySelector('.project-lng').value) || 98.5;

    elements.selectedLat.textContent = lat.toFixed(6);
    elements.selectedLng.textContent = lng.toFixed(6);
    state.selectedCoord = { lat, lng };

    elements.mapModal.classList.remove('hidden');

    setTimeout(() => initLeafletMap(lat, lng), 100);
}

function initLeafletMap(lat, lng) {
    const container = document.getElementById('map-container');

    if (leafletMap) {
        leafletMap.remove();
        leafletMap = null;
    }

    leafletMap = L.map(container).setView([lat, lng], 15);

    // Satellite map
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'ESRI Satellite'
    }).addTo(leafletMap);

    mapMarker = L.marker([lat, lng], { draggable: true }).addTo(leafletMap);
    mapMarker.bindPopup('คลิกหรือลากหมุดเพื่อเลือกตำแหน่ง').openPopup();

    mapMarker.on('dragend', e => {
        const pos = e.target.getLatLng();
        updateSelectedCoords(pos.lat, pos.lng);
    });

    leafletMap.on('click', e => {
        mapMarker.setLatLng(e.latlng);
        updateSelectedCoords(e.latlng.lat, e.latlng.lng);
    });
}

function updateSelectedCoords(lat, lng) {
    state.selectedCoord = { lat, lng };
    elements.selectedLat.textContent = lat.toFixed(6);
    elements.selectedLng.textContent = lng.toFixed(6);
}

function applyCoordinates() {
    const card = document.querySelector(`.project-card[data-project-id="${state.currentEditingProjectId}"]`);
    if (card) {
        card.querySelector('.project-lat').value = state.selectedCoord.lat.toFixed(6);
        card.querySelector('.project-lng').value = state.selectedCoord.lng.toFixed(6);
    }
    closeMapModal();
}

function closeMapModal() {
    elements.mapModal.classList.add('hidden');
    if (leafletMap) {
        leafletMap.remove();
        leafletMap = null;
    }
    state.currentEditingProjectId = null;
}

// ==========================================
// Save & Navigation
// ==========================================
async function saveData() {
    const province = elements.provinceSelect.value;
    const amphoe = elements.amphoeSelect.value;
    const tambon = elements.tambonSelect.value;
    const obtName = elements.obtName.value.trim();

    if (!province || !amphoe || !tambon || !obtName) {
        alert('กรุณาเลือกพื้นที่และกรอกชื่อ อปท. ให้ครบถ้วน');
        return;
    }

    const cards = elements.projectsContainer.querySelectorAll('.project-card');
    if (cards.length === 0) {
        alert('กรุณาเพิ่มโครงการอย่างน้อย 1 โครงการ');
        return;
    }

    // Collect project data
    const projects = [];
    let hasError = false;

    cards.forEach((card, index) => {
        const projectId = card.dataset.projectId;
        const projectName = card.querySelector('.project-name').value.trim();
        const projectType = card.querySelector('.project-type').value;
        const projectStatus = card.querySelector('.project-status').value;
        const lat = card.querySelector('.project-lat').value;
        const lng = card.querySelector('.project-lng').value;
        const budget = card.querySelector('.budget').value;

        if (!projectName || !projectType || !projectStatus || !lat || !lng || !budget) {
            alert(`โครงการที่ ${index + 1}: กรุณากรอกข้อมูลให้ครบถ้วน (ชื่อ, ประเภท, สถานะ, พิกัด, งบประมาณ)`);
            hasError = true;
            return;
        }

        const landImpact = card.querySelector(`input[name="land-impact-${projectId}"]:checked`)?.value || '';
        const conservation = card.querySelector(`input[name="conservation-${projectId}"]:checked`)?.value || '';
        const areaReady = card.querySelector(`input[name="area-ready-${projectId}"]:checked`)?.value || '';

        projects.push({
            id: `ADD-${index + 1}`,
            projectName,
            projectType,
            status: projectStatus,
            agency: obtName,
            province,
            amphoe,
            tambon,
            villageName: card.querySelector('.village-name').value,
            moo: card.querySelector('.moo').value,
            lat,
            lng,
            dredgingDistance: card.querySelector('.dredging-distance').value || '',
            embankmentLength: card.querySelector('.embankment-length').value || '',
            households: card.querySelector('.households').value || '',
            benefitArea: card.querySelector('.benefit-area').value || '',
            storageCapacity: card.querySelector('.storage-capacity').value || '',
            budget,
            landImpact: landImpact === 'yes' ? 'ต้องเวนคืน/ชดเชย' : 'ไม่กระทบ',
            conservation: conservation === 'yes' ? 'อยู่ในพื้นที่อนุรักษ์' : 'ไม่อยู่',
            areaReady: areaReady === 'yes' ? 'พร้อม' : 'ยังไม่พร้อม',
            obstacle: card.querySelector('.obstacle').value || ''
        });
    });

    if (hasError) return;

    // Sheet name based on tambon
    const storageKey = 'twp_add_' + tambon;
    let sheetCount = parseInt(localStorage.getItem(storageKey) || '0') + 1;
    localStorage.setItem(storageKey, sheetCount.toString());
    const sheetName = 'เพิ่มเติม_' + tambon + (sheetCount > 1 ? '-' + sheetCount : '');

    // Send to Google Sheets
    try {
        await fetch(CONFIG.APPS_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sheetName, projects })
        });

        // Save to localStorage for Part 7
        localStorage.setItem('twp_part6_projects', JSON.stringify(projects));

        elements.savedSheetName.textContent = sheetName;
        elements.successModal.classList.remove('hidden');
        elements.nextBtn.disabled = false;

    } catch (error) {
        console.error('Error:', error);
        alert('เกิดข้อผิดพลาดในการบันทึก: ' + error.message);
    }
}

function closeSuccessModal() {
    elements.successModal.classList.add('hidden');
}

function goBack() {
    window.location.href = '../part5-waterplan-review/index.html';
}

function goNext() {
    window.location.href = '../part7-project-prioritization/index.html';
}
