// Express Variables Below =============================================
import express from "express";
const app = express();
// CORS Variables Below ================================================
import cors from "cors";
app.use(cors({ origin: "http://localhost:5173" }));
// Multer Variables Below ============================================== 
import multer from "multer";
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });
// Vision API Variables Below ==========================================
import vision from "@google-cloud/vision";
const client = new vision.ImageAnnotatorClient();


app.get("/api/health", (req, res) => {
  res.json({ message: "Connection is healthy!" });
});

// This post will catch the file upload and return the file information as JSON response
// I also asked ChatGPT to redo my entire app.post due to some issues I was having with the file entire code, despite trying my hardest, 
// I still couldn't do it, I did my best though and I learned a lot in the process of this entire day spent on it, but I had to ask for help to get it working,
// so the code below is a bit different than what I had before.
app.post(
  "/api/vision/labels",
  upload.single("file"),
  async (req, res) => {
    // ---------- Basic upload validation ----------
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    if (req.file.size > 5 * 1024 * 1024) {
      return res.status(400).json({ error: "File size exceeds 5MB limit" });
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/jpg"];
    if (!allowedTypes.includes(req.file.mimetype)) {
      return res
        .status(400)
        .json({ error: "Invalid file type. Only JPEG/PNG/JPG allowed." });
    }

    // ---------- Vision calls + combine candidates ----------
    try {
      const image = { content: req.file.buffer };

      // Call the 3 “experts”
      const [labelResult] = await client.labelDetection({ image });
      const [logoResult] = await client.logoDetection({ image });
      const [webResult] = await client.webDetection({ image });

      const labelAnns = labelResult.labelAnnotations || [];
      const logoAnns = logoResult.logoAnnotations || [];
      const bestGuesses = webResult.webDetection?.bestGuessLabels || [];
      const webEntities = webResult.webDetection?.webEntities || [];

      // 1) Vehicle/body-style candidates from general labels
      const vehicleTypeKeywords = new Set([
        "car",
        "vehicle",
        "sedan",
        "suv",
        "truck",
        "van",
        "coupe",
        "hatchback",
        "convertible",
        "pickup truck",
        "station wagon",
      ]);

      const typeCandidates = Array.from(
        new Set(
          labelAnns
            .map((a) => (a.description || "").toLowerCase())
            .filter((desc) => vehicleTypeKeywords.has(desc))
        )
      ).slice(0, 5);

      // 2) Make/brand candidates from logo detection
      const makeCandidates = Array.from(
        new Set([
          ...logoAnns.map((a) => a.description).filter(Boolean),
          ...webEntities
            .filter((e) => (e.score ?? 0) >= 0.4)
            .map((e) => e.description)
            .filter(Boolean),
        ])
      ).slice(0, 5);


      // Extra: Add web entities as potential make/model hints
      const webMakeCandidates = Array.from(
        new Set(
          webEntities
            .filter((e) => (e.score ?? 0) >= 0.4)   // keep decent-confidence entities
            .map((e) => e.description)
            .filter(Boolean)
        )
      ).slice(0, 10);


      // 3) Model-ish candidates from web best guesses
      const modelCandidates = Array.from(
        new Set(
          bestGuesses
            .map((g) => g.label)
            .filter(Boolean)
        )
      ).slice(0, 5);

      return res.json({
        file: {
          originalname: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
        },
        typeCandidates,
        makeCandidates,
        modelCandidates,
        notes: [
          "Image-only best effort. Exact year/manufacture date is usually not reliable from a photo alone.",
        ],
      });
    } catch (error) {
      console.error("Error processing image:", error);
      return res.status(500).json({
        error: "Failed to process image",
        details: error?.message,
      });
    }
  }
);

app.post("/api/vision/labels", upload.single("file"), (req, res) => {
  console.log(req.file);

  res.json({
    typeCandidates: [],
    makeCandidates: [],
    modelCandidates: [],
  });
});


// End of API endpoints ==============================
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});