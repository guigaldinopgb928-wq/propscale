import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCamera, isMobileApp, blobToBase64 } from './useCamera';
import { Camera } from '@capacitor/camera';

// Mock Capacitor Camera
vi.mock('@capacitor/camera', () => ({
  Camera: {
    getPhoto: vi.fn(),
  },
  CameraResultType: {
    Uri: 'uri',
  },
  CameraSource: {
    Camera: 'camera',
    Photos: 'photos',
  },
}));

describe('useCamera Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with correct default values', () => {
    const { result } = renderHook(() => useCamera());

    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('should take photo successfully', async () => {
    const mockBlob = new Blob(['test'], { type: 'image/jpeg' });
    const mockWebPath = 'blob:http://localhost/test';

    vi.mocked(Camera.getPhoto).mockResolvedValueOnce({
      webPath: mockWebPath,
      format: 'jpeg',
    } as any);

    global.fetch = vi.fn().mockResolvedValueOnce({
      blob: () => Promise.resolve(mockBlob),
    } as any);

    const { result } = renderHook(() => useCamera());

    let photo;
    await act(async () => {
      photo = await result.current.takePhoto();
    });

    expect(photo).toBeDefined();
    expect(photo?.webPath).toBe(mockWebPath);
    expect(photo?.format).toBe('jpeg');
  });

  it('should pick photo from gallery successfully', async () => {
    const mockBlob = new Blob(['test'], { type: 'image/jpeg' });
    const mockWebPath = 'blob:http://localhost/test';

    vi.mocked(Camera.getPhoto).mockResolvedValueOnce({
      webPath: mockWebPath,
      format: 'jpeg',
    } as any);

    global.fetch = vi.fn().mockResolvedValueOnce({
      blob: () => Promise.resolve(mockBlob),
    } as any);

    const { result } = renderHook(() => useCamera());

    let photo;
    await act(async () => {
      photo = await result.current.pickPhoto();
    });

    expect(photo).toBeDefined();
    expect(photo?.webPath).toBe(mockWebPath);
  });

  it('should handle camera error', async () => {
    const errorMessage = 'Camera permission denied';
    vi.mocked(Camera.getPhoto).mockRejectedValueOnce(new Error(errorMessage));

    const { result } = renderHook(() => useCamera());

    let photo;
    await act(async () => {
      photo = await result.current.takePhoto();
    });

    expect(photo).toBeNull();
    expect(result.current.error).toBe(errorMessage);
  });

  it('should clear error', async () => {
    const { result } = renderHook(() => useCamera());

    // Simulate an error
    vi.mocked(Camera.getPhoto).mockRejectedValueOnce(new Error('Test error'));

    await act(async () => {
      await result.current.takePhoto();
    });

    expect(result.current.error).not.toBeNull();

    act(() => {
      result.current.clearError();
    });

    expect(result.current.error).toBeNull();
  });

  it('should detect mobile app correctly', () => {
    // Mock Capacitor
    (window as any).Capacitor = { isNative: true };
    expect(isMobileApp()).toBe(true);

    // Remove mock
    delete (window as any).Capacitor;
    expect(isMobileApp()).toBe(false);
  });

  it('should convert blob to base64', async () => {
    const text = 'test content';
    const blob = new Blob([text], { type: 'text/plain' });

    const base64 = await blobToBase64(blob);

    expect(base64).toBeDefined();
    expect(typeof base64).toBe('string');
    expect(base64.length).toBeGreaterThan(0);
  });
});
