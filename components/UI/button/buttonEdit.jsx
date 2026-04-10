import { EditIcon } from '@/components/icons';

export const ButtonEdit = ({ onClick, title, text = 'Sửa', className = '' }) => {
  return (
    <button
      type='button'
      onClick={onClick}
      title={title}
      className={`group rounded-lg w-fit p-1 border border-transparent transition-all ease-in-out flex items-center gap-2 responsive-text-sm text-left cursor-pointer hover:border-[#064E3B] hover:bg-[#064E3B]/10 ${className}`}
    >
      <EditIcon className='size-5 ' />
    </button>
  );
};