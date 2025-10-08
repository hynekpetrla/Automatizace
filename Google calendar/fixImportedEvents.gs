// *******************
// Script to fix timezone offsets in already imported calendar events
// This script will adjust events that have incorrect time offsets
// *******************

// Calendar ID of the imported calendar that needs fixing
const CALENDAR_TO_FIX = "a1k0at98btbujn82tbe6dbp5ace23f1d@import.calendar.google.com";

// How many days to look back and forward
const DAYS_BACK = 0;
const DAYS_FORWARD = 30;

// Time offset to apply (in hours)
// Positive number = shift events forward in time
// Negative number = shift events backward in time
// Example: -2 to shift events 2 hours backward, +2 to shift 2 hours forward
const TIME_OFFSET_HOURS = -2;

// Dry run mode - if true, will only log changes without making them
const DRY_RUN = true;

function fixImportedCalendarEvents() {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - DAYS_BACK);
  startDate.setHours(0, 0, 0, 0);

  const endDate = new Date();
  endDate.setDate(endDate.getDate() + DAYS_FORWARD);
  endDate.setHours(23, 59, 59, 999);

  const calendar = CalendarApp.getCalendarById(CALENDAR_TO_FIX);
  if (!calendar) {
    Logger.log("ERROR: Calendar not found: " + CALENDAR_TO_FIX);
    return;
  }

  const events = calendar.getEvents(startDate, endDate);
  Logger.log("Found " + events.length + " events to check");

  const offsetToApply = TIME_OFFSET_HOURS;

  if (offsetToApply === 0) {
    Logger.log("ERROR: TIME_OFFSET_HOURS is 0. Please set it manually.");
    Logger.log("Use analyzeTimeOffsets() to see current event times and determine the correct offset.");
    return;
  }

  Logger.log("Applying time offset: " + offsetToApply + " hours");
  if (DRY_RUN) {
    Logger.log("DRY RUN MODE - No changes will be made");
  }

  let fixedCount = 0;
  let skippedCount = 0;

  for (let i = 0; i < events.length; i++) {
    const event = events[i];

    // Skip all-day events
    if (event.isAllDayEvent()) {
      skippedCount++;
      continue;
    }

    const oldStart = event.getStartTime();
    const oldEnd = event.getEndTime();

    // Calculate new times
    const newStart = new Date(oldStart.getTime() - (offsetToApply * 60 * 60 * 1000));
    const newEnd = new Date(oldEnd.getTime() - (offsetToApply * 60 * 60 * 1000));

    Logger.log("---");
    Logger.log("Event: " + event.getTitle());
    Logger.log("Old time: " + formatDateTime(oldStart) + " - " + formatDateTime(oldEnd));
    Logger.log("New time: " + formatDateTime(newStart) + " - " + formatDateTime(newEnd));

    if (!DRY_RUN) {
      try {
        event.setTime(newStart, newEnd);
        fixedCount++;
        Logger.log("✓ Fixed");
      } catch (e) {
        Logger.log("✗ Error fixing event: " + e);
      }
    } else {
      fixedCount++;
    }
  }

  Logger.log("---");
  Logger.log("SUMMARY:");
  Logger.log("Total events checked: " + events.length);
  Logger.log("Events " + (DRY_RUN ? "to be fixed" : "fixed") + ": " + fixedCount);
  Logger.log("Events skipped: " + skippedCount);

  if (DRY_RUN) {
    Logger.log("");
    Logger.log("This was a DRY RUN. Set DRY_RUN = false to actually apply changes.");
  }
}

function formatDateTime(date) {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return day + "." + month + "." + year + " " + hours + ":" + minutes;
}

// Helper function to analyze events and find patterns
function analyzeTimeOffsets() {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - DAYS_BACK);

  const endDate = new Date();
  endDate.setDate(endDate.getDate() + DAYS_FORWARD);

  const calendar = CalendarApp.getCalendarById(CALENDAR_TO_FIX);
  const events = calendar.getEvents(startDate, endDate);

  Logger.log("Analyzing " + events.length + " events for patterns:");
  Logger.log("---");

  const hourCounts = {};

  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    if (event.isAllDayEvent()) continue;

    const hour = event.getStartTime().getHours();
    hourCounts[hour] = (hourCounts[hour] || 0) + 1;

    Logger.log(event.getTitle() + ": " + formatDateTime(event.getStartTime()));
  }

  Logger.log("---");
  Logger.log("Events by start hour:");
  for (let hour in hourCounts) {
    Logger.log("Hour " + hour + ": " + hourCounts[hour] + " events");
  }
}
