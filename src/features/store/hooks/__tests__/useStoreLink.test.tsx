import { renderHook } from '@testing-library/react';
import { useStoreLink } from '../useStoreLink';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useSystemModulesStore } from '@/store/useSystemModulesStore';

jest.mock('@/store/useSettingsStore', () => ({
  useSettingsStore: jest.fn(),
}));

jest.mock('@/store/useSystemModulesStore', () => ({
  useSystemModulesStore: jest.fn(),
}));

const mockedSettingsStore = useSettingsStore as unknown as jest.Mock;
const mockedModulesStore = useSystemModulesStore as unknown as jest.Mock;

describe('useStoreLink', () => {
  it('returns inactive when store system module is disabled', () => {
    mockedModulesStore.mockReturnValue({ isModuleActive: (slug: string) => slug !== 'store' });
    mockedSettingsStore.mockReturnValue({
      settings: {
        storeIsOnlineActive: true,
        storeExternalUrl: 'https://loja.esporteclubepelotas.com.br',
      },
    });

    const { result } = renderHook(() => useStoreLink());
    expect(result.current.isActive).toBe(false);
  });

  it('returns inactive when storeIsOnlineActive is false or URL is invalid', () => {
    mockedModulesStore.mockReturnValue({ isModuleActive: () => true });
    mockedSettingsStore.mockReturnValue({
      settings: {
        storeIsOnlineActive: false,
        storeExternalUrl: 'https://loja.esporteclubepelotas.com.br',
      },
    });

    const { result: disabledRes } = renderHook(() => useStoreLink());
    expect(disabledRes.current.isActive).toBe(false);

    mockedSettingsStore.mockReturnValue({
      settings: {
        storeIsOnlineActive: true,
        storeExternalUrl: 'javascript:alert(1)',
      },
    });

    const { result: invalidRes } = renderHook(() => useStoreLink());
    expect(invalidRes.current.isActive).toBe(false);
  });

  it('returns active with external tab attributes when enabled with valid URL', () => {
    mockedModulesStore.mockReturnValue({ isModuleActive: () => true });
    mockedSettingsStore.mockReturnValue({
      settings: {
        storeIsOnlineActive: true,
        storeExternalUrl: '  https://loja.esporteclubepelotas.com.br  ',
      },
    });

    const { result } = renderHook(() => useStoreLink());
    expect(result.current).toEqual({
      isActive: true,
      url: 'https://loja.esporteclubepelotas.com.br',
      target: '_blank',
      rel: 'noopener noreferrer',
    });
  });
});
