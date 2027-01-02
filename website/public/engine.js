// Generated from src by website/tools/build.js. Do not edit by hand.
window.WaterSort = (() => {
const modules = {
"game/generator"(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateLevel = exports.generateBoard = exports.levelConfig = exports.colorsForLevel = exports.DIFFICULTY_BANDS = exports.levelSeed = exports.TUBE_CAPACITY = exports.MAX_COLORS = void 0;
const levels_1 = require("game/levels");
const levelSeeds_1 = require("game/levelSeeds");
const random_1 = require("game/random");
const rules_1 = require("game/rules");
const solver_1 = require("game/solver");
exports.MAX_COLORS = 14;
exports.TUBE_CAPACITY = 4;
const MAX_ATTEMPTS = 200;
const DEAL_NODE_LIMIT = 1500;
const levelSeed = (levelId) => {
    let h = 2166136261 ^ levelId;
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    return (h ^ (h >>> 16)) >>> 0;
};
exports.levelSeed = levelSeed;
exports.DIFFICULTY_BANDS = [
    { fromLevel: 1, colors: 3 },
    { fromLevel: 2, colors: 4 },
    { fromLevel: 3, colors: 5 },
    { fromLevel: 4, colors: 7 },
    { fromLevel: 6, colors: 8 },
    { fromLevel: 9, colors: 9 },
    { fromLevel: 13, colors: 10 },
    { fromLevel: 18, colors: 11 },
    { fromLevel: 26, colors: 12 },
    { fromLevel: 36, colors: 13 },
    { fromLevel: 51, colors: exports.MAX_COLORS },
];
const BONUS_MIN_COLORS = 5;
const BONUS_MAX_COLORS = 9;
const colorsForLevel = (levelId) => {
    if ((0, levels_1.isBonusLevel)(levelId)) {
        return Math.min(BONUS_MIN_COLORS + (0, levels_1.bonusNumber)(levelId) - 1, BONUS_MAX_COLORS);
    }
    let colors = exports.DIFFICULTY_BANDS[0].colors;
    for (const band of exports.DIFFICULTY_BANDS) {
        if (levelId >= band.fromLevel) {
            colors = band.colors;
        }
    }
    return colors;
};
exports.colorsForLevel = colorsForLevel;
const levelConfig = (levelId) => {
    const mystery = (0, levels_1.isBonusLevel)(levelId);
    return {
        colors: (0, exports.colorsForLevel)(levelId),
        emptyTubes: mystery ? 3 : 2,
        capacity: exports.TUBE_CAPACITY,
        seed: levelSeeds_1.LEVEL_SEEDS[levelId - 1] ?? (0, exports.levelSeed)(levelId),
        mystery,
    };
};
exports.levelConfig = levelConfig;
const dealBoard = (config, rng) => {
    const pool = [];
    for (let color = 0; color < config.colors; color++) {
        for (let i = 0; i < config.capacity; i++) {
            pool.push(color);
        }
    }
    const mixed = (0, random_1.shuffle)(pool, rng);
    const tubes = [];
    for (let t = 0; t < config.colors; t++) {
        tubes.push(mixed.slice(t * config.capacity, (t + 1) * config.capacity));
    }
    for (let e = 0; e < config.emptyTubes; e++) {
        tubes.push([]);
    }
    return { tubes, capacity: config.capacity };
};
const isTooEasy = (board) => board.tubes.some(t => t.length > 0 && (0, rules_1.isTubeComplete)(t, board.capacity));
const generateBoard = (config) => {
    const rng = (0, random_1.createRng)(config.seed);
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
        const board = dealBoard(config, rng);
        if (isTooEasy(board)) {
            continue;
        }
        const result = (0, solver_1.solve)(board, DEAL_NODE_LIMIT);
        if (result.status === 'solved') {
            return { board, parMoves: result.moves.length };
        }
    }
    throw new Error(`Could not generate a solvable board for seed ${config.seed}`);
};
exports.generateBoard = generateBoard;
const generateLevel = (levelId) => {
    if (!Number.isInteger(levelId) || levelId === 0) {
        throw new Error(`Invalid level id: ${levelId}`);
    }
    const config = (0, exports.levelConfig)(levelId);
    const { board, parMoves } = (0, exports.generateBoard)(config);
    return { id: levelId, config, board, parMoves };
};
exports.generateLevel = generateLevel;
},
"game/index"(exports, require) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
__exportStar(require("game/types"), exports);
__exportStar(require("game/rules"), exports);
__exportStar(require("game/session"), exports);
__exportStar(require("game/solver"), exports);
__exportStar(require("game/generator"), exports);
__exportStar(require("game/random"), exports);
__exportStar(require("game/scoring"), exports);
__exportStar(require("game/levels"), exports);
__exportStar(require("game/mystery"), exports);
},
"game/levelSeeds"(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LEVEL_SEEDS = void 0;
exports.LEVEL_SEEDS = [
    1000, 2034, 3006, 4027, 5021, 6040, 7030, 8040, 9007, 10005,
    11001, 12030, 13002, 14008, 15011, 16010, 17004, 18005, 19002, 20000,
    21001, 22000, 23011, 24006, 25003, 26000, 27000, 28000, 29000, 30001,
    31001, 32005, 33000, 34001, 35000, 36000, 37001, 38000, 39000, 40000,
    41000, 42000, 43000, 44000, 45001, 46000, 47001, 48001, 49001, 50000,
    51000, 52000, 53000, 54000, 55000, 56000, 57000, 58000, 59000, 60000,
    61000, 62000, 63000, 64000, 65000, 66000, 67000, 68000, 69001, 70000,
    71000, 72000, 73000, 74001, 75000, 76000, 77000, 78000, 79000, 80000,
    81000, 82000, 83000, 84000, 85001, 86000, 87000, 88000, 89000, 90000,
    91000, 92000, 93000, 94000, 95000, 96000, 97000, 98000, 99000, 100000,
];
},
"game/levels"(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.levelsToBonus = exports.levelToPlay = exports.nextLevelId = exports.bonusAfter = exports.bonusUnlockedBy = exports.bonusNumber = exports.isBonusLevel = exports.BONUS_EVERY = void 0;
exports.BONUS_EVERY = 7;
const isBonusLevel = (levelId) => levelId < 0;
exports.isBonusLevel = isBonusLevel;
const bonusNumber = (levelId) => -levelId;
exports.bonusNumber = bonusNumber;
const bonusUnlockedBy = (levelId) => (0, exports.bonusNumber)(levelId) * exports.BONUS_EVERY;
exports.bonusUnlockedBy = bonusUnlockedBy;
const bonusAfter = (levelId) => levelId > 0 && levelId % exports.BONUS_EVERY === 0 ? -(levelId / exports.BONUS_EVERY) : null;
exports.bonusAfter = bonusAfter;
const nextLevelId = (levelId, done) => {
    if ((0, exports.isBonusLevel)(levelId)) {
        return (0, exports.bonusUnlockedBy)(levelId) + 1;
    }
    const bonus = (0, exports.bonusAfter)(levelId);
    return bonus !== null && done[bonus] === undefined ? bonus : levelId + 1;
};
exports.nextLevelId = nextLevelId;
const levelToPlay = (unlockedLevel, done) => unlockedLevel > 1 ? (0, exports.nextLevelId)(unlockedLevel - 1, done) : unlockedLevel;
exports.levelToPlay = levelToPlay;
const levelsToBonus = (levelId) => exports.BONUS_EVERY - ((levelId - 1) % exports.BONUS_EVERY);
exports.levelsToBonus = levelsToBonus;
},
"game/mystery"(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hiddenCounts = void 0;
const rules_1 = require("game/rules");
const covered = (tube) => tube.length - (0, rules_1.topRunLength)(tube);
const hiddenCounts = (session) => {
    let board = session.initial;
    const hidden = board.tubes.map(covered);
    for (const { from, to } of session.history) {
        const result = (0, rules_1.pour)(board, from, to);
        if (!result) {
            break;
        }
        board = result.board;
        hidden[from] = Math.min(hidden[from], covered(board.tubes[from]));
    }
    return hidden;
};
exports.hiddenCounts = hiddenCounts;
},
"game/random"(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.shuffle = exports.createRng = void 0;
const createRng = (seed) => {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};
exports.createRng = createRng;
const shuffle = (items, rng) => {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
};
exports.shuffle = shuffle;
},
"game/rules"(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addEmptyTube = exports.isStuck = exports.validMoves = exports.unpour = exports.pour = exports.checkPour = exports.isSolved = exports.isTubeComplete = exports.isUniform = exports.freeSpace = exports.topRunLength = exports.topColor = void 0;
const topColor = (tube) => tube[tube.length - 1];
exports.topColor = topColor;
const topRunLength = (tube) => {
    const color = (0, exports.topColor)(tube);
    if (color === undefined) {
        return 0;
    }
    let run = 0;
    for (let i = tube.length - 1; i >= 0 && tube[i] === color; i--) {
        run++;
    }
    return run;
};
exports.topRunLength = topRunLength;
const freeSpace = (tube, capacity) => capacity - tube.length;
exports.freeSpace = freeSpace;
const isUniform = (tube) => tube.every(c => c === tube[0]);
exports.isUniform = isUniform;
const isTubeComplete = (tube, capacity) => tube.length === capacity && (0, exports.isUniform)(tube);
exports.isTubeComplete = isTubeComplete;
const isSolved = (board) => board.tubes.every(t => t.length === 0 || (0, exports.isTubeComplete)(t, board.capacity));
exports.isSolved = isSolved;
const checkPour = (board, from, to) => {
    const { tubes, capacity } = board;
    if (from === to) {
        return { ok: false, reason: 'same-tube' };
    }
    const source = tubes[from];
    const target = tubes[to];
    if (!source || !target) {
        return { ok: false, reason: 'invalid-index' };
    }
    const color = (0, exports.topColor)(source);
    if (color === undefined) {
        return { ok: false, reason: 'source-empty' };
    }
    if ((0, exports.isTubeComplete)(source, capacity)) {
        return { ok: false, reason: 'source-complete' };
    }
    const space = (0, exports.freeSpace)(target, capacity);
    if (space === 0) {
        return { ok: false, reason: 'target-full' };
    }
    const targetTop = (0, exports.topColor)(target);
    if (targetTop !== undefined && targetTop !== color) {
        return { ok: false, reason: 'color-mismatch' };
    }
    return { ok: true, amount: Math.min((0, exports.topRunLength)(source), space), color };
};
exports.checkPour = checkPour;
const replaceTubes = (board, changes) => ({
    ...board,
    tubes: board.tubes.map((t, i) => changes[i] ?? t),
});
const pour = (board, from, to) => {
    const check = (0, exports.checkPour)(board, from, to);
    if (!check.ok) {
        return null;
    }
    const source = board.tubes[from];
    const target = board.tubes[to];
    const next = replaceTubes(board, {
        [from]: source.slice(0, source.length - check.amount),
        [to]: [...target, ...Array(check.amount).fill(check.color)],
    });
    return {
        board: next,
        move: { from, to, amount: check.amount, color: check.color },
    };
};
exports.pour = pour;
const unpour = (board, move) => {
    const source = board.tubes[move.from];
    const target = board.tubes[move.to];
    return replaceTubes(board, {
        [move.from]: [...source, ...Array(move.amount).fill(move.color)],
        [move.to]: target.slice(0, target.length - move.amount),
    });
};
exports.unpour = unpour;
const validMoves = (board, skipPointless = false) => {
    const moves = [];
    board.tubes.forEach((source, from) => {
        board.tubes.forEach((target, to) => {
            if (!(0, exports.checkPour)(board, from, to).ok) {
                return;
            }
            if (skipPointless && target.length === 0 && (0, exports.isUniform)(source)) {
                return;
            }
            moves.push({ from, to });
        });
    });
    return moves;
};
exports.validMoves = validMoves;
const isStuck = (board) => !(0, exports.isSolved)(board) && (0, exports.validMoves)(board, true).length === 0;
exports.isStuck = isStuck;
const addEmptyTube = (board) => ({
    ...board,
    tubes: [...board.tubes, []],
});
exports.addEmptyTube = addEmptyTube;
},
"game/scoring"(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.starsFor = void 0;
const starsFor = (moves, parMoves) => {
    if (moves <= parMoves) {
        return 3;
    }
    return moves <= Math.ceil(parMoves * 1.5) ? 2 : 1;
};
exports.starsFor = starsFor;
},
"game/session"(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.moveCount = exports.isSessionWon = exports.restart = exports.addUndos = exports.undo = exports.canUndo = exports.playMove = exports.createSession = exports.DEFAULT_UNDOS = void 0;
const rules_1 = require("game/rules");
exports.DEFAULT_UNDOS = 1;
const createSession = (initial, undos = exports.DEFAULT_UNDOS) => ({
    initial,
    board: initial,
    history: [],
    undosLeft: undos,
});
exports.createSession = createSession;
const playMove = (session, from, to) => {
    const result = (0, rules_1.pour)(session.board, from, to);
    if (!result) {
        return session;
    }
    return {
        ...session,
        board: result.board,
        history: [...session.history, result.move],
    };
};
exports.playMove = playMove;
const canUndo = (session) => session.history.length > 0 && session.undosLeft > 0;
exports.canUndo = canUndo;
const undo = (session) => {
    if (!(0, exports.canUndo)(session)) {
        return session;
    }
    const last = session.history[session.history.length - 1];
    return {
        ...session,
        board: (0, rules_1.unpour)(session.board, last),
        history: session.history.slice(0, -1),
        undosLeft: session.undosLeft - 1,
    };
};
exports.undo = undo;
const addUndos = (session, count) => ({
    ...session,
    undosLeft: session.undosLeft + count,
});
exports.addUndos = addUndos;
const restart = (session) => ({
    ...session,
    board: session.initial,
    history: [],
});
exports.restart = restart;
const isSessionWon = (session) => (0, rules_1.isSolved)(session.board);
exports.isSessionWon = isSessionWon;
const moveCount = (session) => session.history.length;
exports.moveCount = moveCount;
},
"game/solver"(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getHint = exports.solve = exports.DEFAULT_NODE_LIMIT = void 0;
const rules_1 = require("game/rules");
exports.DEFAULT_NODE_LIMIT = 150000;
const boardKey = (board) => board.tubes
    .map(t => t.join(','))
    .sort()
    .join('|');
const candidateMoves = (board) => {
    const { tubes, capacity } = board;
    const firstEmpty = tubes.findIndex(t => t.length === 0);
    const out = [];
    tubes.forEach((source, from) => {
        if (source.length === 0 || (0, rules_1.isTubeComplete)(source, capacity)) {
            return;
        }
        const run = (0, rules_1.topRunLength)(source);
        tubes.forEach((target, to) => {
            if (target.length === 0) {
                if (to !== firstEmpty || (0, rules_1.isUniform)(source)) {
                    return;
                }
            }
            const check = (0, rules_1.checkPour)(board, from, to);
            if (!check.ok) {
                return;
            }
            let score = 0;
            if (target.length > 0) {
                score += 10;
            }
            if (check.amount === run) {
                score += 5;
            }
            if (target.length + check.amount === capacity && (0, rules_1.isUniform)(target)) {
                score += 20;
            }
            if (run === source.length) {
                score += 3;
            }
            out.push({ from, to, score });
        });
    });
    return out.sort((a, b) => b.score - a.score);
};
const solve = (start, nodeLimit = exports.DEFAULT_NODE_LIMIT) => {
    const visited = new Set();
    const path = [];
    let nodes = 0;
    let hitLimit = false;
    const search = (board) => {
        if ((0, rules_1.isSolved)(board)) {
            return true;
        }
        if (nodes >= nodeLimit) {
            hitLimit = true;
            return false;
        }
        const key = boardKey(board);
        if (visited.has(key)) {
            return false;
        }
        visited.add(key);
        nodes++;
        for (const { from, to } of candidateMoves(board)) {
            const result = (0, rules_1.pour)(board, from, to);
            if (!result) {
                continue;
            }
            path.push(result.move);
            if (search(result.board)) {
                return true;
            }
            path.pop();
            if (hitLimit) {
                return false;
            }
        }
        return false;
    };
    if (search(start)) {
        return { status: 'solved', moves: [...path] };
    }
    return hitLimit ? { status: 'limit' } : { status: 'unsolvable' };
};
exports.solve = solve;
const getHint = (board, nodeLimit = exports.DEFAULT_NODE_LIMIT) => {
    if ((0, rules_1.isSolved)(board)) {
        return { kind: 'none' };
    }
    const result = (0, exports.solve)(board, nodeLimit);
    if (result.status === 'solved') {
        const [first] = result.moves;
        return { kind: 'move', from: first.from, to: first.to };
    }
    return result.status === 'unsolvable' ? { kind: 'undo' } : { kind: 'none' };
};
exports.getHint = getHint;
},
"game/types"(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
},
"util/bottle"(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.swirlPath = exports.corkPath = exports.bottlePath = exports.LIP_WIDTH_RATIO = exports.LIP_RATIO = exports.FULL_LINE_RATIO = exports.BOTTLE_RATIO = exports.bottleForLevel = void 0;
const levels_1 = require("game/levels");
const bottleForLevel = (levelId) => {
    if ((0, levels_1.isBonusLevel)(levelId)) {
        return 'potion';
    }
    const block = Math.floor((levelId - 1) / levels_1.BONUS_EVERY);
    return block % 2 === 0 ? 'classic' : 'curvy';
};
exports.bottleForLevel = bottleForLevel;
exports.BOTTLE_RATIO = 3.2;
exports.FULL_LINE_RATIO = 0.22;
exports.LIP_RATIO = 0.055;
exports.LIP_WIDTH_RATIO = 0.6;
const outlines = {
    classic: {
        neck: 0.22,
        neckEnd: 0.1,
        bodyStart: 0.25,
        taper: 0,
        bottomRadius: 0.34,
    },
    curvy: {
        neck: 0.2,
        neckEnd: 0.13,
        bodyStart: 0.36,
        taper: 0.11,
        bottomRadius: 0.22,
    },
    potion: {
        neck: 0.2,
        neckEnd: 0.12,
        bodyStart: 0.66,
        taper: 0,
        bottomRadius: 0.5,
    },
};
const bottlePath = (shape, width, height, inset = 0) => {
    const o = outlines[shape];
    const mid = width / 2;
    const neckL = mid - width * o.neck + inset;
    const neckR = width - neckL;
    const left = inset;
    const right = width - inset;
    const top = height * exports.LIP_RATIO;
    const neckEnd = height * o.neckEnd;
    const body = height * o.bodyStart;
    const bend = (body - neckEnd) * 0.55;
    const bottom = height - inset;
    const r = Math.max(width * o.bottomRadius - inset, 1);
    const taper = width * o.taper;
    const side = bottom - r;
    const k = (side - body) * 0.5;
    return [
        `M${neckL} ${top}`,
        `V${neckEnd}`,
        `C${neckL} ${neckEnd + bend} ${left} ${body - bend} ${left} ${body}`,
        `C${left} ${body + k} ${left + taper} ${side - k} ${left + taper} ${side}`,
        `Q${left + taper} ${bottom} ${left + taper + r} ${bottom}`,
        `H${right - taper - r}`,
        `Q${right - taper} ${bottom} ${right - taper} ${side}`,
        `C${right - taper} ${side - k} ${right} ${body + k} ${right} ${body}`,
        `C${right} ${body - bend} ${neckR} ${neckEnd + bend} ${neckR} ${neckEnd}`,
        `V${top}`,
        'Z',
    ].join(' ');
};
exports.bottlePath = bottlePath;
const corkPath = (width, height) => {
    const mid = width / 2;
    const top = width * 0.23;
    const low = width * 0.17;
    const y0 = -height * 0.055;
    const y1 = height * exports.LIP_RATIO * 1.5;
    return `M${mid - top} ${y0} H${mid + top} L${mid + low} ${y1} H${mid - low} Z`;
};
exports.corkPath = corkPath;
const swirlPath = (width, height) => {
    const turns = 2.5;
    const steps = 60;
    const points = Array.from({ length: steps + 1 }, (_, i) => {
        const t = i / steps;
        const angle = t * turns * Math.PI * 2;
        const x = width / 2 + Math.cos(angle) * width * 0.72;
        const y = height * (0.95 - t * 0.8) + Math.sin(angle) * width * 0.16;
        return `${x.toFixed(1)} ${y.toFixed(1)}`;
    });
    return `M${points.join(' L')}`;
};
exports.swirlPath = swirlPath;
},
"util/theme/palettes"(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.liquidColors = exports.palettes = void 0;
const shared = {
    success: '#22C55E',
    warning: '#F59E0B',
    error: '#EF4444',
    star: '#FFC93C',
    coin: '#FFB020',
    textOnPrimary: '#FFFFFF',
};
exports.palettes = {
    galaxy: {
        ...shared,
        primary: '#A03CFF',
        primaryDark: '#7A1FE0',
        primarySoft: '#4A2B94',
        secondary: '#00C8D7',
        secondarySoft: '#12486E',
        background: '#1B0B42',
        backgroundGradient: ['#45107A', '#0B1246'],
        surface: '#2D1B66',
        surfaceElevated: '#4A2F9E',
        border: '#5A41A8',
        textPrimary: '#FFFFFF',
        textSecondary: '#DACFFF',
        textMuted: '#A597DC',
        tubeGlass: 'rgba(190, 205, 255, 0.10)',
        tubeBorder: 'rgba(182, 210, 255, 0.85)',
        tubeHighlight: 'rgba(255, 255, 255, 0.75)',
        tubeSelected: '#FFE14D',
        overlay: 'rgba(8, 2, 30, 0.72)',
        shadow: '#05010F',
    },
    light: {
        ...shared,
        primary: '#6C63FF',
        primaryDark: '#5149E0',
        primarySoft: '#E9E7FF',
        secondary: '#00C9A7',
        secondarySoft: '#D6F7F0',
        background: '#F5F6FF',
        backgroundGradient: ['#F5F6FF', '#E8E9FF'],
        surface: '#FFFFFF',
        surfaceElevated: '#FFFFFF',
        border: '#E3E5F5',
        textPrimary: '#25253A',
        textSecondary: '#5E607A',
        textMuted: '#9A9CB5',
        tubeGlass: 'rgba(108, 99, 255, 0.06)',
        tubeBorder: 'rgba(37, 37, 58, 0.18)',
        tubeHighlight: 'rgba(255, 255, 255, 0.75)',
        tubeSelected: '#6C63FF',
        overlay: 'rgba(20, 20, 40, 0.45)',
        shadow: '#3B3680',
    },
    dark: {
        ...shared,
        primary: '#8B84FF',
        primaryDark: '#6C63FF',
        primarySoft: '#2C2A55',
        secondary: '#1DE9C4',
        secondarySoft: '#123C38',
        background: '#14141F',
        backgroundGradient: ['#14141F', '#1E1D33'],
        surface: '#1F1F30',
        surfaceElevated: '#2A2A40',
        border: '#33334A',
        textPrimary: '#F2F2FA',
        textSecondary: '#B4B5CC',
        textMuted: '#74758F',
        tubeGlass: 'rgba(255, 255, 255, 0.05)',
        tubeBorder: 'rgba(255, 255, 255, 0.22)',
        tubeHighlight: 'rgba(255, 255, 255, 0.25)',
        tubeSelected: '#8B84FF',
        overlay: 'rgba(0, 0, 0, 0.6)',
        shadow: '#000000',
    },
    ocean: {
        ...shared,
        primary: '#0EA5E9',
        primaryDark: '#0284C7',
        primarySoft: '#DDF3FD',
        secondary: '#14B8A6',
        secondarySoft: '#D5F5F1',
        background: '#EEF8FD',
        backgroundGradient: ['#E6F6FE', '#CDEBFA'],
        surface: '#FFFFFF',
        surfaceElevated: '#FFFFFF',
        border: '#D2E8F3',
        textPrimary: '#0F2A3D',
        textSecondary: '#46657A',
        textMuted: '#8AA4B5',
        tubeGlass: 'rgba(14, 165, 233, 0.07)',
        tubeBorder: 'rgba(15, 42, 61, 0.18)',
        tubeHighlight: 'rgba(255, 255, 255, 0.8)',
        tubeSelected: '#0EA5E9',
        overlay: 'rgba(8, 30, 45, 0.45)',
        shadow: '#0B4A6F',
    },
    sunset: {
        ...shared,
        primary: '#FF6B6B',
        primaryDark: '#E84D5B',
        primarySoft: '#FFE5E2',
        secondary: '#FFA94D',
        secondarySoft: '#FFEFD9',
        background: '#FFF5EE',
        backgroundGradient: ['#FFF3EA', '#FFE0D6'],
        surface: '#FFFFFF',
        surfaceElevated: '#FFFFFF',
        border: '#F7DDD2',
        textPrimary: '#3A2230',
        textSecondary: '#7A5563',
        textMuted: '#B6959F',
        tubeGlass: 'rgba(255, 107, 107, 0.06)',
        tubeBorder: 'rgba(58, 34, 48, 0.18)',
        tubeHighlight: 'rgba(255, 255, 255, 0.8)',
        tubeSelected: '#FF6B6B',
        overlay: 'rgba(45, 20, 30, 0.45)',
        shadow: '#7A3340',
    },
    forest: {
        ...shared,
        primary: '#2F9E6E',
        primaryDark: '#237F57',
        primarySoft: '#DDF2E7',
        secondary: '#A3C93A',
        secondarySoft: '#EEF6D6',
        background: '#F2F8F3',
        backgroundGradient: ['#F0F8F2', '#DCEEDF'],
        surface: '#FFFFFF',
        surfaceElevated: '#FFFFFF',
        border: '#D6E8DA',
        textPrimary: '#1C3326',
        textSecondary: '#4D6B58',
        textMuted: '#8EA898',
        tubeGlass: 'rgba(47, 158, 110, 0.06)',
        tubeBorder: 'rgba(28, 51, 38, 0.18)',
        tubeHighlight: 'rgba(255, 255, 255, 0.8)',
        tubeSelected: '#2F9E6E',
        overlay: 'rgba(15, 35, 22, 0.45)',
        shadow: '#1F5138',
    },
};
exports.liquidColors = [
    '#F5132F',
    '#1259FF',
    '#FFD60A',
    '#16A81E',
    '#A033FF',
    '#FF7A00',
    '#FF4FC8',
    '#3CCBFF',
    '#8A4A1F',
    '#00C2A0',
    '#B4F000',
    '#3A1C9E',
    '#EEF2FF',
    '#FFAE8F',
];
},
"screens/game/utils/boardLayout"(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.liquidMetrics = exports.computePourPose = exports.POUR_ANGLE_DEG = exports.computeBoardLayout = exports.rowSizes = exports.TOP_ROOM_RATIO = void 0;
const bottle_1 = require("util/bottle");
const MAX_TUBE_WIDTH = 62;
const MIN_GAP = 7;
const ROW_GAP_RATIO = 0.22;
const MAX_ROWS = 3;
exports.TOP_ROOM_RATIO = 0.55;
const rowSizes = (count, rows) => Array.from({ length: rows }, (_, row) => Math.floor(count / rows) + (row < count % rows ? 1 : 0));
exports.rowSizes = rowSizes;
const fittingWidth = (count, rows, availableWidth, availableHeight) => {
    const cols = Math.ceil(count / rows);
    const byWidth = (availableWidth - MIN_GAP * (cols + 1)) / cols;
    const heightFactor = exports.TOP_ROOM_RATIO + rows + (rows - 1) * ROW_GAP_RATIO;
    const byHeight = availableHeight / (heightFactor * bottle_1.BOTTLE_RATIO);
    return Math.max(16, Math.min(MAX_TUBE_WIDTH, byWidth, byHeight));
};
const computeBoardLayout = (count, availableWidth, availableHeight = Number.POSITIVE_INFINITY) => {
    let rows = 1;
    let tubeWidth = 0;
    for (let option = 1; option <= Math.min(MAX_ROWS, count); option++) {
        const fitting = fittingWidth(count, option, availableWidth, availableHeight);
        if (fitting > tubeWidth) {
            rows = option;
            tubeWidth = fitting;
        }
    }
    const tubeHeight = tubeWidth * bottle_1.BOTTLE_RATIO;
    const rowGap = tubeHeight * ROW_GAP_RATIO;
    const topRoom = tubeHeight * exports.TOP_ROOM_RATIO;
    const frames = (0, exports.rowSizes)(count, rows).flatMap((inRow, row) => {
        const gap = (availableWidth - inRow * tubeWidth) / (inRow + 1);
        return Array.from({ length: inRow }, (_, col) => ({
            x: gap + col * (tubeWidth + gap),
            y: topRoom + row * (tubeHeight + rowGap),
        }));
    });
    return {
        tubeWidth,
        tubeHeight,
        frames,
        width: availableWidth,
        height: topRoom + rows * tubeHeight + (rows - 1) * rowGap,
    };
};
exports.computeBoardLayout = computeBoardLayout;
exports.POUR_ANGLE_DEG = 72;
const MOUTH_GAP_RATIO = 0.14;
const computePourPose = (source, target, tubeWidth, tubeHeight, boardWidth = Number.POSITIVE_INFINITY) => {
    const targetCenter = target.x + tubeWidth / 2;
    const reach = tubeHeight * Math.sin((exports.POUR_ANGLE_DEG * Math.PI) / 180) + tubeWidth / 2;
    const roomLeft = targetCenter >= reach;
    const roomRight = boardWidth - targetCenter >= reach;
    let fromLeft = source.x <= target.x;
    if (fromLeft && !roomLeft && roomRight) {
        fromLeft = false;
    }
    else if (!fromLeft && !roomRight && roomLeft) {
        fromLeft = true;
    }
    const angle = fromLeft ? exports.POUR_ANGLE_DEG : -exports.POUR_ANGLE_DEG;
    const rad = (angle * Math.PI) / 180;
    const half = tubeHeight / 2;
    const mouth = {
        x: target.x + tubeWidth / 2,
        y: target.y - tubeHeight * MOUTH_GAP_RATIO,
    };
    const offset = { x: half * Math.sin(rad), y: -half * Math.cos(rad) };
    const center = { x: mouth.x - offset.x, y: mouth.y - offset.y };
    const restCenter = { x: source.x + tubeWidth / 2, y: source.y + half };
    return {
        dx: center.x - restCenter.x,
        dy: center.y - restCenter.y,
        angle,
        mouth,
    };
};
exports.computePourPose = computePourPose;
const liquidMetrics = (tubeHeight, capacity) => {
    const topSpace = tubeHeight * bottle_1.FULL_LINE_RATIO;
    const bottomInset = 3;
    const segmentHeight = (tubeHeight - topSpace - bottomInset) / capacity;
    return { topSpace, bottomInset, segmentHeight };
};
exports.liquidMetrics = liquidMetrics;
}
};
const cache = {};
const load = name => {
  if (!cache[name]) { cache[name] = {}; modules[name](cache[name], load); }
  return cache[name];
};
return { ...load('game/index'), ...load('util/bottle'), ...load('util/theme/palettes'), ...load('screens/game/utils/boardLayout') };
})();
