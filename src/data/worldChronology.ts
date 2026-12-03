import foundations from '../../docs/chronology/foundations.v1.json';

// The foundations JSON is the source of truth for calendar metadata.
// A shared time rate does not establish a common calendar epoch.
const tormenta = foundations.calendars.find(calendar => calendar.id === 'tormenta');
if (!tormenta || typeof tormenta.currentYear !== 'number' ||
    typeof tormenta.playerElapsedYears !== 'number') {
  throw new Error('Missing Tormenta chronology foundations');
}

export const TORMENTA_CHRONOLOGY = {
  currentYear: tormenta.currentYear,
  playerElapsedYears: tormenta.playerElapsedYears,
  playerArrivalYearApprox: tormenta.currentYear - tormenta.playerElapsedYears,
  epoch: tormenta.epoch,
  epochStatus: tormenta.epochStatus,
  arrivalStatus: tormenta.playerArrivalStatus,
  source: foundations.sources.timeline,
} as const;

export const WORLD_CALENDARS = foundations.calendars;

// Converts integer years using an explicitly supplied synchronized anchor.
// This is arithmetic, not an assertion that a proposed anchor is canonical.
export function convertCalendarYear(year: number, sourceAnchor: number, targetAnchor: number): number {
  if (![year, sourceAnchor, targetAnchor].every(Number.isSafeInteger)) {
    throw new RangeError('Calendar years and anchors must be safe integers');
  }
  const exact = BigInt(year) - BigInt(sourceAnchor) + BigInt(targetAnchor);
  const result = Number(exact);
  if (!Number.isSafeInteger(result)) throw new RangeError('Converted year is outside the safe integer range');
  return result;
}

export { default as WORLD_EVENT_SCALE } from '../../docs/chronology/event-scale.v1.json';
const civil = foundations.calendars.find(calendar => calendar.id === 'civil');
if (!civil || typeof civil.thirdTempleEndYear !== 'number') throw new Error('Missing civil calendar foundation');
export const THIRD_TEMPLE_END_CIVIL_YEAR = civil.thirdTempleEndYear;
