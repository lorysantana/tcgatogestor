import type { Preview } from '@storybook/react-vite';
import '../src/index.css';

const preview: Preview = {
  parameters: {
    layout: 'centered',
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      options: {
        app: { name: 'App (#fbf8f9)', value: '#fbf8f9' },
        canvas: { name: 'Página (#efe9ec)', value: '#efe9ec' },
        white: { name: 'Branco', value: '#ffffff' },
      },
    },
    viewport: {
      options: {
        celular: { name: 'Celular 390 × 844', styles: { width: '390px', height: '844px' }, type: 'mobile' },
        web: { name: 'Web 1360 × 900', styles: { width: '1360px', height: '900px' }, type: 'desktop' },
      },
    },
    options: {
      storySort: { order: ['Fundamentos', 'Primitivos', 'Blocos'] },
    },
    a11y: {
      // 'todo' mostra as violações no painel sem falhar os testes
      test: 'todo',
    },
  },
  initialGlobals: {
    backgrounds: { value: 'app' },
  },
};

export default preview;
