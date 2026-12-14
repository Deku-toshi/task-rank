import { Rank } from "@/generated/prisma/enums";
import { z } from "zod";

export const CreateTaskSchema = z.object({
  title: z.string().trim().min(1, "タスクを入力してください").max(100, "100文字以内で入力してください"),
  rank: z.enum(Rank),
  targetDate: z.iso.date(),
  shouldCarryOver: z.stringbool().optional().default(false),
});

export const UpdateTaskSchema = z.object({
  id: z.uuid(),
  title: z.string().trim().min(1, "タスクを入力してください").max(100, "100文字以内で入力してください"),
  rank: z.enum(Rank),
  shouldCarryOver: z.stringbool().optional().default(false)
});

export const TaskIdSchema = z.object({
  id: z.uuid()
});

export const TaskCompleteSchema = z.object({
  id: z.uuid(),
  isCompleted: z.boolean()
});

export type CreateTask = z.infer<typeof CreateTaskSchema>;
export type UpdateTask = z.infer<typeof UpdateTaskSchema>;
export type TaskId = z.infer<typeof TaskIdSchema>;
export type TaskComplete = z.infer<typeof TaskCompleteSchema>;
export type ActionResult = { success: true }
  | { success: false, error: {
    id?: string[];
    title?: string[];
    rank?: string[];
    targetDate?: string[];
    shouldCarryOver?: string[];
    message?: string;
    isCompleted?: string[];
  }};
