import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { cookieConfig } from "../config/cookie.config.js";
import {
  createUser,
  findByEmail,
  getUserDetails,
} from "../models/auth.model.js";

// bcryct.hash() to encrypt password
// bcrypt.compare() to compare password and hashedPassword

export async function signupController(req, res) {
  try {
    const { name, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 12);
    const data = await createUser(name, hashedPassword, email);

    const token = jwt.sign({ id: data.id }, process.env.JWT_SECRET, {
      expiresIn: "12h",
    });
    res
      .cookie("token", token, cookieConfig)
      .status(201)
      .json({
        message: "User created successfully.",
        success: true,
        user: {
          name,
          email,
          id: data?.id,
        },
      });
  } catch (error) {
    console.log("error", error);
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ success: false, message: "Email already exists.!" });
    }
    res.status(500).json({ message: "Internal server error", success: false });
  }
}

export async function loginController(req, res) {
  try {
    const { email, password } = req.body;
    const isFound = await findByEmail(email);
    // Email check
    if (!isFound) {
      return res.status(401).json({ success: false, message: "Invalid email" });
    }
    // Password check
    const isMatch = await bcrypt.compare(password, isFound.password_hash);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid password" });
    }
    console.log("isFound", isFound);
    //
    const token = jwt.sign({ id: isFound.id }, process.env.JWT_SECRET, {
      expiresIn: "12h",
    });
    res
      .cookie("token", token, cookieConfig)
      .status(201)
      .json({
        success: true,
        message: "Login successful.",
        user: {
          name: isFound?.name,
          email: isFound?.email,
          id: isFound?.id,
        },
      });
  } catch (error) {
    console.log("err", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
}

export async function getUserController(req, res) {
  try {
    const user = await getUserDetails(req.user.id);
    if (!user) res.status(401).json({ message: "User not found" });
    //
    return res.status(200).json({
      message: "User has been verified.",
      user: {
        name: user?.name,
        email: user?.email,
        id: user?.id,
      },
      success: true,
    });
  } catch (error) {
    console.log("err", error);
    res.status(500).send("Internal server error");
  }
}

export async function logoutController(req, res) {
  try {
    res.clearCookie("token", cookieConfig);
    // below is a good way if we want t cleanup stuff during logout
    // res.set('Clear-Site-Data', '"cookies", "storage", "cache"');
    res.status(200).json("Logout successful.");
  } catch (error) {
    res.status(500).json("Internal server error during logout.");
  }
}
