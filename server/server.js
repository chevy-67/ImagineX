const express = require("express");
const path = require("path");
const { spawn } = require("child_process");
const fs = require("fs");

const app = express();

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "..")));

// Route to generate image
app.post("/prompt", async (req, res) => {
  const { prompt } = req.body;

  if (!prompt || typeof prompt !== "string") {
    return res.status(400).json({ success: false, error: "Invalid prompt" });
  }

  try {
    // Call Python script with the prompt
    const pythonProcess = spawn("python", [
      path.join(__dirname, "src/main.py"),
      prompt,
    ]);

    let output = "";
    let errorOutput = "";

    pythonProcess.stdout.on("data", (data) => {
      output += data.toString();
    });

    pythonProcess.stderr.on("data", (data) => {
      errorOutput += data.toString();
    });

    pythonProcess.on("close", (code) => {
      if (code !== 0) {
        console.error("Python error:", errorOutput);
        return res.status(500).json({
          success: false,
          error: "Image generation failed: " + errorOutput,
        });
      }

      const imagePath = output.trim();

      // Read the image file and convert to base64
      fs.readFile(imagePath, (err, data) => {
        if (err) {
          return res.status(500).json({
            success: false,
            error: "Failed to read generated image",
          });
        }

        // Convert image to base64 for sending to frontend
        const base64Image = data.toString("base64");
        const mimeType = imagePath.endsWith(".png")
          ? "image/png"
          : "image/jpeg";
        const imageData = `data:${mimeType};base64,${base64Image}`;

        res.json({
          success: true,
          image: imageData,
          path: imagePath,
        });

        // Clean up the image file after sending (optional)
        // fs.unlink(imagePath, (err) => {
        //     if (err) console.error('Failed to delete temp image:', err);
        // });
      });
    });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
