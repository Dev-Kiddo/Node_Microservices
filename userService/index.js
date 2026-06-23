import express from "express";
import mongoose from "mongoose";

const PORT = 3001;
const app = express();

app.use(express.json());

// Database Connection --- START
mongoose
  .connect("mongodb://mongo:27017/users")
  .then(() => console.log("MongodDB Connected successfully"))
  .catch((err) => console.error("MongoDB Error", err));
// Connection

// Schema
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is required!"],
  },
  email: {
    type: String,
    required: [true, "Email is required!"],
  },
  password: {
    type: String,
    required: [true, "Password is required!"],
  },
});

const UserModel = mongoose.model("User", userSchema);
// Database Connection --- END

// ROUTE ENDPOINTS

app.get("/users", async (req, res) => {
  try {
    const users = await UserModel.find({});

    console.log("USERS", users);

    if (users.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No Users Registered Yet!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Get Users Successfull",
      users,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: "Get Users Failed",
    });
  }
});

app.post("/users", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    if (!email) {
      return res.status(401).json({
        success: false,
        message: "Email field is required to process!",
      });
    }

    const existingUser = await UserModel.findOne({ email });

    // console.log(existingUser);

    if (existingUser) {
      return res.status(401).json({
        success: false,
        message: "User Already Register With This Email",
      });
    }

    const newUser = new UserModel({
      name,
      email,
      password,
    });

    console.log("newUser", newUser);

    await newUser.save();

    res.status(201).json({
      success: true,
      message: "User Created successfully!",
      user: newUser,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: "Create User Failed",
      error,
    });
  }
});

app.listen(PORT, () => {
  console.log("Server is running on PORT:", PORT);
});
