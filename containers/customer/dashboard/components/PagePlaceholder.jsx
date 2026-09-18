const PagePlaceholder = ({ title, subtitle }) => {
  return (
    <section className="p-6">
      <h1 className="text-[28px] font-bold text-[#0D2852]">
        {title}
      </h1>

      {subtitle && (
        <p className="mt-1 text-[14px] text-[#66809F]">
          {subtitle}
        </p>
      )}

      <div className="mt-4 flex items-center justify-center rounded-lg border border-dashed border-[#C9D8E8] bg-white py-16">
        <p className="text-[14px] text-[#7890AA]">
          Tính năng đang được phát triển.
        </p>
      </div>
    </section>
  );
};

export default PagePlaceholder;