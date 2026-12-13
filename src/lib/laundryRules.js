export const MACHINES = ["1", "2", "3"];
export const today = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
export const at = (date, time) => new Date(`${date}T${time}:00+05:30`);
export const overlap = (a, b) =>
  a.startTime < b.endTime && a.endTime > b.startTime;
export function validSlot(b) {
  return (
    MACHINES.includes(b.machineNumber) &&
    /^\d{4}-\d{2}-\d{2}$/.test(b.date) &&
    ["startTime", "endTime"].every((k) =>
      /^(?:[01]\d|2[0-3]):(?:00|30)$/.test(b[k]),
    ) &&
    Number.isFinite(+at(b.date, b.startTime)) &&
    at(b.date, b.startTime) > new Date() &&
    at(b.date, b.startTime) < new Date(Date.now() + 14 * 86400000) &&
    +at(b.date, b.endTime) - +at(b.date, b.startTime) === 3600000 &&
    b.startTime >= "07:00" &&
    b.endTime <= "22:00"
  );
}
export const slots = Array.from({ length: 29 }, (_, i) => {
  const f = (n) =>
    `${String(Math.floor(n / 2)).padStart(2, "0")}:${n % 2 ? "30" : "00"}`;
  return { startTime: f(i + 14), endTime: f(i + 16) };
});
