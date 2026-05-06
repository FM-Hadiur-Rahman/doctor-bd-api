import dotenv from "dotenv";
import connectDB from "../config/db.js";

import User from "../models/User.js";
import DoctorProfile from "../models/DoctorProfile.js";
import DoctorAvailability from "../models/DoctorAvailability.js";
import Appointment from "../models/Appointment.js";
import Prescription from "../models/Prescription.js";
import Review from "../models/Review.js";
import Notification from "../models/Notification.js";

dotenv.config();

const seedAll = async () => {
  try {
    await connectDB();

    console.log("🧹 Clearing old data...");

    await Notification.deleteMany();
    await Review.deleteMany();
    await Prescription.deleteMany();
    await Appointment.deleteMany();
    await DoctorAvailability.deleteMany();
    await DoctorProfile.deleteMany();
    await User.deleteMany();

    console.log("👤 Creating users...");

    const admin = await User.create({
      name: "Super Admin",
      email: "admin@doctorbd.com",
      phone: "01700000000",
      password: "admin123",
      role: "admin",
    });

    const patient1 = await User.create({
      name: "Rahim Uddin",
      email: "rahim@test.com",
      phone: "01711111111",
      password: "123456",
      role: "patient",
    });

    const patient2 = await User.create({
      name: "Fatema Akter",
      email: "fatema@test.com",
      phone: "01733333333",
      password: "123456",
      role: "patient",
    });

    const doctorUser1 = await User.create({
      name: "Dr. Mahmud Rahman",
      email: "cardio@test.com",
      phone: "01722222222",
      password: "123456",
      role: "doctor",
    });

    const doctorUser2 = await User.create({
      name: "Dr. Nusrat Jahan",
      email: "child@test.com",
      phone: "01744444444",
      password: "123456",
      role: "doctor",
    });

    const doctorUser3 = await User.create({
      name: "Dr. Arif Hossain",
      email: "skin@test.com",
      phone: "01755555555",
      password: "123456",
      role: "doctor",
    });

    console.log("🩺 Creating doctor profiles...");

    const doctor1 = await DoctorProfile.create({
      user: doctorUser1._id,
      bmdcNumber: "BMDC-100001",
      specialization: "Cardiologist",
      chamberName: "Popular Diagnostic Center",
      district: "Dhaka",
      address: "House 16, Road 2, Dhanmondi, Dhaka",
      mapAddress: "Dhanmondi, Dhaka, Bangladesh",
      consultationFee: 800,
      isVerified: true,
      location: {
        type: "Point",
        coordinates: [90.3742, 23.7461],
      },
      availableSlots: [
        { day: "Saturday", startTime: "10:00", endTime: "13:00" },
        { day: "Monday", startTime: "17:00", endTime: "20:00" },
      ],
    });

    const doctor2 = await DoctorProfile.create({
      user: doctorUser2._id,
      bmdcNumber: "BMDC-100002",
      specialization: "Child Specialist",
      chamberName: "Square Hospital",
      district: "Dhaka",
      address: "18/F Bir Uttam Qazi Nuruzzaman Road, Panthapath, Dhaka",
      mapAddress: "Square Hospital, Dhaka, Bangladesh",
      consultationFee: 700,
      isVerified: true,
      location: {
        type: "Point",
        coordinates: [90.3819, 23.7528],
      },
      availableSlots: [
        { day: "Sunday", startTime: "11:00", endTime: "14:00" },
        { day: "Tuesday", startTime: "18:00", endTime: "21:00" },
      ],
    });

    const doctor3 = await DoctorProfile.create({
      user: doctorUser3._id,
      bmdcNumber: "BMDC-100003",
      specialization: "Dermatologist",
      chamberName: "Chattogram Medical Center",
      district: "Chittagong",
      address: "GEC Circle, Chittagong",
      mapAddress: "GEC Circle, Chittagong, Bangladesh",
      consultationFee: 600,
      isVerified: false,
      location: {
        type: "Point",
        coordinates: [91.8215, 22.3569],
      },
      availableSlots: [
        { day: "Wednesday", startTime: "16:00", endTime: "20:00" },
      ],
    });

    console.log("📅 Creating availability...");

    await DoctorAvailability.create([
      {
        doctor: doctor1._id,
        date: "2026-05-10",
        slots: [
          { time: "10:00", maxPatients: 3, bookedCount: 1, isActive: true },
          { time: "10:30", maxPatients: 2, bookedCount: 0, isActive: true },
          { time: "11:00", maxPatients: 1, bookedCount: 0, isActive: true },
        ],
      },
      {
        doctor: doctor1._id,
        date: "2026-05-11",
        slots: [
          { time: "17:00", maxPatients: 2, bookedCount: 0, isActive: true },
          { time: "17:30", maxPatients: 2, bookedCount: 0, isActive: true },
          { time: "18:00", maxPatients: 1, bookedCount: 0, isActive: true },
        ],
      },
      {
        doctor: doctor2._id,
        date: "2026-05-10",
        slots: [
          { time: "11:00", maxPatients: 2, bookedCount: 1, isActive: true },
          { time: "11:30", maxPatients: 2, bookedCount: 0, isActive: true },
          { time: "12:00", maxPatients: 1, bookedCount: 0, isActive: true },
        ],
      },
      {
        doctor: doctor2._id,
        date: "2026-05-12",
        slots: [],
        isBlocked: true,
        blockReason: "Doctor on leave",
      },
    ]);

    console.log("📌 Creating appointments...");

    const appointment1 = await Appointment.create({
      patient: patient1._id,
      doctor: doctor1._id,
      date: "2026-05-10",
      time: "10:00",
      serialNumber: 1,
      status: "completed",
      paymentStatus: "paid",
      notes: "Chest pain and high blood pressure",
    });

    const appointment2 = await Appointment.create({
      patient: patient2._id,
      doctor: doctor2._id,
      date: "2026-05-10",
      time: "11:00",
      serialNumber: 1,
      status: "confirmed",
      paymentStatus: "unpaid",
      notes: "Child fever and cough",
    });

    const appointment3 = await Appointment.create({
      patient: patient1._id,
      doctor: doctor2._id,
      date: "2026-05-11",
      time: "12:00",
      serialNumber: 2,
      status: "pending",
      paymentStatus: "unpaid",
      notes: "Follow-up consultation",
    });

    console.log("💊 Creating prescription...");

    await Prescription.create({
      appointment: appointment1._id,
      doctor: doctor1._id,
      patient: patient1._id,
      diagnosis: "Mild hypertension",
      medicines: [
        {
          name: "Amlodipine",
          dosage: "5mg",
          duration: "30 days",
          instructions: "Take once daily after breakfast",
        },
        {
          name: "Paracetamol",
          dosage: "500mg",
          duration: "3 days",
          instructions: "Take only if pain occurs",
        },
      ],
      advice:
        "Reduce salt intake, walk 30 minutes daily, monitor blood pressure.",
      followUpDate: "2026-06-10",
    });

    console.log("⭐ Creating reviews...");

    await Review.create({
      appointment: appointment1._id,
      doctor: doctor1._id,
      patient: patient1._id,
      rating: 5,
      comment: "Very professional doctor. Explained everything clearly.",
      isVisible: true,
    });

    console.log("🔔 Creating notifications...");

    await Notification.create([
      {
        user: patient1._id,
        title: "Appointment Completed",
        message: "Your appointment with Dr. Mahmud Rahman has been completed.",
        type: "appointment",
      },
      {
        user: patient1._id,
        title: "Prescription Ready",
        message: "Your prescription is now available.",
        type: "prescription",
      },
      {
        user: patient2._id,
        title: "Appointment Confirmed",
        message: "Your appointment with Dr. Nusrat Jahan is confirmed.",
        type: "appointment",
      },
      {
        user: doctorUser3._id,
        title: "Verification Pending",
        message: "Your doctor profile is waiting for admin verification.",
        type: "system",
      },
      {
        user: admin._id,
        title: "New Doctor Pending",
        message: "Dr. Arif Hossain is waiting for verification.",
        type: "system",
      },
    ]);

    console.log("✅ Seed completed successfully!");
    console.log("");
    console.log("🔐 Login accounts:");
    console.table([
      {
        role: "admin",
        emailOrPhone: "admin@doctorbd.com",
        password: "admin123",
      },
      {
        role: "patient",
        emailOrPhone: "rahim@test.com",
        password: "123456",
      },
      {
        role: "patient",
        emailOrPhone: "fatema@test.com",
        password: "123456",
      },
      {
        role: "doctor verified",
        emailOrPhone: "cardio@test.com",
        password: "123456",
      },
      {
        role: "doctor verified",
        emailOrPhone: "child@test.com",
        password: "123456",
      },
      {
        role: "doctor pending",
        emailOrPhone: "skin@test.com",
        password: "123456",
      },
    ]);

    process.exit();
  } catch (error) {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  }
};

seedAll();
