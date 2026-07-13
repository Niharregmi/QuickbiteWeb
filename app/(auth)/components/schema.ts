import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  remember: z.boolean().optional(),
});

export const signUpSchema = z
  .object({
    fullName: z.string().min(2, "Full name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Password must be at least 6 characters"),
    phoneNumber: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export const restaurantSignUpSchema = z
  .object({
    fullName: z.string().min(2, "Full name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Password must be at least 6 characters"),
    phoneNumber: z.string().optional(),
    restaurantName: z.string().min(2, "Restaurant name must be at least 2 characters"),
    address: z.string().optional(),
    latitude: z
      .string()
      .min(1, "Latitude is required")
      .refine((v) => !Number.isNaN(Number(v)), "Latitude must be a number"),
    longitude: z
      .string()
      .min(1, "Longitude is required")
      .refine((v) => !Number.isNaN(Number(v)), "Longitude must be a number"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type LoginFormData = z.infer<typeof loginSchema>;
export type SignUpFormData = z.infer<typeof signUpSchema>;
export type RestaurantSignUpFormData = z.infer<typeof restaurantSignUpSchema>;
