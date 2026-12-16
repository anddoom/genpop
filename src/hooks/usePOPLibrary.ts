import { useCallback, useState } from 'react';
import { MANUAL_TEMPLATES, POP_TEMPLATES } from '../data/templates';
import type {
  CustomPOPTemplate,
  ManualTemplateId,
  POPDocument,
  POPLibraryState,
  TemplateId,
} from '../types/pop';
import {
  buildCustomTemplateFromDocument,
  instantiateCustomTemplate,
  loadCustomTemplates,
  saveCustomTemplates,
} from '../utils/customTemplates';
import {
  clonePOPDocument,
  loadLibraryFromStorage,
  saveLibraryToStorage,
} from '../utils/storage';

export function usePOPLibrary() {
  const [library, setLibrary] = useState<POPLibraryState>(() => loadLibraryFromStorage());
  const [customTemplates, setCustomTemplates] = useState<CustomPOPTemplate[]>(() =>
    loadCustomTemplates()
  );
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string>(() => new Date().toISOString());

  const applyLibraryUpdate = useCallback(
    (updater: (prev: POPLibraryState) => POPLibraryState) => {
      setLibrary((prev) => {
        const next = updater(prev);
        const result = saveLibraryToStorage(next);
        if (!result.ok) {
          setStorageWarning(result.error ?? 'Erro ao salvar no navegador.');
        } else {
          setStorageWarning(null);
          setLastSavedAt(new Date().toISOString());
        }
        return next;
      });
    },
    []
  );

  const activeDocument =
    library.documents.find((doc) => doc.id === library.activeDocumentId) ??
    library.documents[0];

  const updateActiveDocument = useCallback(
    (updater: (prev: POPDocument) => POPDocument) => {
      applyLibraryUpdate((prev) => {
        const updatedAt = new Date().toISOString();
        const documents = prev.documents.map((doc) => {
          if (doc.id !== prev.activeDocumentId) return doc;
          const next = updater(doc);
          return { ...next, updatedAt };
        });
        return { ...prev, documents };
      });
    },
    [applyLibraryUpdate]
  );

  const selectDocument = useCallback(
    (documentId: string) => {
      applyLibraryUpdate((prev) => {
        if (!prev.documents.some((d) => d.id === documentId)) return prev;
        return { ...prev, activeDocumentId: documentId };
      });
    },
    [applyLibraryUpdate]
  );

  const createFromTemplate = useCallback(
    (templateId: TemplateId | ManualTemplateId) => {
      const allTemplates = [...POP_TEMPLATES, ...MANUAL_TEMPLATES];
      const tpl =
        allTemplates.find((t) => t.id === templateId) ?? POP_TEMPLATES[0];
      const newDoc = tpl.create();
      applyLibraryUpdate((prev) => ({
        activeDocumentId: newDoc.id,
        documents: [newDoc, ...prev.documents],
      }));
      return newDoc;
    },
    [applyLibraryUpdate]
  );

  const createFromCustomTemplate = useCallback(
    (customTemplateId: string) => {
      const tpl = customTemplates.find((t) => t.id === customTemplateId);
      if (!tpl) return null;
      const newDoc = instantiateCustomTemplate(tpl);
      applyLibraryUpdate((prev) => ({
        activeDocumentId: newDoc.id,
        documents: [newDoc, ...prev.documents],
      }));
      return newDoc;
    },
    [applyLibraryUpdate, customTemplates]
  );

  const saveCurrentAsTemplate = useCallback(
    (name: string, subtitle?: string) => {
      const created = buildCustomTemplateFromDocument(activeDocument, name, subtitle);
      setCustomTemplates((prev) => {
        const next = [created, ...prev];
        const result = saveCustomTemplates(next);
        if (!result.ok) {
          setStorageWarning(result.error ?? 'Erro ao salvar modelo no navegador.');
        } else {
          setStorageWarning(null);
        }
        return next;
      });
      return created;
    },
    [activeDocument]
  );

  const deleteCustomTemplate = useCallback((customTemplateId: string) => {
    setCustomTemplates((prev) => {
      const next = prev.filter((t) => t.id !== customTemplateId);
      saveCustomTemplates(next);
      return next;
    });
  }, []);

  const importDocument = useCallback(
    (doc: POPDocument) => {
      applyLibraryUpdate((prev) => ({
        activeDocumentId: doc.id,
        documents: [doc, ...prev.documents],
      }));
    },
    [applyLibraryUpdate]
  );

  const duplicateDocument = useCallback(
    (documentId: string) => {
      applyLibraryUpdate((prev) => {
        const target = prev.documents.find((d) => d.id === documentId);
        if (!target) return prev;
        const copy = clonePOPDocument(target);
        return {
          activeDocumentId: copy.id,
          documents: [copy, ...prev.documents],
        };
      });
    },
    [applyLibraryUpdate]
  );

  const deleteDocument = useCallback(
    (documentId: string) => {
      applyLibraryUpdate((prev) => {
        if (prev.documents.length <= 1) {
          const fallback = POP_TEMPLATES[0].create();
          return {
            activeDocumentId: fallback.id,
            documents: [fallback],
          };
        }
        const remaining = prev.documents.filter((d) => d.id !== documentId);
        const nextActive =
          prev.activeDocumentId === documentId ? remaining[0].id : prev.activeDocumentId;
        return {
          activeDocumentId: nextActive,
          documents: remaining,
        };
      });
    },
    [applyLibraryUpdate]
  );

  return {
    library,
    activeDocument,
    customTemplates,
    storageWarning,
    lastSavedAt,
    updateActiveDocument,
    selectDocument,
    createFromTemplate,
    createFromCustomTemplate,
    saveCurrentAsTemplate,
    deleteCustomTemplate,
    importDocument,
    duplicateDocument,
    deleteDocument,
  };
}
