import { useCallback, useSyncExternalStore } from 'react';

export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

/**
 * Versão web (menu lateral e tabelas) a partir de 1280 px: é a menor largura em que as
 * colunas fixas do protótipo (formulário de 400 px + tabela de vendas) cabem sem cortar.
 * Abaixo disso, a versão celular.
 */
export const DESKTOP_QUERY = '(min-width: 1280px)';

export const useIsDesktop = () => useMediaQuery(DESKTOP_QUERY);
