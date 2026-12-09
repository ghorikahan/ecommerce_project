import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export type RevenueType = "SALE" | "REFUND";

export interface IRevenueEntry extends Document {
  order: Types.ObjectId;
  type: RevenueType;
  amount: number;
  createdAt: Date;
}

const RevenueEntrySchema = new Schema<IRevenueEntry>(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    type: { type: String, enum: ["SALE", "REFUND"], required: true },
    amount: { type: Number, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

RevenueEntrySchema.index({ createdAt: -1 });
RevenueEntrySchema.index({ order: 1, type: 1 }, { unique: true });

export const RevenueEntry: Model<IRevenueEntry> =
  mongoose.models.RevenueEntry ||
  mongoose.model<IRevenueEntry>("RevenueEntry", RevenueEntrySchema);
