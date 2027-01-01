// 서버가 정하는 상품 가격표. 클라이언트가 보낸 금액은 신뢰하지 않는다.
export const PRODUCTS = new Map<string, { name: string; price: number }>([
  ['bean-1kg', { name: '원두 1kg (데모)', price: 18000 }],
  ['mug-350ml', { name: '머그컵 350ml (데모)', price: 12000 }],
]);
