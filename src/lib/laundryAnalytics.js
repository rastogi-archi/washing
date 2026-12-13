import { MACHINES, at } from "./laundryRules";
export function summarizeBookings(bookings, days, today, now = Date.now()) {
  const dates = Array.from({ length: days }, (_, i) =>
    new Date(Date.parse(today + "T00:00:00Z") - (days - i) * 86400000)
      .toISOString()
      .slice(0, 10),
  );
  const past = bookings.filter(
    (b) => dates.includes(b.date) && +at(b.date, b.endTime) <= now,
  );
  const reserved = past.filter((b) => b.status === "booked");
  const checked = reserved.filter((b) => b.checkedInAt);
  const byDay = dates.map((date) => ({
    date,
    count: reserved.filter((b) => b.date === date).length,
  }));
  const byHour = Array.from({ length: 15 }, (_, i) => {
    const hour = i + 7;
    return {
      hour: `${String(hour).padStart(2, "0")}:00`,
      count: reserved.filter((b) => Number(b.startTime.slice(0, 2)) === hour)
        .length,
    };
  });
  const byMachine = MACHINES.map((number) => {
    const list = reserved.filter((b) => b.machineNumber === number);
    const hours = list.reduce(
      (sum, b) =>
        sum + (at(b.date, b.endTime) - at(b.date, b.startTime)) / 3600000,
      0,
    );
    return {
      number,
      count: list.length,
      hours,
      utilization: Math.round((hours / (days * 15)) * 100),
    };
  });
  return {
    total: past.length,
    cancelled: past.length - reserved.length,
    reserved: reserved.length,
    checked: checked.length,
    byDay,
    byHour,
    byMachine,
  };
}
