/* Regex Visualizer — main script */

// ============================================
// State Management
// ============================================
const state = {
    isAdvancedMode: false,
    currentRegex: '',
    currentFlags: 'g',
    testString: '',
    animationState: {
        isPlaying: false,
        currentStep: 0,
        steps: [],
        intervalId: null,
        speed: 5
    },
    quiz: {
        currentRegex: null,
        score: 0,
        total: 0,
        history: []
    },
    savedPatterns: []
};

// ============================================
// Regex Token Definitions
// ============================================
const tokenDefinitions = {
    beginner: {
        '^': 'Start of the text',
        '$': 'End of the text',
        '.': 'Any single character',
        '*': 'Zero or more of the previous',
        '+': 'One or more of the previous',
        '?': 'Optional (zero or one)',
        '\\d': 'Any digit (0-9)',
        '\\D': 'Any non-digit',
        '\\w': 'Any word character (letter, digit, underscore)',
        '\\W': 'Any non-word character',
        '\\s': 'Any whitespace (space, tab, etc.)',
        '\\S': 'Any non-whitespace',
        '\\b': 'Word boundary',
        '\\B': 'Not a word boundary',
        '|': 'OR - matches either side',
        '()': 'Group - treats contents as one unit',
        '[]': 'Character set - matches any character inside',
        '[^]': 'Negated set - matches any character NOT inside',
        '{n}': 'Exactly n times',
        '{n,}': 'At least n times',
        '{n,m}': 'Between n and m times',
        '\\': 'Escape special character'
    },
    advanced: {
        '^': 'Anchor: Asserts position at start of string/line',
        '$': 'Anchor: Asserts position at end of string/line',
        '.': 'Metacharacter: Matches any character except newline',
        '*': 'Greedy quantifier: Matches 0+ of preceding token',
        '*?': 'Lazy quantifier: Matches 0+ (minimal)',
        '+': 'Greedy quantifier: Matches 1+ of preceding token',
        '+?': 'Lazy quantifier: Matches 1+ (minimal)',
        '?': 'Quantifier: Makes preceding token optional',
        '??': 'Lazy optional: Prefers not matching',
        '\\d': 'Character class: Matches [0-9]',
        '\\D': 'Negated class: Matches [^0-9]',
        '\\w': 'Character class: Matches [a-zA-Z0-9_]',
        '\\W': 'Negated class: Matches [^a-zA-Z0-9_]',
        '\\s': 'Character class: Matches whitespace',
        '\\S': 'Negated class: Matches non-whitespace',
        '\\b': 'Anchor: Word boundary assertion',
        '\\B': 'Anchor: Non-word boundary assertion',
        '|': 'Alternation: OR operator (backtracks on failure)',
        '()': 'Capturing group: Captures matched text',
        '(?:)': 'Non-capturing group: Groups without capturing',
        '(?=)': 'Positive lookahead: Asserts what follows',
        '(?!)': 'Negative lookahead: Asserts what does not follow',
        '[]': 'Character class: Matches any character in set',
        '[^]': 'Negated class: Matches any character not in set',
        '{n}': 'Quantifier: Matches exactly n times',
        '{n,}': 'Quantifier: Matches n or more times',
        '{n,m}': 'Quantifier: Matches between n and m times',
        '\\': 'Escape: Treats next character literally'
    }
};

// ============================================
// Preset Regex Patterns
// ============================================
const presets = {
    email: {
        pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
        flags: '',
        explanation: {
            beginner: 'Matches email addresses like user@example.com',
            advanced: 'Email validation: local-part@domain with TLD of 2+ chars'
        },
        valid: ['user@example.com', 'john.doe@company.co.uk', 'test123@mail.org'],
        invalid: ['invalid', '@missing.com', 'no@domain', 'spaces not@allowed.com']
    },
    password: {
        pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$',
        flags: '',
        explanation: {
            beginner: 'Strong password: at least 8 characters with uppercase, lowercase, number, and special character',
            advanced: 'Password with positive lookaheads enforcing: lowercase, uppercase, digit, special char, min 8 length'
        },
        valid: ['Passw0rd!', 'Str0ng@Pass', 'MyP@ss123'],
        invalid: ['weak', 'NoSpecial1', 'nouppercase1!', 'SHORT1!']
    },
    phone: {
        pattern: '^[+]?[(]?[0-9]{1,3}[)]?[-\\s.]?[0-9]{1,4}[-\\s.]?[0-9]{1,4}[-\\s.]?[0-9]{1,9}$',
        flags: '',
        explanation: {
            beginner: 'Matches phone numbers in various formats',
            advanced: 'Flexible phone pattern: optional country code, various separators'
        },
        valid: ['+1-555-123-4567', '(555) 123-4567', '555.123.4567'],
        invalid: ['abc', '12', '1234567890123456', 'phone: 555']
    },
    url: {
        pattern: '^(https?:\\/\\/)?([\\da-z.-]+)\\.([a-z.]{2,6})([\\/\\w .-]*)*\\/?$',
        flags: '',
        explanation: {
            beginner: 'Matches web addresses like https://example.com',
            advanced: 'URL validation: optional protocol, domain, TLD, and path'
        },
        valid: ['https://example.com', 'http://sub.domain.org/path', 'www.test.io'],
        invalid: ['not a url', 'http://', 'ftp://invalid', '://missing.com']
    },
    date: {
        pattern: '^(0[1-9]|1[0-2])[\\/\\-](0[1-9]|[12][0-9]|3[01])[\\/\\-](19|20)\\d{2}$',
        flags: '',
        explanation: {
            beginner: 'Matches dates in MM/DD/YYYY or MM-DD-YYYY format',
            advanced: 'Date validation: month 01-12, day 01-31, year 1900-2099'
        },
        valid: ['01/15/2024', '12-31-2023', '06/01/1999'],
        invalid: ['13/01/2024', '01/32/2024', '2024/01/15', 'January 1, 2024']
    }
};

// ============================================
// Quiz Patterns
// ============================================
const quizPatterns = [
    { regex: /^[a-z]+$/, hint: 'Only lowercase letters' },
    { regex: /^\d{3}$/, hint: 'Exactly 3 digits' },
    { regex: /^[A-Z][a-z]+$/, hint: 'Capitalized word' },
    { regex: /^.{5}$/, hint: 'Exactly 5 characters' },
    { regex: /^\w+@\w+\.\w+$/, hint: 'Simple email format' },
    { regex: /^[aeiou]+$/i, hint: 'Only vowels' },
    { regex: /^\d{2}-\d{2}$/, hint: 'Two digits, dash, two digits' },
    { regex: /^[^0-9]+$/, hint: 'No digits allowed' },
    { regex: /^https?:\/\//, hint: 'Starts with http or https' },
    { regex: /\s/, hint: 'Contains whitespace' }
];

// ============================================
// DOM Elements
// ============================================
const elements = {
    // Theme & Controls
    themeToggle: document.getElementById('themeToggle'),
    contrastToggle: document.getElementById('contrastToggle'),
    fontDecrease: document.getElementById('fontDecrease'),
    fontIncrease: document.getElementById('fontIncrease'),
    modeToggle: document.getElementById('modeToggle'),

    // Navigation
    navTabs: document.querySelectorAll('.nav-tab'),
    tabContents: document.querySelectorAll('.tab-content'),

    // Inputs
    regexInput: document.getElementById('regexInput'),
    regexFlags: document.getElementById('regexFlags'),
    testString: document.getElementById('testString'),

    // Buttons
    saveBtn: document.getElementById('saveBtn'),
    shareBtn: document.getElementById('shareBtn'),
    clearBtn: document.getElementById('clearBtn'),
    presetBtns: document.querySelectorAll('.preset-btn'),

    // Display Areas
    warningContainer: document.getElementById('warningContainer'),
    complexityFill: document.getElementById('complexityFill'),
    complexityLabel: document.getElementById('complexityLabel'),
    complexityDetails: document.getElementById('complexityDetails'),
    matchResults: document.getElementById('matchResults'),
    regexBreakdown: document.getElementById('regexBreakdown'),

    // Timeline
    timelineString: document.getElementById('timelineString'),
    timelinePointer: document.getElementById('timelinePointer'),
    timelineStatus: document.getElementById('timelineStatus'),
    timelineSteps: document.getElementById('timelineSteps'),
    playBtn: document.getElementById('playBtn'),
    pauseBtn: document.getElementById('pauseBtn'),
    stepBtn: document.getElementById('stepBtn'),
    resetBtn: document.getElementById('resetBtn'),
    speedSlider: document.getElementById('speedSlider'),

    // Test Cases
    validCases: document.getElementById('validCases'),
    invalidCases: document.getElementById('invalidCases'),

    // Comparison
    regex1: document.getElementById('regex1'),
    regex2: document.getElementById('regex2'),
    compareTestString: document.getElementById('compareTestString'),
    compareBtn: document.getElementById('compareBtn'),
    result1: document.getElementById('result1'),
    result2: document.getElementById('result2'),
    time1: document.getElementById('time1'),
    time2: document.getElementById('time2'),
    suggestionBox: document.getElementById('suggestionBox'),
    suggestionText: document.getElementById('suggestionText'),

    // Quiz
    quizRegex: document.getElementById('quizRegex'),
    quizAnswer: document.getElementById('quizAnswer'),
    checkAnswerBtn: document.getElementById('checkAnswerBtn'),
    quizFeedback: document.getElementById('quizFeedback'),
    newQuizBtn: document.getElementById('newQuizBtn'),
    quizScore: document.getElementById('quizScore'),
    quizTotal: document.getElementById('quizTotal'),
    quizHistory: document.getElementById('quizHistory'),

    // Saved Patterns
    savedPatterns: document.getElementById('savedPatterns'),

    // Toast
    toast: document.getElementById('toast')
};

// ============================================
// Initialization
// ============================================
function init() {
    loadFromLocalStorage();
    loadFromURL();
    setupEventListeners();
    generateNewQuiz();
    updateUI();
}

// ============================================
// Event Listeners Setup
// ============================================
function setupEventListeners() {
    // Theme controls
    elements.themeToggle.addEventListener('click', toggleTheme);
    elements.contrastToggle.addEventListener('click', toggleContrast);
    elements.fontDecrease.addEventListener('click', () => changeFontSize(-1));
    elements.fontIncrease.addEventListener('click', () => changeFontSize(1));
    elements.modeToggle.addEventListener('change', toggleMode);

    // Navigation
    elements.navTabs.forEach(tab => {
        tab.addEventListener('click', () => switchTab(tab.dataset.tab));
    });

    // Input listeners with debounce
    elements.regexInput.addEventListener('input', debounce(handleRegexChange, 150));
    elements.regexFlags.addEventListener('input', debounce(handleRegexChange, 150));
    elements.testString.addEventListener('input', debounce(handleTestStringChange, 150));

    // Action buttons
    elements.saveBtn.addEventListener('click', savePattern);
    elements.shareBtn.addEventListener('click', sharePattern);
    elements.clearBtn.addEventListener('click', clearInputs);

    // Presets
    elements.presetBtns.forEach(btn => {
        btn.addEventListener('click', () => loadPreset(btn.dataset.preset));
    });

    // Timeline controls
    elements.playBtn.addEventListener('click', playAnimation);
    elements.pauseBtn.addEventListener('click', pauseAnimation);
    elements.stepBtn.addEventListener('click', stepAnimation);
    elements.resetBtn.addEventListener('click', resetAnimation);
    elements.speedSlider.addEventListener('input', updateSpeed);

    // Comparison
    elements.compareBtn.addEventListener('click', compareRegexes);

    // Quiz
    elements.checkAnswerBtn.addEventListener('click', checkQuizAnswer);
    elements.newQuizBtn.addEventListener('click', generateNewQuiz);
    elements.quizAnswer.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') checkQuizAnswer();
    });
}

// ============================================
// Theme & Accessibility Functions
// ============================================
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const icon = elements.themeToggle.querySelector('.theme-icon');
    icon.textContent = document.body.classList.contains('dark-theme') ? '☀️' : '🌙';
    saveToLocalStorage();
}

function toggleContrast() {
    document.body.classList.toggle('high-contrast');
    saveToLocalStorage();
}

function changeFontSize(delta) {
    const html = document.documentElement;
    const currentSize = parseFloat(getComputedStyle(html).fontSize);
    const newSize = Math.max(12, Math.min(24, currentSize + delta));
    html.style.fontSize = newSize + 'px';
    saveToLocalStorage();
}

function toggleMode() {
    state.isAdvancedMode = elements.modeToggle.checked;
    updateBreakdown();
    saveToLocalStorage();
}

// ============================================
// Navigation Functions
// ============================================
function switchTab(tabId) {
    elements.navTabs.forEach(tab => {
        tab.classList.toggle('active', tab.dataset.tab === tabId);
    });
    elements.tabContents.forEach(content => {
        content.classList.toggle('active', content.id === tabId);
    });
}

// ============================================
// Regex Processing Functions
// ============================================
function handleRegexChange() {
    state.currentRegex = elements.regexInput.value;
    state.currentFlags = elements.regexFlags.value;
    updateUI();
}

function handleTestStringChange() {
    state.testString = elements.testString.value;
    updateMatchResults();
    updateTimeline();
}

function updateUI() {
    updateBreakdown();
    updateMatchResults();
    updateComplexity();
    checkBacktrackingWarning();
    generateTestCases();
    updateTimeline();
}

// ============================================
// Regex Breakdown Parser
// ============================================
function updateBreakdown() {
    const regex = state.currentRegex;
    if (!regex) {
        elements.regexBreakdown.innerHTML = '<div class="no-breakdown">Enter a regex to see the breakdown</div>';
        return;
    }

    const tokens = parseRegexTokens(regex);
    const definitions = state.isAdvancedMode ? tokenDefinitions.advanced : tokenDefinitions.beginner;

    let html = '';
    tokens.forEach(token => {
        const explanation = getTokenExplanation(token, definitions);
        html += `
            <div class="token-item">
                <code class="token-code">${escapeHtml(token.value)}</code>
                <div class="token-explanation">
                    ${explanation}
                    <div class="token-type">${token.type}</div>
                </div>
            </div>
        `;
    });

    elements.regexBreakdown.innerHTML = html || '<div class="no-breakdown">No tokens found</div>';
}

function parseRegexTokens(regex) {
    const tokens = [];
    let i = 0;

    while (i < regex.length) {
        const char = regex[i];
        let token = { value: '', type: '' };

        // Escape sequences
        if (char === '\\' && i + 1 < regex.length) {
            const nextChar = regex[i + 1];
            token.value = '\\' + nextChar;
            token.type = getEscapeType(nextChar);
            i += 2;
        }
        // Character classes
        else if (char === '[') {
            let endIdx = regex.indexOf(']', i + 1);
            if (endIdx === -1) endIdx = regex.length;
            token.value = regex.slice(i, endIdx + 1);
            token.type = token.value[1] === '^' ? 'negated-class' : 'character-class';
            i = endIdx + 1;
        }
        // Groups
        else if (char === '(') {
            let depth = 1;
            let endIdx = i + 1;
            while (endIdx < regex.length && depth > 0) {
                if (regex[endIdx] === '(' && regex[endIdx - 1] !== '\\') depth++;
                if (regex[endIdx] === ')' && regex[endIdx - 1] !== '\\') depth--;
                endIdx++;
            }
            token.value = regex.slice(i, endIdx);
            token.type = getGroupType(token.value);
            i = endIdx;
        }
        // Quantifiers with braces
        else if (char === '{') {
            let endIdx = regex.indexOf('}', i + 1);
            if (endIdx === -1) endIdx = regex.length;
            token.value = regex.slice(i, endIdx + 1);
            token.type = 'quantifier';
            i = endIdx + 1;
        }
        // Simple characters and metacharacters
        else {
            token.value = char;
            token.type = getCharType(char);
            i++;
        }

        tokens.push(token);
    }

    return tokens;
}

function getEscapeType(char) {
    const classes = { 'd': 'digit-class', 'D': 'digit-class', 'w': 'word-class', 'W': 'word-class', 's': 'space-class', 'S': 'space-class', 'b': 'boundary', 'B': 'boundary' };
    return classes[char] || 'escaped-char';
}

function getGroupType(group) {
    if (group.startsWith('(?:')) return 'non-capturing-group';
    if (group.startsWith('(?=')) return 'positive-lookahead';
    if (group.startsWith('(?!')) return 'negative-lookahead';
    if (group.startsWith('(?<=')) return 'positive-lookbehind';
    if (group.startsWith('(?<!')) return 'negative-lookbehind';
    return 'capturing-group';
}

function getCharType(char) {
    const types = {
        '^': 'anchor', '$': 'anchor', '.': 'metachar',
        '*': 'quantifier', '+': 'quantifier', '?': 'quantifier',
        '|': 'alternation', ')': 'group-end'
    };
    return types[char] || 'literal';
}

function getTokenExplanation(token, definitions) {
    // Check for exact match
    if (definitions[token.value]) {
        return definitions[token.value];
    }

    // Handle special cases
    if (token.type === 'character-class') {
        return `Matches any character in: ${token.value}`;
    }
    if (token.type === 'negated-class') {
        return `Matches any character NOT in: ${token.value}`;
    }
    if (token.type === 'capturing-group') {
        return `Capturing group: ${token.value}`;
    }
    if (token.type === 'quantifier' && token.value.startsWith('{')) {
        return `Repeats the previous element ${token.value}`;
    }
    if (token.type === 'literal') {
        return `Matches the literal character "${token.value}"`;
    }

    return `Token: ${token.value}`;
}

// ============================================
// Match Results Functions
// ============================================
function updateMatchResults() {
    const regex = state.currentRegex;
    const testStr = state.testString;

    if (!regex || !testStr) {
        elements.matchResults.innerHTML = '<div class="no-match">Enter a regex and test string to see results</div>';
        return;
    }

    try {
        // Build RegExp with global flag to collect all matches
        const re = buildRegExp(regex, state.currentFlags, { forceGlobal: true });
        const matches = [...testStr.matchAll(re)];

        if (matches.length === 0) {
            elements.matchResults.innerHTML = `<span class="match-highlight match-fail">${escapeHtml(testStr)}</span><div style="margin-top: 0.5rem; color: var(--error-color);">No matches found</div>`;
            return;
        }

        let result = '';
        let lastIndex = 0;

        matches.forEach(match => {
            // Add non-matching text
            if (match.index > lastIndex) {
                result += escapeHtml(testStr.slice(lastIndex, match.index));
            }
            // Add matching text
            result += `<span class="match-highlight match-full">${escapeHtml(match[0])}</span>`;
            lastIndex = match.index + match[0].length;
        });

        // Add remaining text
        if (lastIndex < testStr.length) {
            result += escapeHtml(testStr.slice(lastIndex));
        }

        result += `<div style="margin-top: 0.5rem; color: var(--success-color);">${matches.length} match${matches.length > 1 ? 'es' : ''} found</div>`;
        elements.matchResults.innerHTML = result;

    } catch (e) {
        elements.matchResults.innerHTML = `<div class="match-highlight match-fail">Invalid regex: ${escapeHtml(e.message)}</div>`;
    }
}

// ============================================
// Complexity Meter Functions
// ============================================
function updateComplexity() {
    const regex = state.currentRegex;
    if (!regex) {
        elements.complexityFill.style.width = '0%';
        elements.complexityLabel.textContent = '-';
        elements.complexityLabel.className = 'complexity-label';
        elements.complexityDetails.textContent = '';
        return;
    }

    const metrics = calculateComplexity(regex);
    const score = metrics.score;

    // Update visual
    elements.complexityFill.style.width = Math.min(100, score * 10) + '%';

    // Update label
    let label, className;
    if (score <= 3) {
        label = 'Simple';
        className = 'simple';
    } else if (score <= 6) {
        label = 'Medium';
        className = 'medium';
    } else {
        label = 'Complex';
        className = 'complex';
    }

    elements.complexityLabel.textContent = label;
    elements.complexityLabel.className = `complexity-label ${className}`;

    // Update details
    elements.complexityDetails.textContent = `Groups: ${metrics.groups} | Quantifiers: ${metrics.quantifiers} | Alternations: ${metrics.alternations} | Nesting: ${metrics.nestingDepth}`;
}

function calculateComplexity(regex) {
    const metrics = {
        groups: (regex.match(/\(/g) || []).length,
        quantifiers: (regex.match(/[*+?]|\{[\d,]+\}/g) || []).length,
        alternations: (regex.match(/\|/g) || []).length,
        nestingDepth: calculateNestingDepth(regex),
        score: 0
    };

    metrics.score = metrics.groups + metrics.quantifiers * 0.5 + metrics.alternations * 1.5 + metrics.nestingDepth * 2;
    return metrics;
}

function calculateNestingDepth(regex) {
    let maxDepth = 0, currentDepth = 0;
    for (const char of regex) {
        if (char === '(') {
            currentDepth++;
            maxDepth = Math.max(maxDepth, currentDepth);
        } else if (char === ')') {
            currentDepth--;
        }
    }
    return maxDepth;
}

// ============================================
// Backtracking Warning System
// ============================================
function checkBacktrackingWarning() {
    const regex = state.currentRegex;
    const dangerousPatterns = [
        /\([^)]*[+*][^)]*\)[+*]/,  // (a+)+ pattern
        /\([^)]*\.\*[^)]*\)\{/,   // (.*a){x} pattern
        /\([^)]*[+*][^)]*\){2,}/, // Repeated groups with quantifiers
        /\.+\+/,                   // .++
        /\(\.\*\)+/               // (.*)+
    ];

    const warningText = elements.warningContainer.querySelector('.warning-text');
    let isWarning = false;

    for (const pattern of dangerousPatterns) {
        if (pattern.test(regex)) {
            isWarning = true;
            break;
        }
    }

    if (isWarning) {
        warningText.textContent = 'Warning: This regex may cause catastrophic backtracking! Consider simplifying or using atomic groups.';
        elements.warningContainer.classList.remove('hidden');
    } else {
        elements.warningContainer.classList.add('hidden');
    }
}

// ============================================
// Test Case Generator (Improved with Pattern Analysis)
// ============================================
function generateTestCases() {
    const regex = state.currentRegex;
    if (!regex) {
        elements.validCases.innerHTML = '<div class="case-item">Enter a regex to generate test cases</div>';
        elements.invalidCases.innerHTML = '<div class="case-item">Enter a regex to generate test cases</div>';
        return;
    }

    try {
        // Build RegExp without global flag for repeated test/exec usage
        const re = buildRegExp(regex, state.currentFlags, { removeGlobal: true });
        const validCases = generateValidCases(regex, re);
        const invalidCases = generateInvalidCases(regex, re);

        elements.validCases.innerHTML = validCases.map(c =>
            `<div class="case-item valid" onclick="useTestCase('${escapeHtml(c)}')">${escapeHtml(c)}</div>`
        ).join('');

        elements.invalidCases.innerHTML = invalidCases.map(c =>
            `<div class="case-item invalid" onclick="useTestCase('${escapeHtml(c)}')">${escapeHtml(c)}</div>`
        ).join('');

    } catch (e) {
        elements.validCases.innerHTML = '<div class="case-item">Invalid regex</div>';
        elements.invalidCases.innerHTML = '<div class="case-item">Invalid regex</div>';
    }
}

function generateValidCases(regex, re) {
    const cases = new Set();

    // Analyze regex structure for smarter generation
    const analysis = analyzeRegexForGeneration(regex);

    // Strategy 1: Build strings based on regex structure
    const structuredCandidates = buildCandidatesFromAnalysis(analysis);
    for (const candidate of structuredCandidates) {
        if (re.test(candidate) && candidate.length > 0) {
            cases.add(candidate);
            if (cases.size >= 3) break;
        }
    }

    // Strategy 2: Use character class-based generation
    if (cases.size < 3) {
        const charBasedCandidates = generateFromCharacterClasses(regex, analysis);
        for (const candidate of charBasedCandidates) {
            if (re.test(candidate)) {
                cases.add(candidate);
                if (cases.size >= 3) break;
            }
        }
    }

    // Strategy 3: Exhaustive search for simple patterns
    if (cases.size < 3) {
        const exhaustiveCandidates = exhaustiveSearch(re, analysis);
        for (const candidate of exhaustiveCandidates) {
            cases.add(candidate);
            if (cases.size >= 3) break;
        }
    }

    // Fallback: generic examples with verification
    const fallbacks = ['a', 'ab', 'abc', '1', '12', '123', 'A', 'AB', 'test', 'Test', 'TEST',
        'a1', 'A1', 'aaa', '111', 'aA1', 'hello', 'world', 'foo', 'bar'];
    for (const fb of fallbacks) {
        if (cases.size >= 3) break;
        if (re.test(fb)) cases.add(fb);
    }

    return Array.from(cases).slice(0, 3);
}

function analyzeRegexForGeneration(regex) {
    return {
        hasDigit: /\\d/.test(regex),
        hasWord: /\\w/.test(regex),
        hasSpace: /\\s/.test(regex),
        hasLowerRange: /\[.*a-z.*\]/.test(regex) || /\[a-z\]/.test(regex),
        hasUpperRange: /\[.*A-Z.*\]/.test(regex) || /\[A-Z\]/.test(regex),
        hasStart: regex.startsWith('^'),
        hasEnd: regex.endsWith('$'),
        hasExactLength: /\{(\d+)\}/.exec(regex),
        hasRangeLength: /\{(\d+),(\d+)?\}/.exec(regex),
        hasPlus: /[^\\]\+/.test(regex) || regex.startsWith('+'),
        hasStar: /[^\\]\*/.test(regex) || regex.startsWith('*'),
        hasLiteralChars: regex.replace(/[\^\$\.\*\+\?\[\]\(\)\{\}\|\\]/g, '').replace(/[dDwWsSbB]/g, ''),
        charClasses: extractCharClasses(regex),
        minLength: estimateMinLength(regex),
        maxLength: estimateMaxLength(regex)
    };
}

function extractCharClasses(regex) {
    const classes = [];
    const classRegex = /\[([^\]]+)\]/g;
    let match;
    while ((match = classRegex.exec(regex)) !== null) {
        classes.push(match[1]);
    }
    return classes;
}

function estimateMinLength(regex) {
    let min = 0;
    const noAnchors = regex.replace(/[\^\$]/g, '');
    const tokens = noAnchors.split(/[*?]/);
    for (const token of tokens) {
        if (token && !token.includes('{0')) {
            const plusMatch = token.match(/\+$/);
            const exactMatch = token.match(/\{(\d+)\}/);
            if (exactMatch) min += parseInt(exactMatch[1]);
            else if (plusMatch) min += 1;
            else if (!token.match(/[*?]$/)) min += 1;
        }
    }
    return Math.max(1, Math.min(min, 10));
}

function estimateMaxLength(regex) {
    const exactMatch = regex.match(/\{(\d+)\}$/);
    if (exactMatch) return parseInt(exactMatch[1]);
    const rangeMatch = regex.match(/\{(\d+),(\d+)\}$/);
    if (rangeMatch) return parseInt(rangeMatch[2]);
    return 15;
}

function buildCandidatesFromAnalysis(analysis) {
    const candidates = [];
    const chars = {
        digit: '0123456789',
        lower: 'abcdefghijklmnopqrstuvwxyz',
        upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        word: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_',
        space: ' \t',
        all: 'abcdefghijklmnopqrstuvwxyz0123456789'
    };

    let charSet = chars.all;
    if (analysis.hasDigit) charSet = chars.digit;
    else if (analysis.hasLowerRange) charSet = chars.lower;
    else if (analysis.hasUpperRange) charSet = chars.upper;
    else if (analysis.hasWord) charSet = chars.word;

    // Add literal characters if found
    if (analysis.hasLiteralChars) {
        candidates.push(analysis.hasLiteralChars);
        candidates.push(analysis.hasLiteralChars.repeat(2));
    }

    // Generate based on estimated length
    for (let len = analysis.minLength; len <= Math.min(analysis.maxLength, 10); len++) {
        let candidate = '';
        for (let i = 0; i < len; i++) {
            candidate += charSet[Math.floor(Math.random() * charSet.length)];
        }
        candidates.push(candidate);
    }

    // Add variations with character classes
    for (const charClass of analysis.charClasses) {
        const expanded = expandCharClass(charClass);
        if (expanded.length > 0) {
            let candidate = '';
            for (let i = 0; i < analysis.minLength; i++) {
                candidate += expanded[Math.floor(Math.random() * expanded.length)];
            }
            candidates.push(candidate);
        }
    }

    return candidates;
}

function expandCharClass(charClass) {
    let result = '';
    let i = 0;
    const isNegated = charClass.startsWith('^');
    if (isNegated) i = 1;

    while (i < charClass.length) {
        if (i + 2 < charClass.length && charClass[i + 1] === '-') {
            const start = charClass.charCodeAt(i);
            const end = charClass.charCodeAt(i + 2);
            for (let c = start; c <= end; c++) {
                result += String.fromCharCode(c);
            }
            i += 3;
        } else {
            result += charClass[i];
            i++;
        }
    }
    return result;
}

function generateFromCharacterClasses(regex, analysis) {
    const candidates = [];
    const lengths = [analysis.minLength, analysis.minLength + 1, analysis.minLength + 2];

    for (const len of lengths) {
        let candidate = '';
        for (let i = 0; i < len; i++) {
            if (analysis.hasDigit) candidate += String(Math.floor(Math.random() * 10));
            else if (analysis.hasLowerRange) candidate += String.fromCharCode(97 + Math.floor(Math.random() * 26));
            else if (analysis.hasUpperRange) candidate += String.fromCharCode(65 + Math.floor(Math.random() * 26));
            else if (analysis.hasWord) candidate += 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)];
            else candidate += String.fromCharCode(97 + Math.floor(Math.random() * 26));
        }
        candidates.push(candidate);
    }

    return candidates;
}

function exhaustiveSearch(re, analysis) {
    const found = [];
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

    // Try single characters
    for (const c of chars) {
        if (re.test(c)) {
            found.push(c);
            if (found.length >= 3) return found;
        }
    }

    // Try pairs
    for (const c1 of 'abc123ABC') {
        for (const c2 of 'abc123ABC') {
            const candidate = c1 + c2;
            if (re.test(candidate) && !found.includes(candidate)) {
                found.push(candidate);
                if (found.length >= 3) return found;
            }
        }
    }

    // Try triples
    for (const c1 of 'abc123') {
        for (const c2 of 'abc123') {
            for (const c3 of 'abc123') {
                const candidate = c1 + c2 + c3;
                if (re.test(candidate) && !found.includes(candidate)) {
                    found.push(candidate);
                    if (found.length >= 3) return found;
                }
            }
        }
    }

    return found;
}

function generateInvalidCases(regex, re) {
    const cases = new Set();
    const analysis = analyzeRegexForGeneration(regex);

    // Strategy 1: Violate pattern constraints
    const violations = generateViolations(regex, analysis);
    for (const v of violations) {
        if (!re.test(v)) cases.add(v);
        if (cases.size >= 3) break;
    }

    // Strategy 2: Edge cases
    const edgeCases = ['', ' ', '\t', '\n', '!@#$%', '...', '---',
        '   ', 'null', 'undefined', 'NaN'];
    for (const ec of edgeCases) {
        if (!re.test(ec) && cases.size < 3) cases.add(ec);
    }

    // Strategy 3: Wrong character types
    if (cases.size < 3) {
        if (analysis.hasDigit) {
            ['abc', 'xyz', 'ABC'].forEach(s => { if (!re.test(s)) cases.add(s); });
        } else if (analysis.hasLowerRange || analysis.hasWord) {
            ['!!!', '@@@', '###'].forEach(s => { if (!re.test(s)) cases.add(s); });
        } else {
            ['12345', '999', '000'].forEach(s => { if (!re.test(s)) cases.add(s); });
        }
    }

    // Fallback
    while (cases.size < 3) {
        const random = '!' + Math.random().toString(36).substring(2, 6) + '@';
        if (!re.test(random)) cases.add(random);
    }

    return Array.from(cases).slice(0, 3);
}

function generateViolations(regex, analysis) {
    const violations = [];

    // Wrong length
    if (analysis.hasExactLength) {
        const exactLen = parseInt(analysis.hasExactLength[1]);
        violations.push('a'.repeat(exactLen - 1));
        violations.push('a'.repeat(exactLen + 1));
    }

    // Wrong characters
    if (analysis.hasDigit) {
        violations.push('abc');
        violations.push('XYZ');
    }
    if (analysis.hasLowerRange) {
        violations.push('ABC');
        violations.push('123');
    }
    if (analysis.hasUpperRange) {
        violations.push('abc');
        violations.push('123');
    }

    // Missing start/end anchors
    if (analysis.hasStart) {
        violations.push(' a');
        violations.push('_prefix');
    }
    if (analysis.hasEnd) {
        violations.push('a ');
        violations.push('suffix_');
    }

    // Special characters that often break patterns
    violations.push('invalid!@#');
    violations.push('with spaces here');
    violations.push('');

    return violations;
}

function useTestCase(str) {
    elements.testString.value = str;
    state.testString = str;
    updateMatchResults();
    updateTimeline();
}

// ============================================
// Animation Timeline Functions (Token-Level with Backtracking)
// ============================================
function updateTimeline() {
    const testStr = state.testString;

    if (!testStr) {
        elements.timelineString.innerHTML = '<div style="color: var(--text-muted);">Enter a test string to visualize</div>';
        return;
    }

    let html = '';
    for (let i = 0; i < testStr.length; i++) {
        const char = testStr[i] === ' ' ? '␣' : testStr[i];
        html += `<span class="timeline-char" data-index="${i}">${escapeHtml(char)}</span>`;
    }
    elements.timelineString.innerHTML = html;

    // Generate animation steps
    generateAnimationSteps();
}

function generateAnimationSteps() {
    const regex = state.currentRegex;
    const testStr = state.testString;

    if (!regex || !testStr) {
        state.animationState.steps = [];
        elements.timelineSteps.innerHTML = '';
        return;
    }

    try {
        // Parse regex into tokens for visualization
        const tokens = parseRegexTokens(regex);
        const steps = [];

        // Simulate regex engine execution with token-level detail
        simulateRegexExecution(regex, testStr, tokens, steps);

        state.animationState.steps = steps;
        renderSteps();

    } catch (e) {
        state.animationState.steps = [];
        elements.timelineSteps.innerHTML = '<div class="step-item"><span class="step-action">Invalid regex</span></div>';
    }
}

function simulateRegexExecution(regex, testStr, tokens, steps) {
    // Prepare RegExp instances: one for exec/test and one global for matchAll
    const re = buildRegExp(regex, state.currentFlags, { removeGlobal: true });
    const hasQuantifiers = /[*+?]|\{\d+/.test(regex);
    const hasAlternation = /\|/.test(regex);

    // Use global RegExp to collect all matches with indices
    const globalRe = buildRegExp(regex, state.currentFlags, { forceGlobal: true });
    const allMatches = [...testStr.matchAll(globalRe)];

    // Track starting positions
    for (let startPos = 0; startPos < testStr.length; startPos++) {
        steps.push({
            index: startPos,
            action: `Starting match attempt at position ${startPos} ("${testStr[startPos]}")`,
            type: 'start',
            tokenIndex: -1
        });

        // TASK 2: Check if there's a match starting at this position using absolute index
        const matchAtPos = allMatches.find(m => m.index === startPos);

        if (matchAtPos) {
            // Successfully matched - show token-by-token progress
            let charPos = startPos;
            let matchedSoFar = '';
            const match = matchAtPos;

            for (let ti = 0; ti < tokens.length && charPos < startPos + match[0].length; ti++) {
                const token = tokens[ti];

                // Skip anchors for character position
                if (token.type === 'anchor') {
                    steps.push({
                        index: charPos,
                        action: `Checking anchor "${token.value}" - ${getTokenDescription(token)}`,
                        type: 'check',
                        tokenIndex: ti,
                        tokenValue: token.value
                    });
                    continue;
                }

                // Determine how many characters this token consumes
                const consumed = estimateTokenConsumption(token, testStr, charPos, match[0], matchedSoFar);

                if (consumed > 0) {
                    const matchedChars = testStr.slice(charPos, charPos + consumed);
                    steps.push({
                        index: charPos,
                        action: `Token "${token.value}" matches "${matchedChars}" at position ${charPos}`,
                        type: 'token-match',
                        tokenIndex: ti,
                        tokenValue: token.value,
                        matchEnd: charPos + consumed - 1
                    });

                    // For greedy quantifiers, simulate potential backtracking
                    if (hasQuantifiers && (token.value.endsWith('*') || token.value.endsWith('+')) && consumed > 1) {
                        // Show greedy consumption
                        steps.push({
                            index: charPos + consumed - 1,
                            action: `Greedy quantifier "${token.value}" consumed ${consumed} character(s)`,
                            type: 'greedy',
                            tokenIndex: ti
                        });
                    }

                    matchedSoFar += matchedChars;
                    charPos += consumed;
                } else if (token.type !== 'anchor' && token.type !== 'group-end') {
                    // Token might be optional (? or *)
                    steps.push({
                        index: charPos,
                        action: `Token "${token.value}" - optional, skipping`,
                        type: 'skip',
                        tokenIndex: ti
                    });
                }
            }

            // Final match confirmation
            steps.push({
                index: startPos,
                action: `Match successful: "${match[0]}" (positions ${startPos}-${startPos + match[0].length - 1})`,
                type: 'match',
                matchEnd: startPos + match[0].length - 1
            });

            // Skip to after the match for global flag behavior
            if (state.currentFlags.includes('g')) {
                startPos += match[0].length - 1;
            } else {
                break;
            }
        } else {
            // No match at this position - simulate backtracking if quantifiers present
            if (hasQuantifiers || hasAlternation) {
                simulateBacktracking(regex, testStr, startPos, tokens, steps);
            } else {
                steps.push({
                    index: startPos,
                    action: `No match at position ${startPos}, moving forward`,
                    type: 'fail'
                });
            }
        }
    }

    // Summary
    if (allMatches.length === 0) {
        steps.push({
            index: testStr.length - 1,
            action: 'No matches found in the entire string',
            type: 'end-fail'
        });
    }
}

function simulateBacktracking(regex, testStr, startPos, tokens, steps) {
    // Identify tokens with quantifiers that might cause backtracking
    const quantifierTokens = tokens.filter(t =>
        t.value.endsWith('*') || t.value.endsWith('+') ||
        t.value.endsWith('?') || /\{\d+,/.test(t.value)
    );

    if (quantifierTokens.length > 0) {
        // Simulate forward then backward movement
        const maxForward = Math.min(startPos + 3, testStr.length - 1);

        for (let pos = startPos; pos <= maxForward; pos++) {
            steps.push({
                index: pos,
                action: `Trying to match at position ${pos} ("${testStr[pos] || 'end'}")`,
                type: 'check'
            });
        }

        // Backtrack
        for (let pos = maxForward; pos >= startPos; pos--) {
            steps.push({
                index: pos,
                action: `← Backtracking: giving up character at position ${pos}`,
                type: 'backtrack'
            });
        }

        steps.push({
            index: startPos,
            action: `Match failed at position ${startPos}, trying next position`,
            type: 'fail'
        });
    } else {
        steps.push({
            index: startPos,
            action: `Character "${testStr[startPos]}" doesn't match, moving to next position`,
            type: 'fail'
        });
    }
}

function estimateTokenConsumption(token, testStr, charPos, fullMatch, matchedSoFar) {
    // Estimate how many characters a token consumes
    const remaining = fullMatch.length - matchedSoFar.length;

    if (remaining <= 0) return 0;

    // Handle different token types
    if (token.type === 'literal') {
        return 1;
    }
    if (token.type === 'metachar' && token.value === '.') {
        return 1;
    }
    if (token.type.includes('class')) {
        // Character classes consume 1 char unless quantified
        if (token.value.endsWith('*') || token.value.endsWith('+')) {
            // Greedy - try to consume as many as possible
            return Math.min(remaining, 5);
        }
        return 1;
    }
    if (token.type === 'quantifier') {
        const match = token.value.match(/\{(\d+)(,(\d+)?)?\}/);
        if (match) {
            return parseInt(match[1]);
        }
        return 1;
    }
    if (token.value.endsWith('*')) {
        return Math.min(remaining, 3);
    }
    if (token.value.endsWith('+')) {
        return Math.min(remaining, 3);
    }

    return 1;
}

function getTokenDescription(token) {
    const mode = state.isAdvancedMode ? 'advanced' : 'beginner';
    return tokenDefinitions[mode][token.value] || `Matches: ${token.value}`;
}

function renderSteps() {
    const steps = state.animationState.steps;
    let html = '';

    steps.forEach((step, i) => {
        const actionClass = step.type === 'backtrack' ? 'backtrack' : '';
        html += `
            <div class="step-item" data-step="${i}">
                <span class="step-number">${i + 1}</span>
                <span class="step-action ${actionClass}">${step.action}</span>
            </div>
        `;
    });

    elements.timelineSteps.innerHTML = html;
}

function playAnimation() {
    if (state.animationState.steps.length === 0) {
        showToast('Add a regex and test string first');
        return;
    }

    state.animationState.isPlaying = true;
    elements.playBtn.disabled = true;
    elements.pauseBtn.disabled = false;

    const speed = 1100 - (state.animationState.speed * 100);

    state.animationState.intervalId = setInterval(() => {
        if (state.animationState.currentStep >= state.animationState.steps.length) {
            pauseAnimation();
            elements.timelineStatus.textContent = 'Animation complete';
            return;
        }

        animateStep(state.animationState.currentStep);
        state.animationState.currentStep++;
    }, speed);
}

function pauseAnimation() {
    state.animationState.isPlaying = false;
    elements.playBtn.disabled = false;
    elements.pauseBtn.disabled = true;

    if (state.animationState.intervalId) {
        clearInterval(state.animationState.intervalId);
        state.animationState.intervalId = null;
    }
}

function stepAnimation() {
    if (state.animationState.currentStep >= state.animationState.steps.length) {
        showToast('Animation complete');
        return;
    }

    animateStep(state.animationState.currentStep);
    state.animationState.currentStep++;
}

function resetAnimation() {
    pauseAnimation();
    state.animationState.currentStep = 0;

    // Reset visual state
    document.querySelectorAll('.timeline-char').forEach(el => {
        el.classList.remove('active', 'matched', 'backtrack');
    });

    // Hide timeline pointer on reset
    if (elements.timelinePointer) {
        elements.timelinePointer.style.display = 'none';
    }

    elements.timelineStatus.textContent = 'Ready to animate';
}

function animateStep(stepIndex) {
    const step = state.animationState.steps[stepIndex];
    if (!step) return;

    // Reset previous highlights
    document.querySelectorAll('.timeline-char').forEach(el => {
        el.classList.remove('active');
    });

    // Highlight current character
    const charEl = document.querySelector(`.timeline-char[data-index="${step.index}"]`);
    if (charEl) {
        charEl.classList.add('active');

        if (step.type === 'match') {
            charEl.classList.add('matched');
            // Highlight the full match range
            if (step.matchEnd) {
                for (let i = step.index; i <= step.matchEnd; i++) {
                    const el = document.querySelector(`.timeline-char[data-index="${i}"]`);
                    if (el) el.classList.add('matched');
                }
            }
        } else if (step.type === 'backtrack') {
            charEl.classList.add('backtrack');
        }

        // Position timeline pointer under active character
        const timelineContainer = elements.timelineString;
        const pointer = elements.timelinePointer;
        if (pointer && timelineContainer) {
            const containerRect = timelineContainer.getBoundingClientRect();
            const charRect = charEl.getBoundingClientRect();
            const offsetLeft = charRect.left - containerRect.left + (charRect.width / 2);
            pointer.style.left = offsetLeft + 'px';
            pointer.style.display = 'block';
        }
    }

    // Update status
    elements.timelineStatus.textContent = step.action;

    // Highlight current step in list
    document.querySelectorAll('.step-item').forEach(el => {
        el.style.backgroundColor = '';
    });
    const stepEl = document.querySelector(`.step-item[data-step="${stepIndex}"]`);
    if (stepEl) {
        stepEl.style.backgroundColor = 'var(--accent-secondary)';
        stepEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

function updateSpeed() {
    state.animationState.speed = parseInt(elements.speedSlider.value);
}

// ============================================
// Comparison Mode Functions
// ============================================
function compareRegexes() {
    const regex1 = elements.regex1.value;
    const regex2 = elements.regex2.value;
    const testStr = elements.compareTestString.value;

    if (!regex1 || !regex2 || !testStr) {
        showToast('Please fill in all fields');
        return;
    }

    // Test regex 1
    const result1 = testRegexPerformance(regex1, testStr);
    elements.result1.textContent = result1.matches ? 'Match!' : 'No Match';
    elements.result1.className = `result-box ${result1.matches ? 'match' : 'no-match'}`;
    elements.time1.textContent = `Time: ${result1.time.toFixed(3)}ms`;

    // Test regex 2
    const result2 = testRegexPerformance(regex2, testStr);
    elements.result2.textContent = result2.matches ? 'Match!' : 'No Match';
    elements.result2.className = `result-box ${result2.matches ? 'match' : 'no-match'}`;
    elements.time2.textContent = `Time: ${result2.time.toFixed(3)}ms`;

    // Provide optimization suggestion
    provideSuggestion(regex1, regex2, result1, result2);
}

function testRegexPerformance(pattern, testStr) {
    try {
        // TASK 1: Use buildRegExp with removeGlobal for repeated .test() calls
        const re = buildRegExp(pattern, '', { removeGlobal: true });
        const iterations = 1000;

        const start = performance.now();
        let matches = false;
        for (let i = 0; i < iterations; i++) {
            re.lastIndex = 0;
            matches = re.test(testStr);
        }
        const end = performance.now();

        return {
            matches,
            time: (end - start) / iterations,
            valid: true
        };
    } catch (e) {
        return {
            matches: false,
            time: 0,
            valid: false,
            error: e.message
        };
    }
}

function provideSuggestion(regex1, regex2, result1, result2) {
    let suggestions = [];
    let optimizedVersions = [];

    // Handle invalid regexes
    if (!result1.valid) {
        suggestions.push(`Regex 1 is invalid: ${result1.error}`);
    }
    if (!result2.valid) {
        suggestions.push(`Regex 2 is invalid: ${result2.error}`);
    }

    // Performance comparison
    if (result1.valid && result2.valid) {
        if (result1.time < result2.time && result2.time > 0) {
            const diff = ((result2.time / result1.time - 1) * 100);
            if (diff > 5) {
                suggestions.push(`Regex 1 is ${diff.toFixed(1)}% faster than Regex 2.`);
            }
        } else if (result2.time < result1.time && result1.time > 0) {
            const diff = ((result1.time / result2.time - 1) * 100);
            if (diff > 5) {
                suggestions.push(`Regex 2 is ${diff.toFixed(1)}% faster than Regex 1.`);
            }
        }
    }

    // Analyze both regexes for optimization opportunities
    [regex1, regex2].forEach((regex, idx) => {
        const analysis = analyzeRegexForOptimization(regex);
        if (analysis.suggestions.length > 0) {
            suggestions.push(`Regex ${idx + 1}: ${analysis.suggestions.join('; ')}`);
        }
        if (analysis.optimized && analysis.optimized !== regex) {
            optimizedVersions.push(`Regex ${idx + 1} optimized: ${analysis.optimized}`);
        }
    });

    // Build the final suggestion text
    let suggestionText = '';

    if (suggestions.length > 0) {
        suggestionText = suggestions.join('\n\n');
    }

    if (optimizedVersions.length > 0) {
        suggestionText += '\n\nOptimization Suggestions:\n' + optimizedVersions.join('\n');
    }

    // General best practices if no specific suggestions
    if (!suggestionText) {
        suggestionText = 'Both patterns appear well-optimized. Consider testing with larger inputs for more accurate performance comparison.';
    }

    elements.suggestionText.innerHTML = suggestionText.replace(/\n/g, '<br>');
    elements.suggestionBox.classList.remove('hidden');
}

function analyzeRegexForOptimization(regex) {
    const suggestions = [];
    let optimized = regex;

    // 1. Check for .* which is often inefficient
    if (/\.\*/.test(regex)) {
        if (/\.\*[^?]/.test(regex)) {
            suggestions.push('Consider using .*? (lazy) instead of .* (greedy) if you need the shortest match');
            optimized = optimized.replace(/\.\*([^?])/g, '.*?$1');
        }
        if (/^\.\*/.test(regex)) {
            suggestions.push('Starting with .* is slow - anchor with ^ if possible');
        }
    }

    // 2. Check for multiple capturing groups that could be non-capturing
    const capturingGroups = (regex.match(/\([^?]/g) || []).length;
    if (capturingGroups > 2) {
        suggestions.push(`${capturingGroups} capturing groups found - use (?:...) for groups you don't need to capture`);
        // Only suggest optimization, don't auto-apply as it might break backreferences
    }

    // 3. Check for character class optimizations
    if (/\[0-9\]/.test(regex)) {
        suggestions.push('Use \\d instead of [0-9] for digits');
        optimized = optimized.replace(/\[0-9\]/g, '\\d');
    }
    if (/\[a-zA-Z0-9_\]/.test(regex)) {
        suggestions.push('Use \\w instead of [a-zA-Z0-9_] for word characters');
        optimized = optimized.replace(/\[a-zA-Z0-9_\]/g, '\\w');
    }
    if (/\[A-Za-z\]/.test(regex) || /\[a-zA-Z\]/.test(regex)) {
        suggestions.push('Consider using [a-z] with the i flag for case-insensitive letter matching');
    }

    // 4. Check for redundant patterns
    if (/\(\?\:(.)\)\*/.test(regex)) {
        suggestions.push('Non-capturing group with single character is redundant, use character directly');
    }

    // 5. Check for potentially slow patterns
    if (/\([^)]*\+\)[+*]/.test(regex) || /\([^)]*\*\)[+*]/.test(regex)) {
        suggestions.push('Nested quantifiers detected (e.g., (a+)+) - this can cause exponential backtracking');
    }

    // 6. Check for alternation that could be a character class
    if (/\(([a-z])\|([a-z])\|([a-z])\)/i.test(regex)) {
        suggestions.push('Multiple single-character alternations can be replaced with a character class [abc]');
    }

    // 7. Check for unanchored patterns that might benefit from anchoring
    if (!regex.startsWith('^') && !regex.endsWith('$') && regex.length > 10) {
        suggestions.push('Consider adding anchors (^ or $) if you need to match the entire string');
    }

    // 8. Check for inefficient word boundary usage
    if (/\\b.*\\b/.test(regex) && !/\\B/.test(regex)) {
        // Fine
    }

    // 9. Check for {1} which is redundant
    if (/\{1\}/.test(regex)) {
        suggestions.push('{1} is redundant and can be removed');
        optimized = optimized.replace(/\{1\}/g, '');
    }

    // 10. Check for {0,1} which could be ?
    if (/\{0,1\}/.test(regex)) {
        suggestions.push('{0,1} can be simplified to ?');
        optimized = optimized.replace(/\{0,1\}/g, '?');
    }

    // 11. Check for {0,} which could be *
    if (/\{0,\}/.test(regex)) {
        suggestions.push('{0,} can be simplified to *');
        optimized = optimized.replace(/\{0,\}/g, '*');
    }

    // 12. Check for {1,} which could be +
    if (/\{1,\}/.test(regex)) {
        suggestions.push('{1,} can be simplified to +');
        optimized = optimized.replace(/\{1,\}/g, '+');
    }

    return {
        suggestions,
        optimized: optimized !== regex ? optimized : null
    };
}

// ============================================
// Quiz Mode Functions
// ============================================
function generateNewQuiz() {
    const pattern = quizPatterns[Math.floor(Math.random() * quizPatterns.length)];
    state.quiz.currentRegex = pattern;

    elements.quizRegex.textContent = `/${pattern.regex.source}/`;
    elements.quizAnswer.value = '';
    elements.quizFeedback.classList.add('hidden');
    elements.quizAnswer.focus();
}

function checkQuizAnswer() {
    const answer = elements.quizAnswer.value;
    const pattern = state.quiz.currentRegex;

    if (!answer) {
        showToast('Please enter an answer');
        return;
    }

    state.quiz.total++;
    const isCorrect = pattern.regex.test(answer);

    if (isCorrect) {
        state.quiz.score++;
        elements.quizFeedback.textContent = 'Correct! The string matches the regex.';
        elements.quizFeedback.className = 'quiz-feedback correct';
    } else {
        elements.quizFeedback.textContent = `Incorrect. Hint: ${pattern.hint}`;
        elements.quizFeedback.className = 'quiz-feedback incorrect';
    }

    elements.quizFeedback.classList.remove('hidden');
    elements.quizScore.textContent = state.quiz.score;
    elements.quizTotal.textContent = state.quiz.total;

    // Add to history
    state.quiz.history.unshift({
        regex: pattern.regex.source,
        answer: answer,
        correct: isCorrect
    });

    updateQuizHistory();
}

function updateQuizHistory() {
    const history = state.quiz.history.slice(0, 10);

    elements.quizHistory.innerHTML = history.map(item => `
        <div class="history-item ${item.correct ? 'correct' : 'incorrect'}">
            <span>/${item.regex}/ : "${item.answer}"</span>
            <span>${item.correct ? '✓' : '✗'}</span>
        </div>
    `).join('');
}

// ============================================
// Preset Functions
// ============================================
function loadPreset(presetName) {
    const preset = presets[presetName];
    if (!preset) return;

    elements.regexInput.value = preset.pattern;
    elements.regexFlags.value = preset.flags;
    state.currentRegex = preset.pattern;
    state.currentFlags = preset.flags;

    // Show a valid example in test string
    elements.testString.value = preset.valid[0];
    state.testString = preset.valid[0];

    updateUI();
    showToast(`Loaded ${presetName} pattern`);
}

// ============================================
// Save & Share Functions
// ============================================
function savePattern() {
    if (!state.currentRegex) {
        showToast('Enter a regex first');
        return;
    }

    const pattern = {
        id: Date.now(),
        regex: state.currentRegex,
        flags: state.currentFlags,
        date: new Date().toLocaleDateString()
    };

    state.savedPatterns.push(pattern);
    saveToLocalStorage();
    updateSavedPatterns();
    showToast('Pattern saved!');
}

function sharePattern() {
    if (!state.currentRegex) {
        showToast('Enter a regex first');
        return;
    }

    const params = new URLSearchParams();
    params.set('regex', state.currentRegex);
    params.set('flags', state.currentFlags);
    if (state.testString) {
        params.set('test', state.testString);
    }

    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;

    navigator.clipboard.writeText(url).then(() => {
        showToast('URL copied to clipboard!');
    }).catch(() => {
        showToast('URL: ' + url);
    });
}

function loadFromURL() {
    const params = new URLSearchParams(window.location.search);

    if (params.has('regex')) {
        elements.regexInput.value = params.get('regex');
        state.currentRegex = params.get('regex');
    }
    if (params.has('flags')) {
        elements.regexFlags.value = params.get('flags');
        state.currentFlags = params.get('flags');
    }
    if (params.has('test')) {
        elements.testString.value = params.get('test');
        state.testString = params.get('test');
    }
}

function clearInputs() {
    elements.regexInput.value = '';
    elements.regexFlags.value = 'g';
    elements.testString.value = '';
    state.currentRegex = '';
    state.currentFlags = 'g';
    state.testString = '';
    updateUI();
}

// ============================================
// Saved Patterns Display
// ============================================
function updateSavedPatterns() {
    if (state.savedPatterns.length === 0) {
        elements.savedPatterns.innerHTML = '<div class="no-saved">No saved patterns yet. Save a pattern from the Visualizer tab.</div>';
        return;
    }

    elements.savedPatterns.innerHTML = state.savedPatterns.map(pattern => `
        <div class="saved-item">
            <div class="saved-info">
                <div class="saved-regex">/${pattern.regex}/${pattern.flags}</div>
                <div class="saved-date">Saved: ${pattern.date}</div>
            </div>
            <div class="saved-actions">
                <button class="saved-btn" onclick="loadSavedPattern(${pattern.id})">Load</button>
                <button class="saved-btn delete" onclick="deleteSavedPattern(${pattern.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

function loadSavedPattern(id) {
    const pattern = state.savedPatterns.find(p => p.id === id);
    if (!pattern) return;

    elements.regexInput.value = pattern.regex;
    elements.regexFlags.value = pattern.flags;
    state.currentRegex = pattern.regex;
    state.currentFlags = pattern.flags;

    switchTab('visualizer');
    updateUI();
    showToast('Pattern loaded');
}

function deleteSavedPattern(id) {
    state.savedPatterns = state.savedPatterns.filter(p => p.id !== id);
    saveToLocalStorage();
    updateSavedPatterns();
    showToast('Pattern deleted');
}

// ============================================
// Local Storage Functions
// ============================================
function saveToLocalStorage() {
    const data = {
        savedPatterns: state.savedPatterns,
        theme: document.body.classList.contains('dark-theme'),
        highContrast: document.body.classList.contains('high-contrast'),
        isAdvancedMode: state.isAdvancedMode,
        fontSize: getComputedStyle(document.documentElement).fontSize
    };
    localStorage.setItem('regexVisualizerData', JSON.stringify(data));
}

function loadFromLocalStorage() {
    const data = localStorage.getItem('regexVisualizerData');
    if (!data) return;

    try {
        const parsed = JSON.parse(data);

        state.savedPatterns = parsed.savedPatterns || [];
        state.isAdvancedMode = parsed.isAdvancedMode || false;

        if (parsed.theme) {
            document.body.classList.add('dark-theme');
            elements.themeToggle.querySelector('.theme-icon').textContent = '☀️';
        }
        if (parsed.highContrast) {
            document.body.classList.add('high-contrast');
        }
        if (parsed.fontSize) {
            document.documentElement.style.fontSize = parsed.fontSize;
        }

        elements.modeToggle.checked = state.isAdvancedMode;
        updateSavedPatterns();

    } catch (e) {
        console.error('Error loading from localStorage:', e);
    }
}

// ============================================
// RegExp Helper (TASK 1)
// ============================================
function buildRegExp(pattern, flags, options = {}) {
    // Normalize flags: remove duplicates, sort for consistency
    let normalizedFlags = [...new Set(flags.split(''))].sort().join('');

    // Optionally force 'g' flag
    if (options.forceGlobal === true && !normalizedFlags.includes('g')) {
        normalizedFlags += 'g';
    }

    // Optionally remove 'g' flag (for .test() or single .exec())
    if (options.removeGlobal === true) {
        normalizedFlags = normalizedFlags.replace(/g/g, '');
    }

    const re = new RegExp(pattern, normalizedFlags);

    // ALWAYS reset lastIndex
    re.lastIndex = 0;

    return re;
}

// ============================================
// Utility Functions
// ============================================
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.remove('hidden');

    setTimeout(() => {
        elements.toast.classList.add('hidden');
    }, 3000);
}

// ============================================
// Global Functions (for onclick handlers)
// ============================================
window.useTestCase = useTestCase;
window.loadSavedPattern = loadSavedPattern;
window.deleteSavedPattern = deleteSavedPattern;

// ============================================
// Initialize Application
// ============================================
document.addEventListener('DOMContentLoaded', init);
