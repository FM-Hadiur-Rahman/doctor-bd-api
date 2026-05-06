import Appointment from "../models/Appointment.js";
import DoctorProfile from "../models/DoctorProfile.js";
import ClinicReferral from "../models/ClinicReferral.js";

const getUserId = (user) => user?._id || user?.id;

export const createClinicReferral = async (req, res, next) => {
  try {
    const {
      appointmentId,
      clinicName,
      department,
      address,
      lng,
      lat,
      reason,
      note,
    } = req.body;

    if (req.user.role !== "doctor") {
      res.status(403);
      throw new Error("Only doctors can create clinic referrals");
    }

    const doctor = await DoctorProfile.findOne({ user: getUserId(req.user) });

    if (!doctor) {
      res.status(404);
      throw new Error("Doctor profile not found");
    }

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      res.status(404);
      throw new Error("Appointment not found");
    }

    if (appointment.doctor.toString() !== doctor._id.toString()) {
      res.status(403);
      throw new Error("You can only refer your own appointment patient");
    }

    const referral = await ClinicReferral.create({
      appointment: appointment._id,
      patient: appointment.patient,
      doctor: doctor._id,
      clinicName,
      department,
      address,
      reason,
      note: note || "",
      location: {
        type: "Point",
        coordinates: [Number(lng) || 90.4125, Number(lat) || 23.8103],
      },
    });

    res.status(201).json({
      success: true,
      message: "Clinic referral created successfully",
      data: referral,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyClinicReferrals = async (req, res, next) => {
  try {
    const doctor = await DoctorProfile.findOne({ user: getUserId(req.user) });

    if (!doctor) {
      res.status(404);
      throw new Error("Doctor profile not found");
    }

    const referrals = await ClinicReferral.find({ doctor: doctor._id })
      .populate("patient", "name email phone")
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

export const getPatientClinicReferrals = async (req, res, next) => {
  try {
    const referrals = await ClinicReferral.find({
      patient: getUserId(req.user),
    })
      .populate({
        path: "doctor",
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
