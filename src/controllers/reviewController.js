import Appointment from "../models/Appointment.js";
import DoctorProfile from "../models/DoctorProfile.js";
import Review from "../models/Review.js";

export const createReview = async (req, res, next) => {
  try {
    const { appointmentId, rating, comment } = req.body;

    if (!appointmentId || !rating) {
      res.status(400);
      throw new Error("Appointment and rating are required");
    }

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      res.status(404);
      throw new Error("Appointment not found");
    }

    if (appointment.patient.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("You can review only your own appointment");
    }

    if (appointment.status !== "completed") {
      res.status(400);
      throw new Error("You can review only completed appointments");
    }

    const existingReview = await Review.findOne({ appointment: appointmentId });

    if (existingReview) {
      res.status(400);
      throw new Error("You already reviewed this appointment");
    }

    const review = await Review.create({
      appointment: appointment._id,
      doctor: appointment.doctor,
      patient: req.user._id,
      rating,
      comment,
    });

    res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

export const getDoctorReviews = async (req, res, next) => {
  try {
    const doctor = await DoctorProfile.findById(req.params.doctorId);

    if (!doctor) {
      res.status(404);
      throw new Error("Doctor not found");
    }

    const reviews = await Review.find({
      doctor: req.params.doctorId,
      isVisible: true,
    })
      .populate("patient", "name")
      .sort({ createdAt: -1 });

    const totalReviews = reviews.length;

    const averageRating =
      totalReviews === 0
        ? 0
        : reviews.reduce((sum, review) => sum + review.rating, 0) /
          totalReviews;

    res.json({
      success: true,
      count: totalReviews,
      averageRating: Number(averageRating.toFixed(1)),
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

export const hideReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      res.status(404);
      throw new Error("Review not found");
    }

    review.isVisible = false;
    await review.save();

    res.json({
      success: true,
      message: "Review hidden successfully",
      data: review,
    });
  } catch (error) {
    next(error);
  }
};
