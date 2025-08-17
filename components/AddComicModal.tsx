
import React, { useState, useEffect } from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';
import { Checkbox } from './ui/Checkbox';
import { Comic } from '../types';

interface AddComicModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddComic: (newComic: Omit<Comic, 'id'>) => void; 
}

export const AddComicModal: React.FC<AddComicModalProps> = ({ isOpen, onClose, onAddComic }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState<string | undefined>(undefined); 
  const [isPublic, setIsPublic] = useState(true); 

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setDescription('');
      setCoverImageUrl(undefined);
      setIsPublic(true); 
    }
  }, [isOpen]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverImageUrl(reader.result as string); 
      };
      reader.readAsDataURL(file);
    } else {
      setCoverImageUrl(undefined);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert("El título del cómic es obligatorio.");
      return;
    }
    onAddComic({ title, description, coverImageUrl, isPublic }); 
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Añadir Nuevo Cómic a la Biblioteca"
      size="lg"
      footerContent={
        <div className="flex justify-end space-x-3">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} type="submit" form="add-comic-form" variant="primary">
            Añadir Cómic
          </Button>
        </div>
      }
    >
      <form id="add-comic-form" onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Título del Cómic"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ej: Las Crónicas de Valerius Vol. 1: El Despertar"
          required
          autoFocus
        />
        <Textarea
          label="Descripción Breve (Opcional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Un resumen conciso de la trama o el contenido principal del cómic."
          rows={3}
        />
        <div>
          <label htmlFor="coverImageUrl" className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
            Portada del Cómic (Opcional)
          </label>
          <Input
            type="file"
            id="coverImageUrl"
            name="coverImageUrl"
            accept="image/*"
            onChange={handleImageUpload}
            className="block w-full text-sm text-neutral-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 dark:file:bg-indigo-800/50 file:text-indigo-700 dark:file:text-indigo-300 hover:file:bg-indigo-100 dark:hover:file:bg-indigo-700"
          />
          {coverImageUrl && (
            <div className="mt-4 p-3 bg-neutral-50 dark:bg-neutral-700/30 rounded-lg">
              <p className="text-xs text-neutral-600 dark:text-neutral-300 mb-2">Vista previa de la portada:</p>
              <img src={coverImageUrl} alt="Vista previa de portada" className="max-h-48 rounded-md border border-neutral-300 dark:border-neutral-600 shadow-sm" />
            </div>
          )}
        </div>
        <Checkbox
          label="Hacer este cómic público (visible en galerías futuras)"
          checked={isPublic}
          onChange={(e) => setIsPublic(e.target.checked)}
        />
      </form>
    </Modal>
  );
};
