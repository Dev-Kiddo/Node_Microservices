import express from "express";
import mongoose from "mongoose";

const app = express();
const PORT = 3002;

app.use(express.json());

mongoose
  .connect("mongodb://mongo:27017/tasks")
  .then(() => console.log("Mongodb Connected successfully"))
  .catch((err) => console.log("Mongo Err", err));

const taskSchema = new mongoose.Schema({
  name: String,
  description: String,
  userId: mongoose.Schema.Types.ObjectId,
  createdAt: {
    type: Date,
    default: Date.now(),
  },
});

const TaskModel = mongoose.model("Task", taskSchema);

app.get("/tasks", async (req, res) => {
  try {
    const tasks = await TaskModel.find({});

    if (tasks.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No Tasks added yet!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Get tasks successfull",
      tasks,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: "Get tasks failed!",
    });
  }
});

app.post("/tasks", async (req, res) => {
  const { name, description, userId } = req.body;

  try {
    if (!userId || !name) {
      res.status(404).json({
        success: false,
        message: "All fields required!",
      });
    }

    const existingTasks = await TaskModel.findOne({ name });

    if (existingTasks) {
      res.status(404).json({
        success: false,
        message: "Task already exist!",
      });
    }

    const newTask = new TaskModel({
      name,
      description,
      userId,
    });

    await newTask.save();

    return res.status(200).json({
      success: true,
      message: "Create task successfull",
      task: newTask,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: "Create task failed!",
    });
  }
});

app.listen(PORT, () => {
  console.log("Server is running on port", PORT);
});
