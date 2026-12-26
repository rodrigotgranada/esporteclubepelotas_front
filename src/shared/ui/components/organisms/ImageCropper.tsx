'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Camera, Trash2, Edit2 } from 'lucide-react';
import { CropModal, CropAspectOption } from '../molecules/CropModal';
import { LayoutContainer } from '../atoms/LayoutContainer';
import { IMAGE_CROPPER_TEXTS } from './ImageCropper.constants';
import { resolveMediaUrl } from '@/shared/utils/media-url.utils';

export interface ImageCropperProps {
  onCropSave: (croppedImageBlob: Blob) => void;
  onImageRemove: () => void;
  initialImage?: string | null;
  aspect?: number;
  shape?: 'round' | 'rect';
  aspectOptions?: CropAspectOption[];
  allowFreeCrop?: boolean;
  placeholderLabel?: string;
  className?: string;
}

export const ImageCropper: React.FC<ImageCropperProps> = ({
  onCropSave,
  onImageRemove,
  initialImage,
  aspect,
  shape = 'round',
  aspectOptions,
  allowFreeCrop = true,
  placeholderLabel,
  className = '',
}) => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const resolvedInitial = resolveMediaUrl(initialImage) || null;
  const [croppedImagePreview, setCroppedImagePreview] = useState<string | null>(resolvedInitial);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createdBlobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (createdBlobUrlRef.current && createdBlobUrlRef.current !== resolvedInitial) {
      URL.revokeObjectURL(createdBlobUrlRef.current);
      createdBlobUrlRef.current = null;
    }
    setCroppedImagePreview(resolvedInitial);
  }, [resolvedInitial]);

  useEffect(() => {
    return () => {
      if (createdBlobUrlRef.current) {
        URL.revokeObjectURL(createdBlobUrlRef.current);
        createdBlobUrlRef.current = null;
      }
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        setImageSrc(reader.result?.toString() || '');
        setIsModalOpen(true);
      });
      reader.readAsDataURL(file);
      e.target.value = '';
    }
  };

  const handleCropSave = (croppedBlob: Blob) => {
    if (createdBlobUrlRef.current) {
      URL.revokeObjectURL(createdBlobUrlRef.current);
    }
    const croppedUrl = URL.createObjectURL(croppedBlob);
    createdBlobUrlRef.current = croppedUrl;
    setCroppedImagePreview(croppedUrl);
    setIsModalOpen(false);
    setImageSrc(null);
    onCropSave(croppedBlob);
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (createdBlobUrlRef.current) {
      URL.revokeObjectURL(createdBlobUrlRef.current);
      createdBlobUrlRef.current = null;
    }
    setCroppedImagePreview(null);
    setImageSrc(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onImageRemove();
  };

  const handleOpenPicker = () => {
    fileInputRef.current?.click();
  };

  const resolvedAspect = aspect !== undefined ? aspect : shape === 'round' ? 1 : undefined;

  const containerClasses =
    shape === 'rect'
      ? 'relative group w-full max-w-lg aspect-video rounded-xl overflow-hidden bg-surface border-2 border-dashed border-border flex items-center justify-center cursor-pointer transition-all hover:border-primary shadow-sm'
      : 'relative group w-32 h-32 rounded-full overflow-hidden bg-surface border-2 border-dashed border-border flex items-center justify-center cursor-pointer transition-all hover:border-primary shadow-sm';

  return (
    <LayoutContainer className={`flex flex-col items-center justify-center space-y-4 ${className}`}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <LayoutContainer
        onClick={handleOpenPicker}
        className={containerClasses}
      >
        {croppedImagePreview ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={croppedImagePreview}
              alt={IMAGE_CROPPER_TEXTS.ALT_AVATAR}
              onError={() => setCroppedImagePreview(null)}
              className={`w-full h-full ${shape === 'rect' ? 'object-contain bg-background/60' : 'object-cover'}`}
            />
            <LayoutContainer className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-4 transition-opacity">
              <LayoutContainer
                role="button"
                className="cursor-pointer text-white hover:text-primary transition-colors p-2 rounded-full hover:bg-white/10"
                title={IMAGE_CROPPER_TEXTS.CHANGE_PHOTO}
              >
                <Edit2 className="w-5 h-5" />
              </LayoutContainer>
              <LayoutContainer
                role="button"
                onClick={handleRemove}
                className="cursor-pointer text-white hover:text-error transition-colors p-2 rounded-full hover:bg-white/10"
                title={IMAGE_CROPPER_TEXTS.REMOVE_PHOTO}
              >
                <Trash2 className="w-5 h-5" />
              </LayoutContainer>
            </LayoutContainer>
          </>
        ) : (
          <LayoutContainer className="flex flex-col items-center justify-center w-full h-full text-text-secondary group-hover:text-primary transition-colors p-4 text-center">
            <Camera className="w-8 h-8 mb-1" />
            <span className="text-xs font-medium uppercase tracking-wider">
              {placeholderLabel || IMAGE_CROPPER_TEXTS.ADD_PHOTO}
            </span>
          </LayoutContainer>
        )}
      </LayoutContainer>

      <CropModal
        isOpen={isModalOpen}
        imageSrc={imageSrc || ''}
        aspect={resolvedAspect}
        fixedShape={shape}
        aspectOptions={aspectOptions}
        allowFreeCrop={allowFreeCrop}
        onClose={() => {
          setIsModalOpen(false);
          setImageSrc(null);
        }}
        onCropSave={handleCropSave}
      />
    </LayoutContainer>
  );
};
