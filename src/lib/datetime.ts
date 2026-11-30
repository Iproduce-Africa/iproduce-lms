/**
 * Platform-agnostic date/time helpers for web and Expo.
 *
 * Stored formats:
 * - date: "YYYY-MM-DD"
 * - time: "HH:mm" (24-hour)
 *
 * On Expo, pair these with `@react-native-community/datetimepicker`
 * and convert using the same helpers.
 */

import { format, isValid, parse } from "date-fns";

export const DATE_VALUE_FORMAT = "yyyy-MM-dd";
export const TIME_VALUE_FORMAT = "HH:mm";

export function parseDateValue(value: string): Date | undefined {
  if (!value) return undefined;
  const parsed = parse(value, DATE_VALUE_FORMAT, new Date());
  return isValid(parsed) ? parsed : undefined;
}

export function parseTimeValue(value: string): { hours: number; minutes: number } | undefined {
  if (!value) return undefined;
  const parsed = parse(value, TIME_VALUE_FORMAT, new Date());
  if (!isValid(parsed)) return undefined;
  return { hours: parsed.getHours(), minutes: parsed.getMinutes() };
}

export function formatDateValue(date: Date): string {
  return format(date, DATE_VALUE_FORMAT);
}

export function formatTimeValue(hours: number, minutes: number): string {
  return format(new Date(2000, 0, 1, hours, minutes), TIME_VALUE_FORMAT);
}

export function formatDateLabel(value: string): string {
  const parsed = parseDateValue(value);
  if (!parsed) return "Select date";
  return format(parsed, "MMM d, yyyy");
}

export function formatTimeLabel(value: string): string {
  const parsed = parseTimeValue(value);
  if (!parsed) return "Select time";
  return format(
    new Date(2000, 0, 1, parsed.hours, parsed.minutes),
    "h:mm a",
  );
}

export function formatDateTimeLabel(dateValue: string, timeValue: string): string {
  const dateLabel = formatDateLabel(dateValue);
  const timeLabel = formatTimeLabel(timeValue);

  if (dateLabel === "Select date" && timeLabel === "Select time") {
    return "Select date and time";
  }
  if (dateLabel === "Select date") return timeLabel;
  if (timeLabel === "Select time") return dateLabel;
  return `${dateLabel} · ${timeLabel}`;
}

export function combineDateAndTime(dateValue: string, timeValue: string): Date | undefined {
  const date = parseDateValue(dateValue);
  const time = parseTimeValue(timeValue);
  if (!date || !time) return undefined;

  const combined = new Date(date);
  combined.setHours(time.hours, time.minutes, 0, 0);
  return combined;
}

export const minuteOptions = Array.from({ length: 12 }, (_, index) => index * 5);

export const hourOptions = Array.from({ length: 24 }, (_, index) => index);
