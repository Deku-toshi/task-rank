"use server"

import type { ActionResult } from "../schemas/task";
import type { Task } from "@/generated/prisma/client";

import { toDbDate } from "../date";
import prisma from "../prisma";
import { CreateTaskSchema, TaskCompleteSchema, TaskIdSchema, UpdateTaskSchema } from "../schemas/task";
import { z } from "zod";
import { revalidatePath } from 'next/cache';

export const createTask = async (prevState: ActionResult | null, formData: FormData): Promise<ActionResult> => {
  const title = formData.get("title");
  const rank = formData.get("rank");
  const targetDate = formData.get("targetDate");
  const shouldCarryOver = formData.get("shouldCarryOver") ?? undefined;

  const taskFormData = {title, rank, targetDate, shouldCarryOver};
  const parsedTask = CreateTaskSchema.safeParse(taskFormData);

  if (!parsedTask.success) return { success: false, error: z.flattenError(parsedTask.error).fieldErrors };

  const id = crypto.randomUUID();

  try {
    await prisma.task.create({
      data: {
        id,
        originId: id,
        title: parsedTask.data.title,
        rank: parsedTask.data.rank,
        targetDate: toDbDate(parsedTask.data.targetDate),
        shouldCarryOver: parsedTask.data.shouldCarryOver,
      },
    });
  } catch {
    return {success: false, error: {message: "タスクの作成に失敗しました"}};
  }

  revalidatePath('/');

  return { success: true};
};

export const updateTask = async (prevState: ActionResult | null, formData: FormData): Promise<ActionResult> => {
  const id = formData.get("id");
  const title = formData.get("title");
  const rank = formData.get("rank");
  const shouldCarryOver = formData.get("shouldCarryOver") ?? undefined;

  const taskFormData = {id, title, rank, shouldCarryOver};
  const parsedUpdateTask = UpdateTaskSchema.safeParse(taskFormData);

  if (!parsedUpdateTask.success) return {success: false, error: z.flattenError(parsedUpdateTask.error).fieldErrors};

  try {
    await prisma.task.update({
      where: {
        id: parsedUpdateTask.data.id
      },
      data: {
        title: parsedUpdateTask.data.title,
        rank: parsedUpdateTask.data.rank,
        shouldCarryOver: parsedUpdateTask.data.shouldCarryOver,
      },
    });
  } catch {
    return {success: false, error: {message: "タスクの更新に失敗しました"}};
  }

  revalidatePath('/');

  return { success: true};
};

export const deleteTask = async (id: string): Promise<ActionResult>  => {
  const parsedTaskId = TaskIdSchema.safeParse({ id });

  if (!parsedTaskId.success) return {success: false, error: z.flattenError(parsedTaskId.error).fieldErrors};

  try {
    const task: Task | null = await prisma.task.findUnique({ where: { id:  parsedTaskId.data.id} });
    if (task === null) return {success: false, error: {message: "タスクがありません"}};
    const tasks: Task[] = await prisma.task.findMany({
      where: {
        originId: task.originId
      },
      orderBy: {
      targetDate: "desc"
      },
      take: 2
    });
    if ((tasks[0].id === task.id) && (tasks[1])) {
      await prisma.$transaction([
        prisma.task.delete({where: {id: task.id}}),
        prisma.task.update({where: {id: tasks[1].id}, data: {shouldCarryOver: false}})
      ]);
    } else {
      await prisma.task.delete({ where: {id: task.id} });
    }
  } catch {
    return {success: false, error: {message: "タスクの削除に失敗しました"}};
  }

  revalidatePath('/');

  return { success: true};
};

export const setTaskComplete = async (id: string, isCompleted: boolean): Promise<ActionResult> => {
  const parsedTaskComplete = TaskCompleteSchema.safeParse({id, isCompleted});

  if (!parsedTaskComplete.success) return {success: false, error: z.flattenError(parsedTaskComplete.error).fieldErrors};

  try {
    const task: Task | null = await prisma.task.findUnique({where: {id: parsedTaskComplete.data.id}});
    if (task === null) return {success: false, error: {message: "タスクがありません"}};
    await prisma.task.updateMany({
      where: {
        id: parsedTaskComplete.data.id,
        isCompleted: !parsedTaskComplete.data.isCompleted
      },
      data: {
        isCompleted: parsedTaskComplete.data.isCompleted,
        completedAt: parsedTaskComplete.data.isCompleted ?  new Date() : null
      }
    });
  } catch {
    return {success: false, error: {message: "タスクの更新に失敗しました"}};
  }

  revalidatePath('/');

  return { success: true};
};
