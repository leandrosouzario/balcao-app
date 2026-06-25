import { NextRequest, NextResponse } from 'next/server'
import { searchListings } from '@/features/listings/queries'
import { parseListingSearchParams } from '@/features/listings/search-params'

const PAGE_SIZE = 10

export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams.entries())
  const offset = Number(params.offset ?? 0)
  const filters = parseListingSearchParams(params)

  const items = await searchListings({
    ...filters,
    offset: Number.isFinite(offset) && offset >= 0 ? offset : 0,
    pageSize: PAGE_SIZE,
  })

  return NextResponse.json({
    items,
    hasMore: items.length === PAGE_SIZE,
    pageSize: PAGE_SIZE,
  })
}
