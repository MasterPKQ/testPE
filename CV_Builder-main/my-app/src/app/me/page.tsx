import { cookies } from 'next/headers'

export default async function MeInfo() {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')

  if (!token) {
    return (
      <div className='flex items-center justify-center h-screen'>
        Bạn chưa đăng nhập
      </div>
    )
  }

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/myInfo`, {
    method: 'GET',
    headers: {
      "Authorization": `Bearer ${token?.value}`,
      "Content-Type": "application/json",
    }
  }).then(res => res.json())

  return (
    <div className='flex items-center justify-center h-screen'>
      Xin chào {res.result?.username}
    </div>
  )
}
