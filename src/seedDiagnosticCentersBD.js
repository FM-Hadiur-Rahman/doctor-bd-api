import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import User from "./models/User.js";
import DiagnosticCenterProfile from "./models/DiagnosticCenterProfile.js";

const centers = [
  [
    "Popular Diagnostic Center Dhanmondi",
    "Dhaka",
    "Dhaka",
    "Dhanmondi, Dhaka",
    90.3735,
    23.7465,
  ],
  [
    "Ibn Sina Diagnostic Center Dhanmondi",
    "Dhaka",
    "Dhaka",
    "Dhanmondi, Dhaka",
    90.375,
    23.7459,
  ],
  [
    "Square Diagnostic Lab Panthapath",
    "Dhaka",
    "Dhaka",
    "Panthapath, Dhaka",
    90.3907,
    23.7516,
  ],
  [
    "Labaid Diagnostic Gulshan",
    "Dhaka",
    "Dhaka",
    "Gulshan, Dhaka",
    90.4194,
    23.7925,
  ],
  [
    "Samorita Diagnostic Center",
    "Dhaka",
    "Dhaka",
    "Panthapath, Dhaka",
    90.3865,
    23.751,
  ],
  [
    "Medinova Diagnostic Center",
    "Dhaka",
    "Dhaka",
    "Dhanmondi, Dhaka",
    90.3742,
    23.7461,
  ],
  [
    "Central Hospital Diagnostic Unit",
    "Dhaka",
    "Dhaka",
    "Green Road, Dhaka",
    90.3844,
    23.7469,
  ],
  [
    "Anwer Khan Modern Diagnostic",
    "Dhaka",
    "Dhaka",
    "Dhanmondi, Dhaka",
    90.3764,
    23.7468,
  ],
  [
    "United Diagnostic Gulshan",
    "Dhaka",
    "Dhaka",
    "Gulshan 2, Dhaka",
    90.4152,
    23.7948,
  ],
  [
    "Evercare Diagnostic Bashundhara",
    "Dhaka",
    "Dhaka",
    "Bashundhara R/A, Dhaka",
    90.4315,
    23.8192,
  ],

  [
    "Chattogram Lab Diagnostic",
    "Chattogram",
    "Chattogram",
    "GEC Circle, Chattogram",
    91.8215,
    22.3596,
  ],
  [
    "Epic Health Care Diagnostic",
    "Chattogram",
    "Chattogram",
    "Panchlaish, Chattogram",
    91.8312,
    22.3639,
  ],
  [
    "Chevron Clinical Laboratory",
    "Chattogram",
    "Chattogram",
    "Chattogram Medical Area",
    91.8318,
    22.3578,
  ],
  [
    "CSCR Diagnostic Center",
    "Chattogram",
    "Chattogram",
    "Panchlaish, Chattogram",
    91.8305,
    22.3613,
  ],
  [
    "Metro Diagnostic Chattogram",
    "Chattogram",
    "Chattogram",
    "Agrabad, Chattogram",
    91.8123,
    22.3268,
  ],

  [
    "Rajshahi Diagnostic Center",
    "Rajshahi",
    "Rajshahi",
    "Laxmipur, Rajshahi",
    88.6042,
    24.3745,
  ],
  [
    "Popular Diagnostic Rajshahi",
    "Rajshahi",
    "Rajshahi",
    "Rajshahi City",
    88.6011,
    24.374,
  ],
  [
    "Medipath Diagnostic Rajshahi",
    "Rajshahi",
    "Rajshahi",
    "Kazihata, Rajshahi",
    88.6055,
    24.3719,
  ],
  [
    "Rajshahi Medical Lab",
    "Rajshahi",
    "Rajshahi",
    "Medical Road, Rajshahi",
    88.6018,
    24.3689,
  ],

  [
    "Khulna Diagnostic Center",
    "Khulna",
    "Khulna",
    "Sonadanga, Khulna",
    89.5403,
    22.8456,
  ],
  [
    "Popular Diagnostic Khulna",
    "Khulna",
    "Khulna",
    "Khulna City",
    89.5407,
    22.8167,
  ],
  [
    "Islami Bank Diagnostic Khulna",
    "Khulna",
    "Khulna",
    "Shibbari, Khulna",
    89.55,
    22.8174,
  ],
  [
    "Khulna Digital Lab",
    "Khulna",
    "Khulna",
    "Khalishpur, Khulna",
    89.5483,
    22.8595,
  ],

  [
    "Sylhet Diagnostic Center",
    "Sylhet",
    "Sylhet",
    "Zindabazar, Sylhet",
    91.8715,
    24.8949,
  ],
  [
    "Popular Diagnostic Sylhet",
    "Sylhet",
    "Sylhet",
    "Nayasarak, Sylhet",
    91.8701,
    24.8972,
  ],
  [
    "Mount Adora Diagnostic",
    "Sylhet",
    "Sylhet",
    "Akhalia, Sylhet",
    91.8647,
    24.9127,
  ],
  [
    "Noorjahan Diagnostic Sylhet",
    "Sylhet",
    "Sylhet",
    "Dargah Gate, Sylhet",
    91.8687,
    24.8998,
  ],

  [
    "Barishal Diagnostic Center",
    "Barishal",
    "Barishal",
    "Band Road, Barishal",
    90.3535,
    22.701,
  ],
  [
    "Popular Diagnostic Barishal",
    "Barishal",
    "Barishal",
    "Sadar Road, Barishal",
    90.37,
    22.7015,
  ],
  [
    "Medicare Diagnostic Barishal",
    "Barishal",
    "Barishal",
    "Nathullabad, Barishal",
    90.3558,
    22.7205,
  ],

  [
    "Rangpur Diagnostic Center",
    "Rangpur",
    "Rangpur",
    "Medical Mor, Rangpur",
    89.2752,
    25.7439,
  ],
  [
    "Popular Diagnostic Rangpur",
    "Rangpur",
    "Rangpur",
    "Rangpur City",
    89.25,
    25.746,
  ],
  [
    "Prime Diagnostic Rangpur",
    "Rangpur",
    "Rangpur",
    "Jahaj Company Mor, Rangpur",
    89.2446,
    25.7558,
  ],

  [
    "Mymensingh Diagnostic Center",
    "Mymensingh",
    "Mymensingh",
    "Charpara, Mymensingh",
    90.4074,
    24.7471,
  ],
  [
    "Popular Diagnostic Mymensingh",
    "Mymensingh",
    "Mymensingh",
    "Mymensingh City",
    90.4203,
    24.7471,
  ],
  [
    "Nexus Diagnostic Mymensingh",
    "Mymensingh",
    "Mymensingh",
    "Maskanda, Mymensingh",
    90.3982,
    24.7354,
  ],

  [
    "Cumilla Diagnostic Center",
    "Chattogram",
    "Cumilla",
    "Kandirpar, Cumilla",
    91.1809,
    23.4607,
  ],
  [
    "Moon Hospital Diagnostic Cumilla",
    "Chattogram",
    "Cumilla",
    "Cumilla City",
    91.1842,
    23.4619,
  ],
  [
    "CD Path Diagnostic Cumilla",
    "Chattogram",
    "Cumilla",
    "Jhautola, Cumilla",
    91.1881,
    23.4552,
  ],

  [
    "Bogura Diagnostic Center",
    "Rajshahi",
    "Bogura",
    "Satmatha, Bogura",
    89.37,
    24.85,
  ],
  [
    "Popular Diagnostic Bogura",
    "Rajshahi",
    "Bogura",
    "Bogura City",
    89.3718,
    24.8465,
  ],
  [
    "TMSS Diagnostic Bogura",
    "Rajshahi",
    "Bogura",
    "Thengamara, Bogura",
    89.3922,
    24.8876,
  ],

  [
    "Narayanganj Diagnostic Center",
    "Dhaka",
    "Narayanganj",
    "Chashara, Narayanganj",
    90.5,
    23.6238,
  ],
  [
    "City Lab Narayanganj",
    "Dhaka",
    "Narayanganj",
    "Narayanganj City",
    90.4982,
    23.6226,
  ],

  [
    "Gazipur Diagnostic Center",
    "Dhaka",
    "Gazipur",
    "Joydebpur, Gazipur",
    90.4203,
    23.9999,
  ],
  [
    "Tongi Diagnostic Center",
    "Dhaka",
    "Gazipur",
    "Tongi, Gazipur",
    90.4026,
    23.8915,
  ],

  [
    "Savar Diagnostic Center",
    "Dhaka",
    "Dhaka",
    "Savar, Dhaka",
    90.2563,
    23.8583,
  ],
  [
    "Mirpur Diagnostic Center",
    "Dhaka",
    "Dhaka",
    "Mirpur, Dhaka",
    90.3654,
    23.8069,
  ],
  [
    "Uttara Diagnostic Center",
    "Dhaka",
    "Dhaka",
    "Uttara, Dhaka",
    90.3994,
    23.8759,
  ],
  [
    "Badda Diagnostic Center",
    "Dhaka",
    "Dhaka",
    "Badda, Dhaka",
    90.4253,
    23.7806,
  ],
  [
    "Jatrabari Diagnostic Center",
    "Dhaka",
    "Dhaka",
    "Jatrabari, Dhaka",
    90.4351,
    23.7104,
  ],
];

const services = [
  "CBC",
  "Blood Test",
  "Urine Test",
  "X-Ray",
  "Ultrasound",
  "ECG",
  "MRI",
  "CT Scan",
  "Liver Function Test",
  "Kidney Function Test",
];

const seedDiagnosticCenters = async () => {
  await connectDB();

  console.log("Removing old seeded diagnostic centers...");

  const seededUsers = await User.find({
    email: /diagnostic[0-9]+@doctorbd\.com/,
  }).select("_id");

  const userIds = seededUsers.map((user) => user._id);

  await DiagnosticCenterProfile.deleteMany({ user: { $in: userIds } });
  await User.deleteMany({ _id: { $in: userIds } });

  console.log("Creating diagnostic center users and profiles...");

  for (let i = 0; i < centers.length; i++) {
    const [centerName, division, district, address, lng, lat] = centers[i];

    const user = await User.create({
      name: centerName,
      email: `diagnostic${i + 1}@doctorbd.com`,
      phone: `017${String(10000000 + i).slice(0, 8)}`,
      password: "123456",
      role: "diagnostic_center",
    });

    await DiagnosticCenterProfile.create({
      user: user._id,
      centerName,
      phone: user.phone,
      email: user.email,
      address,
      division,
      district,
      services,
      isVerified: true,
      isActive: true,
      location: {
        type: "Point",
        coordinates: [lng, lat],
      },
    });

    console.log(`✅ Created: ${centerName}`);
  }

  console.log(`🎉 Seeded ${centers.length} diagnostic centers`);
  console.log("Example login:");
  console.log("Email: diagnostic1@doctorbd.com");
  console.log("Password: 123456");

  await mongoose.connection.close();
  process.exit(0);
};

seedDiagnosticCenters().catch(async (error) => {
  console.error("❌ Seeding failed:", error);
  await mongoose.connection.close();
  process.exit(1);
});
