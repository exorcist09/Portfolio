import { siteContent } from "@/data/content";

function parseCalUrl(url?: string): { username: string; slug: string } {
  try {
    if (url) {
      const parts = new URL(url).pathname.split("/").filter(Boolean);
      if (parts.length >= 2) {
        return { username: parts[0], slug: parts[1] };
      }
    }
  } catch {
    // Fall back to default link values
  }
  return { username: "adarsh-verma", slug: "intro" };
}

const defaultCalLink = parseCalUrl(siteContent.calUrl);

export const CAL_USERNAME =
  process.env.CAL_USERNAME?.trim() || defaultCalLink.username;

export const CAL_EVENT_TYPE_SLUG =
  process.env.CAL_EVENT_TYPE_SLUG?.trim() || defaultCalLink.slug;

const parsedEventTypeId = parseInt(process.env.CAL_EVENT_TYPE_ID || "", 10);
export const CAL_EVENT_TYPE_ID =
  Number.isFinite(parsedEventTypeId) && parsedEventTypeId > 0
    ? parsedEventTypeId
    : null;

export function getCalApiKey(overrideKey?: string): string {
  return (
    overrideKey?.trim() ||
    process.env.CAL_API_KEY?.trim() ||
    process.env.NEXT_PUBLIC_CAL_API_KEY?.trim() ||
    ""
  );
}

export interface CalSlotItem {
  start: string; // ISO string, e.g. "2026-11-17T20:00:00.000+05:30"
  formatted: string; // e.g. "08:00 PM"
}

export interface CalSlotsMap {
  [dateString: string]: CalSlotItem[];
}

/**
 * Format ISO string to 12-hour AM/PM in IST
 */
export function formatSlotToTime(isoStr: string): string {
  try {
    const d = new Date(isoStr);
    return d.toLocaleTimeString("en-US", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return isoStr;
  }
}

/**
 * Fetch real availability slots from Cal.com API v2
 * Supports either numeric CAL_EVENT_TYPE_ID or CAL_USERNAME + CAL_EVENT_TYPE_SLUG (from cal.com/adarsh-verma/intro)
 */
export async function fetchCalSlots(
  startStr: string, // "YYYY-MM-DD"
  endStr: string, // "YYYY-MM-DD"
  overrideKey?: string
): Promise<CalSlotsMap> {
  const apiKey = getCalApiKey(overrideKey);
  if (!apiKey) {
    console.warn("Missing CAL_API_KEY, returning empty slots map");
    return {};
  }

  // Clamp start date so we never request slots starting in the past
  const todayYmd = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });
  const effectiveStart = startStr < todayYmd ? todayYmd : startStr;
  const effectiveEnd = endStr < effectiveStart ? effectiveStart : endStr;

  try {
    const params = new URLSearchParams({
      start: effectiveStart,
      end: effectiveEnd,
      timeZone: "Asia/Kolkata",
    });

    if (CAL_EVENT_TYPE_ID) {
      params.set("eventTypeId", String(CAL_EVENT_TYPE_ID));
    } else {
      params.set("eventTypeSlug", CAL_EVENT_TYPE_SLUG);
      params.set("username", CAL_USERNAME);
    }

    const url = `https://api.cal.com/v2/slots?${params.toString()}`;

    const res = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "cal-api-version": "2024-09-04",
        "Content-Type": "application/json",
      },
      next: { revalidate: 30 },
    });

    if (!res.ok) {
      console.warn(`[Cal.com Slots] HTTP ${res.status}:`, await res.text());
      return {};
    }

    const data = await res.json();
    const rawMap = data?.data?.slots || data?.data || {};
    const slotsMap: CalSlotsMap = {};

    for (const [dateKey, slotList] of Object.entries(rawMap)) {
      if (Array.isArray(slotList)) {
        slotsMap[dateKey] = slotList
          .map((s: any) => {
            const start = typeof s === "string" ? s : s?.start || s?.time;
            if (!start) return null;
            return {
              start,
              formatted: formatSlotToTime(start),
            };
          })
          .filter((item): item is CalSlotItem => item !== null);
      }
    }

    return slotsMap;
  } catch (err: any) {
    console.error("[Cal.com Slots Fetch Error]:", err);
    return {};
  }
}

export interface CreateBookingParams {
  start: string; // ISO 8601 string in UTC or offset
  name: string;
  email: string;
  brief?: string;
  overrideKey?: string;
}

export interface CalBookingResult {
  success: boolean;
  booking?: any;
  meetUrl?: string;
  error?: string;
}

/**
 * Create a booking directly via Cal.com API v2
 */
export async function createCalBooking(
  params: CreateBookingParams
): Promise<CalBookingResult> {
  const apiKey = getCalApiKey(params.overrideKey);

  if (!apiKey) {
    return {
      success: false,
      error:
        "Cal.com API key is not configured. Add CAL_API_KEY to .env to enable real-time booking.",
    };
  }

  try {
    const payload: Record<string, unknown> = {
      ...(CAL_EVENT_TYPE_ID
        ? { eventTypeId: CAL_EVENT_TYPE_ID }
        : {
            eventTypeSlug: CAL_EVENT_TYPE_SLUG,
            username: CAL_USERNAME,
          }),
      start: params.start,
      attendee: {
        name: params.name,
        email: params.email,
        timeZone: "Asia/Kolkata",
      },
      metadata: {
        brief: params.brief || "Introductory exploration",
        source: "portfolio-website-ui",
      },
    };

    const res = await fetch("https://api.cal.com/v2/bookings", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "cal-api-version": "2024-08-13",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok || (data.status && data.status !== "success")) {
      const errorMsg =
        data?.message ||
        data?.error?.message ||
        data?.error?.details?.message ||
        `Cal.com booking returned HTTP ${res.status}`;

      return {
        success: false,
        error: errorMsg,
      };
    }

    const booking = data.data || data;
    const meetUrl =
      booking.meetingUrl ||
      booking.location ||
      (booking.uid
        ? `https://app.cal.com/video/${booking.uid}`
        : "https://meet.google.com/new");

    return {
      success: true,
      booking,
      meetUrl,
    };
  } catch (err: any) {
    console.error("[Cal.com Create Booking Error]:", err);
    return {
      success: false,
      error: err?.message || "Failed to reach Cal.com API",
    };
  }
}
