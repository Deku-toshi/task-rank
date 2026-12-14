import "server-only";
import prisma from "../prisma";
import { toDbDate } from "../date";

export const getTaskByDay = async (isoDate: string) => {
  const tasks = await prisma.task.findMany({
    where: {targetDate: toDbDate(isoDate)},
    orderBy: [
      {rank: "asc"},
      {isCompleted: "asc"},
      {createdAt: "asc"}
    ],
  });
  return tasks;
};
