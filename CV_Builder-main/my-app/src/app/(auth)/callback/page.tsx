// 'use client';

// import { useEffect } from 'react';
// import { useRouter, useSearchParams } from 'next/navigation';
// import { toast } from 'sonner';
// import { Button } from '@/components/ui/button';
// import { Spinner } from '@/components/ui/spinner';

// import setToken from '@/app/api/auth/setCookie';

// const AuthCallbackPage = () => {
//   const router = useRouter();
//   const searchParams = useSearchParams();

//   useEffect(() => {
//     // Đọc 'token' từ URL: ?token=...
//     // Tên 'token' có thể khác (ví dụ: 'result') tùy vào backend bạn cấu hình
//     const token = searchParams.get('token');
//     const error = searchParams.get('error');

//     if (token) {
//       // Lưu token vào localStorage (hoặc cookie)
//       setToken(token);

//       // (Tùy chọn) Gọi API /api/me để lấy thông tin user và lưu vào state
//       // ...

//       // Chuyển hướng người dùng đến trang chính
//       router.push('/');
//       toast.success('Đăng nhập thành công!');
//     } else if (error) {
//       router.push('/login');
//       toast.error('Đăng nhập thất bại. Vui lòng thử lại.');
//     }
//   }, [searchParams, router]);

//   // Hiển thị trạng thái loading
//   return (
//     <div className="flex flex-col items-center gap-4">
//       <Button variant="secondary" disabled size="sm">
//         <Spinner />
//         Processing
//       </Button>
//     </div>
//   )
// };

// export default AuthCallbackPage;

// app/(auth)/callback/page.tsx
// File này KHÔNG CÓ "use client"

import { Suspense } from 'react';
import CallbackHandler from './callback-handler'; // Import component bạn vừa tạo

// (Tùy chọn) Tạo một component Loading đơn giản
function LoadingFallback() {
    return <div>Đang tải...</div>;
}

export default function CallbackPage() {
    // Không dùng useSearchParams() ở đây nữa
    
    return (
        <Suspense fallback={<LoadingFallback />}>
            <CallbackHandler />
        </Suspense>
    );
}