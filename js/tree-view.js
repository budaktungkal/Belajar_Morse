window.TreeView = (() => {
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const BASE_W = 860;
    const BASE_H = 870;

    // '.' = ke kanan (garis datar), '-' = ke bawah (garis tegak)
    const PRAMUKA_LAYOUT = {
        '':     { x: 75,  y: 55,  group: 'start-node' },

        // Jalur kanan dari ⊕ (E -> I -> S -> H)
        'E':    { x: 165, y: 55,  group: 'e-group' },
        'I':    { x: 435, y: 55,  group: 'e-group' },
        'S':    { x: 645, y: 55,  group: 'e-group' },
        'H':    { x: 775, y: 55,  group: 'e-group' },

        // Cabang bawah E (A -> W -> J; A -> R -> L; W -> P)
        'A':    { x: 165, y: 155, group: 'e-group' },
        'R':    { x: 255, y: 155, group: 'e-group' },
        'L':    { x: 345, y: 155, group: 'e-group' },
        'W':    { x: 165, y: 245, group: 'e-group' },
        'P':    { x: 255, y: 245, group: 'e-group' },
        'J':    { x: 165, y: 335, group: 'e-group' },

        // Cabang bawah I (U -> F)
        'U':    { x: 435, y: 155, group: 'e-group' },
        'F':    { x: 525, y: 155, group: 'e-group' },

        // Cabang bawah S (V)
        'V':    { x: 645, y: 155, group: 'e-group' },

        // Baris oren dinaikkan sedikit (T -> N -> D -> B)
        'T':    { x: 75,  y: 410, group: 't-group' },
        'N':    { x: 175, y: 410, group: 't-group' },
        'D':    { x: 345, y: 410, group: 't-group' },
        'B':    { x: 475, y: 410, group: 't-group' },

        // Cabang bawah N & D
        'K':    { x: 175, y: 495, group: 't-group' },
        'C':    { x: 265, y: 495, group: 't-group' },
        'Y':    { x: 175, y: 580, group: 't-group' },
        'X':    { x: 345, y: 495, group: 't-group' },

        // Baris biru dinaikkan sedikit (M -> G -> Z; G -> Q)
        'M':    { x: 75,  y: 660, group: 'm-group' },
        'G':    { x: 175, y: 660, group: 'm-group' },
        'Z':    { x: 345, y: 660, group: 'm-group' },
        'Q':    { x: 175, y: 740, group: 'm-group' },

        // Huruf O diturunkan & diberi warna ungu agar terpisah dari baris M
        'O':    { x: 75,  y: 815, group: 'o-group' }
    };

    function getContainer() {
        return document.getElementById('morseTree');
    }

    function getLinesSvg() {
        return document.getElementById('treeLines');
    }

    function getStartNode() {
        return document.getElementById('node-start');
    }

    function clearGeneratedNodes() {
        const container = getContainer();
        if (!container) return;
        container.querySelectorAll('.node:not(#node-start)').forEach(el => el.remove());

        const svg = getLinesSvg();
        if (svg) {
            svg.innerHTML = '';
        }
    }

    function createPath(d) {
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', d);
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', '#334155');
        path.setAttribute('stroke-width', '2.4');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        return path;
    }

    function buildCodeToLetter(morseMap) {
        const codeToLetter = new Map();
        Object.entries(morseMap || {}).forEach(([letter, code]) => {
            if (typeof letter === 'string' && typeof code === 'string' && /^[.-]+$/.test(code)) {
                codeToLetter.set(code, letter.toUpperCase());
            }
        });
        return codeToLetter;
    }

    function buildTree(morseMap, onSelect) {
        const container = getContainer();
        const svg = getLinesSvg();
        const startNode = getStartNode();
        if (!container || !svg) return;

        clearGeneratedNodes();
        container.style.width = `${BASE_W}px`;
        container.style.height = `${BASE_H}px`;
        svg.setAttribute('width', String(BASE_W));
        svg.setAttribute('height', String(BASE_H));
        svg.setAttribute('viewBox', `0 0 ${BASE_W} ${BASE_H}`);

        const codeToLetter = buildCodeToLetter(morseMap);
        const startPos = PRAMUKA_LAYOUT[''];

        if (startNode && startPos) {
            startNode.className = 'node start-node';
            startNode.style.left = `${startPos.x - 21}px`;
            startNode.style.top = `${startPos.y - 21}px`;
            startNode.dataset.code = '';
        }

        Object.entries(PRAMUKA_LAYOUT).forEach(([key, pos]) => {
            if (!key) return;

            let code = '';
            for (const [c, ch] of codeToLetter.entries()) {
                if (ch === key) {
                    code = c;
                    break;
                }
            }
            if (!code) return;

            const parentCode = code.slice(0, -1);
            const parentLetter = parentCode ? codeToLetter.get(parentCode) : '';
            const parentPos = parentCode ? PRAMUKA_LAYOUT[parentLetter] : startPos;

            if (parentPos) {
                const d = `M ${parentPos.x} ${parentPos.y} L ${pos.x} ${pos.y}`;
                svg.appendChild(createPath(d));
            }

            const node = document.createElement('div');
            node.className = `node ${pos.group}`;
            node.id = `node-${key}`;
            node.textContent = key;
            node.title = `${key} (${code})`;
            node.dataset.code = code;
            node.style.left = `${pos.x - 21}px`;
            node.style.top = `${pos.y - 21}px`;

            node.addEventListener('click', () => {
                highlightCode(code);
                if (typeof onSelect === 'function') {
                    onSelect(key, code);
                }
            });

            container.appendChild(node);
        });

        updateScale();
    }

    function highlightCode(code) {
        const container = getContainer();
        if (!container) return;
        container.querySelectorAll('.node').forEach(node => {
            const nodeCode = node.dataset.code ?? '';
            node.classList.toggle('active', nodeCode === code);
        });
    }

    function updateScale() {
        const section = document.querySelector('.tree-section');
        const wrap = document.querySelector('.tree-scale-wrap');
        const container = getContainer();
        if (!section || !wrap || !container) return;

        const availW = Math.max(280, section.clientWidth - 24);
        const scale = Math.min(1, availW / BASE_W);

        container.style.transformOrigin = 'top left';
        container.style.transform = `scale(${scale})`;
        wrap.style.width = `${Math.round(BASE_W * scale)}px`;
        wrap.style.height = `${Math.round(BASE_H * scale)}px`;
    }

    return {
        buildTree,
        highlightCode,
        updateScale
    };
})();