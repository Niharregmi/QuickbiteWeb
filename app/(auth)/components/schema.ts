import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signUpSchema = z
  .object({
    fullName: z.string().min(2, "Full name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Password must be at least 6 characters"),
    phoneNumber: z
      .string()
      .min(1, "Please enter your phone number")
      .length(10, "Phone number must be 10 digits"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

// Step 1 of restaurant signup: business details only. No API call happens on
// this step -- quickdine defers registration to step 2 (location setup).
export const restaurantSignUpSchema = z
  .object({
    restaurantName: z.string().min(2, "Please enter your restaurant name"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Password must be at least 6 characters"),
    phoneNumber: z
      .string()
      .min(1, "Please enter your phone number")
      .length(10, "Phone number must be 10 digits"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

// Step 2: location setup. This is the step that actually calls
// POST /restaurants/register.
export const restaurantLocationSchema = z.object({
  latitude: z
    .string()
    .min(1, "Required")
    .refine((v) => !Number.isNaN(Number(v)), "Enter a valid number")
    .refine((v) => Number(v) >= -90 && Number(v) <= 90, "Must be between -90 and 90"),
  longitude: z
    .string()
    .min(1, "Required")
    .refine((v) => !Number.isNaN(Number(v)), "Enter a valid number")
    .refine((v) => Number(v) >= -180 && Number(v) <= 180, "Must be between -180 and 180"),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type SignUpFormData = z.infer<typeof signUpSchema>;
export type RestaurantSignUpFormData = z.infer<typeof restaurantSignUpSchema>;
export type RestaurantLocationFormData = z.infer<typeof restaurantLocationSchema>;
