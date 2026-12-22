'use client';

import apiLogin from '@/Api/apiLogin/apiLogin';
import useToast from '@/hooks/useToast';
import Cookies from 'js-cookie';
import Head from 'next/head';
import Image from 'next/image';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import 'sweetalert2/src/sweetalert2.scss';
import Input from '../forgot-password/partials/Input';
import InputPassword from '../forgot-password/partials/InputPassword';
import { IMAGES } from '@/constants/images';

const Login = React.memo(() => {
  const dispatch = useDispatch();
  const router = useRouter();
  const showToat = useToast();

  const [rememberMe, setRememberMe] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm();

  const valueForm = watch();

  // Khởi tạo form từ localStorage chỉ lần đầu mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const savedName = localStorage.getItem('usernameFMRP') || '';
    const savedRemember = localStorage.getItem('remembermeFMRP') === 'true';

    if (savedName) {
      setValue('name', savedName);
    }
    setRememberMe(savedRemember);
  }, [setValue]);

  const fnSetDataAuth = async (value, res) => {
    const { message, token, database_app } = res;

    // Cập nhật redux
    dispatch({ type: 'auth/update', payload: res.data?.data || res.data });

    // Set cookies
    const cookieOptions = {
      expires: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
    };
    Cookies.set('tokenFMRP', token, cookieOptions);
    Cookies.set('databaseappFMRP', database_app, cookieOptions);

    // Ghi nhớ thông tin đăng nhập
    if (rememberMe && value) {
      localStorage.setItem('usernameFMRP', value.name);
      localStorage.setItem('remembermeFMRP', 'true');
    } else {
      ['usernameFMRP', 'remembermeFMRP'].forEach(key => localStorage.removeItem(key));
    }

    showToat('success', message || 'Đăng nhập thành công');
    window.location.href = '/';
  };

  const onSubmit = async data => {
    try {
      const res = await apiLogin.apiLoginMain({
        data: {
          company_code: 'fmrp-viethung-client',
          user_name: data.name,
          password: data.password,
        },
      });

      if (res?.isSuccess) {
        await fnSetDataAuth(data, res);
        return;
      }

      showToat('error', res?.message || 'Đăng nhập thất bại');
    } catch (error) {
      showToat('error', 'Có lỗi xảy ra khi đăng nhập');
    }
  };

  return (
    <>
      <Head>
        <title>Đăng nhập</title>
      </Head>

      <div className="bg-gradient-to-br from-[#C9ECFF] to-[#C9ECFF00] relative h-screen w-screen flex flex-col justify-center items-center overflow-hidden">
        <div className="z-10 flex justify-center w-full gap-[200px] 2xl:gap-[300px]">
          <div className="flex flex-col items-center justify-center gap-10">
            <Image
              alt="logo"
              width={345}
              src={IMAGES.logoViethung}
              height={70}
              quality={100}
              className="object-contain"
              loading="lazy"
              crossOrigin="anonymous"
              placeholder="blur"
              blurDataURL="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
            />
            <h2 className="text-[#11315B] font-medium responsive-text-4xl capitalize">
              hệ thống quản lý sản xuất
            </h2>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="bg-white px-[76px] py-[84px] flex flex-col gap-10 2xl:gap-20 rounded-xl w-full lg:w-[600px]"
          >
            <h2 className="text-[#11315B] font-medium text-3xl text-center capitalize">
              Đăng nhập
            </h2>

            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-3">
                <label htmlFor="name" className="responsive-text-base text-[#4D4D4D]">
                  Tên truy cập
                </label>
                <Input
                  type="text"
                  name="name"
                  {...register('name', { required: true })}
                  value={valueForm.name || ''}
                  onClear={() => setValue('name', '')}
                  placeholder="Nhập tên truy cập"
                  error={errors.name ? { message: 'Vui lòng nhập tên truy cập' } : null}
                />
              </div>

              <div className="flex flex-col gap-3">
                <label htmlFor="password" className="responsive-text-base text-[#4D4D4D]">
                  Mật khẩu
                </label>
                <InputPassword
                  name="password"
                  {...register('password', { required: true })}
                  value={valueForm.password || ''}
                  onClear={() => setValue('password', '')}
                  placeholder="Nhập mật khẩu"
                  error={errors.password ? { message: 'Vui lòng nhập mật khẩu' } : null}
                />

                <div className="flex items-center space-x-1.5">
                  <input
                    type="checkbox"
                    id="rememberMe"
                    {...register('rememberMe', { required: false })}
                    checked={!!rememberMe}
                    onChange={() => {
                      setRememberMe(prev => {
                        const next = !prev;
                        if (!next) {
                          // tắt thì xóa flag luôn
                          localStorage.removeItem('remembermeFMRP');
                        } else {
                          localStorage.setItem('remembermeFMRP', 'true');
                        }
                        return next;
                      });
                    }}
                  />
                  <label htmlFor="rememberMe" className="responsive-text-sm text-[#344054]">
                    Ghi nhớ cho lần đăng nhập sau
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="text-[#FFFFFF] responsive-text-lg py-2.5 w-full rounded-lg bg-[#43B1F0] hover:bg-[#1c86c9] transition-colors duration-200"
              >
                Đăng nhập
              </button>
            </div>

            <div className="flex justify-center items-center gap-4">
              <a
                href="/customer/login"
                target="_blank"
                rel="noopener noreferrer"
                className="esponsive-text-sm font-light text-[#344054] hover:underline"
              >
                Cổng dịch vụ khách hàng
              </a>
            </div>
          </form>
        </div>
      </div>
    </>
  );
});

export default Login;
