export const dynamic = 'force-static'

export async function POST(request: Request) {
  const res = await request.json()
  const token = res.token
  const timeEnd = res.timeEnd ?? 60 * 60 * 24 * 30; // default 30 days
  return Response.json({ res }, {
    status: 200,
    headers: {
      'Set-Cookie': `token=${token}; Path=/; HttpOnly; Max-Age=${timeEnd}`
    }
  })
}