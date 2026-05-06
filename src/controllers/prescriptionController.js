import Appointment from "../models/Appointment.js";
import DoctorProfile from "../models/DoctorProfile.js";
import Prescription from "../models/Prescription.js";

export const createPrescription = async (req, res, next) => {
  try {
    const { appointmentId, diagnosis, medicines, advice, followUpDate } =
      req.body;

    if (!appointmentId || !diagnosis) {
      res.status(400);
      throw new Error("Appointment and diagnosis are required");
    }

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      res.status(404);
      throw new Error("Appointment not found");
    }

    const doctorProfile = await DoctorProfile.findOne({ user: req.user._id });

    if (!doctorProfile) {
      res.status(404);
      throw new Error("Doctor profile not found");
    }

    if (appointment.doctor.toString() !== doctorProfile._id.toString()) {
      res.status(403);
      throw new Error("You cannot prescribe for this appointment");
    }

    if (appointment.status !== "completed") {
      res.status(400);
      throw new Error(
        "Prescription can be created only after completed appointment",
      );
    }

    const existingPrescription = await Prescription.findOne({
      appointment: appointmentId,
    });

    if (existingPrescription) {
      res.status(400);
      throw new Error("Prescription already exists for this appointment");
    }

    const prescription = await Prescription.create({
      appointment: appointment._id,
      doctor: doctorProfile._id,
      patient: appointment.patient,
      diagnosis,
      medicines: medicines || [],
      advice,
      followUpDate,
    });

    res.status(201).json({
      success: true,
      message: "Prescription created successfully",
      data: prescription,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyPrescriptions = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role === "patient") {
      query.patient = req.user._id;
    }

    if (req.user.role === "doctor") {
      const doctorProfile = await DoctorProfile.findOne({ user: req.user._id });

      if (!doctorProfile) {
        res.status(404);
        throw new Error("Doctor profile not found");
      }

      query.doctor = doctorProfile._id;
    }

    const prescriptions = await Prescription.find(query)
      .populate("patient", "name email phone")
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
      count: prescriptions.length,
      data: prescriptions,
    });
  } catch (error) {
    next(error);
  }
};

export const getPrescriptionById = async (req, res, next) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate("patient", "name email phone")
      .populate({
        path: "doctor",
        populate: {
          path: "user",
          select: "name email phone",
        },
      })
      .populate("appointment");

    if (!prescription) {
      res.status(404);
      throw new Error("Prescription not found");
    }

    const isPatient =
      prescription.patient._id.toString() === req.user._id.toString();

    let isDoctor = false;

    if (req.user.role === "doctor") {
      const doctorProfile = await DoctorProfile.findOne({ user: req.user._id });
      isDoctor =
        doctorProfile &&
        prescription.doctor._id.toString() === doctorProfile._id.toString();
    }

    if (!isPatient && !isDoctor && req.user.role !== "admin") {
      res.status(403);
      throw new Error("Not allowed to view this prescription");
    }

    res.json({
      success: true,
      data: prescription,
    });
  } catch (error) {
    next(error);
  }
};
