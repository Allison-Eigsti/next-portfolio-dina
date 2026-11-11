import mongoose from "mongoose";

// Image subdocument. _id stays enabled because the admin UI uses it as the
// drag-and-drop key, and reordering sends the ordered list of image ids.
const imageSchema = new mongoose.Schema({
  url: {
    type: String,
    required: true,
    trim: true,
  },

  publicId: {
    type: String,
    required: true,
    trim: true,
  },

  alt: {
    type: String,
    default: "",
    trim: true,
  },

  width: {
    type: Number,
    required: true,
    min: 1,
  },

  height: {
    type: Number,
    required: true,
    min: 1,
  },

  blurDataURL: {
    type: String,
  },
});

export default imageSchema;
