import mongoose from "mongoose";
import imageSchema from "./schemas/imageSchema.js";

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    description: {
      type: String,
      trim: true,
    },

    thumbnail: imageSchema,

    // Home page thumbnail order. New categories should be assigned
    // (lowest in the collection) - 1 by the admin layer so they appear first.
    displayOrder: {
      type: Number,
      required: true,
      default: 0,
    },

    seoTitle: {
      type: String,
      trim: true,
    },

    seoDescription: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

categorySchema.index({ displayOrder: 1, createdAt: 1 });

const Category =
  mongoose.models.Category || mongoose.model("Category", categorySchema);

export default Category;
