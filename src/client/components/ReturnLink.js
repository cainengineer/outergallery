import { css } from '@firebolt-dev/css'

/**
 * The way back to the site. Goes to Studio, the room this world opens from,
 * and carries the same words as Studio's own exit.
 */
export function ReturnLink() {
  return (
    <a
      className='returnlink'
      href='https://orcaorca.org/studio'
      draggable={false}
      css={css`
        position: absolute;
        z-index: 1;
        top: calc(1rem + env(safe-area-inset-top));
        right: calc(0.5rem + env(safe-area-inset-right));
        display: flex;
        align-items: center;
        min-height: 44px;
        padding: 0 0.625rem;
        color: #fff;
        font:
          700 15px/1 'Source Code Pro',
          ui-monospace,
          monospace;
        letter-spacing: 0.1em;
        white-space: nowrap;
        text-decoration: none;
        text-shadow:
          0 0 14px rgba(6, 3, 12, 0.85),
          0 0 4px rgba(6, 3, 12, 0.7);
        pointer-events: auto;
        cursor: pointer;
        &:hover {
          color: #c11b1b;
        }
        &:focus-visible {
          outline: 2px solid #fff;
        }
        @media all and (max-width: 1200px) {
          top: calc(0.5rem + env(safe-area-inset-top));
        }
        @media all and (max-width: 500px) {
          font-size: 13px;
          letter-spacing: 0.06em;
        }
      `}
    >
      [ RETURN TO SITE ]
    </a>
  )
}
