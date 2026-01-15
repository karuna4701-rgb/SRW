/* ===================================
   Thai Waterplan Part 7 - Prioritization
   =================================== */

const CONFIG = {
    APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbwQSUJtRmJEvEZJ8bPFeakhysbEtM8Gw8L9f1HTJabjfKNeEP6dEbwuyYjAd5_LJ8y4/exec'
};

let state = {
    location: {},
    projects: []
};

document.addEventListener('DOMContentLoaded', () => {
    init();
    document.getElementById('save-btn').addEventListener('click', saveData);
    document.getElementById('close-success-btn').addEventListener('click', () => {
        document.getElementById('success-modal').classList.add('hidden');
    });
});

function init() {
    loadLocation();
    loadData();
}

function loadLocation() {
    state.location = {
        province: localStorage.getItem('twp_province') || '',
        amphoe: localStorage.getItem('twp_amphoe') || '',
        tambon: localStorage.getItem('twp_tambon') || '',
        obtName: localStorage.getItem('twp_obtName') || ''
    };

    if (!state.location.province || !state.location.tambon) {
        alert('ไม่พบข้อมูลพื้นที่ กรุณาเริ่มจากหน้าแรก (Part 5)');
        return;
    }

    // Populate Province
    const provSelect = document.getElementById('province-select');
    if (provSelect) {
        if (state.location.province && state.location.province !== 'undefined' && state.location.province !== 'null') {
            provSelect.innerHTML = `<option>${state.location.province}</option>`;
        } else {
            provSelect.innerHTML = `<option value="">-- เลือก --</option>`;
        }
    }

    // Populate Amphoe
    const amphSelect = document.getElementById('amphoe-select');
    if (amphSelect) {
        if (state.location.amphoe && state.location.amphoe !== 'undefined' && state.location.amphoe !== 'null') {
            amphSelect.innerHTML = `<option>${state.location.amphoe}</option>`;
        } else {
            amphSelect.innerHTML = `<option value="">-- เลือก --</option>`;
        }
    }

    // Populate Tambon
    const tambonSelect = document.getElementById('tambon-select');
    if (tambonSelect) {
        if (state.location.tambon && state.location.tambon !== 'undefined' && state.location.tambon !== 'null') {
            tambonSelect.innerHTML = `<option>${state.location.tambon}</option>`;
        } else {
            tambonSelect.innerHTML = `<option value="">-- เลือก --</option>`;
        }
    }

    // Populate OBT Name
    const obtInput = document.getElementById('obt-name');
    if (obtInput) {
        if (state.location.obtName && state.location.obtName !== 'undefined' && state.location.obtName !== 'null') {
            obtInput.value = state.location.obtName;
        } else {
            obtInput.value = '';
            obtInput.placeholder = '-- เลือก --';
        }
    }
}

function loadData() {
    showLoading(true);

    try {
        // 1. Load projects from Part 5 (localStorage)
        const part5Projects = loadPart5Projects();
        console.log(`📋 Loaded ${part5Projects.length} projects from Part 5`);

        // 2. Load projects from Part 6 (localStorage)
        const part6Projects = loadPart6Projects();
        console.log(`➕ Loaded ${part6Projects.length} projects from Part 6`);

        // 3. Merge: Part 5 first, then Part 6
        state.projects = [...part5Projects, ...part6Projects];

        if (state.projects.length === 0) {
            alert('ไม่พบข้อมูลโครงการ กรุณากลับไปที่ Part 5 เพื่อค้นหาโครงการก่อน');
        }

        document.getElementById('project-count').textContent = `${state.projects.length} โครงการ`;
        renderTable();

    } catch (error) {
        console.error('Error loading data:', error);
        alert('เกิดข้อผิดพลาดในการโหลดข้อมูล: ' + error.message);
    } finally {
        showLoading(false);
    }
}

function loadPart5Projects() {
    try {
        const json = localStorage.getItem('twp_part5_projects');
        if (!json) return [];
        return JSON.parse(json).map(p => ({
            ...p,
            source: 'existing',
            villageName: p.villageName || '',
            moo: p.moo || ''
        }));
    } catch (e) {
        console.error('Error parsing Part 5 data', e);
        return [];
    }
}

function loadPart6Projects() {
    try {
        const json = localStorage.getItem('twp_part6_projects');
        if (!json) return [];
        return JSON.parse(json).map(p => ({
            ...p,
            source: 'added',
            villageName: p.villageName || '',
            moo: p.moo || ''
        }));
    } catch (e) {
        console.error('Error parsing Part 6 data', e);
        return [];
    }
}

function renderTable() {
    const tbody = document.getElementById('projects-tbody');
    tbody.innerHTML = '';

    const totalProjects = state.projects.length;

    state.projects.forEach((p, index) => {
        const tr = document.createElement('tr');

        // Styling based on source
        if (p.source === 'added') {
            tr.style.backgroundColor = 'rgba(34, 197, 94, 0.05)';
        }

        // Build priority options dynamically (1 to N) with default "Select" option
        const priorityOptions = `<option value="">-- เลือก --</option>` +
            Array.from({ length: totalProjects }, (_, i) =>
                `<option value="${i + 1}">${i + 1}</option>`
            ).join('');

        tr.innerHTML = `
            <td style="text-align: center;">${index + 1}</td>
            <td>
                <div style="font-weight: 600;">${p.projectName || '-'}</div>
                ${p.source === 'added' ? '<span class="status-badge status-1" style="font-size:0.7em; margin-top:4px;">โครงการที่เพิ่ม</span>' : '<span class="status-badge status-3" style="font-size:0.7em; margin-top:4px; background: #64748b;">โครงการเดิม</span>'}
            </td>
            <td>${p.status || '-'}</td>
            <td>${p.province || state.location.province || '-'}</td>
            <td>${p.amphoe || state.location.amphoe || '-'}</td>
            <td>${p.tambon || state.location.tambon || '-'}</td>
            <td>${p.moo || '-'}</td>
            <td>${p.villageName || '-'}</td>
            <td style="text-align: center;">
                <select class="priority-input select-input" data-index="${index}" style="width: 80px; padding: 8px;">
                    ${priorityOptions}
                </select>
            </td>
            <td>
                <select class="timeframe-select select-input" data-index="${index}" style="padding: 8px;">
                    <option value="">-- เลือก --</option>
                    <option value="1-2 ปี">จำเป็นเร่งด่วน (1-2 ปี)</option>
                    <option value="2-5 ปี">ระยะสั้น (2-5 ปี)</option>
                    <option value="5-10 ปี">ระยะกลาง (5-10 ปี)</option>
                    <option value="10-20 ปี">ระยะยาว (10-20 ปี)</option>
                </select>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function showLoading(show) {
    const el = document.getElementById('loading-indicator');
    if (show) el.classList.remove('hidden');
    else el.classList.add('hidden');
}

async function saveData() {
    const rows = document.querySelectorAll('#projects-tbody tr');
    const priorityData = [];
    let complete = true;

    rows.forEach((tr, idx) => {
        const prioritySelect = tr.querySelector('.priority-input');
        const timeframeSelect = tr.querySelector('.timeframe-select');

        const originalProject = state.projects[idx];

        if (!timeframeSelect.value || !prioritySelect.value) complete = false;

        if (prioritySelect.value) {
            priorityData.push({
                ...originalProject,
                priority: parseInt(prioritySelect.value),
                timeframe: timeframeSelect.value
            });
        }
    });

    if (!complete) {
        if (!confirm('มีบางโครงการที่ยังไม่ได้ระบุลำดับความสำคัญหรือแผนงานระยะเวลา ต้องการดำเนินการต่อหรือไม่?')) {
            return;
        }
    }

    // Check for duplicate priorities
    const priorities = priorityData.map(p => p.priority);
    const hasDuplicates = priorities.length !== new Set(priorities).size;
    if (hasDuplicates) {
        if (!confirm('มีลำดับความสำคัญที่ซ้ำกัน ต้องการบันทึกหรือไม่?')) {
            return;
        }
    }

    // Sort by priority before saving
    priorityData.sort((a, b) => a.priority - b.priority);

    showLoading(true);

    try {
        const sheetName = `จัดลำดับ_${state.location.tambon || 'Unknown'}`;

        await fetch(CONFIG.APPS_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                sheetName: sheetName,
                projects: priorityData.map(p => {
                    return {
                        projectName: p.projectName,
                        agency: p.agency || '-',
                        province: p.province || state.location.province,
                        amphoe: p.amphoe || state.location.amphoe,
                        tambon: p.tambon || state.location.tambon,
                        moo: p.moo || '-',
                        villageName: p.villageName || '-',
                        lat: p.lat || '-',
                        lng: p.lng || '-',
                        budget: p.budget || '-',
                        status: p.status || 'ยังไม่ได้ดำเนินการ',
                        landImpact: p.landImpact || '-',
                        conservation: p.conservation || '-',
                        areaReady: p.areaReady || '-',
                        obstacle: p.obstacle || '-',
                        priority: p.priority,
                        timeframe: p.timeframe,
                        saveDate: new Date().toLocaleString('th-TH')
                    };
                })
            })
        });

        // Also save to localStorage for reference
        localStorage.setItem('twp_part7_results', JSON.stringify(priorityData));

        document.getElementById('saved-sheet-name').textContent = sheetName;
        document.getElementById('success-modal').classList.remove('hidden');

    } catch (e) {
        console.error(e);
        alert('บันทึกไม่สำเร็จ: ' + e.message);
    } finally {
        showLoading(false);
    }
}
