import express from "express";
import dotenv from "dotenv";
dotenv.config();

import cors from "cors";
import multer from "multer";

import Save from "./Database/save.js";
import connectDB from "./Database/Config.js";
import User from "./Database/User.js";
import Recipe from "./Database/Recipe.js";



const app = express();
app.use(express.json());
app.use(cors());
app.use("/uploads", express.static("uploads"));
connectDB(); // 🔥 IMPORTANT

app.get("/", (req, res) => {
  res.send("This is Backend");
});

app.post("/Register", async (req, res) => {
  let user = new User(req.body);
  let result = await user.save();
  res.send(result);
});

app.post("/Login", async (req, res) => {
  console.log(req.body);
  if (req.body.password && req.body.email) {
    let user = await User.findOne(req.body);
    if (user) {
      res.send(user);
    } else {
      res.send({ result: "No User Found" });
    }
  } else {
    res.send({ result: "Wrong Entry" });
  }
});

/* MULTER */

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname);
  },
});
const upload = multer({ storage: storage });

// Recipe model

app.post("/AddRecipe", upload.single("photo"), async (req, res) => {
  try {
    console.log(req.file);

    const { error } = Recipe.validate(req.body);
    if (error) {
      return res.status(400).send(error.details[0].message);
    }

    const recipe = new Recipe({
      ...req.body,
      photo: req.file ? req.file.path : null,
    });

    const result = await recipe.save();
    console.log(result);

    res.send(result);
  } catch (error) {
    console.error("Error saving recipe:", error);
    res
      .status(500)
      .send(
        "An error occurred while adding the recipe. Please try again later."
      );
  }
});

/* Get Recipe Api */

app.get("/Recipe", async (req, res) => {
  let recipe = await Recipe.find();
  if (recipe.length > 0) {
    res.send(recipe);
  } else {
    res.send({ result: "No Recipe" });
  }
});

/* Get Recipe by Id Api */

app.get("/Recipe/:id", async (req, res) => {
  const id = req.params.id;
  try {
    let recipe = await Recipe.findById(id);
    if (recipe) {
      res.send(recipe);
      console.log("----->");
    } else {
      res.status(404).send({ error: "Recipe not found" });
    }
  } catch (error) {
    console.error("Error retrieving recipe:", error);
    res.status(500).send({ error: "Internal server error" });
  }
});

/* SEARCH */

app.get("/search/:key", async (req, res) => {
  let result = await Recipe.find({
    $or: [
      { name: { $regex: req.params.key } },
      { title: { $regex: req.params.key } },
      { recipeTitle: { $regex: req.params.key } },
    ],
  });
  res.send(result);
});

/* Post Save  */
app.post("/save", async (req, res) => {
  try {
    const { photo, recipeTitle, about, keywords, steps, ingredients } =
      req.body;

    if (
      !photo ||
      !recipeTitle ||
      !about ||
      !keywords ||
      !steps ||
      !ingredients
    ) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const newSave = new Save({
      photo,
      recipeTitle,
      about,
      keywords,
      steps,
      ingredients,
    });

    const savedRecipe = await newSave.save();

    const savedRecipeId = savedRecipe._id;

    res
      .status(201)
      .json({ message: "Recipe saved successfully", id: savedRecipeId });
    console.log("Recipe saved successfully with ID:", savedRecipeId);
  } catch (err) {
    console.error("Error saving recipe", err);
    res.status(500).json({ message: "Error saving recipe" });
  }
});

/* Get Save  */

app.get("/saved-recipes", async (req, res) => {
  try {
    const savedRecipes = await Save.find();

    const formattedRecipes = savedRecipes.map((recipe) => ({
      _id: recipe._id,
      photo: recipe.photo,
      recipeTitle: recipe.recipeTitle,
      about: recipe.about,
      keywords: recipe.keywords,
      steps: recipe.steps,
      ingredients: recipe.ingredients,
    }));

    res.status(200).json(formattedRecipes);
  } catch (err) {
    console.error("Error fetching saved recipes", err);
    res.status(500).json({ message: "Error fetching saved recipes" });
  }
});

/* Delete */

app.delete("/saved-recipes/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const deletedRecipe = await Save.findByIdAndDelete(id);
    if (!deletedRecipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }
    res.status(200).json({ message: "Recipe deleted successfully" });
  } catch (err) {
    console.error("Error deleting recipe", err);
    res.status(500).json({ message: "Error deleting recipe" });
  }
});

/* DELETE */

app.delete("/recipes/:id", async (req, res) => {
  const recipeId = req.params.id;

  try {
    const deletedRecipe = await Recipe.findByIdAndDelete(recipeId);

    if (deletedRecipe) {
      res.status(200).json({ message: "Recipe deleted successfully" });
    } else {
      res.status(404).json({ error: "Recipe not found" });
    }
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

/* EDIT */

app.put("/recipes/:id", async (req, res) => {
  const recipeId = req.params.id;

  try {
    const updatedRecipe = await Recipe.findByIdAndUpdate(recipeId, req.body, {
      new: true,
    });
    res.status(200).json(updatedRecipe);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// app.listen(5000, console.log("Server is running"));
// const PORT = process.env.PORT || 5000;

// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });


export default app;

