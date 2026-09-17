import { IMAGES } from '@/constants/images';
import useToast from '@/hooks/useToast';
import Cookies from 'js-cookie';
import Head from 'next/head';
import Image from 'next/image';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

/* ================= ICONS ================= */

const UserIcon = ({ className = '' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M12 12C14.2091 12 16 10.2091 16 8C16 5.79086 14.2091 4 12 4C9.79086 4 8 5.79086 8 8C8 10.2091 9.79086 12 12 12Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    <path
      d="M5 20C5 16.6863 8.13401 14 12 14C15.866 14 19 16.6863 19 20"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

const LockIcon = ({ className = '' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <rect
      x="5"
      y="10"
      width="14"
      height="10"
      rx="2"
      stroke="currentColor"
      strokeWidth="1.7"
    />

    <path
      d="M8 10V7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7V10"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </svg>
);

const EyeIcon = ({ className = '' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M2.5 12C4.5 8 7.7 6 12 6C16.3 6 19.5 8 21.5 12C19.5 16 16.3 18 12 18C7.7 18 4.5 16 2.5 12Z"
      stroke="currentColor"
      strokeWidth="1.6"
    />

    <circle
      cx="12"
      cy="12"
      r="2.5"
      stroke="currentColor"
      strokeWidth="1.6"
    />
  </svg>
);

const DocumentIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className="size-6"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M7 3H14L19 8V21H7C5.9 21 5 20.1 5 19V5C5 3.9 5.9 3 7 3Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />

    <path
      d="M14 3V8H19"
      stroke="currentColor"
      strokeWidth="1.8"
    />

    <path
      d="M8.5 12H15.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />

    <path
      d="M8.5 16H15.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

const TruckIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className="size-6"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M3 6H14V17H3V6Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />

    <path
      d="M14 9H18L21 12V17H14V9Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />

    <circle
      cx="7"
      cy="18"
      r="2"
      stroke="currentColor"
      strokeWidth="1.8"
    />

    <circle
      cx="18"
      cy="18"
      r="2"
      stroke="currentColor"
      strokeWidth="1.8"
    />
  </svg>
);

const ChartIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className="size-6"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M4 20V13H8V20"
      stroke="currentColor"
      strokeWidth="1.8"
    />

    <path
      d="M10 20V9H14V20"
      stroke="currentColor"
      strokeWidth="1.8"
    />

    <path
      d="M16 20V4H20V20"
      stroke="currentColor"
      strokeWidth="1.8"
    />

    <path
      d="M2 20H22"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

const SupportIcon = ({ className = '' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path
      d="M4 13V11C4 6.58172 7.58172 3 12 3C16.4183 3 20 6.58172 20 11V13"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />

    <path
      d="M4 13C4 11.8954 4.89543 11 6 11H7V17H6C4.89543 17 4 16.1046 4 15V13Z"
      stroke="currentColor"
      strokeWidth="1.8"
    />

    <path
      d="M20 13C20 11.8954 19.1046 11 18 11H17V17H18C19.1046 17 20 16.1046 20 15V13Z"
      stroke="currentColor"
      strokeWidth="1.8"
    />

    <path
      d="M17 18C16.5 20 14.5 21 12 21"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

const ArrowRightIcon = ({ className = '' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M5 12H19"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />

    <path
      d="M13 6L19 12L13 18"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/* ================= COMPONENT ================= */

const CustomerLogin = () => {
  const router = useRouter();

  const showToast = useToast();

  const [rememberMe, setRememberMe] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const savedName =
      localStorage.getItem('customer_account_fmrp') || '';

    const savedRemember =
      localStorage.getItem('customer_remember_fmrp') === 'true';

    if (savedName) {
      setValue('name', savedName);
    }

    setRememberMe(savedRemember);

    const session = Cookies.get('customerFMRP');

    if (session) {
      router.replace('/customer/dashboard');
    }
  }, [router, setValue]);

  const onSubmit = async data => {
    try {
      if (!data.name || !data.password) return;

      const profile = {
        name: data.name,
        company: 'Công ty TNHH Viet Hung Auto',
        ms: 'VH-CUS-001',
        phone: '0912 345 678',
        email: `${data.name}@email.com`,
        avatar: '',
      };

      Cookies.set('customerFMRP', data.name, {
        expires: rememberMe ? 30 : undefined,
        path: '/',
      });

      localStorage.setItem(
        'customer_profile_fmrp',
        JSON.stringify(profile)
      );

      if (rememberMe) {
        localStorage.setItem(
          'customer_account_fmrp',
          data.name
        );

        localStorage.setItem(
          'customer_remember_fmrp',
          'true'
        );
      } else {
        localStorage.removeItem(
          'customer_account_fmrp'
        );

        localStorage.removeItem(
          'customer_remember_fmrp'
        );
      }

      showToast('success', 'Đăng nhập thành công');

      router.replace('/customer/dashboard');
    } catch (error) {
      showToast(
        'error',
        'Có lỗi xảy ra khi đăng nhập'
      );
    }
  };

  return (
    <>
      <Head>
        <title>
          Cổng khách hàng | Viet Hung Auto
        </title>
      </Head>

      <main className="min-h-screen bg-[#F5FAFF]">
        {/* ================================================= */}
        {/* MOBILE */}
        {/* ================================================= */}

        <div className="min-h-dvh overflow-x-hidden bg-[#EFF8FF] lg:hidden">
          {/* HERO */}
          <section className="relative h-[30vh] min-h-[230px] max-h-[310px] w-full overflow-hidden">
            <Image
              src={IMAGES.clientBg}
              alt="Viet Hung Auto Customer Portal"
              fill
              priority
              quality={100}
              sizes="100vw"
              className="object-cover object-center"
            />

            <div className="absolute inset-0 bg-gradient-to-b from-[#EAF6FF]/10 via-transparent to-[#0C4778]/5" />

            <div className="absolute left-7 top-8 z-10 max-w-[190px]">
              <h1 className="text-[24px] font-bold leading-[1.05] text-[#09274B]">
                Cổng
                <br />
                Khách Hàng
              </h1>

              <div className="mt-2 h-[3px] w-9 rounded-full bg-[#2494F2]" />

              <p className="mt-1.5 text-xs leading-[1.35] text-[#45627F]">
                Theo dõi đơn hàng,
                <br />
                công nợ và tiến độ giao hàng
                <br />
                mọi lúc, mọi nơi.
              </p>
            </div>
          </section>

          {/* LOGIN CARD */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="
              relative z-20 mx-4 -mt-3
              rounded-[22px] bg-white
              px-4 pb-4 pt-3
              shadow-[0_10px_35px_rgba(35,89,133,0.10)]
            "
          >
            {/* LOGO */}
            <div className="flex flex-col items-center">
              <Image
                src={IMAGES.logoViethung}
                alt="Viet Hung Auto"
                width={135}
                height={70}
                priority
                className="h-auto w-[95px] object-contain"
              />

              <p className="mt-1 text-xs font-medium uppercase tracking-[0.14em] text-[#46617E]">
                Hệ thống quản lý sản xuất
              </p>

              <div className="mt-2 h-[3px] w-8 rounded-full bg-[#218EF1]" />

              <h2 className="mt-2 text-xl font-bold text-[#09274B]">
                Đăng Nhập
              </h2>

              <p className="mt-0.5 text-center text-xs leading-[1.4] text-[#627A94]">
                Chào mừng bạn đến với Cổng Khách Hàng VietHungAuto
              </p>
            </div>

            {/* INPUT */}
            <div className="mt-3 space-y-2">
              {/* USERNAME */}
              <div>
                <div
                  className={`
                    flex h-[40px] items-center rounded-[8px]
                    border bg-[#FAFCFF] px-3
                    transition-all duration-200
                    focus-within:border-[#1684F5]
                    focus-within:ring-2
                    focus-within:ring-[#1684F5]/10
                    ${errors.name
                      ? 'border-red-400'
                      : 'border-[#D2DDE8]'
                    }
                  `}
                >
                  <UserIcon className="mr-3 size-[18px] shrink-0 text-[#5E7894]" />

                  <input
                    id="name-mobile"
                    type="text"
                    autoComplete="username"
                    placeholder="Tên truy cập"
                    {...register('name', {
                      required:
                        'Vui lòng nhập tên truy cập',
                    })}
                    className="
                      h-full w-full bg-transparent
                      text-[13px] text-[#25405E]
                      outline-none
                      placeholder:text-[#94A6B9]
                    "
                  />
                </div>

                {errors.name && (
                  <p className="mt-1 text-[10px] text-red-500">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* PASSWORD */}
              <div>
                <div
                  className={`
                    flex h-[40px] items-center rounded-[8px]
                    border bg-[#FAFCFF] px-3
                    transition-all duration-200
                    focus-within:border-[#1684F5]
                    focus-within:ring-2
                    focus-within:ring-[#1684F5]/10
                    ${errors.password
                      ? 'border-red-400'
                      : 'border-[#D2DDE8]'
                    }
                  `}
                >
                  <LockIcon className="mr-3 size-[17px] shrink-0 text-[#5E7894]" />

                  <input
                    id="password-mobile"
                    type={
                      showPassword
                        ? 'text'
                        : 'password'
                    }
                    autoComplete="current-password"
                    placeholder="Mật khẩu"
                    {...register('password', {
                      required:
                        'Vui lòng nhập mật khẩu',
                    })}
                    className="
                      h-full w-full bg-transparent
                      text-[13px] text-[#25405E]
                      outline-none
                      placeholder:text-[#94A6B9]
                    "
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(
                        prev => !prev
                      )
                    }
                    className="ml-2 shrink-0 text-[#7B91A8]"
                  >
                    <EyeIcon className="size-[18px]" />
                  </button>
                </div>

                {errors.password && (
                  <p className="mt-1 text-[10px] text-red-500">
                    {errors.password.message}
                  </p>
                )}
              </div>
            </div>

            {/* REMEMBER */}
            <div className="mt-2.5 flex items-center justify-between gap-3">
              <label className="flex cursor-pointer items-center gap-1.5 text-xs text-[#5A7088]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={event =>
                    setRememberMe(
                      event.target.checked
                    )
                  }
                  className="size-[14px] cursor-pointer rounded accent-[#1684F5]"
                />

                <span>
                  Ghi nhớ đăng nhập
                </span>
              </label>

              <button
                type="button"
                className="text-xs font-semibold text-[#0875F5]"
              >
                Quên mật khẩu?
              </button>
            </div>

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              className="
                mt-3 flex h-[42px] w-full
                items-center justify-center gap-3
                rounded-[8px]
                bg-gradient-to-r
                from-[#249CF4] to-[#0877F9]
                text-[14px] font-semibold text-white
                shadow-[0_7px_18px_rgba(8,119,249,0.20)]
                transition-all duration-200
                active:scale-[0.99]
              "
            >
              Đăng nhập

              <ArrowRightIcon className="size-[18px]" />
            </button>

            {/* FOOTER */}
            <div className="mt-3.5 flex items-center justify-center gap-2 text-[11px] text-[#607790]">
              <span>
                Cổng dịch vụ khách hàng
              </span>

              <span className="h-3 w-px bg-[#A8B8C7]" />

              <span>
                Viet Hung Auto
              </span>
            </div>
          </form>

          <div className="h-3" />
        </div>

        {/* ================================================= */}
        {/* DESKTOP */}
        {/* ================================================= */}

        <div className="hidden min-h-screen w-full lg:flex">
          {/* ================= LEFT SIDE ================= */}

          <section className="relative min-h-screen w-[50%] overflow-hidden bg-[#EAF6FF]">
            <Image
              src={IMAGES.clientBg}
              alt="Viet Hung Auto Customer Portal"
              fill
              priority
              quality={100}
              className="object-cover object-center"
            />

            <div className="absolute inset-0 bg-gradient-to-b from-[#EAF6FF]/10 via-transparent to-[#0D3157]/10" />

            <div className="relative z-10 flex min-h-screen w-full flex-col px-[8%] pt-[7%] pb-[4%]">
              {/* LOGO */}
              <div className="mb-8">
                <Image
                  src={IMAGES.logoViethung}
                  alt="Viet Hung Auto"
                  width={155}
                  height={75}
                  priority
                  className="h-auto w-[140px] object-contain"
                />
              </div>

              {/* SUB TITLE */}
              <div className="mb-7">
                <p className="text-[13px] font-medium uppercase tracking-[0.13em] text-[#395473]">
                  Hệ thống quản lý sản xuất
                </p>

                <div className="mt-5 h-[3px] w-12 rounded-full bg-[#3CA8FF]" />
              </div>

              {/* TITLE */}
              <div>
                <h1 className="text-[38px] font-bold leading-[1.2] text-[#102B50] xl:text-[42px]">
                  Cổng Khách Hàng
                </h1>

                <p className="mt-3 text-[18px] font-normal text-[#344D6D]">
                  Theo dõi đơn hàng, công nợ và tiến độ giao hàng
                </p>
              </div>

              {/* FEATURES */}
              <div className="mt-9 flex items-start gap-7 xl:gap-12">
                <div className="flex items-center gap-3">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/75 text-[#0869E8] shadow-sm">
                    <DocumentIcon />
                  </div>

                  <p className="text-[14px] font-medium leading-[1.4] text-[#294463]">
                    Tra cứu
                    <br />
                    đơn hàng
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/75 text-[#0869E8] shadow-sm">
                    <TruckIcon />
                  </div>

                  <p className="text-[14px] font-medium leading-[1.4] text-[#294463]">
                    Cập nhật
                    <br />
                    tiến độ giao hàng
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/75 text-[#0869E8] shadow-sm">
                    <ChartIcon />
                  </div>

                  <p className="text-[14px] font-medium leading-[1.4] text-[#294463]">
                    Theo dõi
                    <br />
                    công nợ
                  </p>
                </div>
              </div>

              {/* BOTTOM */}
              <div className="mt-auto pb-2">
                <p className="text-[11px] font-medium uppercase tracking-[0.13em] text-[#345270]">
                  Uy tín

                  <span className="mx-3 text-[#8EA2B7]">
                    |
                  </span>

                  Chất lượng

                  <span className="mx-3 text-[#8EA2B7]">
                    |
                  </span>

                  Hợp tác

                  <span className="mx-3 text-[#8EA2B7]">
                    |
                  </span>

                  Phát triển
                </p>
              </div>
            </div>
          </section>

          {/* ================= RIGHT SIDE ================= */}

          <section
            className="
              relative flex min-h-screen w-[50%]
              items-center justify-center
              overflow-hidden bg-[#F7FBFF]
              px-12 py-10
            "
          >
            {/* BACKGROUND GLOW */}
            <div className="pointer-events-none absolute -right-32 top-20 size-[420px] rounded-full bg-[#D6EEFF]/60 blur-[100px]" />

            <div className="pointer-events-none absolute bottom-0 left-0 size-[400px] rounded-full bg-[#E6F5FF]/80 blur-[100px]" />

            {/* TOP BRAND */}
            <div className="absolute right-10 top-8 text-right">
              <p className="text-[11px] font-bold tracking-[0.28em] text-[#244C78]">
                VIET HUNG AUTO
              </p>

              <p className="mt-0.5 text-[8px] font-medium tracking-[0.22em] text-[#6A8099]">
                PARTNER FOR SUCCESS
              </p>

              <div className="mt-2 h-[2px] w-9 bg-[#319DF4]" />
            </div>

            {/* LOGIN FORM */}
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="
                relative z-10 w-full max-w-[560px]
                rounded-[12px] border border-white
                bg-white/95 px-10 py-9
                shadow-[0_15px_55px_rgba(43,92,135,0.08)]
              "
            >
              {/* ICON */}
              <div className="mb-5 flex size-12 items-center justify-center rounded-[10px] bg-[#D9ECFF] text-[#006CE5]">
                <UserIcon className="size-7" />
              </div>

              {/* TITLE */}
              <h1 className="text-[32px] font-bold leading-[1.25] text-[#09274B]">
                Đăng nhập cổng khách hàng
              </h1>

              <p className="mt-2 max-w-[500px] text-[14px] leading-[1.5] text-[#607590]">
                Vui lòng đăng nhập để theo dõi đơn hàng,
                giao hàng và công nợ của Quý khách.
              </p>

              {/* INPUT */}
              <div className="mt-7 space-y-5">
                {/* USERNAME */}
                <div>
                  <label
                    htmlFor="name-desktop"
                    className="mb-2 block text-[13px] font-semibold text-[#183552]"
                  >
                    Tên truy cập
                  </label>

                  <div
                    className={`
                      flex h-[42px] items-center
                      rounded-[5px] border bg-white px-3
                      transition-all duration-200
                      focus-within:border-[#0877F9]
                      focus-within:ring-2
                      focus-within:ring-[#0877F9]/10
                      ${errors.name
                        ? 'border-red-400'
                        : 'border-[#C8D3DF]'
                      }
                    `}
                  >
                    <UserIcon className="mr-3 size-5 shrink-0 text-[#657B96]" />

                    <input
                      id="name-desktop"
                      type="text"
                      autoComplete="username"
                      placeholder="Nhập tên truy cập"
                      {...register('name', {
                        required:
                          'Vui lòng nhập tên truy cập',
                      })}
                      className="
                        h-full w-full bg-transparent
                        text-[14px] text-[#223B57]
                        outline-none
                        placeholder:text-[#91A0B2]
                      "
                    />
                  </div>

                  {errors.name && (
                    <p className="mt-1.5 text-xs text-red-500">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                {/* PASSWORD */}
                <div>
                  <label
                    htmlFor="password-desktop"
                    className="mb-2 block text-[13px] font-semibold text-[#183552]"
                  >
                    Mật khẩu
                  </label>

                  <div
                    className={`
                      flex h-[42px] items-center
                      rounded-[5px] border bg-white px-3
                      transition-all duration-200
                      focus-within:border-[#0877F9]
                      focus-within:ring-2
                      focus-within:ring-[#0877F9]/10
                      ${errors.password
                        ? 'border-red-400'
                        : 'border-[#C8D3DF]'
                      }
                    `}
                  >
                    <LockIcon className="mr-3 size-[18px] shrink-0 text-[#657B96]" />

                    <input
                      id="password-desktop"
                      type={
                        showPassword
                          ? 'text'
                          : 'password'
                      }
                      autoComplete="current-password"
                      placeholder="Nhập mật khẩu"
                      {...register('password', {
                        required:
                          'Vui lòng nhập mật khẩu',
                      })}
                      className="
                        h-full w-full bg-transparent
                        text-[14px] text-[#223B57]
                        outline-none
                        placeholder:text-[#91A0B2]
                      "
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(
                          prev => !prev
                        )
                      }
                      className="
                        ml-2 shrink-0
                        text-[#7389A1]
                        transition-colors
                        hover:text-[#0877F9]
                      "
                    >
                      <EyeIcon className="size-5" />
                    </button>
                  </div>

                  {errors.password && (
                    <p className="mt-1.5 text-xs text-red-500">
                      {errors.password.message}
                    </p>
                  )}
                </div>
              </div>

              {/* REMEMBER */}
              <div className="mt-4 flex items-center justify-between gap-4">
                <label className="flex cursor-pointer items-center gap-2 text-[13px] text-[#415A74]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={event =>
                      setRememberMe(
                        event.target.checked
                      )
                    }
                    className="
                      size-[14px] cursor-pointer
                      rounded border-[#AAB7C5]
                      accent-[#0877F9]
                    "
                  />

                  <span>
                    Ghi nhớ đăng nhập
                  </span>
                </label>

                <button
                  type="button"
                  className="text-[13px] font-medium text-[#006CE5] hover:underline"
                >
                  Quên mật khẩu?
                </button>
              </div>

              {/* LOGIN */}
              <button
                type="submit"
                className="
                  mt-6 flex h-[42px] w-full
                  items-center justify-center
                  rounded-[5px]
                  bg-[#0875F5]
                  text-[14px] font-semibold
                  text-white
                  shadow-[0_5px_15px_rgba(8,117,245,0.18)]
                  transition-all duration-200
                  hover:bg-[#0066DE]
                  active:scale-[0.995]
                "
              >
                Đăng nhập
              </button>

              {/* SUPPORT */}
              <button
                type="button"
                className="
                  mt-3 flex h-[42px] w-full
                  items-center justify-center gap-2
                  rounded-[5px]
                  border border-[#0875F5]
                  bg-white
                  text-[14px] font-semibold
                  text-[#0875F5]
                  transition-colors duration-200
                  hover:bg-[#F2F8FF]
                "
              >
                <SupportIcon className="size-5" />

                Liên hệ hỗ trợ
              </button>

              {/* FOOTER */}
              <div className="mt-6 border-t border-[#DDE5ED] pt-5">
                <div className="flex items-center justify-center gap-3 text-[12px] text-[#5D7390]">
                  <span>
                    Dịch vụ khách hàng
                  </span>

                  <span className="h-3 w-px bg-[#9AABBA]" />

                  <span>
                    Viet Hung Auto
                  </span>
                </div>
              </div>
            </form>
          </section>
        </div>
      </main>
    </>
  );
};

export default CustomerLogin;