import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

// Called by the public contact form right after an inquiry is created. The caller
// supplies only the record id; the calendar event is built from the stored inquiry
// so anonymous callers cannot write arbitrary events.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const body = await req.json().catch(() => ({}));
    const inquiryId = body?.inquiryId;
    if (!inquiryId || typeof inquiryId !== 'string') {
      return Response.json({ error: 'inquiryId is required' }, { status: 400 });
    }

    const inquiry = await base44.asServiceRole.entities.Inquiry.get(inquiryId).catch((e) =>
      e.status === 404 ? null : Promise.reject(e)
    );
    if (!inquiry) {
      return Response.json({ error: 'Inquiry not found' }, { status: 404 });
    }

    const accessToken = await base44.asServiceRole.connectors.getAccessToken('googlecalendar');

    const eventDate = inquiry.event_date
      ? new Date(inquiry.event_date)
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const event = {
      summary: `Inquiry: ${inquiry.name} - ${inquiry.category || 'General'}`,
      description: `New inquiry from ${inquiry.name}\n\nEmail: ${inquiry.email}\nPhone: ${
        inquiry.phone || 'Not provided'
      }\n\nMessage:\n${inquiry.message}`,
      start: {
        date: eventDate.toISOString().split('T')[0]
      },
      end: {
        date: eventDate.toISOString().split('T')[0]
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 24 * 60 },
          { method: 'popup', minutes: 30 }
        ]
      }
    };

    const response = await fetch(
      'https://www.googleapis.com/calendar/v3/calendars/primary/events',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(event),
        signal: AbortSignal.timeout(15000)
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Calendar API error: ${error}`);
    }

    const calendarEvent = await response.json();

    return Response.json({
      success: true,
      eventId: calendarEvent.id,
      eventLink: calendarEvent.htmlLink
    });
  } catch (error) {
    console.error('Calendar sync error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});