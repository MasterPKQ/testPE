"use client";

import { Spinner } from '@/components/ui/spinner';
import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { toast } from 'sonner';
import setTokenAPI from '@/app/api/auth/cookie';
import { useAppContext } from '@/app/app-provider';

async function fetchUserInfo(token: string) {
    return await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/myInfo`, {
        method: 'GET',
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
        }
    }).then(res => res.json());
}

export default function CallbackHandler() {
    const searchParams = useSearchParams();
    const router = useRouter();

    const token = searchParams.get('token');
    const error = searchParams.get('error');
    const { setToken, setUserInfo } = useAppContext();
    
    

    useEffect(() => {
        async function handleCallback() {
            try {
                if (token) {
                    // Lưu token vào cookies
                    await setTokenAPI(token);
                    // Cập nhật token vào AppContext
                    setToken(token);
                    const result = await fetchUserInfo(token);
                    setUserInfo(result.result);
                    // Chuyển hướng về trang chủ
                    toast.success('Đăng nhập thành công!');

                    router.refresh();
                    router.push('/');
                } else if (error) {
                    toast.error('Đăng nhập thất bại: ' + error);
                    router.push('/login?error=' + encodeURIComponent(error));
                } else {
                    // Không có token và error -> có thể là truy cập trực tiếp
                    toast.error('Truy cập không hợp lệ');
                    router.push('/login');
                }
            } catch (err) {
                console.error('Callback error:', err);
                toast.error('Có lỗi xảy ra khi xử lý đăng nhập');
                router.push('/login');
            }
        }

        handleCallback();
    }, [token, error, router, setToken, setUserInfo]);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen">
            <Spinner className="w-8 h-8" />
            <p className="mt-4 text-sm text-gray-500">Đang xử lý đăng nhập...</p>
        </div>
    );
}