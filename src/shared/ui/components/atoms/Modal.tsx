"use client";
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { LayoutContainer } from './LayoutContainer';
import { X } from 'lucide-react';

export type ModalSize = 
  | 'sm' 
  | 'md' 
  | 'lg' 
  | 'xl' 
  | '2xl' 
  | '3xl' 
  | '4xl' 
  | '5xl' 
  | '6xl' 
  | '7xl' 
  | 'full';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  backdropClassName?: string;
  showCloseButton?: boolean;
  closeButtonPosition?: 'card' | 'viewport';
  floating?: boolean;
  size?: ModalSize;
  noPadding?: boolean;
}

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
  '6xl': 'max-w-6xl',
  '7xl': 'max-w-7xl',
  full: 'max-w-[96vw]',
};

export const Modal = ({ 
  isOpen, 
  onClose, 
  children, 
  className = '',
  backdropClassName = 'bg-black/80 backdrop-blur-sm',
  showCloseButton = true,
  closeButtonPosition = 'card',
  floating = false,
  size = 'md',
  noPadding = false,
}: ModalProps) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  const containerClasses = floating
    ? `relative w-fit max-w-[92vw] animate-in zoom-in-95 duration-200 ${className}`
    : `relative bg-drawer border border-border rounded-2xl shadow-2xl w-full animate-in zoom-in-95 duration-200 ${
        noPadding ? '' : 'p-6'
      } ${SIZE_CLASSES[size] || 'max-w-md'} ${className}`;

  return createPortal(
    <div className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 animate-in fade-in duration-200 ${backdropClassName}`}>
      <div 
        className="absolute inset-0" 
        onClick={onClose}
        aria-hidden="true"
      />
      {showCloseButton && closeButtonPosition === 'viewport' && (
        <button
          type="button"
          onClick={onClose}
          className="fixed top-4 right-4 sm:top-6 sm:right-6 z-20 p-2.5 rounded-full bg-black/60 hover:bg-black/85 text-white border border-white/25 shadow-xl backdrop-blur-md transition-all cursor-pointer"
          aria-label="Fechar modal"
        >
          <X size={22} />
        </button>
      )}
      <LayoutContainer 
        ref={modalRef}
        className={containerClasses}
      >
        {showCloseButton && closeButtonPosition === 'card' && (
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-text-secondary hover:text-text-primary transition-colors z-20 p-1 rounded-lg hover:bg-surface"
            aria-label="Fechar modal"
          >
            <X size={20} />
          </button>
        )}
        {children}
      </LayoutContainer>
    </div>,
    document.body
  );
};
