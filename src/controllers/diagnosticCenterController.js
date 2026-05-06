import DiagnosticCenterProfile from "../models/DiagnosticCenterProfile.js";

export const createDiagnosticCenterProfile = async (req, res, next) => {
  try {
    const { centerName, phone, email, address, division, district, services } =
      req.body;

    const existingProfile = await DiagnosticCenterProfile.findOne({
      user: req.user._id,
    });

    if (existingProfile) {
      res.status(400);
      throw new Error("Diagnostic center profile already exists");
    }

    const profile = await DiagnosticCenterProfile.create({
      user: req.user._id,
      centerName,
      phone,
      email,
      address,
      division,
      district,
      services: services || [],
    });

    res.status(201).json({
      success: true,
      message: "Diagnostic center profile created successfully",
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyDiagnosticCenterProfile = async (req, res, next) => {
  try {
    const profile = await DiagnosticCenterProfile.findOne({
      user: req.user._id,
    }).populate("user", "name email phone role");

    if (!profile) {
      res.status(404);
      throw new Error("Diagnostic center profile not found");
    }

    res.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

export const updateMyDiagnosticCenterProfile = async (req, res, next) => {
  try {
    const profile = await DiagnosticCenterProfile.findOne({
      user: req.user._id,
    });

    if (!profile) {
      res.status(404);
      throw new Error("Diagnostic center profile not found");
    }

    const allowedFields = [
      "centerName",
      "phone",
      "email",
      "address",
      "division",
      "district",
      "services",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        profile[field] = req.body[field];
      }
    });

    await profile.save();

    res.json({
      success: true,
      message: "Diagnostic center profile updated successfully",
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllDiagnosticCenters = async (req, res, next) => {
  try {
    const centers = await DiagnosticCenterProfile.find({
      isActive: true,
    })
      .populate("user", "name email phone role")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: centers.length,
      data: centers,
    });
  } catch (error) {
    next(error);
  }
};

export const verifyDiagnosticCenter = async (req, res, next) => {
  try {
    const center = await DiagnosticCenterProfile.findById(req.params.id);

    if (!center) {
      res.status(404);
      throw new Error("Diagnostic center not found");
    }

    center.isVerified = true;
    await center.save();

    res.json({
      success: true,
      message: "Diagnostic center verified successfully",
      data: center,
    });
  } catch (error) {
    next(error);
  }
};
