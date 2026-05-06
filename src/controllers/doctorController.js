import DoctorProfile from "../models/DoctorProfile.js";

export const createDoctorProfile = async (req, res, next) => {
  try {
    const {
      bmdcNumber,
      specialization,
      chamberName,
      district,
      address,
      consultationFee,
      availableSlots,
      location,
      mapAddress,
    } = req.body;

    if (
      !bmdcNumber ||
      !specialization ||
      !chamberName ||
      !district ||
      !address
    ) {
      res.status(400);
      throw new Error("Required doctor profile fields are missing");
    }

    const existingProfile = await DoctorProfile.findOne({ user: req.user._id });

    if (existingProfile) {
      res.status(400);
      throw new Error("Doctor profile already exists");
    }

    const profile = await DoctorProfile.create({
      user: req.user._id,
      bmdcNumber,
      specialization,
      chamberName,
      district,
      address,
      consultationFee,
      availableSlots,
      location,
      mapAddress,
    });

    res.status(201).json({
      success: true,
      message:
        "Doctor profile created successfully. Waiting for admin verification.",
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

export const getDoctors = async (req, res, next) => {
  try {
    const { specialization, district, search } = req.query;

    const query = { isVerified: true };

    if (specialization) {
      query.specialization = { $regex: specialization, $options: "i" };
    }

    if (district) {
      query.district = { $regex: district, $options: "i" };
    }

    if (search) {
      query.$or = [
        { specialization: { $regex: search, $options: "i" } },
        { chamberName: { $regex: search, $options: "i" } },
        { district: { $regex: search, $options: "i" } },
        { address: { $regex: search, $options: "i" } },
        { mapAddress: { $regex: search, $options: "i" } },
      ];
    }

    const doctors = await DoctorProfile.find(query).populate(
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

export const getNearbyDoctors = async (req, res, next) => {
  try {
    const { lng, lat, distance = 5000 } = req.query;

    if (!lng || !lat) {
      res.status(400);
      throw new Error("Longitude and latitude are required");
    }

    const doctors = await DoctorProfile.find({
      isVerified: true,
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [Number(lng), Number(lat)],
          },
          $maxDistance: Number(distance),
        },
      },
    }).populate("user", "name email phone role");

    res.json({
      success: true,
      count: doctors.length,
      data: doctors,
    });
  } catch (error) {
    next(error);
  }
};

export const getDoctorById = async (req, res, next) => {
  try {
    const doctor = await DoctorProfile.findById(req.params.id).populate(
      "user",
      "name email phone role",
    );

    if (!doctor) {
      res.status(404);
      throw new Error("Doctor not found");
    }

    res.json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyDoctorProfile = async (req, res, next) => {
  try {
    const profile = await DoctorProfile.findOne({
      user: req.user._id,
    }).populate("user", "name email phone role");

    if (!profile) {
      res.status(404);
      throw new Error("Doctor profile not found");
    }

    res.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

export const updateDoctorProfile = async (req, res, next) => {
  try {
    const profile = await DoctorProfile.findOne({ user: req.user._id });

    if (!profile) {
      res.status(404);
      throw new Error("Doctor profile not found");
    }

    const allowedFields = [
      "specialization",
      "chamberName",
      "district",
      "address",
      "consultationFee",
      "availableSlots",
      "location",
      "mapAddress",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        profile[field] = req.body[field];
      }
    });

    const updatedProfile = await profile.save();

    res.json({
      success: true,
      message: "Doctor profile updated successfully",
      data: updatedProfile,
    });
  } catch (error) {
    next(error);
  }
};
