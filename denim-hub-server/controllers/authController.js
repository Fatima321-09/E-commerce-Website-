const User = require("../models/User");
const jwt = require("jsonwebtoken");

// Generate JWT for the cookie payload
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

const sessionCookieOptions = () => {
  const isDeployed = process.env.VERCEL === "1" || process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: isDeployed,
    sameSite: isDeployed ? "none" : "lax",
  };
};

const sendTokenCookie = (res, user) => {
  const token = generateToken(user._id, user.role);
  res.cookie("token", token, {
    ...sessionCookieOptions(),
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
};

// @desc Register User
exports.registerUser = async (req, res, next) => {
  // Destructure incoming data from the frontend form
  const { name, email, password } = req.body ?? {};
  if ([name, email, password].some((value) => typeof value !== "string" || !value.trim())) {
    return res.status(400).json({ message: "Name, email and password are required" });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters." });
  }

  try {
    // 1. Check if user already exists in MongoDB
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    // 2. Create the user - This is where 500 errors often occur
    // Ensure your User model doesn't have required fields you aren't sending here
    const user = await User.create({
      name,
      email,
      password,
      role: "customer", // Default role; manually change to 'admin' in Compass
    });

    if (user) {
      sendTokenCookie(res, user);
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      });
    } else {
      return res.status(400).json({ message: "Invalid user data entry" });
    }
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "User already exists" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Invalid user data entry" });
    }
    next(error);
  }
};

// @desc Login User
exports.authUser = async (req, res, next) => {
  const { email, password } = req.body ?? {};
  if ([email, password].some((value) => typeof value !== "string" || !value.trim())) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const user = await User.findOne({ email });

    // Use the matchPassword method defined in your User model
    if (user && (await user.matchPassword(password))) {
      sendTokenCookie(res, user);

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      });
    } else {
      return res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    next(error);
  }
};

// @desc Logout User / Clear Cookie
exports.logoutUser = (req, res) => {
  res.clearCookie("token", sessionCookieOptions());
  res.status(200).json({ message: "Logged out successfully" });
};
