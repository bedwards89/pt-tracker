/**
 * Shared JSDoc type definitions for PT Tracker.
 * This file is documentation only — not imported at runtime.
 *
 * @typedef {'weight'|'band'|'bodyweight'|'time'} TrackingType
 * @typedef {'yellow'|'red'|'green'|'blue'|'black'|'silver'} BandColor
 * @typedef {'great'|'good'|'okay'|'rough'|'bad'} Mood
 *
 * @typedef {Object} Exercise
 * @property {string} id
 * @property {string} name
 * @property {TrackingType} trackingType
 * @property {string} [targetArea]
 * @property {string} [notes]
 * @property {boolean} archived
 * @property {string} createdAt
 *
 * @typedef {Object} Set
 * @property {number} reps
 * @property {number} [weight]
 * @property {BandColor} [bandColor]
 * @property {number} [durationSeconds]
 *
 * @typedef {Object} SessionEntry
 * @property {string} id
 * @property {string} exerciseId
 * @property {Set[]} sets
 * @property {string} [entryNotes]
 * @property {number} [painLevel]  0–10 pain during this specific exercise
 * @property {string} [painNote]   optional location/description of pain
 *
 * @typedef {Object} PostSessionReflection
 * @property {number} rpe
 * @property {number} painLevel
 * @property {string} [painLocation]
 * @property {Mood} mood
 * @property {string} [notes]
 *
 * @typedef {Object} Session
 * @property {string} id
 * @property {string} date
 * @property {SessionEntry[]} entries
 * @property {PostSessionReflection} [postSession]
 * @property {string} createdAt
 * @property {string} updatedAt
 *
 * @typedef {Object} AppData
 * @property {number} schemaVersion
 * @property {Exercise[]} exercises
 * @property {Session[]} sessions
 * @property {string} [lastExportAt]
 */
