import Appointment from "../models/Appointment.js";
import DoctorProfile from "../models/DoctorProfile.js";
import DoctorReferral from "../models/DoctorReferral.js";

const getUserId = (user) => user?._id || user?.id;

export const createDoctorReferral = async (req, res, next) => {
  try {
    const { appointmentId, toDoctorId, reason, note } = req.body;
    const userId = getUserId(req.user);

    if (req.user.role !== "doctor") {
      res.status(403);
      throw new Error("Only doctors can create doctor referrals");
    }

    const fromDoctor = await DoctorProfile.findOne({ user: userId });

    if (!fromDoctor) {
      res.status(404);
      throw new Error("Doctor profile not found");
    }

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      res.status(404);
      throw new Error("Appointment not found");
    }

    if (appointment.doctor.toString() !== fromDoctor._id.toString()) {
      res.status(403);
      throw new Error("You can only refer your own appointment patient");
    }

    const toDoctor = await DoctorProfile.findById(toDoctorId);

    if (!toDoctor) {
      res.status(404);
      throw new Error("Target doctor not found");
    }

    const referral = await DoctorReferral.create({
      appointment: appointment._id,
      patient: appointment.patient,
      fromDoctor: fromDoctor._id,
      toDoctor: toDoctor._id,
      reason,
      note: note || "",
    });

    res.status(201).json({
      success: true,
      message: "Doctor referral created successfully",
      data: referral,
    });
  } catch (error) {
    next(error);
  }
};

export const getSentDoctorReferrals = async (req, res, next) => {
  try {
    const doctor = await DoctorProfile.findOne({ user: getUserId(req.user) });

    if (!doctor) {
      res.status(404);
      throw new Error("Doctor profile not found");
    }

    const referrals = await DoctorReferral.find({ fromDoctor: doctor._id })
      .populate("patient", "name email phone")
      .populate({
        path: "toDoctor",
        populate: {
          path: "user",
          select: "name email phone",
        },
      })
      .populate("appointment")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: referrals.length,
      data: referrals,
    });
  } catch (error) {
    next(error);
  }
};

export const getReceivedDoctorReferrals = async (req, res, next) => {
  try {
    const doctor = await DoctorProfile.findOne({ user: getUserId(req.user) });

    if (!doctor) {
      res.status(404);
      throw new Error("Doctor profile not found");
    }

    const referrals = await DoctorReferral.find({ toDoctor: doctor._id })
      .populate("patient", "name email phone")
      .populate({
        path: "fromDoctor",
        populate: {
          path: "user",
          select: "name email phone",
        },
      })
      .populate("appointment")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: referrals.length,
      data: referrals,
    });
  } catch (error) {
    next(error);
  }
};

export const updateDoctorReferralStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!["accepted", "completed", "cancelled"].includes(status)) {
      res.status(400);
      throw new Error("Invalid referral status");
    }

    const doctor = await DoctorProfile.findOne({ user: getUserId(req.user) });

    const referral = await DoctorReferral.findById(req.params.id);

    if (!referral) {
      res.status(404);
      throw new Error("Referral not found");
    }

    if (
      req.user.role !== "admin" &&
      referral.toDoctor.toString() !== doctor?._id.toString()
    ) {
      res.status(403);
      throw new Error("Only referred doctor can update this referral");
    }

    referral.status = status;
    await referral.save();

    res.json({
      success: true,
      message: "Doctor referral updated successfully",
      data: referral,
    });
  } catch (error) {
    next(error);
  }
};
