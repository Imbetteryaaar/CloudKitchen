const User = require("../models/User");

// Get all users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({});
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Add a new user
exports.addUser = async (req, res) => {
  try {
    const newUser = new User(req.body);
    await newUser.save();
    res.json(newUser);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Update user
exports.updateUser = async (req, res) => {
  try {
    const updated = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Delete user
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};



// Handle registration form submission
exports.registerUser = async (req, res) => {
  const { fullname, email, password, role, phone } = req.body;

  const emailRegex = /^\S+@\S+\.\S+$/;
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
  const phoneRegex = /^\+61-[0-9]{1,2}[0-9\-]{6,}$/;

  if (!emailRegex.test(email))
    return res.status(400).json({ error: "Invalid email format" });
  if (!passwordRegex.test(password))
    return res.status(400).json({ error: "Weak password" });
  if (!phoneRegex.test(phone))
    return res.status(400).json({ error: "Invalid Australian phone format" });

  try {
    const count = await User.countDocuments({});
    const userId = `U-${String(count + 1).padStart(5, "0")}`;

    const newUser = new User({ userId, fullname, email, password, role, phone });
    await newUser.save();

    res.json({ message: "Registration successful", user: newUser });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: "Email already exists" });
    }
    res.status(500).json({ error: "Error registering user" });
  }
};



// Login user
exports.loginUser = async (req, res) => {
  const { email, password } = req.body;
  
  
  try {
    const user = await User.findOne({ email });
    if (!user) {
      console.log(' User not found');
      return res.status(400).json({ error: "Account not found" });
    }
    
    if (user.password !== password) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    // Update user to logged in
    const updatedUser = await User.findOneAndUpdate(
      { userId: user.userId }, 
      { loggedIn: true },
      { new: true }
    );
    
    console.log(' Login successful:', updatedUser);
    res.json({ message: "Login successful", user: updatedUser });
    
  } catch (err) {
    console.error(' Login error:', err);
    res.status(500).json({ error: "Error logging in" });
  }
};
// Logout user
// Logout user (properly)
exports.logoutUser = async (req, res) => {
  try {
    const { userId } = req.body;
    console.log(" Logout request for userId:", userId);

    const user = await User.findOne({ userId });
    if (!user) return res.status(404).json({ error: "User not found" });

    await User.updateOne({ userId }, { loggedIn: false });
    console.log("User logged out:", user.email);

    res.json({ message: "Logged out successfully" });
  } catch (err) {
    console.error(" Logout error:", err);
    res.status(500).json({ error: "Error logging out" });
  }
};



// Find active session
exports.findSession = async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) return res.status(404).json(null);

    const user = await User.findOne({ userId, loggedIn: true });
    if (!user) return res.status(404).json(null);

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Error finding session' });
  }
};




