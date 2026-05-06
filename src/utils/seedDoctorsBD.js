import dotenv from "dotenv";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import DoctorProfile from "../models/DoctorProfile.js";
import DoctorAvailability from "../models/DoctorAvailability.js";

dotenv.config();

const specializations = [
  "Cardiologist",
  "Child Specialist",
  "Dermatologist",
  "Dentist",
  "Neurologist",
  "Orthopedic",
  "Gynecologist",
  "ENT Specialist",
  "Medicine Specialist",
  "Eye Specialist",
];

const doctors = [
  ["Dr. Mahmud Rahman", "Dhaka", "Dhanmondi", 90.3742, 23.7461],
  ["Dr. Nusrat Jahan", "Dhaka", "Panthapath", 90.3819, 23.7528],
  ["Dr. Farhan Kabir", "Dhaka", "Gulshan", 90.4152, 23.7925],
  ["Dr. Samira Ahmed", "Dhaka", "Uttara", 90.3994, 23.8759],
  ["Dr. Tanvir Hasan", "Dhaka", "Mirpur", 90.3667, 23.8223],

  ["Dr. Arif Hossain", "Chittagong", "GEC Circle", 91.8215, 22.3569],
  ["Dr. Rafia Sultana", "Chittagong", "Agrabad", 91.8123, 22.3256],
  ["Dr. Imran Chowdhury", "Chittagong", "Panchlaish", 91.8376, 22.3602],
  ["Dr. Sabrina Alam", "Chittagong", "Halishahar", 91.7781, 22.3419],
  ["Dr. Kamrul Islam", "Chittagong", "Nasirabad", 91.8211, 22.3715],

  ["Dr. Fahmida Karim", "Sylhet", "Zindabazar", 91.8687, 24.8949],
  ["Dr. Rezaul Haque", "Sylhet", "Amberkhana", 91.8662, 24.9056],
  ["Dr. Jannatul Ferdous", "Sylhet", "Subidbazar", 91.8577, 24.9081],
  ["Dr. Shafiq Ahmed", "Sylhet", "Uposhohor", 91.8907, 24.8943],
  ["Dr. Afia Rahman", "Sylhet", "Shahjalal Upashahar", 91.8891, 24.8915],

  ["Dr. Mizanur Rahman", "Rajshahi", "Shaheb Bazar", 88.6042, 24.3745],
  ["Dr. Laila Akter", "Rajshahi", "Laxmipur", 88.5996, 24.3791],
  ["Dr. Hasan Mahmud", "Rajshahi", "Kazihata", 88.6022, 24.3677],
  ["Dr. Tania Islam", "Rajshahi", "Boalia", 88.6087, 24.3712],
  ["Dr. Omar Faruk", "Rajshahi", "Motihar", 88.6376, 24.3682],

  ["Dr. Rashed Khan", "Khulna", "Shibbari", 89.5644, 22.8158],
  ["Dr. Nabila Islam", "Khulna", "Sonadanga", 89.5522, 22.8178],
  ["Dr. Ahsan Habib", "Khulna", "Khalishpur", 89.5375, 22.8596],
  ["Dr. Sadia Noor", "Khulna", "Boyra", 89.5507, 22.8406],
  ["Dr. Rony Das", "Khulna", "Daulatpur", 89.5237, 22.8917],

  ["Dr. Shirin Akter", "Barisal", "Sadar Road", 90.3711, 22.701],
  ["Dr. Anisur Rahman", "Barisal", "Nathullabad", 90.3535, 22.7201],
  ["Dr. Rubina Yasmin", "Barisal", "Rupatali", 90.3562, 22.6816],
  ["Dr. Faisal Ahmed", "Barisal", "Band Road", 90.3676, 22.6965],
  ["Dr. Mehedi Hasan", "Barisal", "Chowmatha", 90.3549, 22.7075],

  ["Dr. Shahin Alam", "Rangpur", "Medical Mor", 89.2752, 25.7439],
  ["Dr. Farzana Hoque", "Rangpur", "Jahaj Company Mor", 89.2512, 25.7558],
  ["Dr. Rakibul Islam", "Rangpur", "Dhap", 89.2599, 25.7485],
  ["Dr. Ishrat Jahan", "Rangpur", "Modern Mor", 89.2448, 25.7631],
  ["Dr. Abdullah Al Mamun", "Rangpur", "Lalbagh", 89.2703, 25.7515],

  ["Dr. Selim Reza", "Mymensingh", "Charpara", 90.4074, 24.7471],
  ["Dr. Sonia Akter", "Mymensingh", "Ganginarpar", 90.4011, 24.7563],
  ["Dr. Aminul Islam", "Mymensingh", "Maskanda", 90.4262, 24.7315],
  ["Dr. Marufa Khan", "Mymensingh", "Town Hall", 90.4055, 24.7534],
  ["Dr. Asif Mahmud", "Mymensingh", "Kewatkhali", 90.4126, 24.7391],

  ["Dr. Touhidul Islam", "Comilla", "Kandirpar", 91.1809, 23.4619],
  ["Dr. Nusrat Tasnim", "Comilla", "Race Course", 91.1864, 23.4681],
  ["Dr. Habib Rahman", "Comilla", "Tomchom Bridge", 91.1673, 23.4482],
  ["Dr. Sultana Parvin", "Comilla", "Police Line", 91.1891, 23.4566],
  ["Dr. Rayhan Ahmed", "Comilla", "Chawk Bazar", 91.1764, 23.4603],

  ["Dr. Sharmin Sultana", "Cox's Bazar", "Kolatoli", 91.9796, 21.4272],
  ["Dr. Nayeem Hasan", "Cox's Bazar", "Laldighi", 91.9697, 21.4385],
  ["Dr. Tamanna Rahman", "Gazipur", "Chowrasta", 90.3995, 23.9999],
  ["Dr. Zubair Ahmed", "Narayanganj", "Chashara", 90.5002, 23.6238],
  ["Dr. Khaleda Akter", "Bogura", "Satmatha", 89.3711, 24.8465],
];

const seedDoctorsBD = async () => {
  try {
    await connectDB();

    console.log("🧹 Removing old seeded BD doctors...");

    const oldUsers = await User.find({ email: /@doctorbdseed.com$/ });
    const oldUserIds = oldUsers.map((u) => u._id);

    const oldProfiles = await DoctorProfile.find({ user: { $in: oldUserIds } });
    const oldProfileIds = oldProfiles.map((p) => p._id);

    await DoctorAvailability.deleteMany({ doctor: { $in: oldProfileIds } });
    await DoctorProfile.deleteMany({ user: { $in: oldUserIds } });
    await User.deleteMany({ _id: { $in: oldUserIds } });

    console.log("🩺 Creating 50 doctors across Bangladesh...");

    for (let i = 0; i < doctors.length; i++) {
      const [name, district, area, lng, lat] = doctors[i];

      const user = await User.create({
        name,
        email: `doctor${i + 1}@doctorbdseed.com`,
        phone: `018${String(10000000 + i).slice(0, 8)}`,
        password: "123456",
        role: "doctor",
      });

      const specialization = specializations[i % specializations.length];

      const profile = await DoctorProfile.create({
        user: user._id,
        bmdcNumber: `BMDC-${200000 + i}`,
        specialization,
        chamberName: `${area} Medical & Diagnostic Center`,
        district,
        address: `${area}, ${district}, Bangladesh`,
        mapAddress: `${area}, ${district}, Bangladesh`,
        consultationFee: 500 + (i % 6) * 100,
        isVerified: true,
        location: {
          type: "Point",
          coordinates: [lng, lat],
        },
        availableSlots: [
          { day: "Saturday", startTime: "10:00", endTime: "13:00" },
          { day: "Monday", startTime: "17:00", endTime: "20:00" },
        ],
      });

      await DoctorAvailability.create([
        {
          doctor: profile._id,
          date: "2026-05-10",
          slots: [
            { time: "10:00", maxPatients: 3, bookedCount: 0, isActive: true },
            { time: "10:30", maxPatients: 2, bookedCount: 0, isActive: true },
            { time: "11:00", maxPatients: 2, bookedCount: 0, isActive: true },
          ],
        },
        {
          doctor: profile._id,
          date: "2026-05-11",
          slots: [
            { time: "17:00", maxPatients: 3, bookedCount: 0, isActive: true },
            { time: "17:30", maxPatients: 2, bookedCount: 0, isActive: true },
            { time: "18:00", maxPatients: 1, bookedCount: 0, isActive: true },
          ],
        },
      ]);
    }

    console.log("✅ 50 BD doctors seeded successfully!");
    console.log("Login example:");
    console.log({
      email: "doctor1@doctorbdseed.com",
      password: "123456",
    });

    process.exit();
  } catch (error) {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  }
};

seedDoctorsBD();
