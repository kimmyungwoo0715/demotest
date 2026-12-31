import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase';

// POST /api/orders — 주문 생성
// ⚠️ 취약점 3: 로그인 여부를 확인하지 않고, 요청 body의 user_id·amount를 그대로 믿는다.
export async function POST(request: NextRequest) {
  const body = await request.json();
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from('orders')
    .insert({
      user_id: body.user_id, // 클라이언트가 남의 id를 넣어도 그대로 저장된다
      product_name: body.product_name,
      amount: body.amount, // 금액을 클라이언트가 정한다 (0원 주문 가능)
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json(data, { status: 201 });
}

// DELETE /api/orders — 주문 삭제
// ⚠️ 취약점 3: 인증도, 소유자 확인도 없다. id만 알면 누구의 주문이든 지워진다.
export async function DELETE(request: NextRequest) {
  const { id } = await request.json();
  const supabase = createAdminClient();

  const { error } = await supabase.from('orders').delete().eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ deleted: id });
}
