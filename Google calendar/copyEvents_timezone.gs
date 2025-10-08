
// *******************
// This setup will allow you to synchronize personal events from one calendar (the "secondary calendar")
// to another calendar, e.g. work (the "primary calendar"), but obfuscate the details. Then your coworkers
// know when you're busy but don't get to see the personal details.
//
// Follow these steps:
// 1. Go to https://script.google.com/home and click [+ New project]
// 2. Make sure the two calendars you want to sync can be edited by the Google account you're currently under
//    (or switch accounts)
// 3. Click the title and give it a name like "Calendar sync"
// 4. Copy this code and paste it in to the editor
// 5. Update the values below 👇
// 6. Click [+] next to [Services], and choose [Google Calendar API], then [Add]
//    Example: https://i.imgur.com/xlrAj39.jpg
// 7. Click [Run] and make sure things sync up correctly. You could change DAYS_LOOKAHEAD to
//    a smaller number if you want to dry run with a smaller set of events.
//    You will be prompted to [Review permissions], do so and authorize the app to access your
//    Google account.
//    You'll have to go through an awkward warning about "Google hasn't verified the app"
//    https://i.imgur.com/EH5OBqR.jpg
//    Then choose [Allow]: https://i.imgur.com/jyz6XEx.jpg
// 8. Once behavior looks good, set the other customization values to what you want.
// 9. Save, and then click on [Triggers] (looks like an alarm clock): https://i.imgur.com/jEa4HA0.jpg
// 10. Click [+ Add Trigger], choose "exec", "Minutes timer", and an interval you want.
//     Example: https://i.imgur.com/TMXoAIA.jpg
// 11. [Save] and watch for your calendar to sync!



// *************
// You must fill in these
// *************

// Your calendar ID comes from [Settings] > [Calendar settings]: https://i.imgur.com/sY87aoI.jpg
// secondary calendar is your "personal" calendar or one you'll copy events from
const SECONDARY_CALENDAR_ID = "a1k0at98btbujn82tbe6dbp5ace23f1d@import.calendar.google.com";
// primary calendar is your "work" calendar where secondary events will be copied over as "Busy" slots
//const PRIMARY_CALENDAR_ID = "c_55ca1d066c5584f9ad21ab487c347ab77ec7f56847e01790e4de7197b57121fb@group.calendar.google.com";
const PRIMARY_CALENDAR_ID = "hynek.petrla@blogic.cz";

// *******************
// These you can customize if you want
// *******************

// How many days ahead do you want to block off time in your primary calendar
const DAYS_LOOKAHEAD = 1;
// What title do your secondary events have in your primary calendar
const BUSY_EVENT_TITLE = "Meeting Blocker (robot)";
// Override your usual primary calendar event color for copied Busy events. 
// From https://developers.google.com/apps-script/reference/calendar/event-color.html
// If you don't want to override, comment out the place this constant is used.
const BUSY_EVENT_COLOR_ID = CalendarApp.EventColor.GRAY;

// ignore secondary events. If true, then set IGNORE_SECONDARY_EVENTS_BEFORE and ...AFTER
const IGNORE_SECONDARY_EVENTS = false;
// ignore secondary events that end before this time (in 24 hr time)
const IGNORE_SECONDARY_EVENTS_BEFORE = 7
// ignore secondary events that start after this time (in 24 hr time)
const IGNORE_SECONDARY_EVENTS_AFTER = 18
// ignore secondary events over weekends
const IGNORE_SECONDARY_EVENTS_ON_WEEKENDS = true

// Skip event with same start and end date
const SKIP_EVENT_SAME_DATE = true;

// Fix timezone offset for imported events
// Auto-detects incorrect times by fetching original ICS and comparing
const FIX_TIME_ZONE = true;
// URL of the original ICS file to compare times
const ICS_SOURCE_URL = "https://outlook.office365.com/owa/calendar/4aecb1ef5407445da9e8e9ac962edd3d@sabservis.cz/244258c6597e40919b7a942ba1dd293e5275054436900918335/S-1-8-2229289799-1992879382-4258606025-3775962314/reachcalendar.ics";

function empty() {

}
// *******************
// Below here is code you can look through and tweak if you want, but most of the customization
// should be above.
// *******************

// source: https://gist.github.com/ttrahan/a88febc0538315b05346f4e3b35997f2
// blog: https://chromatichq.com/blog/syncing-your-personal-work-calendars
// original:
// https://medium.com/@willroman/auto-block-time-on-your-work-google-calendar-for-your-personal-events-2a752ae91dab
function exec2() {
  const today = new Date();
  const enddate = new Date();
  enddate.setDate(today.getDate() + DAYS_LOOKAHEAD); // how many days in advance to monitor and block off time

  const secondaryCal = CalendarApp.getCalendarById(SECONDARY_CALENDAR_ID);
  const secondaryEvents = secondaryCal.getEvents(today, enddate);

  const primaryCal = CalendarApp.getCalendarById(PRIMARY_CALENDAR_ID);
  const primaryEvents = primaryCal.getEvents(today, enddate); // all primary calendar events

  const primaryEventTitle = BUSY_EVENT_TITLE;

  let evi, existingEvent;
  const primaryEventsFiltered = []; // primary events that were previously created from secondary
  const primaryEventsUpdated = []; // primary events that were updated from secondary calendar
  const primaryEventsCreated = []; // primary events that were created from secondary calendar
  const primaryEventsDeleted = []; // primary events previously created that have been deleted from secondary

  Logger.log("Number of primaryEvents: " + primaryEvents.length);
  Logger.log("Number of secondaryEvents: " + secondaryEvents.length);

  // Parse original ICS to get correct times and timezone info
  let icsEventsMap = {};
  if (FIX_TIME_ZONE && ICS_SOURCE_URL) {
    icsEventsMap = parseICSFile(ICS_SOURCE_URL);
    Logger.log("Parsed " + Object.keys(icsEventsMap).length + " events from ICS source");
  }


  // create filtered list of existing primary calendar events that were previously created from the secondary calendar
  for (let pev in primaryEvents) {
    const pEvent = primaryEvents[pev];
    primaryEventsFiltered.push(pEvent); // Filter all events
    //if (pEvent.getTitle() === primaryEventTitle) { primaryEventsFiltered.push(pEvent); }
  }

  // process all events in secondary calendar
  for (let sev in secondaryEvents) {
    let canSkip = false;
    evi = secondaryEvents[sev];

    var startTime = new Date(evi.getStartTime());
    var endTime = new Date(evi.getEndTime());

    // Check if this event needs time correction
    if (FIX_TIME_ZONE && icsEventsMap) {
      const eventKey = generateEventKey(evi.getTitle(), evi.getStartTime());
      const icsEvent = icsEventsMap[eventKey];

      if (icsEvent) {
        // Check if imported time matches original ICS time
        const importedTime = evi.getStartTime();
        const correctTime = icsEvent.correctStartTime;
        const timeDiff = (importedTime - correctTime) / (1000 * 60 * 60); // in hours

        if (Math.abs(timeDiff) > 0.1) { // If difference > 6 minutes
          Logger.log("Event: " + evi.getTitle());
          Logger.log("  Imported time: " + importedTime + " (TZID: " + icsEvent.tzid + ")");
          Logger.log("  Correct time: " + correctTime);
          Logger.log("  Correction: " + timeDiff + " hours");

          // Apply correction
          startTime = new Date(correctTime);
          endTime = new Date(endTime.getTime() - (timeDiff * 60 * 60 * 1000));
        }
      }
    }


    // if the secondary event has already been blocked in the primary calendar, update it
    for (existingEvent in primaryEventsFiltered) {
      const pEvent = primaryEventsFiltered[existingEvent];
      // console.log("new time:" + pEvent.getStartTime().getTime() + " old:" + evi.getStartTime());
      // const isSameStart = pEvent.getStartTime().getTime() === evi.getStartTime().getTime();
      // const isSameEnd = pEvent.getEndTime().getTime() === evi.getEndTime().getTime();

      const isSameStart = pEvent.getStartTime().getTime() === startTime.getTime();
      const isSameEnd = pEvent.getEndTime().getTime() === endTime.getTime();
      if (isSameStart && isSameEnd) {
        console.log("new:" + evi.getTitle() + " old:" + pEvent.getTitle());

        if (evi.getTitle() === pEvent.getTitle() || pEvent.getTitle() === primaryEventTitle) {
          canSkip = true;
        }

        if (SKIP_EVENT_SAME_DATE) {
          Logger.log("Warning - event was not created, becouse same event exists with same date: " + evi.getTitle());
          canSkip = true;
        }

        // There's probably no carry updates as long as the only thing you're syncing is "Busy". If you wanted to
        // copy over more info, this would be the place to re-copy updates

        // pEvent.setDescription(secondaryTitle + '\n\n' + secondaryDesc);
        // etc...

        primaryEventsUpdated.push(pEvent.getId());
      }
    }

    if (canSkip) continue;

    if (shouldIgnore(evi)) {
      continue;
    }

    // if the secondary event does not exist in the primary calendar, create it
    // we use the Calendar API (instead of the CalendarApp given to us) because it allows us to specify not using
    // default reminders, so we aren't notified about meaningless "Busy" events.
    const event = {
      summary: primaryEventTitle,
      start: {
        dateTime: startTime.toISOString(),
      },
      end: {
        dateTime: endTime.toISOString(),
      },
      colorId: BUSY_EVENT_COLOR_ID,
      reminders: {
        useDefault: false,
      },
    };
    // console.log(event);
    const newEvent = Calendar.Events.insert(event, PRIMARY_CALENDAR_ID);
    primaryEventsCreated.push(newEvent.id);
    Logger.log("PRIMARY EVENT CREATED", newEvent);
  }

  // if a primary event previously created no longer exists in the secondary calendar, delete it
  for (pev in primaryEventsFiltered) {
    const pevIsUpdatedIndex = primaryEventsUpdated.indexOf(primaryEventsFiltered[pev].getId());
    if (pevIsUpdatedIndex === -1 && primaryEventsFiltered[pev].getTitle() === BUSY_EVENT_TITLE) {
      const pevIdToDelete = primaryEventsFiltered[pev].getId();
      Logger.log(pevIdToDelete + " deleted");
      primaryEventsDeleted.push(pevIdToDelete);
      primaryEventsFiltered[pev].deleteEvent();
      // primaryEventsFiltered[pev].setTitle("Deleted" + primaryEventsFiltered[pev].getTitle()); //.deleteEvent();
    }
  }

  Logger.log("Primary events previously created: " + primaryEventsFiltered.length);
  Logger.log("Primary events no change: " + primaryEventsUpdated.length);
  Logger.log("Primary events deleted: " + primaryEventsDeleted.length);
  Logger.log("Primary events created: " + primaryEventsCreated.length);

}

// You can update the conditions where you do not copy secondary events over as "Busy"
function shouldIgnore(event) {
  // Do nothing if the event is an all-day or multi-day event. This script only syncs hour-based events
  if (event.isAllDayEvent()) {
    return true;
  }

  // skip events that end by 9 AM
  if (IGNORE_SECONDARY_EVENTS && event.getEndTime().getHours() <= IGNORE_SECONDARY_EVENTS_BEFORE) {
    return true;
  }

  // skip events that start after 5pm
  if (IGNORE_SECONDARY_EVENTS && event.getStartTime().getHours() >= IGNORE_SECONDARY_EVENTS_AFTER) {
    return true;
  }

  if (IGNORE_SECONDARY_EVENTS_ON_WEEKENDS) {
    const date = event.getStartTime();
    const dayNum = date.getDay();
    if (dayNum === 0 || dayNum === 6) {
      return true;
    }
  }

  if (event.getTitle() == "Out of Office (Not Copy)") {
    return true;
  }

  return false;
}

// Parse ICS file and extract events with correct times
function parseICSFile(url) {
  try {
    const response = UrlFetchApp.fetch(url);
    const icsContent = response.getContentText();

    const eventsMap = {};
    const lines = icsContent.split('\n');

    let inEvent = false;
    let currentEvent = {};
    let tzDefinitions = parseTZDefinitions(icsContent);

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      if (line === 'BEGIN:VEVENT') {
        inEvent = true;
        currentEvent = {};
      } else if (line === 'END:VEVENT' && inEvent) {
        if (currentEvent.summary && currentEvent.dtstart) {
          const key = generateEventKey(currentEvent.summary, currentEvent.approxTime);
          eventsMap[key] = currentEvent;
        }
        inEvent = false;
      } else if (inEvent) {
        if (line.startsWith('SUMMARY:')) {
          currentEvent.summary = line.substring(8).replace(/\\,/g, ',').replace(/\\;/g, ';');
        } else if (line.includes('DTSTART')) {
          const tzidMatch = line.match(/TZID=([^:]+):/);
          const tzid = tzidMatch ? tzidMatch[1] : null;
          const dateStr = line.split(':')[1];

          currentEvent.dtstart = dateStr;
          currentEvent.tzid = tzid;
          currentEvent.correctStartTime = parseICSDateTime(dateStr, tzid, tzDefinitions);
          currentEvent.approxTime = currentEvent.correctStartTime;
        }
      }
    }

    return eventsMap;
  } catch (e) {
    Logger.log("Error parsing ICS: " + e);
    return {};
  }
}

// Parse timezone definitions from ICS
function parseTZDefinitions(icsContent) {
  const tzDefs = {
    'W. Europe Standard Time': { standard: '+01:00', daylight: '+02:00' },
    'Central Europe Standard Time': { standard: '+01:00', daylight: '+02:00' }
  };
  return tzDefs;
}

// Parse ICS datetime string with timezone
function parseICSDateTime(dateStr, tzid, tzDefinitions) {
  if (!dateStr) return null;

  // Parse YYYYMMDDTHHMMSS format
  const year = parseInt(dateStr.substring(0, 4));
  const month = parseInt(dateStr.substring(4, 6)) - 1;
  const day = parseInt(dateStr.substring(6, 8));
  const hour = parseInt(dateStr.substring(9, 11));
  const minute = parseInt(dateStr.substring(11, 13));
  const second = parseInt(dateStr.substring(13, 15)) || 0;

  // Create date in UTC, then adjust for timezone
  const date = new Date(Date.UTC(year, month, day, hour, minute, second));

  // Adjust for timezone - both W. Europe and Central Europe are UTC+1 in standard time
  // Assuming the ICS times are in local time (UTC+1 or UTC+2 depending on DST)
  // We need to convert to Prague time

  if (tzid === 'W. Europe Standard Time') {
    // W. Europe Standard Time might be interpreted as UTC+0 by Google
    // The correct interpretation should be UTC+1/+2
    // No adjustment needed - times are already correct in the ICS
  }

  // Return as Prague time
  return new Date(year, month, day, hour, minute, second);
}

// Generate unique key for event matching
function generateEventKey(title, approxTime) {
  const date = new Date(approxTime);
  const dateStr = date.getFullYear() +
                  String(date.getMonth() + 1).padStart(2, '0') +
                  String(date.getDate()).padStart(2, '0');
  return title + '_' + dateStr;
}