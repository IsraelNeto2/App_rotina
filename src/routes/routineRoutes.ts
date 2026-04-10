import { Router } from "express";
import { z } from "zod";
import { routineStore } from "../repository/routineRepository";

const routineSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "O titulo deve ter pelo menos 3 caracteres.")
    .max(120, "O titulo deve ter no maximo 120 caracteres."),
  category: z.enum(["estudo", "trabalho", "projeto_pessoal"]),
  notes: z
    .string()
    .trim()
    .max(240, "As anotacoes devem ter no maximo 240 caracteres.")
    .optional(),
});

const routineUpdateSchema = routineSchema.partial().extend({
  completed: z.boolean().optional(),
});

export const routineRoutes = Router();

routineRoutes.get("/", (_request, response) => {
  response.json(routineStore.list());
});

routineRoutes.post("/", (request, response) => {
  const parsed = routineSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({
      message: "Dados invalidos para criar rotina.",
      issues: parsed.error.flatten(),
    });
    return;
  }

  const created = routineStore.create(parsed.data);
  response.status(201).json(created);
});

routineRoutes.put("/:id", (request, response) => {
  const parsed = routineUpdateSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({
      message: "Dados invalidos para atualizar rotina.",
      issues: parsed.error.flatten(),
    });
    return;
  }

  const updated = routineStore.update(request.params.id, parsed.data);
  if (!updated) {
    response.status(404).json({ message: "Rotina nao encontrada." });
    return;
  }

  response.json(updated);
});

routineRoutes.patch("/:id/toggle", (request, response) => {
  const updated = routineStore.toggle(request.params.id);
  if (!updated) {
    response.status(404).json({ message: "Rotina nao encontrada." });
    return;
  }

  response.json(updated);
});

routineRoutes.delete("/:id", (request, response) => {
  const deleted = routineStore.remove(request.params.id);
  if (!deleted) {
    response.status(404).json({ message: "Rotina nao encontrada." });
    return;
  }

  response.status(204).send();
});
