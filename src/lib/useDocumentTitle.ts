import { useEffect } from 'react';

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · Hotel Rosalinda` : 'Hotel Rosalinda Campestre del Llano · Villavicencio';
  }, [title]);
}
