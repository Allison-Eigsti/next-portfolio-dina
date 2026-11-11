const mongoose = require("mongoose");

// schema para la configuración y información del sitio web
const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true, immutable: true },
    
    siteTitle: { type: String, required: true, trim: true },
    siteDescription: { type: String, trim: true, maxlength: 160 },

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

      cvUrl: { type: String, trim: true }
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

      availableForWork: { type: Boolean, default: false },

      location: {
        type: String,
        trim: true,
      },
    },

    socialLinks: {
      linkedin: {
        type: String,
        trim: true,
      },

      behance: {
        type: String,
        trim: true,
      },
    },
  },

  {
    timestamps: true,
  },
);

const SiteSettings = mongoose.model("siteSettings", siteSettingsSchema);

// Next.js hot reload re-runs this file, so reuse the model if it exists
module.exports =
  mongoose.models.SiteSettings ||
  mongoose.model("SiteSettings", siteSettingsSchema);
