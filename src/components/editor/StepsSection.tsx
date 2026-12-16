import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import type { POPDocument, StepBlock } from '../../types/pop';
import { createId } from '../../utils/id';
import { SortableStepCard } from './SortableStepCard';

interface StepsSectionProps {
  document: POPDocument;
  onChange: (patch: Partial<POPDocument>) => void;
}

export function StepsSection({ document, onChange }: StepsSectionProps) {
  const isManual = document.documentType === 'manual';

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = document.steps.findIndex((s) => s.id === active.id);
    const newIndex = document.steps.findIndex((s) => s.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    onChange({ steps: arrayMove(document.steps, oldIndex, newIndex) });
  };

  const handleMove = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= document.steps.length) return;
    onChange({ steps: arrayMove(document.steps, fromIndex, toIndex) });
  };

  const addStep = () => {
    const newStep: StepBlock = {
      id: createId('step'),
      title: '',
      role: '',
      action: '',
      substeps: [],
      callouts: [],
    };
    onChange({ steps: [...document.steps, newStep] });
  };

  const updateStep = (stepId: string, patch: Partial<StepBlock>) => {
    onChange({
      steps: document.steps.map((s) =>
        s.id === stepId ? { ...s, ...patch } : s
      ),
    });
  };

  const removeStep = (stepId: string) => {
    onChange({
      steps: document.steps.filter((s) => s.id !== stepId),
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Arraste pelo ícone lateral ou use as setas para reordenar os blocos.
        </p>
          <button
          type="button"
          onClick={addStep}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors cursor-pointer shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          {isManual ? 'Nova Seção' : 'Nova Etapa'}
        </button>
      </div>

      {document.steps.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center dark:border-slate-700 dark:bg-slate-800/40">
          <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
            {isManual
              ? 'Este manual ainda não possui capítulos ou seções cadastradas.'
              : 'Este procedimento ainda não possui etapas cadastradas.'}
          </p>
          <button
            type="button"
            onClick={addStep}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            {isManual ? 'Adicionar Primeira Seção' : 'Adicionar Primeira Etapa'}
          </button>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={document.steps.map((s) => s.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-3">
              {document.steps.map((step, index) => (
                <SortableStepCard
                  key={step.id}
                  step={step}
                  index={index}
                  total={document.steps.length}
                  primaryColor={document.primaryColor}
                  isManual={isManual}
                  onUpdate={(patch) => updateStep(step.id, patch)}
                  onMove={handleMove}
                  onRemove={() => removeStep(step.id)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}
