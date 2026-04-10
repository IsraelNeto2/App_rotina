export type RoutineCategory = "estudo" | "trabalho" | "projeto_pessoal";

export interface Routine {
  id: string;
  title: string;
  category: RoutineCategory;
  notes?: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRoutineInput {
  title: string;
  category: RoutineCategory;
  notes?: string;
}

export interface UpdateRoutineInput {
  title?: string;
  category?: RoutineCategory;
  notes?: string;
  completed?: boolean;
}
