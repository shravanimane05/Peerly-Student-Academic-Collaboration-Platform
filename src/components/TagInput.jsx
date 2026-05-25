import React, { useState } from 'react';
import { Plus } from 'lucide-react';

const TagInput = ({ onAdd, placeholder = 'Add tag...' }) => {
  const [value, setValue] = useState('');
  const [open, setOpen] = useState(false);

  const submit = () => {
    if (value.trim()) { onAdd(value.trim()); setValue(''); }
    setOpen(false);
  };

  if (!open) return (
    <button
      onClick={() => setOpen(true)}
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border border-dashed border-gray-300 text-gray-400 hover:border-indigo-400 hover:text-indigo-500 transition-all"
    >
      <Plus className="w-3 h-3" /> Add tag
    </button>
  );

  return (
    <input
      autoFocus
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') { e.preventDefault(); submit(); }
        if (e.key === 'Escape') { setValue(''); setOpen(false); }
      }}
      onBlur={submit}
      placeholder={placeholder}
      className="px-2.5 py-1 rounded-full text-xs border border-indigo-400 outline-none focus:ring-2 focus:ring-indigo-300 w-28 bg-white"
    />
  );
};

export default TagInput;
