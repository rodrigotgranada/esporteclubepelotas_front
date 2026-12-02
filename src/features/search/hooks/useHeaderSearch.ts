import { useState, useEffect, useRef, useCallback, RefObject } from 'react';
import { useGlobalSearch } from './useGlobalSearch';

interface UseHeaderSearchOptions {
  containerRef?: RefObject<HTMLDivElement | null>;
  inputRef?: RefObject<HTMLInputElement | null>;
}

export const useHeaderSearch = (options?: UseHeaderSearchOptions) => {
  const [isOpen, setIsOpen] = useState(false);
  const internalContainerRef = useRef<HTMLDivElement>(null);
  const internalInputRef = useRef<HTMLInputElement>(null);
  const containerRef = options?.containerRef ?? internalContainerRef;
  const inputRef = options?.inputRef ?? internalInputRef;
  const search = useGlobalSearch(5);

  const handleOpen = useCallback(() => {
    setIsOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    search.handleClear();
  }, [search]);

  const handleToggle = useCallback(() => {
    setIsOpen((prev) => {
      const next = !prev;
      if (!next) {
        search.handleClear();
      }
      return next;
    });
  }, [search]);

  useEffect(() => {
    if (!isOpen) return;
    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 40);
    return () => clearTimeout(focusTimer);
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsOpen(true);
        return;
      }

      if (event.key === 'Escape' && isOpen) {
        handleClose();
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (isOpen && containerRef.current && !containerRef.current.contains(event.target as Node)) {
        handleClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, handleClose, containerRef]);

  return {
    isOpen,
    handleOpen,
    handleClose,
    handleToggle,
    ...search,
  };
};

