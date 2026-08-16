// js/labGuide.js — First-session coach, next-action, and content preference
import * as State from './state.js';
import * as Config from './config.js';
import { elementKeyToFullName, elementNames } from '../data.js';
import { getElementShortName } from './utils.js';

const GUIDE_DISMISS_KEY = 'understandYou_guideDismissedUntil';

/** Higher-intensity / edge material hidden unless the visitor opts in. */
export function isConceptRestricted(concept) {
    if (!concept) return false;
    if (State.getContentIntensity() === 'full') return false;

    const haystack = [
        concept.name,
        concept.briefDescription,
        concept.detailedDescription,
        ...(concept.keywords || [])
    ].join(' ').toLowerCase();

    return Config.EDGE_CONTENT_MARKERS.some(marker => haystack.includes(marker));
}

export function getVisibleConcepts(conceptList) {
    if (!Array.isArray(conceptList)) return [];
    return conceptList.filter(c => !isConceptRestricted(c));
}

export function getNextAction(screenId = '') {
    const state = State.getState();
    if (!state.questionnaireCompleted) {
        if (screenId === 'questionnaireScreen') {
            const idx = Math.max(0, state.currentElementIndex);
            const remaining = elementNames.length - idx;
            const current = elementNames[idx] ? getElementShortName(elementNames[idx]) : 'the next element';
            return {
                id: 'finish-experiment',
                text: `Answer honestly — ${remaining} element${remaining === 1 ? '' : 's'} left. Now: ${current}.`,
                actionLabel: null,
                action: null
            };
        }
        return {
            id: 'begin-experiment',
            text: 'Start with the seven-element experiment. There are no wrong scores.',
            actionLabel: 'Begin',
            action: 'begin'
        };
    }

    const focused = state.focusedConcepts?.size ?? 0;
    const discovered = state.discoveredConcepts?.size ?? 0;
    const freeLeft = state.initialFreeResearchRemaining ?? 0;
    const firstLoop = state.firstLoopStep ?? 0;

    if (firstLoop < 2 && focused < 2) {
        const have = discovered > 0 ? `${discovered} starter concept${discovered === 1 ? '' : 's'} already in your Grimoire.` : 'Research an element to find concepts.';
        return {
            id: 'focus-starter',
            text: `${have} Star two or three that feel like you — that weaves the tapestry.`,
            actionLabel: screenId === 'workshopScreen' ? null : 'Open Workshop',
            action: screenId === 'workshopScreen' ? null : 'workshop'
        };
    }

    if (firstLoop < 3 && focused >= 2) {
        return {
            id: 'read-tapestry',
            text: 'Your tapestry is ready. It names the concepts you chose — that is the Lab’s heart.',
            actionLabel: screenId === 'personaScreen' ? 'Read tapestry' : 'Open Persona',
            action: screenId === 'personaScreen' ? 'scroll-tapestry' : 'persona'
        };
    }

    if (focused === 0) {
        return {
            id: 'focus-any',
            text: 'Nothing is focused yet. Star a concept in the Workshop to shape your tapestry.',
            actionLabel: screenId === 'workshopScreen' ? null : 'Open Workshop',
            action: screenId === 'workshopScreen' ? null : 'workshop'
        };
    }

    if (freeLeft > 0) {
        return {
            id: 'free-research',
            text: `${freeLeft} free research ${freeLeft === 1 ? 'draw remains' : 'draws remain'}. Pick an element that still feels unfinished.`,
            actionLabel: screenId === 'workshopScreen' ? null : 'Research',
            action: screenId === 'workshopScreen' ? null : 'workshop'
        };
    }

    if (state.freeResearchAvailableToday) {
        return {
            id: 'daily-meditation',
            text: 'Daily meditation is available — a free draw toward your least-attuned element.',
            actionLabel: screenId === 'workshopScreen' ? null : 'Workshop',
            action: screenId === 'workshopScreen' ? null : 'workshop'
        };
    }

    if (focused >= 2 && screenId !== 'personaScreen') {
        return {
            id: 'sit-with-tapestry',
            text: 'Sit with your tapestry, try Resonance, or research another element.',
            actionLabel: 'Persona',
            action: 'persona'
        };
    }

    if (screenId === 'personaScreen' && focused >= 2) {
        return {
            id: 'resonance',
            text: 'Open the Resonance Chamber to read synergies and tensions among your focused concepts.',
            actionLabel: 'Resonance',
            action: 'resonance'
        };
    }

    return {
        id: 'explore',
        text: 'Research, recategorize, or sit with a reflection. Insight is earned by paying attention.',
        actionLabel: screenId === 'workshopScreen' ? null : 'Workshop',
        action: screenId === 'workshopScreen' ? null : 'workshop'
    };
}

function isGuideDismissed() {
    const until = Number(sessionStorage.getItem(GUIDE_DISMISS_KEY) || 0);
    return until > Date.now();
}

export function dismissGuideTemporarily() {
    sessionStorage.setItem(GUIDE_DISMISS_KEY, String(Date.now() + 12 * 60 * 1000));
    const bar = document.getElementById('sessionGuide');
    if (bar) bar.classList.add('hidden');
}

export function renderGuideBar(screenId) {
    const bar = document.getElementById('sessionGuide');
    const textEl = document.getElementById('sessionGuideText');
    const actionBtn = document.getElementById('sessionGuideAction');
    if (!bar || !textEl || !actionBtn) return;

    const activeScreen = screenId || document.querySelector('.screen.current')?.id || '';
    if (activeScreen === 'welcomeScreen' || isGuideDismissed()) {
        bar.classList.add('hidden');
        return;
    }

    const next = getNextAction(activeScreen);
    textEl.textContent = next.text;
    if (next.actionLabel && next.action) {
        actionBtn.textContent = next.actionLabel;
        actionBtn.dataset.guideAction = next.action;
        actionBtn.classList.remove('hidden');
    } else {
        actionBtn.classList.add('hidden');
        actionBtn.dataset.guideAction = '';
    }
    bar.classList.remove('hidden');
}

export function markFirstLoop(step) {
    const current = State.getFirstLoopStep();
    if (step > current && current < 99) {
        State.setFirstLoopStep(step);
    }
}

export function completeFirstLoop() {
    if (State.getFirstLoopStep() < 99) {
        State.setFirstLoopStep(99);
    }
}

export function formatLastSaved(timestamp) {
    if (!timestamp) return 'Not saved yet this session.';
    try {
        const date = new Date(timestamp);
        if (Number.isNaN(date.getTime())) return 'Unknown';
        return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
    } catch {
        return 'Unknown';
    }
}

export function buildExportPayload() {
    const raw = localStorage.getItem(Config.SAVE_KEY);
    let parsed = null;
    if (raw) {
        try { parsed = JSON.parse(raw); } catch { parsed = null; }
    }
    return {
        app: 'Understand-You',
        format: Config.EXPORT_FORMAT,
        exportedAt: new Date().toISOString(),
        saveKey: Config.SAVE_KEY,
        data: parsed
    };
}

export function downloadExport() {
    const payload = buildExportPayload();
    if (!payload.data) {
        return { ok: false, message: 'Nothing to export yet. Play a little first, then export.' };
    }
    const stamp = new Date().toISOString().slice(0, 10);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `understand-you-save-${stamp}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    return { ok: true, message: 'Save file downloaded. Keep it somewhere private.' };
}

export function parseImportPayload(text) {
    let parsed;
    try {
        parsed = JSON.parse(text);
    } catch {
        return { ok: false, message: 'That file is not valid JSON.' };
    }

    const data = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
    if (!data || typeof data !== 'object') {
        return { ok: false, message: 'That file does not look like an Understand-You save.' };
    }
    if (!data.userScores || typeof data.userScores !== 'object') {
        return { ok: false, message: 'Save is missing persona scores. Refusing to import.' };
    }
    return { ok: true, data };
}

export function applyImportedSave(data) {
    try {
        localStorage.setItem(Config.SAVE_KEY, JSON.stringify(data));
        return { ok: true };
    } catch (error) {
        return { ok: false, message: `Could not write save: ${error.message}` };
    }
}

export function elementDisplayName(key) {
    const nameKey = elementKeyToFullName[key];
    return nameKey ? getElementShortName(nameKey) : key;
}

console.log('labGuide.js loaded.');
