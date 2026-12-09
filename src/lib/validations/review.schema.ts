import { z } from "zod";

export const reviewSchema = z.object({
  rating: z.coerce
    .number({ message: "Select a rating between 1 and 5" })
    .int()
    .min(1, "Minimum rating is 1 star")
    .max(5, "Maximum rating is 5 stars"),
  comment: z
    .string()
    .trim()
    .min(5, "Review must be at least 5 characters")
    .max(1000, "Review must be under 1000 characters"),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
