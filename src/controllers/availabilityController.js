import DoctorProfile from "../models/DoctorProfile.js";
import DoctorAvailability from "../models/DoctorAvailability.js";

const getDoctorProfileForLoggedInDoctor = async (userId) => {
  const doctorProfile = await DoctorProfile.findOne({ user: userId });

  if (!doctorProfile) {
    throw new Error("Doctor profile not found");
  }

  return doctorProfile;
};

export const createOrUpdateAvailability = async (req, res, next) => {
  try {
    const { date, slots } = req.body;

    if (!date || !Array.isArray(slots) || slots.length === 0) {
      res.status(400);
      throw new Error("Date and slots are required");
    }

    const doctorProfile = await getDoctorProfileForLoggedInDoctor(req.user._id);

    const formattedSlots = slots.map((slot) => ({
      time: slot.time,
      maxPatients: slot.maxPatients || 1,
      bookedCount: 0,
      isActive: true,
    }));

    const availability = await DoctorAvailability.findOneAndUpdate(
      {
        doctor: doctorProfile._id,
        date,
      },
      {
        doctor: doctorProfile._id,
        date,
        slots: formattedSlots,
        isBlocked: false,
        blockReason: "",
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      },
    );

    res.json({
      success: true,
      message: "Availability saved successfully",
      data: availability,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyAvailability = async (req, res, next) => {
  try {
    const doctorProfile = await getDoctorProfileForLoggedInDoctor(req.user._id);

    const availability = await DoctorAvailability.find({
      doctor: doctorProfile._id,
    }).sort({ date: 1 });

    res.json({
      success: true,
      count: availability.length,
      data: availability,
    });
  } catch (error) {
    next(error);
  }
};

export const getDoctorAvailabilityByDate = async (req, res, next) => {
  try {
    const { doctorId, date } = req.params;

    const availability = await DoctorAvailability.findOne({
      doctor: doctorId,
      date,
      isBlocked: false,
    });

    if (!availability) {
      return res.json({
        success: true,
        data: {
          doctor: doctorId,
          date,
          slots: [],
        },
      });
    }

    const availableSlots = availability.slots.filter(
      (slot) => slot.isActive && slot.bookedCount < slot.maxPatients,
    );

    res.json({
      success: true,
      data: {
        doctor: availability.doctor,
        date: availability.date,
        slots: availableSlots,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const blockDate = async (req, res, next) => {
  try {
    const { date, reason } = req.body;

    if (!date) {
      res.status(400);
      throw new Error("Date is required");
    }

    const doctorProfile = await getDoctorProfileForLoggedInDoctor(req.user._id);

    const availability = await DoctorAvailability.findOneAndUpdate(
      {
        doctor: doctorProfile._id,
        date,
      },
      {
        doctor: doctorProfile._id,
        date,
        slots: [],
        isBlocked: true,
        blockReason: reason || "Doctor unavailable",
      },
      {
        new: true,
        upsert: true,
      },
    );

    res.json({
      success: true,
      message: "Date blocked successfully",
      data: availability,
    });
  } catch (error) {
    next(error);
  }
};

export const unblockDate = async (req, res, next) => {
  try {
    const { date } = req.body;

    if (!date) {
      res.status(400);
      throw new Error("Date is required");
    }

    const doctorProfile = await getDoctorProfileForLoggedInDoctor(req.user._id);

    const availability = await DoctorAvailability.findOne({
      doctor: doctorProfile._id,
      date,
    });

    if (!availability) {
      res.status(404);
      throw new Error("Availability date not found");
    }

    availability.isBlocked = false;
    availability.blockReason = "";

    await availability.save();

    res.json({
      success: true,
      message: "Date unblocked successfully",
      data: availability,
    });
  } catch (error) {
    next(error);
  }
};
