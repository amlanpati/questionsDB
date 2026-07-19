// Hardcoded map matching folder paths to your standard CSV file names
const repositoryManifest = {
    "Physics": ["Kinematics", "Thermodynamics"],
    "Computer_Science": ["Data_Structures"],
    "Biology": ["Body_Fluids_and_Circulation"]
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

chapterSelect.addEventListener('change', (e) => {
    loadBtn.disabled = !e.target.value;
});

function clearSubFilters() {
    topicSelect.innerHTML = '<option value="">All Topics</option>';
    subtopicSelect.innerHTML = '<option value="">All Sub-Topics</option>';
    topicSelect.disabled = true;
    subtopicSelect.disabled = true;
}

// Fetch and read target CSV data via PapaParse
loadBtn.addEventListener('click', () => {
    const subject = subjectSelect.value;
    const chapter = chapterSelect.value;
    if (!subject || !chapter) return;

    const targetUrl = `./data/${subject}/${chapter}.csv`;

    Papa.parse(targetUrl, {
        download: true,
        header: true,
        skipEmptyLines: true,
        complete: function(results) {
            currentDataset = results.data;
            populateAdvancedFilters(currentDataset);
            applyFiltersAndCompile();
        },
        error: function(err) {
            alert(`Failed to trace target file structure: ${targetUrl}. Ensure paths and capitalization match your repository.`);
        }
    });
});

// Dynamic configuration of available filter sub-nodes based on data contents
function populateAdvancedFilters(data) {
    const topics = [...new Set(data.map(q => q.topic).filter(Boolean))];
    
    topicSelect.innerHTML = '<option value="">All Topics</option>';
    if (topics.length > 0) {
        topicSelect.disabled = false;
        topics.forEach(t => {
            const opt = document.createElement('option');
            opt.value = t; opt.textContent = t;
            topicSelect.appendChild(opt);
        });
    }

    topicSelect.onchange = () => {
        const selectedTopic = topicSelect.value;
        const subtopics = [...new Set(data.filter(q => q.topic === selectedTopic).map(q => q.sub_topic).filter(Boolean))];
        
        subtopicSelect.innerHTML = '<option value="">All Sub-Topics</option>';
        if (subtopics.length > 0 && selectedTopic) {
            subtopicSelect.disabled = false;
            subtopics.forEach(st => {
                const opt = document.createElement('option');
                opt.value = st; opt.textContent = st;
                subtopicSelect.appendChild(opt);
            });
        } else {
            subtopicSelect.disabled = true;
        }
    };
}

// Handle evaluation arrays
function applyFiltersAndCompile() {
    const targetTopic = topicSelect.value;
    const targetSubtopic = subtopicSelect.value;
    const targetDiff = difficultySelect.value;

    evaluatedQuestions = currentDataset.filter(q => {
        if (targetTopic && q.topic !== targetTopic) return false;
        if (targetSubtopic && q.sub_topic !== targetSubtopic) return false;
        if (targetDiff !== 'all' && q.difficulty.toLowerCase() !== targetDiff.toLowerCase()) return false;
        return true;
    });

    activeIndex = 0;
    renderCurrentQuestion();
}

// Display loop details
function renderCurrentQuestion() {
    if (evaluatedQuestions.length === 0) {
        questionCard.classList.add('hidden');
        emptyCard.classList.remove('hidden');
        emptyCard.querySelector('p').textContent = "No matching items trace within active sub-filters.";
        document.getElementById('progress-indicator').textContent = "0 / 0 Loaded";
        return;
    }

    emptyCard.classList.add('hidden');
    questionCard.classList.remove('hidden');
    hasAnswered = false;

    document.getElementById('explanation-container').classList.add('hidden');

    const q = evaluatedQuestions[activeIndex];
    document.getElementById('progress-indicator').textContent = `Question ${activeIndex + 1} of ${evaluatedQuestions.length}`;

    // Meta parsing
    document.getElementById('question-text').textContent = q.content;
    document.getElementById('badge-topic').textContent = q.topic || 'General';
    document.getElementById('badge-subtopic').textContent = q.sub_topic || 'Core';
    document.getElementById('badge-tags').textContent = q.tags || '';
    
    const diffBadge = document.getElementById('badge-difficulty');
    diffBadge.textContent = q.difficulty.toUpperCase();
    
    // Style adjustments for indicators
    diffBadge.className = "px-2 py-0.5 rounded font-semibold text-gray-900 ";
    if(q.difficulty.toLowerCase() === 'easy') diffBadge.classList.add('bg-green-400');
    else if(q.difficulty.toLowerCase() === 'hard') diffBadge.classList.add('bg-red-400');
    else diffBadge.classList.add('bg-yellow-400');

    // Button value mappings
    const options = ['A', 'B', 'C', 'D'];
    options.forEach(opt => {
        const btn = document.querySelector(`[data-opt="${opt}"]`);
        btn.querySelector('.opt-text').textContent = q[`option_${opt}`] || '';
        
        // Reset base style architecture
        btn.className = "option-btn w-full text-left bg-gray-900 hover:bg-gray-700 border border-gray-600 rounded-lg p-4 transition flex items-center gap-3";
        btn.querySelector('span').className = "w-6 h-6 rounded-full bg-gray-700 text-xs font-bold flex items-center justify-center border border-gray-500";
    });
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
            btn.classList.replace('bg-gray-900', 'bg-emerald-950/80');
            btn.classList.replace('border-gray-600', 'border-emerald-500');
            indicator.classList.replace('bg-gray-700', 'bg-emerald-500');
        } else if (opt === selected && selected !== correct) {
            btn.classList.replace('bg-gray-900', 'bg-red-950/80');
            btn.classList.replace('border-gray-600', 'border-red-500');
            indicator.classList.replace('bg-gray-700', 'bg-red-500');
        }
    });

    // Populate and show explanations
    document.getElementById('explanation-text').textContent = evaluatedQuestions[activeIndex].explanation || "No explanation document built for this ID.";
    document.getElementById('explanation-container').classList.remove('hidden');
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
});

// Eye Comfort Theme Controller Architecture
const themeSwitcher = document.getElementById('theme-switcher');
if (themeSwitcher) {
    themeSwitcher.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        
        const targetTheme = btn.getAttribute('data-mode');
        
        // Update root attribute token to rebind CSS rules
        document.documentElement.setAttribute('data-theme', targetTheme);
        
        // Reset active style status classes for the switcher layout matrix
        themeSwitcher.querySelectorAll('button').forEach(b => {
            b.className = "px-3 py-1 text-xs font-medium rounded-md transition-all duration-150 cursor-pointer text-gray-400 hover:text-emerald-500";
        });
        
        btn.className = "px-3 py-1 text-xs font-medium rounded-md transition-all duration-150 cursor-pointer bg-emerald-600 text-white";
    });
}