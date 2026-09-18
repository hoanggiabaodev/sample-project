const Hero = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-[#F4FAFF] to-[#DDEFFF] px-5 py-4">
      <div className="relative z-10">
        <h1 className="text-[28px] font-bold text-[#0D2852]">
          Đơn hàng của tôi
        </h1>

        <p className="mt-1 text-[16px] text-[#66809F]">
          Theo dõi trạng thái các phiếu đặt hàng
          và phiếu giao hàng của Quý khách.
        </p>
      </div>

      <div className="absolute bottom-0 right-0 h-full w-[48%] bg-gradient-to-l from-[#CCE9FF] to-transparent opacity-80" />

      <div className="absolute right-10 top-1/2 hidden -translate-y-1/2 text-right xl:block">
        <p className="text-[16px] font-medium italic text-[#0875F5]">
          “Chất lượng tạo niềm tin
        </p>

        <p className="text-[16px] font-medium italic text-[#0875F5]">
          Hợp tác cùng phát triển”
        </p>
      </div>
    </section>
  );
};

export default Hero;