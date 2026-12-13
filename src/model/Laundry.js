import mongoose from "mongoose";
const { Schema } = mongoose;
const model = (name, schema) =>
  mongoose.models[name] || mongoose.model(name, schema);
export const Student = model(
  "Student",
  new Schema(
    {
      name: String,
      avatar: { type: String, default: "" },
      email: { type: String, unique: true, required: true },
      passwordHash: String,
      role: { type: String, default: "student" },
    },
    { timestamps: true },
  ),
);
// One document per machine/day: atomic reservation updates prevent races.
const reservation = new Schema({
  studentId: Schema.Types.ObjectId,
  date: String,
  startTime: String,
  endTime: String,
  status: { type: String, default: "booked" },
  checkedInAt: { type: Date, default: null },
  reminded: { type: Boolean, default: false },
  completedAlert: { type: Boolean, default: false },
});
const day = new Schema({
  machineNumber: String,
  date: String,
  maintenance: { type: Boolean, default: false },
  bookings: [reservation],
});
day.index({ machineNumber: 1, date: 1 }, { unique: true });
export const MachineDay = model("MachineDay", day);
export const Machine = model(
  "Machine",
  new Schema({
    number: { type: String, unique: true },
    checkInToken: { type: String, select: false },
    maintenance: { type: Boolean, default: false },
  }),
);
export const Notice = model(
  "Notice",
  new Schema(
    {
      studentId: Schema.Types.ObjectId,
      message: String,
      read: { type: Boolean, default: false },
    },
    { timestamps: true },
  ),
);
export const Wait = model(
  "Wait",
  new Schema(
    {
      studentId: Schema.Types.ObjectId,
      machineNumber: String,
      date: String,
      startTime: String,
      endTime: String,
      status: { type: String, default: "waiting" },
    },
    { timestamps: true },
  ),
);
export const Complaint = model(
  "Complaint",
  new Schema(
    {
      studentId: Schema.Types.ObjectId,
      machineNumber: String,
      message: String,
      status: { type: String, default: "open" },
    },
    { timestamps: true },
  ),
);
export const Session = model(
  "LaundrySession",
  new Schema({
    studentId: Schema.Types.ObjectId,
    tokenHash: { type: String, unique: true },
    expiresAt: { type: Date, index: { expires: 0 } },
  }),
);
// Transactions serialize changes per student and per machine, including maintenance.
export const Lock = model(
  "LaundryLock",
  new Schema({ _id: String, version: { type: Number, default: 0 } }),
);
