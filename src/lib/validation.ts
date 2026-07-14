import { z } from "zod";
import { isSafeImageDataUrl } from "@/lib/security";

const optionalText = (max: number) => z.union([z.string().trim().max(max), z.literal(""), z.null()]).optional();
const optionalDate = z.union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.literal(""), z.null()]).optional();
const imageField = z.union([z.string(), z.literal(""), z.null()]).optional().refine(
  (value) => value === undefined || value === null || value === "" || isSafeImageDataUrl(value),
  "Format d’image non autorisé ou fichier trop volumineux",
);

export const memberStatusValues = ["single", "couple", "married", "divorced", "widowed"] as const;
export const receptionStatusValues = ["received", "not_received", "pending"] as const;
export const appreciationValues = ["in_progress", "separated", "successful"] as const;

export const memberInputSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  residence: optionalText(200),
  phone: optionalText(30),
  profession: optionalText(150),
  status: z.enum(memberStatusValues).optional(),
  receptionStatus: z.enum(receptionStatusValues).optional(),
  observations: optionalText(2000),
  idPhoto: imageField,
  fullPhoto: imageField,
}).strict();

export const publicMemberInputSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  residence: z.string().trim().min(1).max(200),
  phone: z.string().trim().min(8).max(30),
  profession: z.string().trim().min(1).max(150),
  status: z.enum(memberStatusValues),
  observations: optionalText(2000),
  idPhoto: imageField,
  fullPhoto: imageField,
}).strict();

const coupleSchema = z.object({
  member1Id: z.union([z.string().uuid(), z.literal(""), z.null()]).optional(),
  member1Name: optionalText(200),
  member1Phone: optionalText(30),
  member2Id: z.union([z.string().uuid(), z.literal(""), z.null()]).optional(),
  member2Name: optionalText(200),
  member2Phone: optionalText(30),
  visitDate: optionalDate,
  meetingDate: optionalDate,
  imamMeetingDate: optionalDate,
  appreciation: z.enum(appreciationValues).optional(),
  observations: optionalText(2000),
}).strict().superRefine((value, context) => {
  if (!value.member1Id && !value.member1Name && !value.member2Id && !value.member2Name) {
    context.addIssue({ code: "custom", message: "Au moins un membre du couple est requis", path: ["member1Name"] });
  }
  if (value.member1Id && value.member2Id && value.member1Id === value.member2Id) {
    context.addIssue({ code: "custom", message: "Les deux membres doivent être différents", path: ["member2Id"] });
  }
});

export const coupleInputSchema = coupleSchema;

export const meetingInputSchema = z.object({
  person1Name: z.string().trim().min(1).max(200),
  person1Phone: optionalText(30),
  person2Name: z.string().trim().min(1).max(200),
  person2Phone: optionalText(30),
  meetingDate: optionalDate,
  observations: optionalText(2000),
}).strict();

export const settingsInputSchema = z.object({
  logo: z.union([z.string(), z.literal(""), z.null()]).optional().refine(
    (value) => value === undefined || value === null || value === "" || isSafeImageDataUrl(value),
    "Le logo doit être une image PNG, JPEG ou WebP de 2 Mo maximum",
  ),
  agencyName: z.string().trim().min(2).max(200).optional(),
}).strict();

export function validationMessage(error: z.ZodError) {
  return error.issues[0]?.message || "Les données envoyées sont invalides";
}
