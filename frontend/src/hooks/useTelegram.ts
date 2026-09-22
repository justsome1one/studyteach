import { useEffect, useState, useCallback } from 'react';

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        ready: () => void;
        expand: () => void;
        close: () => void;
        isExpanded: boolean;
        viewportHeight: number;
        viewportStableHeight: number;
        colorScheme: 'light' | 'dark';
        themeParams: {
          bg_color?: string;
          text_color?: string;
          hint_color?: string;
          link_color?: string;
          button_color?: string;
          button_text_color?: string;
          secondary_bg_color?: string;
        };
        initData: string;
        initDataUnsafe?: {
          user?: {
            id: number;
            first_name: string;
            last_name?: string;
            username?: string;
            language_code?: string;
            photo_url?: string;
          };
          auth_date?: number;
          hash?: string;
        };
        BackButton: {
          isVisible: boolean;
          show: () => void;
          hide: () => void;
          onClick: (callback: () => void) => void;
          offClick: (callback: () => void) => void;
        };
        MainButton: {
          text: string;
          color: string;
          textColor: string;
          isVisible: boolean;
          isActive: boolean;
          show: () => void;
          hide: () => void;
          enable: () => void;
          disable: () => void;
          setText: (text: string) => void;
          onClick: (callback: () => void) => void;
          offClick: (callback: () => void) => void;
        };
        HapticFeedback: {
          impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
          notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
          selectionChanged: () => void;
        };
        openTelegramLink: (url: string) => void;
        openLink: (url: string) => void;
      };
    };
  }
}

export function useTelegram() {
  const tg = typeof window !== 'undefined' ? window.Telegram?.WebApp : undefined;
  const [colorScheme, setColorScheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    if (tg) {
      tg.ready();
      tg.expand();
      if (tg.colorScheme) {
        setColorScheme(tg.colorScheme);
      }
    } else {
      // Fallback to system preferences in standard browser
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setColorScheme(prefersDark ? 'dark' : 'light');
    }
  }, [tg]);

  const hapticImpact = useCallback(
    (style: 'light' | 'medium' | 'heavy' = 'light') => {
      try {
        tg?.HapticFeedback?.impactOccurred(style);
      } catch {
        // Fallback for non-telegram environments
      }
    },
    [tg]
  );

  const hapticNotification = useCallback(
    (type: 'success' | 'warning' | 'error') => {
      try {
        tg?.HapticFeedback?.notificationOccurred(type);
      } catch {
        // Fallback
      }
    },
    [tg]
  );

  const setBackButton = useCallback(
    (visible: boolean, onClickHandler?: () => void) => {
      if (!tg?.BackButton) return;
      if (visible) {
        tg.BackButton.show();
        if (onClickHandler) {
          tg.BackButton.onClick(onClickHandler);
        }
      } else {
        tg.BackButton.hide();
      }
    },
    [tg]
  );

  const openTelegramLink = useCallback(
    (url: string) => {
      hapticImpact('light');
      if (tg?.openTelegramLink) {
        tg.openTelegramLink(url);
      } else {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    },
    [tg, hapticImpact]
  );

  return {
    tg,
    user: tg?.initDataUnsafe?.user,
    initData: tg?.initData || '',
    isInsideTelegram: Boolean(tg?.initData),
    colorScheme,
    hapticImpact,
    hapticNotification,
    setBackButton,
    openTelegramLink,
  };
}
