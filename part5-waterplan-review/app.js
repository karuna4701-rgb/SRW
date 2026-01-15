/* ===================================
   Thai Waterplan Part 5 - Application
   JavaScript for Google Sheets Integration
   =================================== */

// ==========================================
// Configuration
// ==========================================
const CONFIG = {
    APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbwozj3hgix78MjQbUtjFWqq8Dycq9mpQ7r9nIDWurdQMZQYj2ZIqYcrw5Mek98LRDR5/exec',
    SPREADSHEET_ID: '19pEwr7OUcrpuUGfrSnLp4_SPrUAv-7y-9loR6os_4nI',
    LOCATION_SPREADSHEET_ID: '1yT0LeGBADf8t8pfEN2S3NYEu9Eonuit5',
    LOCATION_GID: '1440891905',
    SHEET_NAME: 'Sheet1',
    COLUMNS: {
        INDEX: 0,
        PROJECT_NAME: 1,
        AGENCY: 2,
        PROVINCE: 3,
        AMPHOE: 4,
        TAMBON: 5,
        LAT: 6,
        LNG: 7
    },
    LOCAL_AGENCIES: [
        'อบต.', 'อบจ.', 'เทศบาล', 'กทม.',
        'องค์การบริหารส่วนตำบล',
        'องค์การบริหารส่วนจังหวัด',
        'หน่วยงานท้องถิ่น'
    ]
};

// ==========================================
// State Management
// ==========================================
let state = {
    allProjects: [],
    filteredProjects: [],
    editingProject: null,
    selectedCoord: { lat: null, lng: null },
    coordConfirmed: false,
    provinces: [],
    amphoes: {},
    tambons: {}
};

// ==========================================
// Fallback Data from actual Google Sheet
// ==========================================
const FALLBACK_DATA = [
    { id: 'TWP-1', projectName: 'ค่าก่อสร้างแหล่งน้ำในไร่นา ขนาด 1,260 ลูกบาศก์เมตร ตำบลแม่กุ อำเภอแม่สอด จังหวัดตาก', agency: 'กรมพัฒนาที่ดิน', province: 'ตาก', amphoe: 'แม่สอด', tambon: 'แม่กุ', lat: '16.623', lng: '98.649' },
    { id: 'TWP-2', projectName: 'ค่าก่อสร้างแหล่งน้ำในไร่นา ขนาด 1,260 ลูกบาศก์เมตร ตำบลแม่กาษา อำเภอแม่สอด จังหวัดตาก', agency: 'กรมพัฒนาที่ดิน', province: 'ตาก', amphoe: 'แม่สอด', tambon: 'แม่กาษา', lat: '16.88', lng: '98.646' },
    { id: 'TWP-4', projectName: 'ค่าก่อสร้างแหล่งน้ำในไร่นา ขนาด 1,260 ลูกบาศก์เมตร ตำบลแม่จะเรา อำเภอแม่ระมาด จังหวัดตาก', agency: 'กรมพัฒนาที่ดิน', province: 'ตาก', amphoe: 'แม่ระมาด', tambon: 'แม่จะเรา', lat: '16.907', lng: '98.555' },
    { id: 'TWP-5', projectName: 'ค่าก่อสร้างแหล่งน้ำในไร่นา ขนาด 1,260 ลูกบาศก์เมตร ตำบลแม่ต้าน อำเภอท่าสองยาง จังหวัดตาก', agency: 'กรมพัฒนาที่ดิน', province: 'ตาก', amphoe: 'ท่าสองยาง', tambon: 'แม่ต้าน', lat: '17.266', lng: '98.272' },
    { id: 'TWP-6', projectName: 'เขื่อนป้องกันตลิ่งริมลำห้วยแม่ละเมา (ตอน 1) ตำบลกาษา อำเภอแม่สอด จังหวัดตาก ความยาว 480 เมตร', agency: 'กรมโยธาธิการและผังเมือง', province: 'ตาก', amphoe: 'แม่ระมาด', tambon: 'แม่จะเรา', lat: '16.836', lng: '98.56' },
    { id: 'TWP-7', projectName: 'เขื่อนป้องกันตลิ่งริมแม่น้ำปาย บ้านแสงทองเวียงใต้ หมู่ที่ 8 ตำบลเวียงใต้ อำเภอปาย จังหวัดแม่ฮ่องสอน', agency: 'กรมโยธาธิการและผังเมือง', province: 'แม่ฮ่องสอน', amphoe: 'ปาย', tambon: 'ทุ่งยาว', lat: '19.341', lng: '98.419' },
    { id: 'TWP-8', projectName: 'เขื่อนป้องกันตลิ่งริมแม่น้ำแม่ลาน้อย บ้านแม่ลาน้อย หมู่ที่ 1 ตำบลแม่ลาน้อย อำเภอแม่ลาน้อย จังหวัดแม่ฮ่องสอน', agency: 'กรมโยธาธิการและผังเมือง', province: 'แม่ฮ่องสอน', amphoe: 'แม่ลาน้อย', tambon: 'แม่ลาน้อย', lat: '18.379', lng: '97.93' },
    { id: 'TWP-9', projectName: 'เขื่อนป้องกันตลิ่งริมลำน้ำยวม ช่วงสะพานข้ามลำน้ำยวม บ้านไร่ หมู่ที่ 5 ตำบลแม่ยวมใต้ อำเภอแม่สะเรียง จังหวัดแม่ฮ่องสอน', agency: 'กรมโยธาธิการและผังเมือง', province: 'แม่ฮ่องสอน', amphoe: 'แม่สะเรียง', tambon: 'แม่สะเรียง', lat: '18.113', lng: '97.937' },
    { id: 'TWP-10', projectName: 'เขื่อนป้องกันตลิ่งริมแม่น้ำยวม หมู่ที่ 7 ตำบลเวียงใต้ อำเภอแม่สะเรียง จังหวัดแม่ฮ่องสอน', agency: 'กรมโยธาธิการและผังเมือง', province: 'แม่ฮ่องสอน', amphoe: 'ขุนยวม', tambon: 'เมืองปอน', lat: '18.679', lng: '97.885' },
    { id: 'TWP-12', projectName: 'เขื่อนป้องกันตลิ่งริมแม่นํ้ายวม บ้านแม่สวด หมู่ที่ 1 ตำบลแม่สวด อำเภอสบเมย จังหวัดแม่ฮ่องสอน', agency: 'กรมโยธาธิการและผังเมือง', province: 'แม่ฮ่องสอน', amphoe: 'สบเมย', tambon: 'แม่สวด', lat: '17.95', lng: '97.938' },
    { id: 'TWP-13', projectName: 'ปรับปรุงคลองส่งน้ำ สาย 1R-3L-1R-LMC อ่างเก็บน้ำห้วยแม่สอด ตำบลพระธาตุผาแดง อำเภอแม่สอด จังหวัดตาก', agency: 'กรมชลประทาน', province: 'ตาก', amphoe: 'แม่สอด', tambon: 'แม่สอด', lat: '16.707', lng: '98.565' },
    { id: 'TWP-14', projectName: 'การจัดหาและติดตั้งอุปกรณ์ตรวจวัดพฤติกรรมเขื่อนอ่างเก็บน้ำห้วยแม่สอด ตอนบน ตำบลพระธาตุผาแดง', agency: 'กรมชลประทาน', province: 'ตาก', amphoe: 'แม่สอด', tambon: 'พระธาตุผาแดง', lat: '16.714', lng: '98.643' },
    { id: 'TWP-15', projectName: 'อ่างเก็บน้ำห้วยผักปิ้ง ตำบลขุนยวม อำเภอขุนยวม จังหวัดแม่ฮ่องสอน', agency: 'กรมชลประทาน', province: 'แม่ฮ่องสอน', amphoe: 'ขุนยวม', tambon: 'ขุนยวม', lat: '18.789', lng: '97.941' },
    { id: 'TWP-16', projectName: 'งานวางท่อขยายเขตจำหน่ายน้ำ บ้านท่าข้าม หมู่ 1 ตำบลบ้านกาศ อำเภอแม่สะเรียง จังหวัดแม่ฮ่องสอน', agency: 'การประปาส่วนภูมิภาค', province: 'แม่ฮ่องสอน', amphoe: 'แม่สะเรียง', tambon: 'บ้านกาศ', lat: '18.194', lng: '97.935' },
    { id: 'TWP-17', projectName: 'งานวางท่อขยายเขตจำหน่ายน้ำ บริเวณโกดังข้าวนายเลิศ หมู่ 4 ตำบลแม่ตาว อำเภอแม่สอด จังหวัดตาก', agency: 'การประปาส่วนภูมิภาค', province: 'ตาก', amphoe: 'แม่สอด', tambon: 'แม่ตาว', lat: '16.681', lng: '98.559' },
    { id: 'TWP-18', projectName: 'งานวางท่อขยายเขตจำหน่ายน้ำ ซอยข้างวัดชลประทานหัวฝาย หมู่ 2 ตำบลพระธาตุผาแดง อำเภอแม่สอด จังหวัดตาก', agency: 'การประปาส่วนภูมิภาค', province: 'ตาก', amphoe: 'แม่สอด', tambon: 'พระธาตุผาแดง', lat: '16.703', lng: '98.614' },
    { id: 'TWP-19', projectName: 'งานปรับปรุงเพิ่มประสิทธิภาพระบบท่อจ่ายน้ำ การประปาส่วนภูมิภาคสาขาแม่สอด ตำบลแม่สอด อำเภอแม่สอด จังหวัดตาก', agency: 'การประปาส่วนภูมิภาค', province: 'ตาก', amphoe: 'แม่สอด', tambon: 'แม่สอด', lat: '16.709', lng: '98.554' },
    { id: 'TWP-20', projectName: 'ก่อสร้างระบบกระจายน้ำสะอาดสนับสนุนโรงเรียนตำรวจตระเวนชายแดน ศ.สำเภา-ไพวรรณวรางกูร หมู่ที่8 ตำบลพะวอ อำเภอแม่สอด จังหวัดตาก', agency: 'กรมทรัพยากรน้ำ', province: 'ตาก', amphoe: 'แม่สอด', tambon: 'พะวอ', lat: '16.696', lng: '98.777' }
];

// ==========================================
// DOM Elements
// ==========================================
let elements = {};

// ==========================================
// Initialization
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    initElements();
    initializeApp();
});

function initElements() {
    elements = {
        provinceSelect: document.getElementById('province-select'),
        amphoeSelect: document.getElementById('amphoe-select'),
        tambonSelect: document.getElementById('tambon-select'),
        obtName: document.getElementById('obt-name'),
        loadDataBtn: document.getElementById('load-data-btn'),
        loadingIndicator: document.getElementById('loading-indicator'),
        projectsSection: document.getElementById('projects-section'),
        projectsTbody: document.getElementById('projects-tbody'),
        projectCount: document.getElementById('project-count'),
        saveSection: document.getElementById('save-section'),
        backBtn: document.getElementById('back-btn'),
        saveBtn: document.getElementById('save-btn'),
        nextBtn: document.getElementById('next-btn'),
        editModal: document.getElementById('edit-modal'),
        closeModal: document.getElementById('close-modal'),
        editProjectId: document.getElementById('edit-project-id'),
        editProjectName: document.getElementById('edit-project-name'),
        editMoo: document.getElementById('edit-moo'),
        editVillage: document.getElementById('edit-village'),
        editLat: document.getElementById('edit-lat'),
        editLng: document.getElementById('edit-lng'),
        editBudget: document.getElementById('edit-budget'),
        editObstacle: document.getElementById('edit-obstacle'),
        viewMapBtn: document.getElementById('view-map-btn'),
        confirmCoordBtn: document.getElementById('confirm-coord-btn'),
        updateCoordBtn: document.getElementById('update-coord-btn'),
        coordStatus: document.getElementById('coord-status'),
        obstacleGroup: document.getElementById('obstacle-group'),
        cancelEditBtn: document.getElementById('cancel-edit-btn'),
        saveEditBtn: document.getElementById('save-edit-btn'),
        mapModal: document.getElementById('map-modal'),
        closeMapModal: document.getElementById('close-map-modal'),
        mapContainer: document.getElementById('map-container'),
        selectedLat: document.getElementById('selected-lat'),
        selectedLng: document.getElementById('selected-lng'),
        cancelMapBtn: document.getElementById('cancel-map-btn'),
        applyCoordBtn: document.getElementById('apply-coord-btn'),
        successModal: document.getElementById('success-modal'),
        savedSheetName: document.getElementById('saved-sheet-name'),
        closeSuccessBtn: document.getElementById('close-success-btn'),
        noProjectsContainer: document.getElementById('no-projects-container'),
        noProjectBtn: document.getElementById('no-project-btn')
    };
}

async function initializeApp() {
    showLoading(true);

    try {
        console.log('🚀 Initializing App...');

        // 1. Load Location Data (Priority)
        await loadLocationData();

        // 2. Load Project Data
        await loadAllDataFromSheet();

        // 3. Populate Location Dropdowns (Using loaded location data)
        // Note: We skip extractUniqueLocations() to avoid overwriting with partial project data
        populateProvinces();

        // 4. Setup Listeners
        setupEventListeners();

        // 5. Save location data for Part 6 syncing
        if (state.provinces.length > 0) {
            localStorage.setItem('twp_location_data', JSON.stringify({
                provinces: state.provinces,
                amphoes: state.amphoes,
                tambons: state.tambons
            }));
        }

        console.log('✅ Application initialized');
        console.log(`📊 Loaded ${state.allProjects.length} projects`);

    } catch (error) {
        console.error('Error initializing:', error);
    } finally {
        showLoading(false);
    }
}// ==========================================
// Load Data from Google Sheets (JSONP)
// ==========================================
function loadAllDataFromSheet() {
    return new Promise((resolve) => {
        const callbackName = 'gscb_' + Date.now();
        const url = `https://docs.google.com/spreadsheets/d/${CONFIG.SPREADSHEET_ID}/gviz/tq?tqx=responseHandler:${callbackName}&sheet=${encodeURIComponent(CONFIG.SHEET_NAME)}`;

        // Timeout - use fallback data
        const timeout = setTimeout(() => {
            console.warn('⚠️ Timeout - using fallback data');
            cleanup();
            useFallbackData();
            resolve();
        }, 5000);

        const cleanup = () => {
            clearTimeout(timeout);
            delete window[callbackName];
            const s = document.getElementById('gs-script');
            if (s) s.remove();
        };

        // JSONP callback
        window[callbackName] = function (response) {
            cleanup();
            try {
                if (response.status === 'error') {
                    throw new Error('Sheet error');
                }

                const rows = response.table.rows;
                state.allProjects = rows.map((row, i) => {
                    const c = row.c;
                    return {
                        id: `TWP-${c[0]?.v || i + 1}`,
                        projectName: c[1]?.v || '',
                        agency: c[2]?.v || '',
                        province: cleanLocationName(c[3]?.v || ''),
                        amphoe: cleanLocationName(c[4]?.v || ''),
                        tambon: cleanLocationName(c[5]?.v || ''),
                        lat: c[6]?.v?.toString() || '',
                        lng: c[7]?.v?.toString() || '',
                        moo: '', villageName: '', budget: '', status: '',
                        landImpact: '', conservation: '', areaReady: '', obstacle: ''
                    };
                }).filter(p => p.projectName);

                console.log(`✅ Loaded ${state.allProjects.length} from Google Sheets`);
                resolve();
            } catch (e) {
                console.warn('Parse error - using fallback');
                useFallbackData();
                resolve();
            }
        };

        // Create script
        const script = document.createElement('script');
        script.id = 'gs-script';
        script.src = url;
        script.onerror = () => {
            cleanup();
            console.warn('Script error - using fallback');
            useFallbackData();
            resolve();
        };
        document.head.appendChild(script);
    });
}


// Load location data from separate Google Sheet
async function loadLocationData() {
    return new Promise((resolve) => {
        const url = `https://docs.google.com/spreadsheets/d/${CONFIG.LOCATION_SPREADSHEET_ID}/gviz/tq?tqx=out:json&sheet=${CONFIG.LOCATION_GID}&gid=${CONFIG.LOCATION_GID}`;

        const cleanup = () => {
            delete window.google;
            const s = document.getElementById('loc-script');
            if (s) s.remove();
        };

        // Timeout fallback
        const timeout = setTimeout(() => {
            cleanup();
            console.warn('Location load timeout - using default');
            useDefaultLocations();
            resolve();
        }, 8000);

        window.google = {
            visualization: {
                Query: {
                    setResponse: (response) => {
                        clearTimeout(timeout);
                        cleanup();
                        try {
                            const rows = response.table.rows;
                            const provinces = new Set();
                            const amphoes = {};
                            const tambons = {};

                            rows.forEach(row => {
                                const c = row.c;
                                const prov = c[1]?.v || '';
                                const amph = c[2]?.v || '';
                                const tamb = c[3]?.v || '';

                                if (prov) provinces.add(prov);
                                if (prov && amph) {
                                    if (!amphoes[prov]) amphoes[prov] = new Set();
                                    amphoes[prov].add(amph);
                                }
                                if (amph && tamb) {
                                    if (!tambons[amph]) tambons[amph] = new Set();
                                    tambons[amph].add(tamb);
                                }
                            });

                            state.provinces = Array.from(provinces).sort();
                            state.amphoes = {};
                            state.tambons = {};

                            Object.keys(amphoes).forEach(p => {
                                state.amphoes[p] = Array.from(amphoes[p]).sort();
                            });
                            Object.keys(tambons).forEach(a => {
                                state.tambons[a] = Array.from(tambons[a]).sort();
                            });

                            console.log('📍 Loaded locations:', state.provinces);
                            resolve();
                        } catch (e) {
                            console.warn('Location parse error');
                            useDefaultLocations();
                            resolve();
                        }
                    }
                }
            }
        };

        const script = document.createElement('script');
        script.id = 'loc-script';
        script.src = url;
        script.onerror = () => {
            cleanup();
            console.warn('Location script error');
            useDefaultLocations();
            resolve();
        };
        document.body.appendChild(script);
    });
}

function useDefaultLocations() {
    state.provinces = ['เชียงใหม่', 'แม่ฮ่องสอน', 'ตาก'];
    state.amphoes = {
        'เชียงใหม่': ['อมก๋อย', 'ฮอด'],
        'แม่ฮ่องสอน': ['เมืองแม่ฮ่องสอน', 'แม่ลาน้อย', 'แม่สะเรียง', 'ขุนยวม', 'ปางมะผ้า', 'ปาย', 'สบเมย'],
        'ตาก': ['เมืองตาก', 'แม่ระมาด', 'แม่สอด', 'ท่าสองยาง', 'พบพระ']
    };
    state.tambons = {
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
    };
}

function useFallbackData() {
    state.allProjects = FALLBACK_DATA.map(p => ({
        ...p,
        moo: '', villageName: '', budget: '', status: '',
        landImpact: '', conservation: '', areaReady: '', obstacle: ''
    }));
    console.log('📋 Using fallback data:', state.allProjects.length, 'projects');
}

function cleanLocationName(name) {
    if (!name) return '';
    return name.replace(/^(จ\.|อ\.|ต\.)/, '').trim();
}

function extractUniqueLocations() {
    const provinces = new Set();
    const amphoesByProvince = {};
    const tambonsByAmphoe = {};

    state.allProjects.forEach(p => {
        if (p.province) {
            provinces.add(p.province);
            if (!amphoesByProvince[p.province]) amphoesByProvince[p.province] = new Set();
            if (p.amphoe) amphoesByProvince[p.province].add(p.amphoe);
            if (p.amphoe && p.tambon) {
                if (!tambonsByAmphoe[p.amphoe]) tambonsByAmphoe[p.amphoe] = new Set();
                tambonsByAmphoe[p.amphoe].add(p.tambon);
            }
        }
    });

    state.provinces = Array.from(provinces).sort();
    for (const k in amphoesByProvince) state.amphoes[k] = Array.from(amphoesByProvince[k]).sort();
    for (const k in tambonsByAmphoe) state.tambons[k] = Array.from(tambonsByAmphoe[k]).sort();
}

function populateProvinces() {
    elements.provinceSelect.innerHTML = '<option value="">-- เลือกจังหวัด --</option>';
    state.provinces.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p;
        opt.textContent = p;
        elements.provinceSelect.appendChild(opt);
    });
}

// ==========================================
// Event Listeners
// ==========================================
function setupEventListeners() {
    elements.provinceSelect.addEventListener('change', handleProvinceChange);
    elements.amphoeSelect.addEventListener('change', handleAmphoeChange);
    elements.tambonSelect.addEventListener('change', checkLoadButtonState);
    elements.obtName.addEventListener('input', checkLoadButtonState);
    elements.loadDataBtn.addEventListener('click', loadProjectData);
    elements.backBtn.addEventListener('click', goBack);
    elements.saveBtn.addEventListener('click', saveData);
    elements.nextBtn.addEventListener('click', goNext);
    elements.closeModal.addEventListener('click', closeEditModal);
    elements.cancelEditBtn.addEventListener('click', closeEditModal);
    elements.saveEditBtn.addEventListener('click', saveProjectEdit);
    elements.viewMapBtn.addEventListener('click', openMapModal);
    elements.confirmCoordBtn.addEventListener('click', confirmCoordinates);
    elements.updateCoordBtn.addEventListener('click', openMapForUpdate);

    document.querySelectorAll('input[name="area-ready"]').forEach(r => {
        r.addEventListener('change', handleAreaReadyChange);
    });

    elements.closeMapModal.addEventListener('click', closeMapModal);
    elements.cancelMapBtn.addEventListener('click', closeMapModal);
    elements.applyCoordBtn.addEventListener('click', applyNewCoordinates);
    if (elements.noProjectBtn) elements.noProjectBtn.addEventListener('click', handleNoProjects);
    elements.closeSuccessBtn.addEventListener('click', closeSuccessModal);

    elements.editModal.addEventListener('click', e => { if (e.target === elements.editModal) closeEditModal(); });
    elements.mapModal.addEventListener('click', e => { if (e.target === elements.mapModal) closeMapModal(); });
}

function handleProvinceChange() {
    const prov = elements.provinceSelect.value;
    elements.amphoeSelect.innerHTML = '<option value="">-- เลือกอำเภอ --</option>';
    elements.tambonSelect.innerHTML = '';
    elements.amphoeSelect.disabled = true;
    elements.tambonSelect.disabled = true;

    if (prov && state.amphoes[prov]) {
        state.amphoes[prov].forEach(a => {
            const opt = document.createElement('option');
            opt.value = a;
            opt.textContent = a;
            elements.amphoeSelect.appendChild(opt);
        });
        elements.amphoeSelect.disabled = false;
    }
    checkLoadButtonState();
}

function handleAmphoeChange() {
    const amph = elements.amphoeSelect.value;
    elements.tambonSelect.innerHTML = '';
    elements.tambonSelect.disabled = true;

    if (amph && state.tambons[amph]) {
        state.tambons[amph].forEach(t => {
            const opt = document.createElement('option');
            opt.value = t;
            opt.textContent = t;
            elements.tambonSelect.appendChild(opt);
        });
        elements.tambonSelect.disabled = false;
    }
    checkLoadButtonState();
}

function checkLoadButtonState() {
    const ok = elements.provinceSelect.value &&
        elements.amphoeSelect.value &&
        elements.tambonSelect.selectedOptions.length > 0 &&
        elements.obtName.value.trim();
    elements.loadDataBtn.disabled = !ok;
}

// ==========================================
// Data Loading
// ==========================================
function loadProjectData() {
    const prov = elements.provinceSelect.value;
    const amph = elements.amphoeSelect.value;
    const tambs = Array.from(elements.tambonSelect.selectedOptions).map(o => o.value);

    // Save selected location to localStorage for Part 6 and Part 7
    localStorage.setItem('twp_province', prov);
    localStorage.setItem('twp_amphoe', amph);
    localStorage.setItem('twp_tambon', tambs.join(','));
    localStorage.setItem('twp_obtName', elements.obtName.value.trim());

    state.filteredProjects = state.allProjects.filter(p =>
        p.province === prov && p.amphoe === amph && tambs.includes(p.tambon)
    );

    // Save filtered projects to localStorage for Part 7
    localStorage.setItem('twp_part5_projects', JSON.stringify(state.filteredProjects));
    console.log('💾 Saved', state.filteredProjects.length, 'projects to localStorage for Part 7');

    renderProjectsTable();
    elements.projectsSection.classList.remove('hidden');
    elements.saveSection.classList.remove('hidden');
}

function showLoading(show) {
    elements.loadingIndicator?.classList.toggle('hidden', !show);
}

// ==========================================
// Table Rendering
// ==========================================
function renderProjectsTable() {
    const tbody = elements.projectsTbody;
    tbody.innerHTML = '';

    const projects = state.filteredProjects;

    if (projects.length === 0) {
        // Show no projects container
        if (elements.noProjectsContainer) elements.noProjectsContainer.classList.remove('hidden');

        // Hide table container inside projectsSection
        const tableContainer = elements.projectsSection.querySelector('.table-container');
        if (tableContainer) tableContainer.classList.add('hidden');

        elements.projectCount.textContent = '0 โครงการ';

        // Keep section visible so the message is seen
        elements.projectsSection.classList.remove('hidden');
        elements.saveSection.classList.add('hidden');
        return;
    }

    // Has projects - reset visibility
    if (elements.noProjectsContainer) elements.noProjectsContainer.classList.add('hidden');
    const tableContainer = elements.projectsSection.querySelector('.table-container');
    if (tableContainer) tableContainer.classList.remove('hidden');
    elements.saveSection.classList.remove('hidden');

    projects.forEach((p, i) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${i + 1}</td>
            <td><strong>${p.projectName}</strong><br><small style="color:#94a3b8">${p.tambon}, ${p.amphoe}</small><br><small style="color:#38bdf8">${p.agency}</small></td>
            <td>${p.moo ? 'หมู่ ' + p.moo : '<span class="data-missing">-</span>'}</td>
            <td>${p.villageName || '<span class="data-missing">กรุณากรอก</span>'}</td>
            <td>${p.lat && p.lng ? parseFloat(p.lat).toFixed(4) + ', ' + parseFloat(p.lng).toFixed(4) : '<span class="data-missing">ไม่มีพิกัด</span>'}</td>
            <td>${p.budget ? formatBudget(p.budget) : '<span class="data-missing">กรุณากรอก</span>'}</td>
            <td>${getStatusBadge(p.status)}</td>
            <td>${getReadinessIndicator(p)}</td>
            <td><button class="btn btn-primary btn-icon" onclick="editProject('${p.id}')" title="แก้ไข"><i class="fas fa-edit"></i></button></td>
        `;
        tbody.appendChild(tr);
    });

    elements.projectCount.textContent = `${projects.length} โครงการ`;
}

function formatBudget(b) {
    const n = parseFloat(b);
    return isNaN(n) ? b : n.toLocaleString('th-TH') + ' บาท';
}

function getStatusBadge(s) {
    const map = {
        '1': ['ดำเนินการแล้ว', 'status-1'], '2': ['อยู่ระหว่างดำเนินการ', 'status-2'],
        '3': ['ได้งบประมาณแล้ว', 'status-3'], '4': ['ยังไม่ดำเนินการ', 'status-4']
    };
    if (!s || !map[s]) return '<span class="data-missing">กรุณาระบุ</span>';
    return `<span class="status-badge ${map[s][1]}">${map[s][0]}</span>`;
}

function getReadinessIndicator(p) {
    const filled = [p.landImpact, p.conservation, p.areaReady].filter(f => f).length;
    if (filled === 0) return '<span class="data-missing">กรุณาระบุ</span>';
    if (filled < 3) return '<span class="data-incomplete">ไม่ครบถ้วน</span>';
    return '<span class="data-complete">ครบถ้วน</span>';
}

// ==========================================
// Edit Project
// ==========================================
window.editProject = function (id) {
    const p = state.filteredProjects.find(x => x.id === id);
    if (!p) return;

    state.editingProject = p;
    elements.editProjectId.value = p.id;
    elements.editProjectName.value = p.projectName;
    elements.editMoo.value = p.moo;
    elements.editVillage.value = p.villageName;
    elements.editLat.value = p.lat;
    elements.editLng.value = p.lng;
    elements.editBudget.value = p.budget;
    elements.editObstacle.value = p.obstacle || '';

    document.querySelectorAll('input[name="project-status"]').forEach(r => r.checked = r.value === p.status);
    document.querySelectorAll('input[name="land-impact"]').forEach(r => r.checked = r.value === p.landImpact);
    document.querySelectorAll('input[name="conservation"]').forEach(r => r.checked = r.value === p.conservation);
    document.querySelectorAll('input[name="area-ready"]').forEach(r => r.checked = r.value === p.areaReady);

    elements.obstacleGroup.classList.toggle('hidden', p.areaReady !== 'no');
    elements.coordStatus.classList.add('hidden');
    elements.editModal.classList.remove('hidden');
};

function closeEditModal() {
    elements.editModal.classList.add('hidden');
    state.editingProject = null;
}

function handleAreaReadyChange(e) {
    elements.obstacleGroup.classList.toggle('hidden', e.target.value !== 'no');
    if (e.target.value !== 'no') elements.editObstacle.value = '';
}

function saveProjectEdit() {
    const moo = elements.editMoo.value.trim();
    const village = elements.editVillage.value.trim();
    const budget = elements.editBudget.value.trim();
    const status = document.querySelector('input[name="project-status"]:checked');

    if (!moo || !village) { alert('กรุณากรอกเลขหมู่และชื่อหมู่บ้าน'); return; }
    if (!budget) { alert('กรุณากรอกงบประมาณ'); return; }
    if (!status) { alert('กรุณาเลือกสถานะโครงการ'); return; }

    const p = state.filteredProjects.find(x => x.id === state.editingProject.id);
    if (p) {
        p.moo = moo;
        p.villageName = village;
        p.lat = elements.editLat.value;
        p.lng = elements.editLng.value;
        p.budget = budget;
        p.status = status.value;
        p.landImpact = document.querySelector('input[name="land-impact"]:checked')?.value || '';
        p.conservation = document.querySelector('input[name="conservation"]:checked')?.value || '';
        p.areaReady = document.querySelector('input[name="area-ready"]:checked')?.value || '';
        p.obstacle = elements.editObstacle.value;
    }

    renderProjectsTable();
    closeEditModal();
}

// ==========================================
// Map Functions (Leaflet.js)
// ==========================================
let leafletMap = null;
let mapMarker = null;

function openMapModal() {
    const lat = parseFloat(elements.editLat.value) || 16.8;
    const lng = parseFloat(elements.editLng.value) || 98.5;

    elements.selectedLat.textContent = lat.toFixed(6);
    elements.selectedLng.textContent = lng.toFixed(6);
    state.selectedCoord = { lat: lat, lng: lng };

    // Apply button enabled directly

    elements.mapModal.classList.remove('hidden');

    // Initialize map after modal is visible
    setTimeout(() => {
        initLeafletMap(lat, lng);
    }, 100);
}

function initLeafletMap(lat, lng) {
    const container = document.getElementById('map-container');

    // Clear existing map
    if (leafletMap) {
        leafletMap.remove();
        leafletMap = null;
    }

    // Create map
    leafletMap = L.map(container).setView([lat, lng], 15);

    // Add tile layer (OpenStreetMap)
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { attribution: 'ESRI Satellite' }).addTo(leafletMap);

    // Add draggable marker
    mapMarker = L.marker([lat, lng], { draggable: true }).addTo(leafletMap);
    mapMarker.bindPopup('ลากหมุดหรือคลิกบนแผนที่เพื่อเลือกตำแหน่งใหม่').openPopup();

    // Marker drag event
    mapMarker.on('dragend', function (e) {
        const pos = e.target.getLatLng();
        updateSelectedCoords(pos.lat, pos.lng);
    });

    // Map click event - move marker
    leafletMap.on('click', function (e) {
        mapMarker.setLatLng(e.latlng);
        updateSelectedCoords(e.latlng.lat, e.latlng.lng);
    });
}

function updateSelectedCoords(lat, lng) {
    state.selectedCoord = { lat: lat, lng: lng };
    elements.selectedLat.textContent = lat.toFixed(6);
    elements.selectedLng.textContent = lng.toFixed(6);
}

function openMapForUpdate() {
    openMapModal();
}

function closeMapModal() {
    elements.mapModal.classList.add('hidden');
    if (leafletMap) {
        leafletMap.remove();
        leafletMap = null;
    }
}

function confirmCoordinates() {
    state.coordConfirmed = true;
    elements.coordStatus.classList.remove('hidden');
}

function applyNewCoordinates() {
    elements.editLat.value = state.selectedCoord.lat.toFixed(6);
    elements.editLng.value = state.selectedCoord.lng.toFixed(6);
    closeMapModal();
}

// ==========================================
// Save & Navigation
// ==========================================
async function saveData() {
    // Get selected tambons for sheet name
    const selectedTambons = Array.from(elements.tambonSelect.selectedOptions).map(o => o.value);
    const tambonName = selectedTambons.join('_') || 'data';

    // Get existing sheet count (localStorage)
    const storageKey = 'twp_' + tambonName;
    let sheetCount = parseInt(localStorage.getItem(storageKey) || '0') + 1;
    localStorage.setItem(storageKey, sheetCount.toString());
    // Sheet name: tambon or tambon-2, tambon-3...
    const sheetName = sheetCount === 1 ? tambonName : tambonName + '-' + sheetCount;

    showLoading(true);

    const projects = state.filteredProjects.map(p => ({
        id: p.id,
        projectName: p.projectName,
        agency: p.agency,
        province: p.province,
        amphoe: p.amphoe,
        tambon: p.tambon,
        moo: p.moo || '',
        villageName: p.villageName || '',
        lat: p.lat || '',
        lng: p.lng || '',
        budget: p.budget || '',
        status: { '1': 'ดำเนินการแล้ว', '2': 'อยู่ระหว่างดำเนินการ', '3': 'ได้รับงบประมาณแล้วรอดำเนินการ', '4': 'ยังไม่ได้ดำเนินการ' }[p.status] || '',
        landImpact: p.landImpact === 'yes' ? 'ต้องเวนคืน/ชดเชย' : 'ไม่กระทบ',
        conservation: p.conservation === 'yes' ? 'อยู่ในพื้นที่อนุรักษ์' : 'ไม่อยู่',
        areaReady: p.areaReady === 'yes' ? 'พร้อม' : 'ยังไม่พร้อม',
        obstacle: p.obstacle || ''
    }));

    if (projects.length === 0) {
        showLoading(false);
        alert('ไม่มีข้อมูลสำหรับบันทึก');
        return;
    }

    try {
        const response = await fetch(CONFIG.APPS_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sheetName: sheetName, projects: projects })
        });

        // Note: no-cors mode doesn't return response body, but data is sent
        elements.savedSheetName.textContent = sheetName;
        elements.successModal.classList.remove('hidden');
        elements.nextBtn.disabled = false;

    } catch (error) {
        console.error('Error:', error);
        alert('เกิดข้อผิดพลาด: ' + error.message + '\n\nกำลังดาวน์โหลดเป็น CSV แทน...');
        downloadCSVFallback(projects, sheetName);
    } finally {
        showLoading(false);
    }
}

function downloadCSVFallback(data, filename) {
    const headers = ['ลำดับ', 'ชื่อโครงการ', 'หน่วยงานหลัก', 'จังหวัด', 'อำเภอ', 'ตำบล', 'หมู่ที่', 'ชื่อหมู่บ้าน', 'Latitude', 'Longitude', 'งบประมาณ', 'สถานะโครงการ', 'กระทบที่ดิน', 'เขตอนุรักษ์', 'ความพร้อมพื้นที่', 'อุปสรรค'];
    const rows = data.map(p => [p.id, p.projectName, p.agency, p.province, p.amphoe, p.tambon, p.moo, p.villageName, p.lat, p.lng, p.budget, p.status, p.landImpact, p.conservation, p.areaReady, p.obstacle]);
    const csv = [headers.join(','), ...rows.map(r => r.map(c => `"${(c || '').toString().replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename + '.csv';
    link.click();
}

function closeSuccessModal() { elements.successModal.classList.add('hidden'); }
function goBack() { window.history.length > 1 ? window.history.back() : alert('ไม่มีหน้าก่อนหน้า'); }
function goNext() { window.location.href = '../part6-additional-projects/index.html'; }














async function handleNoProjects() {
    const prov = elements.provinceSelect.value;
    const amph = elements.amphoeSelect.value;
    const tambs = Array.from(elements.tambonSelect.selectedOptions).map(o => o.value);
    const obtName = elements.obtName.value.trim();

    if (!obtName) {
        alert('กรุณาระบุชื่อองค์กรปกครองส่วนท้องถิ่น (อปท.) ก่อนยืนยัน');
        elements.obtName.focus();
        return;
    }

    if (!confirm('ยืนยันว่าไม่มีโครงการในพื้นที่นี้? ระบบจะบันทึกสถานะ "ไม่มีข้อมูล" ลงในระบบ')) {
        return;
    }

    showLoading(true);

    try {
        const tambonName = tambs.join('_');
        const sheetName = tambonName + '-ไม่มีข้อมูล';

        // Create dummy project entry to indicate no data
        const noDataProject = {
            id: '-',
            projectName: 'ไม่มีโครงการในพื้นที่',
            agency: obtName,
            province: prov,
            amphoe: amph,
            tambon: tambonName,
            status: 'ไม่มีโครงการ',
            moo: '', villageName: '', lat: '', lng: '', budget: '',
            landImpact: '', conservation: '', areaReady: '', obstacle: ''
        };

        await fetch(CONFIG.APPS_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                sheetName: sheetName,
                projects: [noDataProject]
            })
        });

        alert('บันทึกสถานะ "ไม่มีข้อมูล" เรียบร้อยแล้ว');
        window.location.href = '../part6-additional-projects/index.html';

    } catch (e) {
        console.error(e);
        alert('เกิดข้อผิดพลาดในการบันทึกสถานะ แต่ระบบจะนำท่านไปยังหน้าถัดไป');
        window.location.href = '../part6-additional-projects/index.html';
    } finally {
        showLoading(false);
    }
}

