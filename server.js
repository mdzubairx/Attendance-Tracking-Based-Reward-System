require('dotenv').config();
const express = require("express");
const mongoose = require("mongoose");
const Student  = require('./models/Student.js')
const bodyParser = require("body-parser");
const cors = require("cors");
const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());

// Connect to MongoDB
mongoose
  .connect(`mongodb+srv://${process.env.USER}:${process.env.PASS}@cluster0.9y22c.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));



// 1. Get all students
app.get("/students", async (req, res) => {
  try {
    const students = await Student.find();
    
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: "Error fetching students", error });
  }
});

// 2. Add a new student
app.post("/students", async (req, res) => {
    const { name, class: className, parentEmail } = req.body; 
  
    if (!name || !className || !parentEmail) {
      return res.status(400).json({ message: "All fields are required!" });
    }
  
    try {
      const newStudent = new Student({ name, class: className, parentEmail });
      await newStudent.save();
      res.json({ message: "Student added", student: newStudent });
    } catch (error) {
      res.status(500).json({ message: "Error adding student", error });
    }
  });
  
// 3. Mark attendance for a specific student and increase points
app.post("/students/:id/attendance", async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Increment attendance and points
    student.attendance = (student.attendance || 0) + 1;
    student.points = (student.points || 0) + 10; 
    await student.save();

    res.json({
      message: "Attendance and points updated",
      attendance: student.attendance,
      points: student.points,
    });
  } catch (error) {
    res.status(500).json({ message: "Error updating attendance", error });
  }
});

// 4. Increase points for a specific student
app.post("/students/:id/points", async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }


    student.points = (student.points || 0) + 20; 
    await student.save();

    res.json({ message: "Points updated", points: student.points });
  } catch (error) {
    res.status(500).json({ message: "Error updating points", error });
  }
});

// 5. Delete a student
app.delete("/students/:id", async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json({ message: "Student deleted", student });
  } catch (error) {
    res.status(500).json({ message: "Error deleting student", error });
  }
});

// 6. Get leaderboard (students sorted by points in descending order)
app.get("/leaderboard", async (req, res) => {
  try {
    const students = await Student.find().sort({ points: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: "Error fetching leaderboard", error });
  }
});

const nodemailer = require("nodemailer");

// Email route
app.post("/send-email", async (req, res) => {
  const { recipientEmail, subject, message } = req.body;

  if (!recipientEmail || !subject || !message) {
    return res.status(400).json({ error: "All fields are required" });
  }

  // Configure Nodemailer transport
  const transporter = nodemailer.createTransport({
    service: "gmail", 
    auth: {
      user: "zubair01rke@gmail.com", 
      pass: process.env.PASSWORD, 
    },
  });

  // Email options
  const mailOptions = {
    from: "zubair01rke@gmail.com", 
    to: recipientEmail, 
    subject: subject, 
    text: message, 
  };

  // Send the email
  try {
    await transporter.sendMail(mailOptions);
    res.status(200).json({ success: true, message: "Email sent successfully!" });
  } catch (error) {
    console.error("Error sending email:", error);
    res.status(500).json({ success: false, error: "Failed to send email" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});


