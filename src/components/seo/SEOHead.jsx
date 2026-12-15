import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { seoData, hiddenPages } from '../../data/seoData';

const SEOHead = ({ title, description, keywords, image, canonicalPath }) => {
  const DOMAIN = "https://math.lego-sia.com";
  const location = useLocation();
  // Trailing slashes must not create a second canonical URL
  const currentPath = location.pathname.replace(/\/+$/, '') || '/';

  // Find matching SEO data from centralized data
  const knownRoute = [...seoData, ...hiddenPages].find(item => item.path === currentPath);
  const routeData = knownRoute || { title: '페이지를 찾을 수 없습니다 - 매쓰 펫토리' };

  const baseTitle = "매쓰 펫토리 | 초등 전학년 수학 원리 & 펫 키우기";

  // Priority: Prop > Route Data > Default
  const finalTitle = title
    ? `${title} - 매쓰 펫토리`
    : (routeData.title || baseTitle);

  const finalDesc = description
    || routeData.description
    || "초등 1학년부터 6학년까지의 수학을 직접 만져 보며 배우고, 문제를 풀고, 학습지로 인쇄하는 무료 사이트 매쓰 펫토리입니다.";

  const finalKeywords = keywords
    ? `${keywords}, 매쓰펫토리, 초등수학, 전학년수학, 수학원리, 펫키우기`
    : (routeData.keywords || "매쓰펫토리, 초등수학, 전학년수학, 수학원리, 1학년수학, 2학년수학, 3학년수학, 4학년수학, 5학년수학, 6학년수학, 덧셈, 뺄셈, 곱셈, 나눗셈, 분수, 소수, 도형, 각도, 측정, 그래프, 학습지무료");

  // Unknown routes render the 404 page and must stay out of the index
  const noindex = !knownRoute || Boolean(knownRoute.noindex);

  const finalImage = image ? `${DOMAIN}${image}` : `${DOMAIN}/og-image.png`;
  const canonical = canonicalPath || routeData.canonical;
  const finalCanonical = canonical ? `${DOMAIN}${canonical}` : `${DOMAIN}${currentPath}`;

  return (
    <Helmet>
      <html lang="ko" />
      <title>{finalTitle}</title>
      <meta name="description" content={finalDesc} />
      <meta name="keywords" content={finalKeywords} />
      <meta name="author" content="매쓰 펫토리" />
      
      {/* Robots Advanced Signals */}
      <meta
        name="robots"
        content={noindex ? 'noindex, follow' : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'}
      />
      
      {/* Korean only, so no hreflang. Unknown URLs get no canonical. */}
      {!noindex && <link rel="canonical" href={finalCanonical} />}

      {/* Open Graph / Facebook */}
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDesc} />
      <meta property="og:site_name" content="매쓰 펫토리" />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={finalCanonical} />
      <meta property="og:image" content={finalImage} />
      <meta property="og:image:width" content="1024" />
      <meta property="og:image:height" content="1024" />
      <meta property="og:image:type" content="image/jpeg" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDesc} />
      <meta name="twitter:image" content={finalImage} />
    </Helmet>
  );
};

export default SEOHead;

