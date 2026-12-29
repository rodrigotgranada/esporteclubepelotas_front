'use client';

import { useState, useEffect } from 'react';
import { SocialChannelItem, SocialPlatform } from '../../services/admin-social-media.service';

export function useSocialChannelEditor(
  channel: SocialChannelItem,
  onSaveMeta: (platform: SocialPlatform, handle: string, bioLinkCta: string) => Promise<void>,
) {
  const [isEditing, setIsEditing] = useState(false);
  const [handleDraft, setHandleDraft] = useState(channel.accountHandle || '');
  const [ctaDraft, setCtaDraft] = useState(channel.bioLinkCta || '');

  useEffect(() => {
    setHandleDraft(channel.accountHandle || '');
    setCtaDraft(channel.bioLinkCta || '');
  }, [channel.accountHandle, channel.bioLinkCta]);

  const handleOpenEdit = () => setIsEditing(true);
  const handleCancelEdit = () => {
    setHandleDraft(channel.accountHandle || '');
    setCtaDraft(channel.bioLinkCta || '');
    setIsEditing(false);
  };

  const handleSave = async () => {
    await onSaveMeta(channel.platform, handleDraft, ctaDraft);
    setIsEditing(false);
  };

  return {
    isEditing,
    handleDraft,
    setHandleDraft,
    ctaDraft,
    setCtaDraft,
    handleOpenEdit,
    handleCancelEdit,
    handleSave,
  };
}
