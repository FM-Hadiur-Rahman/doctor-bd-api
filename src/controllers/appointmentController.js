import Appointment from "../models/Appointment.js";
import DoctorProfile from "../models/DoctorProfile.js";
import DoctorAvailability from "../models/DoctorAvailability.js";

export const createAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, time, notes } = req.body;

    if (!doctorId || !date || !time) {
      res.status(400);
      throw new Error("Doctor, date and time are required");
    }

    const doctor = await DoctorProfile.findById(doctorId);

    if (!doctor || !doctor.isVerified) {
      res.status(404);
      throw new Error("Doctor not found or not verified");
    }

    const availability = await DoctorAvailability.findOne({
      doctor: doctorId,
      date,
    });

    if (!availability || availability.isBlocked) {
      res.status(400);
      throw new Error("Doctor is not available on this date");
    }

    const slot = availability.slots.find((item) => item.time === time);

    if (!slot || !slot.isActive) {
      res.status(400);
      throw new Error("This slot is not available");
    }

    if (slot.bookedCount >= slot.maxPatients) {
      res.status(400);
      throw new Error("This slot is fully booked");
    }

    const alreadyBookedByPatient = await Appointment.findOne({
      patient: req.user._id,
      doctor: doctorId,
      date,
      status: { $in: ["pending", "confirmed"] },
    });

    if (alreadyBookedByPatient) {
      res.status(400);
      throw new Error(
        "You already have an active appointment with this doctor on this date",
      );
    }

    const serialNumber =
      (await Appointment.countDocuments({
        doctor: doctorId,
        date,
      })) + 1;

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorId,
      date,
      time,
      notes,
      serialNumber,
    });

    slot.bookedCount += 1;
    await availability.save();

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyAppointments = async (req, res, next) => {
  try {
    let appointments = [];

    if (req.user.role === "doctor") {
      const doctorProfile = await DoctorProfile.findOne({ user: req.user._id });

      if (!doctorProfile) {
        res.status(404);
        throw new Error("Doctor profile not found");
      }

      appointments = await Appointment.find({ doctor: doctorProfile._id })
        .populate("patient", "name email phone")
        .populate({
          path: "doctor",
          populate: {
            path: "user",
            select: "name email phone",
          },
        })
        .sort({ date: 1, time: 1 });
    } else if (req.user.role === "admin") {
      appointments = await Appointment.find()
        .populate("patient", "name email phone")
        .populate({
          path: "doctor",
          populate: {
            path: "user",
            select: "name email phone",
          },
        })
        .sort({ createdAt: -1 });
    } else {
      appointments = await Appointment.find({ patient: req.user._id })
        .populate({
          path: "doctor",
          populate: {
            path: "user",
            select: "name email phone",
          },
        })
        .sort({ date: 1, time: 1 });
    }

    res.json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    next(error);
  }
};

export const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("patient", "name email phone")
      .populate({
        path: "doctor",
        populate: {
          path: "user",
          select: "name email phone",
        },
      });

    if (!appointment) {
      res.status(404);
      throw new Error("Appointment not found");
    }

    const isPatient =
      appointment.patient._id.toString() === req.user._id.toString();

    let isDoctor = false;

    if (req.user.role === "doctor") {
      const doctorProfile = await DoctorProfile.findOne({ user: req.user._id });
      isDoctor =
        doctorProfile &&
        appointment.doctor._id.toString() === doctorProfile._id.toString();
    }

    if (!isPatient && !isDoctor && req.user.role !== "admin") {
      res.status(403);
      throw new Error("Not allowed to view this appointment");
    }

    res.json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

export const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const allowedStatus = ["pending", "confirmed", "cancelled", "completed"];

    if (!allowedStatus.includes(status)) {
      res.status(400);
      throw new Error("Invalid appointment status");
    }

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      res.status(404);
      throw new Error("Appointment not found");
    }

    if (req.user.role === "doctor") {
      const doctorProfile = await DoctorProfile.findOne({ user: req.user._id });

      if (
        !doctorProfile ||
        appointment.doctor.toString() !== doctorProfile._id.toString()
      ) {
        res.status(403);
        throw new Error("You are not allowed to update this appointment");
      }
    }

    appointment.status = status;

    const updatedAppointment = await appointment.save();

    res.json({
      success: true,
      message: "Appointment status updated successfully",
      data: updatedAppointment,
    });
  } catch (error) {
    next(error);
  }
};

export const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      res.status(404);
      throw new Error("Appointment not found");
    }

    const isPatient =
      appointment.patient.toString() === req.user._id.toString();

    let isDoctor = false;

    if (req.user.role === "doctor") {
      const doctorProfile = await DoctorProfile.findOne({ user: req.user._id });
      isDoctor =
        doctorProfile &&
        appointment.doctor.toString() === doctorProfile._id.toString();
    }

    if (!isPatient && !isDoctor && req.user.role !== "admin") {
      res.status(403);
      throw new Error("Not allowed to cancel this appointment");
    }

    if (appointment.status === "completed") {
      res.status(400);
      throw new Error("Completed appointment cannot be cancelled");
    }

    if (appointment.status !== "cancelled") {
      const availability = await DoctorAvailability.findOne({
        doctor: appointment.doctor,
        date: appointment.date,
      });

      if (availability) {
        const slot = availability.slots.find(
          (item) => item.time === appointment.time,
        );

        if (slot && slot.bookedCount > 0) {
          slot.bookedCount -= 1;
          await availability.save();
        }
      }
    }

    appointment.status = "cancelled";
    await appointment.save();

    res.json({
      success: true,
      message: "Appointment cancelled successfully",
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};
