import { NextResponse, type NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { decodeDataUrl } from '@/lib/project-images'

// Sends one project picture from the database as an image file (see lib/project-images.ts).
// The address carries ?v=<updatedAt>, so the browser may keep it for a year.
// Any other v is sent to the current address after a small lookup, so made-up values cannot make the server load and decode a picture again and again.
export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string; which: string }> }) {
  const { slug, which } = await params
  if (which !== 'card' && which !== 'hero' && !/^g\d{1,3}$/.test(which)) return new NextResponse('Not found', { status: 404 })
  const project = await prisma.project.findUnique({ where: { slug }, select: { updatedAt: true } })
  if (!project) return new NextResponse('Not found', { status: 404 })
  const v = String(project.updatedAt.getTime())
  if (req.nextUrl.searchParams.get('v') !== v) {
    // a relative Location: behind the VPS's proxy the server may see its own origin as http
    return new NextResponse(null, { status: 307, headers: { Location: `${req.nextUrl.pathname}?v=${v}`, 'Cache-Control': 'no-store' } })
  }
  let value: string | undefined

  if (which === 'card' || which === 'hero') {
    const p = await prisma.project.findUnique({ where: { slug }, select: { cardImage: true, heroImage: true } })
    value = which === 'card' ? p?.cardImage : p?.heroImage
  } else if (/^g\d{1,3}$/.test(which)) {
    const g = await prisma.galleryItem.findMany({ where: { projectSlug: slug }, orderBy: [{ order: 'asc' }, { id: 'asc' }], select: { src: true }, skip: Number(which.slice(1)), take: 1 })
    value = g[0]?.src
  }

  if (!value) return new NextResponse('Not found', { status: 404 })
  const pic = decodeDataUrl(value)
  if (!pic) {
    // already a web address: send the browser there
    if (/^https?:\/\//.test(value)) return NextResponse.redirect(value, 307)
    return new NextResponse('Not found', { status: 404 })
  }
  // raster pictures only: an SVG can carry script
  const type = pic.type.toLowerCase()
  if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif'].includes(type)) return new NextResponse('Not found', { status: 404 })

  return new NextResponse(new Uint8Array(pic.bytes), {
    headers: {
      'Content-Type': type,
      'Content-Length': String(pic.bytes.length),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
