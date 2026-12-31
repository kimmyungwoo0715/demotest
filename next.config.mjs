/** @type {import('next').NextConfig} */
const nextConfig = {
  // ⚠️ 취약점 4: 보안 헤더가 하나도 없다.
  //    Referrer-Policy · X-Frame-Options · X-Content-Type-Options 전부 미설정.
};

export default nextConfig;
