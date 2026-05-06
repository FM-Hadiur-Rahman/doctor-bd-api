import Appointment from "../models/Appointment.js";
import DoctorProfile from "../models/DoctorProfile.js";
import DiagnosticCenterProfile from "../models/DiagnosticCenterProfile.js";
import DiagnosticReferral from "../models/DiagnosticReferral.js";
import AppointmentDocument from "../models/AppointmentDocument.js";

const getUserId = (user) => user?._id || user?.id;

export const createDiagnosticReferral = async (req, res, next) => {
  try {
    const { appointmentId, diagnosticCenterId, tests, note } = req.body;
    const userId = getUserId(req.user);

    if (req.user.role !== "doctor") {
      res.status(403);
      throw new Error("Only doctors can create diagnostic referrals");
    }

    if (!appointmentId || !diagnosticCenterId || !tests?.length) {
      res.status(400);
      throw new Error("Appointment, diagnostic center, and tests are required");
    }

    const doctorProfile = await DoctorProfile.findOne({ user: userId });

    if (!doctorProfile) {
      res.status(404);
      throw new Error("Doctor profile not found");
    }

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      res.status(404);
      throw new Error("Appointment not found");
    }

    if (appointment.doctor.toString() !== doctorProfile._id.toString()) {
      res.status(403);
      throw new Error("You can only refer your own appointment patient");
    }

    const diagnosticCenter =
      await DiagnosticCenterProfile.findById(diagnosticCenterId);

    if (!diagnosticCenter || !diagnosticCenter.isActive) {
      res.status(404);
      throw new Error("Diagnostic center not found");
    }

    const referral = await DiagnosticReferral.create({
      appointment: appointment._id,
      patient: appointment.patient,
      doctor: doctorProfile._id,
      diagnosticCenter: diagnosticCenter._id,
      tests,
      note: note || "",
    });

    res.status(201).json({
      success: true,
      message: "Diagnostic referral created successfully",
      data: referral,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyDoctorReferrals = async (req, res, next) => {
  try {
    const userId = getUserId(req.user);

    if (req.user.role !== "doctor") {
      res.status(403);
      throw new Error("Only doctors can view doctor referrals");
    }

    const doctorProfile = await DoctorProfile.findOne({ user: userId });

    if (!doctorProfile) {
      res.status(404);
      throw new Error("Doctor profile not found");
    }

    const referrals = await DiagnosticReferral.find({
      doctor: doctorProfile._id,
    })
      .populate("patient", "name email phone")
      .populate("appointment")
      .populate("diagnosticCenter", "centerName phone address services")
      .populate("reportDocument")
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

export const getMyDiagnosticCenterReferrals = async (req, res, next) => {
  try {
    const userId = getUserId(req.user);

    if (req.user.role !== "diagnostic_center") {
      res.status(403);
      throw new Error("Only diagnostic centers can view these referrals");
    }

    const centerProfile = await DiagnosticCenterProfile.findOne({
      user: userId,
    });

    if (!centerProfile) {
      res.status(404);
      throw new Error("Diagnostic center profile not found");
    }

    const referrals = await DiagnosticReferral.find({
      diagnosticCenter: centerProfile._id,
    })
      .populate("patient", "name email phone")
      .populate("appointment")
      .populate({
        path: "doctor",
        populate: {
          path: "user",
          select: "name email phone",
        },
      })
      .populate("reportDocument")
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

export const updateReferralStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!["accepted", "completed", "cancelled"].includes(status)) {
      res.status(400);
      throw new Error("Invalid referral status");
    }

    const referral = await DiagnosticReferral.findById(req.params.id);

    if (!referral) {
      res.status(404);
      throw new Error("Referral not found");
    }

    const userId = getUserId(req.user);

    if (req.user.role === "diagnostic_center") {
      const centerProfile = await DiagnosticCenterProfile.findOne({
        user: userId,
      });

      if (
        !centerProfile ||
        referral.diagnosticCenter.toString() !== centerProfile._id.toString()
      ) {
        res.status(403);
        throw new Error("Not allowed to update this referral");
      }
    } else if (req.user.role !== "admin") {
      res.status(403);
      throw new Error("Not allowed to update referral status");
    }

    referral.status = status;

    if (status === "completed") {
      referral.completedAt = new Date();
    }

    await referral.save();

    res.json({
      success: true,
      message: "Referral status updated successfully",
      data: referral,
    });
  } catch (error) {
    next(error);
  }
};

export const uploadReferralReport = async (req, res, next) => {
  try {
    const referral = await DiagnosticReferral.findById(req.params.id);

    if (!referral) {
      res.status(404);
      throw new Error("Referral not found");
    }

    if (req.user.role !== "diagnostic_center") {
      res.status(403);
      throw new Error("Only diagnostic center can upload report");
    }

    const centerProfile = await DiagnosticCenterProfile.findOne({
      user: getUserId(req.user),
    });

    if (
      !centerProfile ||
      referral.diagnosticCenter.toString() !== centerProfile._id.toString()
    ) {
      res.status(403);
      throw new Error("Not allowed to upload report for this referral");
    }

    if (!req.file) {
      res.status(400);
      throw new Error("Report file is required");
    }

    const isPdf = req.file.mimetype === "application/pdf";

    const document = await AppointmentDocument.create({
      appointment: referral.appointment,
      uploadedBy: getUserId(req.user),
      fileName: req.file.filename,
      publicId: req.file.filename,
      originalName: req.file.originalname || "diagnostic-report",
      fileUrl: req.file.path,
      fileType: req.file.mimetype,
      fileSize: req.file.size || req.file.bytes || 0,
      resourceType: isPdf ? "raw" : "image",
      documentType: "test_report",
      note: "Uploaded by diagnostic center",
      source: "diagnostic_center",
      diagnosticReferral: referral._id,
    });

    referral.reportDocument = document._id;
    referral.status = "completed";
    referral.completedAt = new Date();
    await referral.save();

    res.status(201).json({
      success: true,
      message: "Diagnostic report uploaded successfully",
      data: {
        referral,
        document,
      },
    });
  } catch (error) {
    next(error);
  }
};
