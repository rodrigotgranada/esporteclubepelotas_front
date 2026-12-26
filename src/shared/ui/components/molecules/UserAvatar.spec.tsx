import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { UserAvatar } from './UserAvatar';

describe('UserAvatar', () => {
  it('renders initials when src is missing', () => {
    render(<UserAvatar src={null} alt="Rodrigo Granada" fallbackInitials="RG" />);
    expect(screen.getByText('RG')).toBeInTheDocument();
  });

  it('resolves relative /uploads/ path with unoptimized image and falls back to initials on error', () => {
    render(
      <UserAvatar
        src="/uploads/users/avatar.png"
        alt="Rodrigo Granada"
        fallbackInitials="RG"
      />,
    );

    const img = screen.getByRole('img', { name: 'Rodrigo Granada' }) as HTMLImageElement;
    expect(img).toBeInTheDocument();
    expect(img.getAttribute('src')).toMatch(/\/uploads\/users\/avatar\.png$/);

    fireEvent.error(img);
    expect(screen.getByText('RG')).toBeInTheDocument();
  });
});
