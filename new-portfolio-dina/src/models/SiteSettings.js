import mongoose from "mongoose";
import imageSchema from "./schemas/imageSchema.js";

const httpsUrl = {
  validator(value) {
    return !value || /^https:\/\//i.test(value);
  },
  message: "Social links must start with https://",
};

// Singleton settings document. key defaults to "main" and is unique, so the
// application always reads findOne({ key: "main" }).
const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "main",
      unique: true,
      immutable: true,
    },

    siteTitle: {
      type: String,
      required: true,
      trim: true,
    },

    siteDescription: {
      type: String,
      trim: true,
      maxlength: 160,
    },

    about: {
      bio: {
        type: String,
        required: true,
        trim: true,
      },

      portrait: imageSchema,

      software: {
        type: [String],
        default: [],
      },

      languages: {
        type: [String],
        default: [],
      },

      // Kept from the legacy schema for data compatibility. No public page
      // currently renders it; the admin can use it for a future CV link.
      cvUrl: {
        type: String,
        trim: true,
      },
    },

    contact: {
      email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
      },

      phone: {
        type: String,
        trim: true,
      },

      availableForWork: {
        type: Boolean,
        default: false,
      },

      location: {
        type: String,
        trim: true,
      },
    },

    socialLinks: {
      linkedin: {
        type: String,
        trim: true,
        validate: httpsUrl,
      },

      behance: {
        type: String,
        trim: true,
        validate: httpsUrl,
      },
    },
  },
  {
    timestamps: true,
    collection: "sitesettings",
  },
);

const SiteSettings =
  mongoose.models.SiteSettings ||
  mongoose.model("SiteSettings", siteSettingsSchema);

export default SiteSettings;
