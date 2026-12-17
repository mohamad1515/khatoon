import { z } from "zod";

export const addressSchema = z.object({
  id: z.string(),
  recipientName: z.string(),
  phone: z.string(),
  province: z.string(),
  city: z.string(),
  postalCode: z.string(),
  addressLine: z.string(),
  isDefault: z.boolean(),
});
export type Address = z.infer<typeof addressSchema>;
