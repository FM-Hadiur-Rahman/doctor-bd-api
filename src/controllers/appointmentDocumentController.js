import Appointment from "../models/Appointment.js";
import DoctorProfile from "../models/DoctorProfile.js";
import AppointmentDocument from "../models/AppointmentDocument.js";
import cloudinary from "../config/cloudinary.js";

const getUserId = (user) => user?._id || user?.id;

const canAccessAppointment = async (appointment, user) => {
  if (!appointment || !user) return false;

  const userId = getUserId(user);

  if (user.role === "admin") return true;

  if (appointment.patient?.toString() === userId?.toString()) {
    return true;
  }

  if (user.role === "doctor") {
    const doctorProfile = await DoctorProfile.findOne({ user: userId });

    if (
      doctorProfile &&
      appointment.doctor?.toString() === doctorProfile._id.toString()
    ) {
      return true;
    }
  }

  return false;
};

export const uploadDocument = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;
    const { documentType, note } = req.body;
    const userId = getUserId(req.user);

    if (!userId) {
      res.status(401);
      throw new Error("User not authenticated");
    }

    if (!req.file) {
      res.status(400);
      throw new Error("File is required");
    }

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      res.status(404);
      throw new Error("Appointment not found");
    }

    const allowed = await canAccessAppointment(appointment, req.user);

    if (!allowed) {
      res.status(403);
      throw new Error("Not allowed to upload document for this appointment");
    }

    const isPdf = req.file.mimetype === "application/pdf";
    console.log("REQ FILE:", req.file);
    console.log("REQ USER:", req.user);
    console.log("REQ BODY:", req.body);
    const publicId =
      req.file.public_id ||
      req.file.filename ||
      req.file.path?.split("/").pop()?.split(".")[0];

    const document = await AppointmentDocument.create({
      appointment: appointment._id,
      uploadedBy: userId,
      fileName: publicId,
      publicId,
      originalName:
        req.file.originalname || req.file.original_filename || "document",
      fileUrl: req.file.path || req.file.secure_url,
      fileType: req.file.mimetype,
      fileSize: req.file.size || req.file.bytes || 0,
      resourceType: isPdf ? "raw" : "image",
      documentType: documentType || "other",
      note: note || "",
    });

    res.status(201).json({
      success: true,
      message: "Document uploaded successfully",
      data: document,
    });
  } catch (error) {
    next(error);
  }
};

export const getAppointmentDocuments = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      res.status(404);
      throw new Error("Appointment not found");
    }

    const allowed = await canAccessAppointment(appointment, req.user);

    if (!allowed) {
      res.status(403);
      throw new Error("Not allowed to view documents for this appointment");
    }

    const documents = await AppointmentDocument.find({
      appointment: appointmentId,
    })
      .populate("uploadedBy", "name email phone role")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: documents.length,
      data: documents,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteDocument = async (req, res, next) => {
  try {
    const userId = getUserId(req.user);
    const document = await AppointmentDocument.findById(req.params.id);

    if (!document) {
      res.status(404);
      throw new Error("Document not found");
    }

    const appointment = await Appointment.findById(document.appointment);

    const allowed = await canAccessAppointment(appointment, req.user);

    if (!allowed) {
      res.status(403);
      throw new Error("Not allowed to delete this document");
    }

    if (
      req.user.role !== "admin" &&
      document.uploadedBy.toString() !== userId.toString()
    ) {
      res.status(403);
      throw new Error("Only uploader or admin can delete this document");
    }

    if (document.publicId) {
      await cloudinary.uploader.destroy(document.publicId, {
        resource_type: document.resourceType || "image",
      });
    }

    await document.deleteOne();

    res.json({
      success: true,
      message: "Document deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
export const updateDocumentByDoctor = async (req, res, next) => {
  try {
    const { doctorNote, isImportant } = req.body;

    const document = await AppointmentDocument.findById(req.params.id);

    if (!document) {
      res.status(404);
      throw new Error("Document not found");
    }

    const appointment = await Appointment.findById(document.appointment);

    const allowed = await canAccessAppointment(appointment, req.user);

    if (!allowed || req.user.role !== "doctor") {
      res.status(403);
      throw new Error("Only assigned doctor can update document notes");
    }

    if (doctorNote !== undefined) {
      document.doctorNote = doctorNote;
    }

    if (isImportant !== undefined) {
      document.isImportant = isImportant;
    }

    await document.save();

    res.json({
      success: true,
      message: "Document updated successfully",
      data: document,
    });
  } catch (error) {
    next(error);
  }
};
