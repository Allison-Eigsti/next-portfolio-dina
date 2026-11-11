import mongoose from "mongoose";
import imageSchema from "./schemas/imageSchema.js";

const projectSchema = new mongoose.Schema(
  {
    title: {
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

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    client: {
      type: String,
      trim: true,
    },

    agency: {
      type: String,
      trim: true,
    },

    year: {
      type: Number,
      // Validate at runtime so the maximum is not frozen at server start.
      validate: {
        validator(value) {
          if (value == null) return true;

          const maxYear = new Date().getFullYear() + 1;
          return Number.isInteger(value) && value >= 1900 && value <= maxYear;
        },
        message: (props) =>
          `${props.value} is not a valid year (1900–${new Date().getFullYear() + 1}).`,
      },
    },

    projectBriefing: {
      type: String,
      trim: true,
    },

    software: {
      type: [String],
      default: [],
    },

    tags: {
      type: [String],
      default: [],
    },

    thumbnail: imageSchema,

    // Array order is the display order within the project.
    images: [imageSchema],

    // Scoped per category, sorted ascending. New projects get (lowest - 1).
    displayOrder: {
      type: Number,
      required: true,
      default: 0,
    },

    published: {
      type: Boolean,
      required: true,
      default: false,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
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

projectSchema.index({ category: 1, displayOrder: 1 });

const Project =
  mongoose.models.Project || mongoose.model("Project", projectSchema);

export default Project;
