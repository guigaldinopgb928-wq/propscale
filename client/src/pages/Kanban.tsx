import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, Edit2, GripVertical, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Task {
  id: string;
  title: string;
  description: string;
  status: "todo" | "in-progress" | "done";
  priority: "low" | "medium" | "high";
  createdAt: Date;
}

const COLUMNS = [
  { id: "todo", title: "A Fazer", color: "bg-slate-100" },
  { id: "in-progress", title: "Em Progresso", color: "bg-blue-100" },
  { id: "done", title: "Concluído", color: "bg-green-100" },
];

export default function Kanban() {
  const [, navigate] = useLocation();
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: "1",
      title: "Criar conteúdo viral para Instagram",
      description: "Roteiro de vídeo com gancho, desenvolvimento e CTA",
      status: "todo",
      priority: "high",
      createdAt: new Date(),
    },
    {
      id: "2",
      title: "Gerar anúncio para imóvel",
      description: "Copywriting persuasivo com oferta especial",
      status: "in-progress",
      priority: "high",
      createdAt: new Date(),
    },
  ]);

  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDescription, setNewTaskDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const addTask = () => {
    if (!newTaskTitle.trim()) return;

    const newTask: Task = {
      id: Date.now().toString(),
      title: newTaskTitle,
      description: newTaskDescription,
      status: "todo",
      priority: "medium",
      createdAt: new Date(),
    };

    setTasks([...tasks, newTask]);
    setNewTaskTitle("");
    setNewTaskDescription("");
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  const moveTask = (id: string, newStatus: "todo" | "in-progress" | "done") => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, status: newStatus } : task
      )
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "text-red-600 bg-red-50";
      case "medium":
        return "text-yellow-600 bg-yellow-50";
      case "low":
        return "text-green-600 bg-green-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header with Back Button */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Kanban Board</h1>
            <p className="text-muted-foreground">Gerencie suas tarefas de conteúdo e anúncios</p>
          </div>
          <Button
            onClick={() => navigate("/chat")}
            variant="outline"
            className="gap-2 flex items-center"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para Chat
          </Button>
        </div>

        {/* Add Task Form */}
        <Card>
          <CardHeader>
            <CardTitle>Adicionar Nova Tarefa</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Título da tarefa..."
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addTask()}
            />
            <Input
              placeholder="Descrição (opcional)..."
              value={newTaskDescription}
              onChange={(e) => setNewTaskDescription(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addTask()}
            />
            <Button onClick={addTask} className="w-full gap-2">
              <Plus className="w-4 h-4" />
              Adicionar Tarefa
            </Button>
          </CardContent>
        </Card>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {COLUMNS.map((column) => (
            <div key={column.id} className={`${column.color} rounded-lg p-4 min-h-96`}>
              <h2 className="font-bold text-lg mb-4 text-foreground">{column.title}</h2>

              <div className="space-y-3">
                <AnimatePresence>
                  {tasks
                    .filter((task) => task.status === column.id)
                    .map((task) => (
                      <motion.div
                        key={task.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="bg-white rounded-lg p-4 shadow-md hover:shadow-lg transition-shadow"
                      >
                        <div className="flex items-start gap-2 mb-2">
                          <GripVertical className="w-4 h-4 text-gray-400 mt-1 flex-shrink-0" />
                          <div className="flex-1">
                            <h3 className="font-semibold text-foreground">{task.title}</h3>
                            {task.description && (
                              <p className="text-sm text-muted-foreground mt-1">
                                {task.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <span
                            className={`text-xs font-semibold px-2 py-1 rounded ${getPriorityColor(
                              task.priority
                            )}`}
                          >
                            {task.priority === "high"
                              ? "Alta"
                              : task.priority === "medium"
                              ? "Média"
                              : "Baixa"}
                          </span>

                          <div className="flex gap-1">
                            {column.id !== "done" && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() =>
                                  moveTask(
                                    task.id,
                                    column.id === "todo"
                                      ? "in-progress"
                                      : "done"
                                  )
                                }
                              >
                                →
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => deleteTask(task.id)}
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                </AnimatePresence>

                {tasks.filter((task) => task.status === column.id).length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <p className="text-sm">Nenhuma tarefa aqui</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Estatísticas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-slate-600">
                  {tasks.filter((t) => t.status === "todo").length}
                </p>
                <p className="text-sm text-muted-foreground">A Fazer</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600">
                  {tasks.filter((t) => t.status === "in-progress").length}
                </p>
                <p className="text-sm text-muted-foreground">Em Progresso</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-green-600">
                  {tasks.filter((t) => t.status === "done").length}
                </p>
                <p className="text-sm text-muted-foreground">Concluído</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
