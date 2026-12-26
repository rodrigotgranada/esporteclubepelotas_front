'use client';

import React, { useRef } from 'react';
import { Button, ButtonProps } from './Button';

export interface FileTriggerButtonProps extends Omit<ButtonProps, 'onClick'> {
  accept?: string;
  onFileSelected: (file: File) => void;
}

export const FileTriggerButton: React.FC<FileTriggerButtonProps> = ({
  accept = 'image/png,image/jpeg,image/webp',
  onFileSelected,
  children,
  ...buttonProps
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleTrigger = () => {
    inputRef.current?.click();
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelected(file);
    }
    event.target.value = '';
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
      />
      <Button type="button" onClick={handleTrigger} {...buttonProps}>
        {children}
      </Button>
    </>
  );
};
