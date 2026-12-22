import clsx from 'clsx';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useCloseOnEscape } from '~/shared/hooks/use-close-on-escape';
import { useFocusTrap } from '~/shared/hooks/use-focus-trap';
import { useClickOutside } from '~/shared/hooks/use-click-outside';
import { useResizeObserver } from '~/shared/hooks/use-resize-observer';

type Styles = {
  x: number;
  y?: number;
  width?: number;
};

type MenuPositionOptions = {
  menuElement: HTMLDivElement | null;
  triggerElement: HTMLElement | null;
  menuMargin: number;
  shouldAdjustToTriggerWidth: boolean;
};

type Props = {
  isOpen: boolean;
  triggerRef: React.RefObject<HTMLElement | null>;
  /**
   * Defines from where calculate position depending on triggerRef
   * @default left
   */
  /**
   * Top offset from the trigger
   */
  menuMargin?: number;
  shouldAdjustToTriggerWidth?: boolean;
  shouldFocusTriggerOnClose?: boolean;
  onClose: VoidFunction;
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLDivElement>;

const DEFAULT_MENU_MARGIN_PX = 10;

const updateMenuPosition = ({
  menuElement,
  triggerElement,
  menuMargin,
  shouldAdjustToTriggerWidth,
}: MenuPositionOptions): Styles => {
  if (!menuElement || !triggerElement) {
    return {
      x: 0,
      y: 0,
    };
  }

  const { height: menuHeight, width: menuWidth } = menuElement.getBoundingClientRect();

  const {
    left,
    bottom,
    top,
    width: buttonWidth,
    height: buttonHeight,
    right: buttonRight,
  } = triggerElement.getBoundingClientRect();

  const isOverflowBottom = bottom + menuHeight >= window.innerHeight;
  const isOverflowRight = left + menuWidth >= window.innerWidth;
  const isOverflowTop = top - menuHeight <= 0;

  const params: Styles = {
    x: isOverflowRight ? buttonRight - menuWidth : left,
  };

  if (shouldAdjustToTriggerWidth) {
    params.width = buttonWidth;
  }

  if (isOverflowBottom && !isOverflowTop) {
    params.y = top + menuMargin - menuHeight - buttonHeight;
  } else {
    params.y = bottom + menuMargin;
  }

  return params;
};

const setPosition = (menuElem: HTMLDivElement | null, styles: Styles) => {
  if (!menuElem) {
    return;
  }

  if (styles.width) {
    menuElem.style.width = styles.width + 'px';
  }

  menuElem.style.transform = `translate(${styles.x}px, ${styles.y}px)`;
};

const getScrollableAncestors = (element: HTMLElement | null) => {
  if (!element) {
    return [];
  }

  const ancestors = [];

  let parent = element.parentElement;

  while (parent && parent !== document.body) {
    const styles = window.getComputedStyle(parent);

    const isScrollable =
      /(auto|scroll|overlay)/.test(styles.overflowY) ||
      /(auto|scroll|overlay)/.test(styles.overflowX);

    if (isScrollable) {
      ancestors.push(parent);
    }

    parent = parent.parentElement;
  }

  ancestors.push(window);

  return ancestors;
};

export const FloatingElement = ({
  triggerRef,
  menuMargin = DEFAULT_MENU_MARGIN_PX,
  className,
  children,
  isOpen,
  shouldAdjustToTriggerWidth = false,
  shouldFocusTriggerOnClose = false,
  onClose,
  ...divProps
}: Props) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    setPosition(
      menuRef.current,
      updateMenuPosition({
        menuElement: menuRef.current,
        triggerElement: triggerRef.current,
        menuMargin,
        shouldAdjustToTriggerWidth,
      }),
    );
  }, []);

  useCloseOnEscape(isOpen, onClose);

  useFocusTrap({
    container: menuRef.current,
    trigger: triggerRef.current,
    isOpen,
    shouldFocusOnClose: shouldFocusTriggerOnClose,
  });

  useClickOutside({
    isOpen,
    closeHandler: onClose,
    triggerElementRef: triggerRef,
    containerRef: menuRef,
  });

  const observeSizeChange = () => {
    setPosition(
      menuRef.current,
      updateMenuPosition({
        menuElement: menuRef.current,
        triggerElement: triggerRef.current,
        menuMargin,
        shouldAdjustToTriggerWidth,
      }),
    );
  };

  useResizeObserver(observeSizeChange, document.body);

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      observeSizeChange();
    });

    if (menuRef.current) {
      observer.observe(menuRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [menuRef.current]);

  useEffect(() => {
    const handleScroll = () => {
      setPosition(
        menuRef.current,
        updateMenuPosition({
          menuElement: menuRef.current,
          triggerElement: triggerRef.current,
          menuMargin,
          shouldAdjustToTriggerWidth,
        }),
      );
    };

    const ancestors = getScrollableAncestors(triggerRef.current);
    if (isOpen && ancestors.length) {
      ancestors.forEach((ancestor) => ancestor.addEventListener('scroll', handleScroll));
    }

    return () => {
      ancestors.forEach((ancestor) => ancestor.removeEventListener('scroll', handleScroll));
    };
  }, [isOpen, triggerRef]);

  return createPortal(
    <div
      ref={menuRef}
      className={clsx(
        'fixed bg-white rounded-lg top-0 left-0 shadow-sm border border-slate-300 min-w-37 z-9999',
        className,
      )}
      {...divProps}
    >
      {children}
    </div>,
    document.body,
  );
};
