import { randomUUID } from "node:crypto";
import {
  CreateRoutineInput,
  Routine,
  RoutineCategory,
  UpdateRoutineInput,
} from "../types/routine";

const routines: Routine[] = [
  {
    id: randomUUID(),
    title: "Revisar TypeScript por 30 minutos",
    category: "estudo",
    notes: "Focar em tipos utilitarios e generics.",
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: randomUUID(),
    title: "Planejar sprint pessoal",
    category: "projeto_pessoal",
    notes: "Definir 3 entregas-chave da semana.",
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const categoryOrder: RoutineCategory[] = ["estudo", "trabalho", "projeto_pessoal"];

const sortRoutines = (items: Routine[]): Routine[] => {
  return [...items].sort((a, b) => {
    if (a.completed !== b.completed) {
      return Number(a.completed) - Number(b.completed);
    }

    if (a.category !== b.category) {
      return categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category);
    }

    return a.createdAt.localeCompare(b.createdAt);
  });
};

export const routineStore = {
  list: (): Routine[] => sortRoutines(routines),

  findById: (id: string): Routine | undefined => {
    return routines.find((routine) => routine.id === id);
  },

  create: (input: CreateRoutineInput): Routine => {
    const now = new Date().toISOString();

    const routine: Routine = {
      id: randomUUID(),
      title: input.title.trim(),
      category: input.category,
      notes: input.notes?.trim() || undefined,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };

    routines.push(routine);
    return routine;
  },

  update: (id: string, input: UpdateRoutineInput): Routine | undefined => {
    const routine = routines.find((item) => item.id === id);
    if (!routine) {
      return undefined;
    }

    if (input.title !== undefined) {
      routine.title = input.title.trim();
    }

    if (input.category !== undefined) {
      routine.category = input.category;
    }

    if (input.notes !== undefined) {
      routine.notes = input.notes.trim() || undefined;
    }

    if (input.completed !== undefined) {
      routine.completed = input.completed;
    }

    routine.updatedAt = new Date().toISOString();
    return routine;
  },

  toggle: (id: string): Routine | undefined => {
    const routine = routines.find((item) => item.id === id);
    if (!routine) {
      return undefined;
    }

    routine.completed = !routine.completed;
    routine.updatedAt = new Date().toISOString();
    return routine;
  },

  remove: (id: string): boolean => {
    const index = routines.findIndex((routine) => routine.id === id);
    if (index === -1) {
      return false;
    }

    routines.splice(index, 1);
    return true;
  },
};
