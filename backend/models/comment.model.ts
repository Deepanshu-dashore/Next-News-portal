import mongoose, { Schema, model, models } from "mongoose";

const commentSchema = new Schema(
  {
    articleId: { type: mongoose.Types.ObjectId, ref: "Artical", required: true },
    userId: { type: mongoose.Types.ObjectId, ref: "User" },
    authorName: { type: String, required: true, trim: true, maxlength: 80 },
    authorEmail: { type: String, trim: true, lowercase: true, maxlength: 120 },
    content: { type: String, required: true, trim: true, maxlength: 1500 },
    status: {
      type: String,
      enum: ["approved", "pending", "rejected"],
      default: "approved",
    },
    likes: { type: [String], default: [] },
  },
  { timestamps: true }
);

commentSchema.index({ articleId: 1, status: 1, createdAt: -1 });

export const Comment = models.Comment || model("Comment", commentSchema);
