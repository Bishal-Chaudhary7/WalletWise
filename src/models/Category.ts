import mongoose, { Schema, models, model } from "mongoose";

const CategorySchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: ["income", "expense"],
      required: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

CategorySchema.index({ userId: 1, name: 1, type: 1 }, { unique: true });

const Category = models.Category || model("Category", CategorySchema);

export default Category;
