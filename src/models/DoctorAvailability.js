import mongoose from "mongoose";

const slotSchema = new mongoose.Schema(
  {
    time: {
      type: String,
      required: true, // "10:00"
    },
    maxPatients: {
      type: Number,
      default: 1,
    },
    bookedCount: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false },
);

const doctorAvailabilitySchema = new mongoose.Schema(
  {
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DoctorProfile",
      required: true,
    },

    date: {
      type: String,
      required: true, // "2026-05-10"
    },

    slots: {
      type: [slotSchema],
      default: [],
    },

    isBlocked: {
      type: Boolean,
      default: false,
    },

    blockReason: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

doctorAvailabilitySchema.index({ doctor: 1, date: 1 }, { unique: true });

const DoctorAvailability = mongoose.model(
  "DoctorAvailability",
  doctorAvailabilitySchema,
);

export default DoctorAvailability;
