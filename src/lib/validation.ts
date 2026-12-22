import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(80),
  email: z.string().trim().email("Please enter a valid email.").max(120),
  brief: z.string().trim().min(10, "Please add a few more details (10+ characters).").max(2000),
  token: z.string().max(4096).optional(),
  company: z.string().max(200).optional(), // honeypot: must stay empty
});

export const metricSchema = z.object({ slug: z.string().max(60) });

export const errorReportSchema = z.object({
  message: z.string().max(300),
  digest: z.string().max(100).optional(),
  path: z.string().max(200).optional(),
});
