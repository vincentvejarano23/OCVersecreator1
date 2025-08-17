
import React from 'react';
import { Input } from './Input';
import { Button } from './Button';
import { GalleryFilters, GalleryItemType } from '../../types';

interface FilterControlsProps {
  filters: GalleryFilters;
  onFiltersChange: (filters: GalleryFilters) => void;
}

const filterTypes: { label: string; value: GalleryItemType | 'all' }[] = [
  { label: 'Todos', value: 'all' },
  { label: 'Personajes', value: 'character' },
  { label: 'Mundos', value: 'world' },
  { label: 'Cómics', value: 'comic' },
];

export const FilterControls: React.FC<FilterControlsProps> = ({ filters, onFiltersChange }) => {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({ ...filters, searchTerm: e.target.value });
  };

  const handleTypeChange = (type: GalleryItemType | 'all') => {
    onFiltersChange({ ...filters, selectedType: type });
  };

  return (
    <div className="mb-8 p-6 bg-white dark:bg-neutral-800 rounded-xl shadow-lg">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
        <div className="md:col-span-2">
          <Input
            label="Buscar por nombre, creador, descripción o etiqueta..."
            placeholder="Ej: Valerius, Steampunk, Explorador..."
            value={filters.searchTerm}
            onChange={handleSearchChange}
            className="!py-3"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5">Filtrar por Tipo</label>
          <div className="flex flex-wrap gap-2">
            {filterTypes.map(typeInfo => (
              <Button
                key={typeInfo.value}
                onClick={() => handleTypeChange(typeInfo.value)}
                variant={filters.selectedType === typeInfo.value ? 'primary' : 'secondary'}
                size="sm"
                className="flex-grow sm:flex-grow-0"
              >
                {typeInfo.label}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
