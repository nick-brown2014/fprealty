import { NextRequest } from 'next/server'
import { expect, it, vi } from 'vitest'
import { GET } from '@/app/api/listings/route'

const { findMany, count } = vi.hoisted(() => ({
  findMany: vi.fn(),
  count: vi.fn(),
}))

vi.mock('@/lib/prisma', () => ({ prisma: { listing: { findMany, count } } }))

it('counts all listings matching the same bounds and filters as the paged results', async () => {
  findMany.mockResolvedValue([{ listingKey: 'listing-1' }])
  count.mockResolvedValue(125)

  const response = await GET(new NextRequest(
    'http://localhost/api/listings?limit=1&offset=10&Latitude.gte=40.5&Longitude.lte=-105&BedroomsTotal.gte=3',
  ))

  const where = {
    mlgCanView: true,
    latitude: { gte: 40.5 },
    longitude: { lte: -105 },
    bedroomsTotal: { gte: 3 },
  }
  expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ where, take: 1, skip: 10 }))
  expect(count).toHaveBeenCalledWith({ where })
  expect(await response.json()).toEqual({
    success: true,
    total: 125,
    bundle: [expect.objectContaining({ ListingKey: 'listing-1' })],
  })
})
