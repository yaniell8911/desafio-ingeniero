import '@testing-library/jest-dom';

jest.mock('framer-motion', () => {
  const React = require('react');
  const motion = new Proxy({}, {
    get: (target, prop) => {
      return React.forwardRef(({ children, ...props }, ref) => {
        // Quitamos las props de animación para que no ensucien el DOM de tests
        const { initial, animate, exit, transition, whileHover, whileTap, layout, variants, ...rest } = props;
        return React.createElement(prop, { ref, ...rest }, children);
      });
    },
  });
  return {
    motion,
    AnimatePresence: ({ children }) => <>{children}</>,
  };
});