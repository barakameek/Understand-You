
// --- START OF FILE config.js ---


// --- START OF FILE config.js ---

// js/config.js - Constants and Configuration (Inner Cosmos Theme - 7 Elements + Enhancements v4.1 - Fixed)

console.log("config.js loading... (Acknowledging 7 Elements + Enhancements v4.1)");

// --- Core Settings ---
export const SAVE_KEY = 'innerCosmosSaveData_v2'; // Keep key so existing local saves still load
export const SAVE_SCHEMA_VERSION = 3; // Additive fields: contentIntensity, firstLoopStep, lastSavedAt
export const EXPORT_FORMAT = 'understand-you-save-v1';
export const APP_VERSION_LABEL = 'Enhanced v4.2 — First Session';
export const MAX_ATTUNEMENT = 100; // Max attunement level per element (Applies to all 7, including RF)
export const INITIAL_INSIGHT = 15; // Starting Insight
export const INITIAL_FOCUS_SLOTS = 6; // Starting focus slots
export const MAX_FOCUS_SLOTS = 12; // Maximum focus slots achievable (Increased slightly for 7 elements + complexity)
export const INITIAL_FREE_RESEARCH_COUNT = 3; // Number of free researches after questionnaire

// Higher-intensity / edge material is hidden unless the visitor opts in.
// Matched against concept name, descriptions, and keywords (case-insensitive).
export const EDGE_CONTENT_MARKERS = [
    'breath play', 'asphyxiation', 'hypoxia', 'high-risk',
    'cnc', 'consensual non-consent', 'rape fantasy',
    'knife play', 'blood play', 'needle play', 'needles',
    'edge play', 'tpe', 'total power exchange', '24/7',
    'age play', 'abduction', 'figging'
];

// --- Onboarding/Tutorial ---
export const ONBOARDING_ENABLED = true; // Contextual help tours only — first-run uses the session guide
export const MAX_ONBOARDING_PHASE = 3; // Per-screen help tour length (welcome / workshop / repository)

// --- Action Costs ---
export const BASE_RESEARCH_COST = 15; // Standard cost (applies to researching RoleFocus too)
export const GUIDED_REFLECTION_COST = 12; // Cost to trigger a guided reflection (Slightly increased)
export const SCENE_MEDITATION_BASE_COST = 8; // Base cost to meditate on a scene
export const EXPERIMENT_BASE_COST = 30; // Base cost to attempt an experiment
export const ART_EVOLVE_COST = 25; // Cost to unlock enhanced art (NOTE: art unlocking feature was removed, but constant kept for potential future use)
export const SCENE_SUGGESTION_COST = 12; // Cost to suggest a scene based on focus
export const CONTEMPLATION_COST = 5; // Cost for Tapestry Deep Dive contemplation
export const LORE_UNLOCK_COSTS = { // Applies to Concept Lore levels
    level1: 3,
    level2: 7,
    level3: 15,
};
// Note: Element Deep Dive Insight costs are defined directly in data.js -> elementDeepDive
export const INSIGHT_BOOST_AMOUNT = 40; // How much insight the boost gives
export const INSIGHT_BOOST_COOLDOWN = 5 * 60 * 1000; // 5 minutes in milliseconds (Slightly increased)

// --- Gameplay Modifiers ---
export const DISSONANCE_THRESHOLD = 6.5; // Score distance triggering Dissonance Reflection (Evaluate if RF inclusion warrants change - Seems okay for now)
export const SCORE_NUDGE_AMOUNT = 0.15; // How much scores shift during Dissonance/Dilemma Reflection nudge (Applies to all 7 scores if nudged)
export const SELL_INSIGHT_FACTOR = 0.4; // % of discovery value gained when selling
export const SYNERGY_INSIGHT_BONUS = 1.5; // Insight bonus for adding related concept
export const SYNERGY_DISCOVERY_CHANCE = 0.18; // Chance to auto-discover linked concept during research
export const REFLECTION_TRIGGER_THRESHOLD = 3; // Number of concepts added to trigger a standard reflection
export const REFLECTION_COOLDOWN = 2.5 * 60 * 1000; // 2.5 minutes cooldown for standard/rare reflections
export const CONTEMPLATION_COOLDOWN = 3 * 60 * 1000; // 3 minutes cooldown for Tapestry Deep Dive

// --- Concept Discovery Insight Values ---
// Based on rarity, unchanged by number of elements
export const CONCEPT_DISCOVERY_INSIGHT = {
    common: 2.0,
    uncommon: 4.0,
    rare: 8.0,
    default: 2.0
};

// --- UI Settings ---
export const TOAST_DURATION = 3000; // Default duration for toast messages
export const MILESTONE_ALERT_DURATION = 5000; // Duration for milestone popups
export const INSIGHT_LOG_MAX_ENTRIES = 15; // How many recent Insight changes to show

// --- Deprecated/Review Items ---
// Note: Art state was removed from save/load, but visualHandle still used for image names.
// Keep for consistency with placeholder image loading, assuming '.jpg' is the common extension.
export const UNLOCKED_ART_EXTENSION = '.jpg';

console.log("config.js loaded successfully. (v4.1 - Fixed)");
// --- END OF FILE config.js ---
