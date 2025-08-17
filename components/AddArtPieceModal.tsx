
import React, { useState, useEffect } from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';
import { Checkbox } from './ui/Checkbox';
import { ArtPiece } from '../types';

interface AddArtPieceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddArtPiece: (newArtPieceData: Omit<ArtPiece, 'id'>) => void;
}

export const AddArtPieceModal: React.FC<AddArtPieceModalProps> = ({ isOpen, onClose, onAddArtPiece }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [isPublic, setIsPublic] = useState(true); 
  const [fileError, setFileError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setDescription('');
      setImageUrl('');
      setIsPublic(true); 
      setFileError(null);
    }
  }, [isOpen]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        setFileError("El archivo es demasiado grande. Máximo 2MB.");
        setImageUrl('');
        e.target.value = ''; 
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setImageUrl('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl) {
      setFileError("Debes seleccionar una imagen para la obra de arte.");
      return;
    }
    if (fileError) return; 

    onAddArtPiece({ imageUrl, title, description, isPublic }); 
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Añadir Nueva Obra de Arte"
      size="lg"
      footerContent={
        <div className="flex justify-end space-x-3">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} type="submit" form="add-art-form" variant="primary" disabled={!imageUrl || !!fileError}>
            Añadir Obra
          </Button>
        </div>
      }
    >
      <form id="add-art-form" onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="artImageUrl" className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">
            Archivo de Imagen (Obligatorio, Máx. 2MB)
          </label>
          <Input
            type="file"
            id="artImageUrl"
            name="artImageUrl"
            accept="image/jpeg,image/png,image/gif,image/webp"
            onChange={handleImageUpload}
            className={`block w-full text-sm text-neutral-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 dark:file:bg-indigo-800/50 file:text-indigo-700 dark:file:text-indigo-300 hover:file:bg-indigo-100 dark:hover:file:bg-indigo-700 ${fileError ? 'border-red-500 focus:ring-red-500' : ''}`}
            required
          />
          {fileError && <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{fileError}</p>}
          {imageUrl && !fileError && (
            <div className="mt-4 p-3 bg-neutral-50 dark:bg-neutral-700/30 rounded-lg">
              <p className="text-xs text-neutral-600 dark:text-neutral-300 mb-2">Vista previa:</p>
              <img src={imageUrl} alt="Vista previa de obra" className="max-h-48 w-auto rounded-md border border-neutral-300 dark:border-neutral-600 shadow-sm" />
            </div>
          )}
        </div>
        <Input
          label="Título de la Obra (Opcional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ej: Retrato en el Bosque Encantado"
        />
        <Textarea
          label="Descripción (Opcional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Algún detalle sobre la obra, el artista o la escena."
          rows={3}
        />
        <Checkbox
          label="Hacer esta obra pública (visible en galerías futuras)"
          checked={isPublic}
          onChange={(e) => setIsPublic(e.target.checked)}
        />
      </form>
    </Modal>
  );
};
