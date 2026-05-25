import React from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';

const TagChip = ({ tag, onRemove, onClick, active }) => (
  <motion.span
    layout
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.8 }}
    onClick={onClick}
    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all select-none
      ${tag.color.bg} ${tag.color.text} ${tag.color.border}
      ${onClick ? 'cursor-pointer hover:opacity-80' : ''}
      ${active ? 'ring-2 ring-offset-1 ring-current' : ''}
    `}
  >
    <span className={`w-1.5 h-1.5 rounded-full ${tag.color.dot}`} />
    {tag.label}
    {onRemove && (
      <button
        onClick={(e) => { e.stopPropagation(); onRemove(tag.label); }}
        className="ml-0.5 hover:opacity-70 transition-opacity"
      >
        <X className="w-3 h-3" />
      </button>
    )}
  </motion.span>
);

export default TagChip;
