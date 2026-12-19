import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { demoEvents } from '../data/demoData.js';

export function CalendarPanel() {
  return (
    <div className="calendar-wrap">
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="timeGridDay"
        initialDate="2026-12-19"
        headerToolbar={false}
        height={500}
        allDaySlot
        slotMinTime="08:00:00"
        slotMaxTime="19:00:00"
        slotDuration="01:00:00"
        nowIndicator
        events={demoEvents}
        editable={false}
        selectable={false}
        dayHeaderFormat={{ weekday: 'long', month: 'short', day: 'numeric' }}
        eventTimeFormat={{ hour: 'numeric', minute: '2-digit', meridiem: 'short' }}
      />
      <div className="calendar-caption">Sample data only — calendar editing and saved events arrive in a later phase.</div>
    </div>
  );
}
