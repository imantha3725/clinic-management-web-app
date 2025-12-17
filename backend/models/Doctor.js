import mongoose from 'mongoose';

const DoctorSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  specialization: { type: String, required: true },
  qualification: { type: String, required: true },
  experience: { type: Number, required: true }, // Years of experience
  contactNumber: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  availability: [{
    day: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
    startTime: String, // e.g., "09:00"
    endTime: String    // e.g., "17:00"
  }],
  status: { type: String, enum: ['Active', 'On Leave', 'Inactive'], default: 'Active' },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Doctor', DoctorSchema);
