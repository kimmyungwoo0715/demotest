/** @type {import('next').NextConfig} */
const securityHeaders = [
  // 외부 사이트로 URL을 넘길 때 경로·쿼리(토큰 등)는 빼고 출처만 보낸다
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // 다른 사이트의 iframe 안에 우리 페이지를 띄워 클릭을 가로채지 못하게 한다
  { key: 'X-Frame-Options', value: 'DENY' },
  // 브라우저가 파일 형식을 임의로 추측해 실행하지 않게 한다
  { key: 'X-Content-Type-Options', value: 'nosniff' },
];

const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
