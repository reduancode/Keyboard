const keys = document.querySelectorAll('.key');
const screen = document.getElementById('screen');
const toggleSwitch = document.querySelector('.theme-switch input[type="checkbox"]');
const themeLabel = document.getElementById('theme-label');
const capsKeyElement = document.querySelector('.key.caps');
const shiftKeysElements = document.querySelectorAll('.key.shift-left, .key.shift-right');

let capsLockState = false;
let shiftState = false;

// --- MAPPING FOR SHIFT CHARACTERS ---
const shiftMap = {
    '`': '~', '1': '!', '2': '@', '3': '#', '4': '$', '5': '%', '6': '^', '7': '&', '8': '*', '9': '(', '0': ')',
    '-': '_', '=': '+', '[': '{', ']': '}', '\\': '|', ';': ':', "'": '"', ',': '<', '.': '>', '/': '?'
};

// --- THEME TOGGLE ---
toggleSwitch.addEventListener('change', function (e) {
    if (e.target.checked) {
        document.body.classList.add('light-theme');
        themeLabel.innerText = "Light Mode";
    } else {
        document.body.classList.remove('light-theme');
        themeLabel.innerText = "Dark Mode";
    }
});

// --- TYPING LOGIC ---
function addInput(keyAttr) {
    let charToAdd = '';

    // 1. Check if it's a Special Character in our map (Number/Symbol)
    if (shiftMap.hasOwnProperty(keyAttr)) {
        if (shiftState) {
            charToAdd = shiftMap[keyAttr];
        } else {
            charToAdd = keyAttr;
        }
    }
    // 2. It's a Letter
    else {
        // Logic: If Shift is active, it inverts Caps Lock behavior
        const isUpperCase = shiftState ? !capsLockState : capsLockState;
        charToAdd = isUpperCase ? keyAttr.toUpperCase() : keyAttr.toLowerCase();
    }

    screen.value += charToAdd;
    screen.scrollTop = screen.scrollHeight;

    // If we used a virtual Shift (toggle), turn it off after typing one character
    // (Unless you are holding physical Shift, handled by keyup)
    if (shiftState && !physicalShiftHeld) {
        toggleShift(false);
    }
}

function handleSpecialKey(keyType) {
    if (keyType === 'Backspace') screen.value = screen.value.slice(0, -1);
    else if (keyType === 'Enter') screen.value += '\n';
    else if (keyType === 'Tab') screen.value += '    ';
    else if (keyType === ' ') screen.value += ' ';
    else if (keyType === 'CapsLock') toggleCapsLock();
    else if (keyType === 'Shift') toggleShift(!shiftState); // Toggle virtual shift
}

function toggleCapsLock() {
    capsLockState = !capsLockState;
    capsKeyElement.classList.toggle('caps-on', capsLockState);
}

function toggleShift(state) {
    shiftState = state;
    shiftKeysElements.forEach(el => {
        if (shiftState) el.classList.add('shift-on');
        else el.classList.remove('shift-on');
    });
}

// --- EVENTS ---

let physicalShiftHeld = false;

// 1. Mouse Clicks
keys.forEach(key => {
    key.addEventListener('mousedown', (e) => {
        const keyAttr = key.getAttribute('data-key');
        key.classList.add('active');

        if (keyAttr.length > 1 && keyAttr !== ' ') {
            handleSpecialKey(keyAttr);
        } else {
            addInput(keyAttr); // Pass the data-key value (e.g., "1" or "a")
        }
        e.preventDefault();
    });

    key.addEventListener('mouseup', () => key.classList.remove('active'));
    key.addEventListener('mouseleave', () => key.classList.remove('active'));
});

// 2. Physical Keyboard Events
document.addEventListener('keydown', (e) => {
    const keyName = e.key.toLowerCase();
    const eKey = e.key;

    // Auto-Correct Caps Lock
    if (e.getModifierState("CapsLock") !== capsLockState) {
        toggleCapsLock();
    }

    // Handle Shift Key Hold
    if (eKey === "Shift") {
        physicalShiftHeld = true;
        toggleShift(true);
    }

    // Visual Highlight
    keys.forEach(key => {
        const dataKey = key.getAttribute('data-key').toLowerCase();
        if (dataKey === keyName || (keyName === ' ' && dataKey === ' ')) {
            key.classList.add('active');
        }
    });

    if (document.activeElement !== screen) screen.focus();
});

document.addEventListener('keyup', (e) => {
    const keyName = e.key.toLowerCase();

    if (e.key === "Shift") {
        physicalShiftHeld = false;
        toggleShift(false);
    }

    keys.forEach(key => {
        const dataKey = key.getAttribute('data-key').toLowerCase();
        if (dataKey === keyName || (keyName === ' ' && dataKey === ' ')) {
            key.classList.remove('active');
        }
    });
});