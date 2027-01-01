import { NextRequest, NextResponse } from 'next/server';
import { PRODUCTS } from '@/lib/products';
import { createServerSupabase } from '@/lib/supabase-server';

// POST /api/orders — 로그인한 사용자의 주문 생성
export async function POST(request: NextRequest) {
  // 1) 세션 확인 — 로그인하지 않았으면 401
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 2) 클라이언트가 보낸 것은 "무엇을 살지(product_id)"뿐
  const body = await request.json().catch(() => null);
  const product =
    typeof body?.product_id === 'string' ? PRODUCTS.get(body.product_id) : undefined;
  if (!product) {
    return NextResponse.json({ error: 'Unknown product' }, { status: 400 });
  }

  // 3) user_id는 세션에서, amount는 서버 가격표에서 가져온다
  const { data, error } = await supabase
    .from('orders')
    .insert({
      user_id: user.id,
      product_name: product.name,
      amount: product.price,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json(data, { status: 201 });
}

// DELETE /api/orders — 본인 주문만 삭제
export async function DELETE(request: NextRequest) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (typeof body?.id !== 'string') {
    return NextResponse.json({ error: 'id is required' }, { status: 400 });
  }

  // RLS가 이미 막지만, 조건에 user_id를 한 번 더 묶어 남의 주문은 404가 되게 한다
  const { data, error } = await supabase
    .from('orders')
    .delete()
    .eq('id', body.id)
    .eq('user_id', user.id)
    .select('id');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  if (!data || data.length === 0) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }
  return NextResponse.json({ deleted: data[0].id });
}
