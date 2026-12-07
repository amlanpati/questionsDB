// Hardcoded map matching folder paths to your standard CSV file names
const repositoryManifest = {
    "Physics": ["Kinematics", "Thermodynamics"],
    "Chemistry": [],
    "Botany": ["The_Living_World", "Biological_Classification", "Plant_Kingdom", "Morphology_of_Flowering_Plants", "Anatomy_of_Flowering_Plants", "Cell_The_Unit_of_Life", "Cell_Cycle_and_Cell_Division", "Photosynthesis_in_Higher_Plants", "Respiration_in_Plants", "Plant_Growth_and_Development", "Sexual_Reproduction_in_Flowering_Plants", "Principles_of_Inheritance_and_Variation", "Molecular_Basis_of_Inheritance", "Microbes_in_Human_Welfare", "Biotechnology_Principles_and_Processes", "Biotechnology_and_its_Applications", "Organisms_and_Populations", "Ecosystem"],
    "Zoology": ["Animal_Kingdom", "Structural_Organisation_in_Animals", "Biomolecules", "Digestion_and_Absorption", "Breathing_and_Exchange_of_Gases","Body_Fluids_and_Circulation", "Excretory_Products_and_Their_Elimination", "Locomotion_and_Movement", "Neural_Control_and_Coordination", "Chemical_Coordination_and_Integration", "Human_Reproduction", "Reproductive_Health", "Evolution", "Human_Health_and_Disease", "Strategies_for_Enhancement_in_Food_Production", "Biodiversity_and_Conservation", "Environmental_Issues"],
    "Information_Technology": ["01_Digital_Literacy_Fundamentals", "02_Internet_and_Media_Devices", "03_Word_Processing_Basic", "04_Presentations_PowerPoint", "05_Email_Messaging_Basic", "06_Spreadsheet_Fundamentals", "07_Advanced_Digital_Literacy_and_Security", "08_Database_Management_RDBMS", "09_Computer_Networks_and_Infrastructure", "10_Web_Design_and_Scripting", "11_Integrated_Project_and_Case_Studies"],
    "Computer_Science": ["01_Computer_Fundamentals_and_Software_Concepts", "02_Number_Systems_and_Internal_Storage_Encoding"],
    "Indian_Polity": ["Historical_Background", "Constitutional_Framework"],
    "Quantum_Mechanics": ["01_Origins_of_Quantum_Physics_and_Wave_Mechanics", "02_One_Dimensional_Bound_and_Unbound_States", "03_Three_Dimensional_Potentials_and_Hydrogen_Atom", "04_Matrix_Mechanics_and_Linear_Vector_Spaces", "05_Angular_Momentum_and_Spin", "06_Time_Independent_Perturbation_Theory", "07_Time_Dependent_Perturbation_Theory_and_Scattering", "08_Variational_Method_and_WKB_Approximation", "09_Scattering_Theory", "10_Identical_Particles_and_Relativistic_QM"],
    "Classical_Mechanics": ["01_Newtonian_Dynamics_and_Non_Inertial_Frames"],
    "General_Mathematics" : ["Number_Systems_And_Basic_Arithmetic", "Powers_And_Roots", "Commercial_Math_I", "Commercial_Math_II", "Ratio_And_Proportion", "Time_Work_And_Motion", "Statistics"],
    "OAVS_TGT_Chemistry": ["01_Periodic_Classification_of_Elements", "02_Acids_Bases_and_Salts"],
    "OAVS_PGT_Computer_Science": ["01_Computer_Systems_Architecture", "02_Operating_Systems"]
};

let currentDataset = [];
let evaluatedQuestions = [];
let activeIndex = 0;
let hasAnswered = false;

// DOM Selectors
const subjectSelect = document.getElementById('select-subject');
const chapterSelect = document.getElementById('select-chapter');
const topicSelect = document.getElementById('select-topic');
const subtopicSelect = document.getElementById('select-subtopic');
const difficultySelect = document.getElementById('select-difficulty');
const loadBtn = document.getElementById('btn-load');
const questionCard = document.getElementById('card-question');
const emptyCard = document.getElementById('card-empty');
const randomizeChk = document.getElementById('chk-randomize');

// Handle cascading Subject -> Chapter selection
subjectSelect.addEventListener('change', (e) => {
    const subject = e.target.value;
    chapterSelect.innerHTML = '<option value="">-- Select Chapter --</option>';
    chapterSelect.disabled = !subject;
    loadBtn.disabled = true;

    if (subject && repositoryManifest[subject]) {
        repositoryManifest[subject].forEach(chapter => {
            const opt = document.createElement('option');
            opt.value = chapter;
            opt.textContent = chapter.replace(/_/g, ' ');
            chapterSelect.appendChild(opt);
        });
    }
    clearSubFilters();
});

// NEW FLOW: Selecting a chapter instantly fetches data to populate topics/subtopics BEFORE running the quiz
chapterSelect.addEventListener('change', (e) => {
    const subject = subjectSelect.value;
    const chapter = e.target.value;

    if (!subject || !chapter) {
        loadBtn.disabled = true;
        clearSubFilters();
        return;
    }

    loadBtn.disabled = false;
    const targetUrl = `./data/${subject}/${chapter}.csv`;

    Papa.parse(targetUrl, {
        download: true,
        header: true,
        skipEmptyLines: true,
        complete: function (results) {
            // Store dataset globally instantly
            currentDataset = results.data;
            // Parse topics and subtopics into the UI automatically
            populateAdvancedFilters(currentDataset);
        },
        error: function (err) {
            alert(`Failed to trace target file structure: ${targetUrl}. Ensure paths match repository layout.`);
        }
    });
});

function clearSubFilters() {
    topicSelect.innerHTML = '<option value="">All Topics</option>';
    subtopicSelect.innerHTML = '<option value="">All Sub-Topics</option>';
    topicSelect.disabled = true;
    subtopicSelect.disabled = true;
    currentDataset = [];
}

// Click listener now strictly acts as the compilation executor trigger
loadBtn.addEventListener('click', () => {
    applyFiltersAndCompile();
});

// Dynamic configuration of available filter sub-nodes based on data contents
function populateAdvancedFilters(data) {
    const topics = [...new Set(data.map(q => q.topic).filter(Boolean))];

    topicSelect.innerHTML = '<option value="">All Topics</option>';
    subtopicSelect.innerHTML = '<option value="">All Sub-Topics</option>';
    subtopicSelect.disabled = true;

    if (topics.length > 0) {
        topicSelect.disabled = false;
        topics.forEach(t => {
            const opt = document.createElement('option');
            opt.value = t;
            opt.textContent = t;
            topicSelect.appendChild(opt);
        });
    } else {
        topicSelect.disabled = true;
    }

    // Dynamic binder for sub-topics mapping strictly under selected topic structure
    topicSelect.onchange = () => {
        const selectedTopic = topicSelect.value;
        const subtopics = [...new Set(
            data.filter(q => q.topic === selectedTopic)
                .map(q => q.sub_topic)
                .filter(Boolean)
        )];

        subtopicSelect.innerHTML = '<option value="">All Sub-Topics</option>';

        if (subtopics.length > 0 && selectedTopic) {
            subtopicSelect.disabled = false;
            subtopics.forEach(st => {
                const opt = document.createElement('option');
                opt.value = st;
                opt.textContent = st;
                subtopicSelect.appendChild(opt);
            });
        } else {
            subtopicSelect.disabled = true;
        }
    };
}

// A global helper to safely catch dynamic updates
function triggerMathRender() {
    if (typeof renderMathInElement === 'function') {
        const questionText = document.getElementById('question-text');
        const explanationText = document.getElementById('explanation-text');
        const options = document.querySelectorAll('.opt-text');

        const config = {
            delimiters: [
                { left: '$$', right: '$$', display: true },
                { left: '$', right: '$', display: false }
            ],
            throwOnError: false,
            trust: true
        };

        if (questionText) renderMathInElement(questionText, config);
        if (explanationText) renderMathInElement(explanationText, config);
        options.forEach(opt => {
            if (opt) renderMathInElement(opt, config);
        });
    } else {
        console.warn("KaTeX engine or auto-render extension is not loaded in the window context yet.");
    }
}

// Handle evaluation arrays
function applyFiltersAndCompile() {
    const targetTopic = topicSelect.value;
    const targetSubtopic = subtopicSelect.value;
    const targetDiff = difficultySelect.value;

    // 1. Create a true detached deep copy slice of the array to guarantee clean shuffling mechanics
    let filtered = currentDataset.map(item => ({ ...item })).filter(q => {
        if (targetTopic && q.topic !== targetTopic) return false;
        if (targetSubtopic && q.sub_topic !== targetSubtopic) return false;
        if (targetDiff !== 'all' && q.difficulty.toLowerCase() !== targetDiff.toLowerCase()) return false;
        return true;
    });

    // 2. Perform the shuffle array generation cleanly
    if (randomizeChk && randomizeChk.checked) {
        for (let i = filtered.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const temp = filtered[i];
            filtered[i] = filtered[j];
            filtered[j] = temp;
        }
    }

    evaluatedQuestions = filtered;
    activeIndex = 0;
    renderCurrentQuestion();

    requestAnimationFrame(() => {
        triggerMathRender();
    });
}

// Display loop details
function renderCurrentQuestion() {
    if (!evaluatedQuestions || evaluatedQuestions.length === 0) {
        if (questionCard) questionCard.classList.add('hidden');
        if (emptyCard) {
            emptyCard.classList.remove('hidden');
            const emptyText = emptyCard.querySelector('p');
            if (emptyText) emptyText.textContent = "No matching items trace within active sub-filters.";
        }
        const progressIndicator = document.getElementById('progress-indicator');
        if (progressIndicator) progressIndicator.textContent = "0 / 0 Loaded";
        return;
    }

    if (emptyCard) emptyCard.classList.add('hidden');
    if (questionCard) questionCard.classList.remove('hidden');
    hasAnswered = false;

    const explanationContainer = document.getElementById('explanation-container');
    if (explanationContainer) explanationContainer.classList.add('hidden');

    const q = evaluatedQuestions[activeIndex];

    const progressIndicator = document.getElementById('progress-indicator');
    if (progressIndicator) {
        progressIndicator.textContent = `Question ${activeIndex + 1} of ${evaluatedQuestions.length}`;
    }

    const targetRawText = q.question || q.content || '';

    document.getElementById('question-text').innerHTML = targetRawText;
    document.getElementById('badge-topic').textContent = q.topic || 'General';
    document.getElementById('badge-subtopic').textContent = q.sub_topic || 'Core';
    document.getElementById('badge-tags').textContent = q.tags || '';

    const diffBadge = document.getElementById('badge-difficulty');
    if (diffBadge) {
        diffBadge.textContent = (q.difficulty || 'MEDIUM').toUpperCase();
        diffBadge.className = "px-2 py-0.5 rounded font-semibold text-gray-900 ";

        const diffLower = (q.difficulty || 'medium').toLowerCase();
        if (diffLower === 'easy') diffBadge.classList.add('bg-green-400');
        else if (diffLower === 'hard') diffBadge.classList.add('bg-red-400');
        else diffBadge.classList.add('bg-yellow-400');
    }

    const options = ['A', 'B', 'C', 'D'];
    options.forEach(opt => {
        const btn = document.querySelector(`[data-opt="${opt}"]`);
        if (btn) {
            const optTextNode = btn.querySelector('.opt-text');
            if (optTextNode) {
                optTextNode.innerHTML = q[`option_${opt}`] || '';
            }

            btn.className = "option-btn w-full text-left hover:bg-emerald-500/5 border rounded-lg p-4 transition flex items-center gap-3 cursor-pointer";
            const spanIndicator = btn.querySelector('span');
            if (spanIndicator) {
                spanIndicator.className = "w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center border shrink-0 bg-bubble-state";
            }
        }
    });

    const explanationBody = document.getElementById('explanation-text');
    if (explanationBody) {
        explanationBody.innerHTML = q.explanation || "No explanation document built for this question instance.";
    }
}

// Check selected option input values
document.getElementById('options-container').addEventListener('click', (e) => {
    if (hasAnswered) return;
    const btn = e.target.closest('.option-btn');
    if (!btn) return;

    const selected = btn.getAttribute('data-opt');
    const correct = evaluatedQuestions[activeIndex].correct_option.trim().toUpperCase();

    hasAnswered = true;
    revealCorrectionState(selected, correct);
});

function revealCorrectionState(selected, correct) {
    const options = ['A', 'B', 'C', 'D'];
    options.forEach(opt => {
        const btn = document.querySelector(`[data-opt="${opt}"]`);
        const indicator = btn.querySelector('span');

        if (opt === correct) {
            btn.className = "option-btn w-full text-left border rounded-lg p-4 transition flex items-center gap-3 bg-emerald-950/40 border-emerald-500 text-emerald-400 font-medium";
            indicator.className = "w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center border shrink-0 bg-emerald-500 text-white border-emerald-600 shadow-sm";
        } else if (opt === selected && selected !== correct) {
            btn.className = "option-btn w-full text-left border rounded-lg p-4 transition flex items-center gap-3 bg-red-950/40 border-red-500 text-red-400 font-medium";
            indicator.className = "w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center border shrink-0 bg-red-500 text-white border-red-600 shadow-sm";
        }
    });

    const explanationTextNode = document.getElementById('explanation-text');
    if (explanationTextNode) {
        explanationTextNode.innerHTML = evaluatedQuestions[activeIndex].explanation || "No explanation document built for this ID.";
    }
    document.getElementById('explanation-container').classList.remove('hidden');

    triggerMathRender();
}

document.getElementById('btn-reveal').addEventListener('click', () => {
    if (evaluatedQuestions.length === 0) return;
    const correct = evaluatedQuestions[activeIndex].correct_option.trim().toUpperCase();
    revealCorrectionState(null, correct);
    hasAnswered = true;
});

document.getElementById('btn-next').addEventListener('click', () => {
    if (evaluatedQuestions.length === 0) return;
    activeIndex = (activeIndex + 1) % evaluatedQuestions.length;
    renderCurrentQuestion();

    requestAnimationFrame(() => {
        triggerMathRender();
    });
});

// Eye Comfort Theme Controller Architecture
const themeSwitcher = document.getElementById('theme-switcher');
if (themeSwitcher) {
    themeSwitcher.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;

        const targetTheme = btn.getAttribute('data-mode');
        document.documentElement.setAttribute('data-theme', targetTheme);

        themeSwitcher.querySelectorAll('button').forEach(b => {
            b.className = "px-3 py-1 text-xs font-medium rounded-md transition-all duration-150 cursor-pointer text-gray-400 hover:text-emerald-500";
        });

        btn.className = "px-3 py-1 text-xs font-medium rounded-md transition-all duration-150 cursor-pointer bg-emerald-600 text-white";
    });
}