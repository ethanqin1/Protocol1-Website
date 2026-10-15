import fs from "node:fs"
import path from "node:path"
import { Readable } from "node:stream"

import { getCurrentUser } from "@/lib/auth"
import { getVideoById, uploadsDir } from "@/lib/db"

/**
 * Streams an uploaded assessment video to its owner or an admin.
 * Supports HTTP Range requests so the <video> player can seek.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user) return new Response("Unauthorized", { status: 401 })

  const { id } = await params
  const video = getVideoById(Number(id))
  if (!video) return new Response("Not found", { status: 404 })
  if (user.role !== "admin" && video.user_id !== user.id)
    return new Response("Forbidden", { status: 403 })

  const filePath = path.join(uploadsDir, video.stored_name)
  let stat: fs.Stats
  try {
    stat = fs.statSync(filePath)
  } catch {
    return new Response("Video file missing", { status: 404 })
  }

  const headers: Record<string, string> = {
    "Content-Type": video.mime_type || "video/mp4",
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, no-store",
  }

  const range = request.headers.get("range")
  const match = range?.match(/^bytes=(\d*)-(\d*)$/)
  if (match && (match[1] || match[2])) {
    const start = match[1] ? Number(match[1]) : 0
    const end = match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1
    if (start > end || start >= stat.size) {
      return new Response(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${stat.size}` },
      })
    }
    const stream = Readable.toWeb(
      fs.createReadStream(filePath, { start, end })
    ) as ReadableStream
    return new Response(stream, {
      status: 206,
      headers: {
        ...headers,
        "Content-Range": `bytes ${start}-${end}/${stat.size}`,
        "Content-Length": String(end - start + 1),
      },
    })
  }

  const stream = Readable.toWeb(fs.createReadStream(filePath)) as ReadableStream
  return new Response(stream, {
    headers: { ...headers, "Content-Length": String(stat.size) },
  })
}
