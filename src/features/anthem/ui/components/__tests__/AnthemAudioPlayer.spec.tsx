import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { AnthemAudioPlayer } from '../AnthemAudioPlayer';
import { ANTHEM_TEXTS } from '../../../constants/anthem.constants';
import { ClubAnthem } from '../../../types/anthem.types';

class MockAudio {
  static instances: MockAudio[] = [];
  src: string;
  preload = '';
  volume = 1;
  currentTime = 0;
  duration = 180;
  readyState = 4;
  error: { code: number; message: string } | null = null;
  private listeners = new Map<string, Set<() => void>>();

  constructor(src: string) {
    this.src = src;
    MockAudio.instances.push(this);
  }

  addEventListener(event: string, cb: () => void) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event)!.add(cb);
  }

  removeEventListener(event: string, cb: () => void) {
    this.listeners.get(event)?.delete(cb);
  }

  removeAttribute(name: string) {
    if (name === 'src') this.src = '';
  }

  load() {}
  pause() {}

  play() {
    return Promise.resolve();
  }

  emit(event: string) {
    this.listeners.get(event)?.forEach((cb) => cb());
  }
}

const sampleAnthem: ClubAnthem = {
  id: 'anthem-1',
  title: 'Hino Oficial do Esporte Clube Pelotas',
  lyrics: 'Salve o Pelotas...',
  audioUrl: 'https://cdn.exemplo.com/hino.mp3',
  isActive: true,
  isOfficial: true,
  displayOrder: 0,
};

describe('AnthemAudioPlayer', () => {
  const originalAudio = global.Audio;

  beforeEach(() => {
    MockAudio.instances = [];
    (global as unknown as { Audio: typeof MockAudio }).Audio = MockAudio;
  });

  afterAll(() => {
    global.Audio = originalAudio;
  });

  it('returns null only when there is no audioUrl', () => {
    const { container } = render(
      <AnthemAudioPlayer anthem={{ ...sampleAnthem, audioUrl: null }} />,
    );
    expect(container.firstChild).toBeNull();
  });

  it('keeps the player visible with retry controls instead of vanishing when an audio error occurs', () => {
    render(<AnthemAudioPlayer anthem={sampleAnthem} />);
    expect(screen.getByText(sampleAnthem.title)).toBeInTheDocument();
    expect(screen.getByLabelText(ANTHEM_TEXTS.PLAYER_PLAY)).toBeInTheDocument();

    const instance = MockAudio.instances[MockAudio.instances.length - 1];
    act(() => {
      instance.error = { code: 2, message: 'Network stalled' };
      instance.emit('error');
    });

    expect(screen.getByText(sampleAnthem.title)).toBeInTheDocument();
    expect(screen.getByText(ANTHEM_TEXTS.PLAYER_LOAD_ERROR)).toBeInTheDocument();
    const retryBtn = screen.getByRole('button', { name: ANTHEM_TEXTS.PLAYER_RETRY });
    expect(retryBtn).toBeInTheDocument();

    const instancesBeforeRetry = MockAudio.instances.length;
    fireEvent.click(retryBtn);

    expect(MockAudio.instances.length).toBe(instancesBeforeRetry + 1);
    expect(screen.getByLabelText(ANTHEM_TEXTS.PLAYER_PLAY)).toBeInTheDocument();
  });
});
