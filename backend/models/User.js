const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    match: [/^\S+@\S+\.\S+$/, "Invalid email format"] 
  },
  password: {
    type: String,
    required: true,
    minlength: 8,
    match: [
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/,
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
    ]
  },
  fullname: { 
    type: String, 
    required: true, 
    minlength: 2, 
    maxlength: 100,
    match: [/^[A-Za-z\s\-']+$/, "Full name contains invalid characters"]
  },
  role: {
    type: String,
    enum: ["admin", "chef", "manager"],
    required: true
  },
  phone: {
    type: String,
    match: [/^\+?[0-9\- ]+$/, "Invalid phone format"],
    required: true
  },

  loggedIn: { type: Boolean, default: false }, 
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});



module.exports = mongoose.model("User", userSchema);
