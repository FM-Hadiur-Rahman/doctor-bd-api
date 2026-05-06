import User from "../models/User.js";
import DoctorProfile from "../models/DoctorProfile.js";
import Appointment from "../models/Appointment.js";

export const getAdminStats = async (req, res, next) => {
  try {
    const totalPatients = await User.countDocuments({ role: "patient" });
    const totalDoctors = await User.countDocuments({ role: "doctor" });
    const verifiedDoctors = await DoctorProfile.countDocuments({
      isVerified: true,
    });
    const pendingDoctors = await DoctorProfile.countDocuments({
      isVerified: false,
    });
    const totalAppointments = await Appointment.countDocuments();

    res.json({
      success: true,
      data: {
        totalPatients,
        totalDoctors,
        verifiedDoctors,
        pendingDoctors,
        totalAppointments,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getPendingDoctors = async (req, res, next) => {
  try {
    const doctors = await DoctorProfile.find({ isVerified: false }).populate(
      "user",
      "name email phone role",
    );

    res.json({
      success: true,
      count: doctors.length,
      data: doctors,
    });
  } catch (error) {
    next(error);
  }
};

export const verifyDoctor = async (req, res, next) => {
  try {
    const doctor = await DoctorProfile.findById(req.params.id);

    if (!doctor) {
      res.status(404);
      throw new Error("Doctor profile not found");
    }

    doctor.isVerified = true;
    await doctor.save();

    res.json({
      success: true,
      message: "Doctor verified successfully",
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
};

export const rejectDoctor = async (req, res, next) => {
  try {
    const doctor = await DoctorProfile.findById(req.params.id);

    if (!doctor) {
      res.status(404);
      throw new Error("Doctor profile not found");
    }

    await doctor.deleteOne();

    res.json({
      success: true,
      message: "Doctor profile rejected and removed",
    });
  } catch (error) {
    next(error);
  }
};
