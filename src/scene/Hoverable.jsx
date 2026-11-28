import React from 'react';
import { Select } from '@react-three/postprocessing';
import { useStudio } from '../store.js';
import { hoverLines } from '../content.js';

// Wraps an object so that pointing at it gives a soft glow and its tooltip line.
// `focus` opens a panel; `onClick` overrides that.
export default function Hoverable({ id, focus, onClick, children, ...props }) {
  const active = useStudio((s) => s.hovered?.id === id);

  const over = (e) => {
    e.stopPropagation();
    useStudio.getState().setHovered({ id, ...hoverLines[id] });
    document.body.style.cursor = 'pointer';
  };
  const out = () => {
    if (useStudio.getState().hovered?.id === id) useStudio.getState().setHovered(null);
    document.body.style.cursor = '';
  };
  const click = (e) => {
    e.stopPropagation();
    if (onClick) onClick();
    else if (focus) useStudio.getState().setFocus(focus);
    else useStudio.getState().setHovered({ id, ...hoverLines[id] }); // touch: tap shows the line
  };

  return (
    <group {...props} onPointerOver={over} onPointerOut={out} onClick={click}>
      <Select enabled={active}>{children}</Select>
    </group>
  );
}
