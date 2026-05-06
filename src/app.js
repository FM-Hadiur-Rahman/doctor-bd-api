import express from "express";
import cors from "cors";
import morgan from "morgan";

import authRoutes from "./routes/authRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import appointmentRoutes from "./routes/appointmentRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import prescriptionRoutes from "./routes/prescriptionRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import availabilityRoutes from "./routes/availabilityRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import appointmentDocumentRoutes from "./routes/appointmentDocumentRoutes.js";
import diagnosticCenterRoutes from "./routes/diagnosticCenterRoutes.js";
import diagnosticReferralRoutes from "./routes/diagnosticReferralRoutes.js";
import doctorReferralRoutes from "./routes/doctorReferralRoutes.js";
import clinicReferralRoutes from "./routes/clinicReferralRoutes.js";

import { notFound, errorHandler } from "./middlewares/errorMiddleware.js";

const app = express();

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  "https://doctor-bd-frontend.vercel.app",
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true,
  }),
);

app.use(express.json());

if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Doctor Appointment BD API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/prescriptions", prescriptionRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/availability", availabilityRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/appointment-documents", appointmentDocumentRoutes);
app.use("/api/diagnostic-centers", diagnosticCenterRoutes);
app.use("/api/diagnostic-referrals", diagnosticReferralRoutes);
app.use("/api/doctor-referrals", doctorReferralRoutes);
app.use("/api/clinic-referrals", clinicReferralRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
