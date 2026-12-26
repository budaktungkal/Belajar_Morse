window.MorseData = {
    BASE_WIDTH: 780,
    BASE_HEIGHT: 760,
    MORSE_MAP: {
        A: '.-',   B: '-...', C: '-.-.', D: '-..',  E: '.',    F: '..-.',
        G: '--.',  H: '....', I: '..',   J: '.---', K: '-.-',  L: '.-..',
        M: '--',   N: '-.',   O: '---',  P: '.--.', Q: '--.-', R: '.-.',
        S: '...',  T: '-',    U: '..-',  V: '...-', W: '.--',  X: '-..-',
        Y: '-.--', Z: '--..'
    },
    REVERSE_MAP: {
        '.-': 'A',   '-...': 'B', '-.-.': 'C', '-..': 'D',  '.': 'E',    '..-.': 'F',
        '--.': 'G',  '....': 'H', '..': 'I',   '.---': 'J', '-.-': 'K',  '.-..': 'L',
        '--': 'M',   '-.': 'N',   '---': 'O',  '.--.': 'P', '--.-': 'Q', '.-.': 'R',
        '...': 'S',  '-': 'T',    '..-': 'U',  '...-': 'V', '.--': 'W',  '-..-': 'X',
        '-.--': 'Y', '--..': 'Z'
    },
    TREE_NODES: {
        '':     { x: 36,  y: 40,  label: '⊕', group: 'start' },
        '.':    { x: 156, y: 40,  label: 'E', group: 'e-group' },
        '..':   { x: 426, y: 40,  label: 'I', group: 'e-group' },
        '...':  { x: 586, y: 40,  label: 'S', group: 'e-group' },
        '....': { x: 706, y: 40,  label: 'H', group: 'e-group' },

        '.-':   { x: 156, y: 125, label: 'A', group: 'e-group' },
        '.-.':  { x: 246, y: 125, label: 'R', group: 'e-group' },
        '.-..': { x: 336, y: 125, label: 'L', group: 'e-group' },
        '.--':  { x: 156, y: 210, label: 'W', group: 'e-group' },
        '.--.': { x: 246, y: 210, label: 'P', group: 'e-group' },
        '.---': { x: 156, y: 295, label: 'J', group: 'e-group' },

        '..-':  { x: 426, y: 125, label: 'U', group: 'e-group' },
        '..-.': { x: 516, y: 125, label: 'F', group: 'e-group' },
        '...-': { x: 586, y: 125, label: 'V', group: 'e-group' },

        '-':    { x: 36,  y: 395, label: 'T', group: 't-group' },
        '-.':   { x: 156, y: 395, label: 'N', group: 't-group' },
        '-..':  { x: 336, y: 395, label: 'D', group: 't-group' },
        '-...': { x: 466, y: 395, label: 'B', group: 't-group' },

        '-.-':  { x: 156, y: 480, label: 'K', group: 't-group' },
        '-.-.': { x: 246, y: 480, label: 'C', group: 't-group' },
        '-.--': { x: 156, y: 565, label: 'Y', group: 't-group' },
        '-..-': { x: 336, y: 480, label: 'X', group: 't-group' },

        '--':   { x: 36,  y: 635, label: 'M', group: 'm-group' },
        '--.':  { x: 156, y: 635, label: 'G', group: 'm-group' },
        '--..': { x: 336, y: 635, label: 'Z', group: 'm-group' },
        '---':  { x: 36,  y: 715, label: 'O', group: 'm-group' },
        '--.-': { x: 156, y: 715, label: 'Q', group: 'm-group' }
    }
};
