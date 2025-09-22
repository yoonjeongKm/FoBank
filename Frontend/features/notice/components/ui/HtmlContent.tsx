import React from 'react';
import { Dimensions, Linking } from 'react-native';
import RenderHTML from 'react-native-render-html';
import { decode } from 'html-entities';

type HtmlContentProps = {
  html: string;
  sanitizeUnknownTags?: boolean;
  extraIgnoredTags?: string[];
};

/** 서버에서 종종 오는 커스텀/비표준 태그들을 span으로 치환 */
function sanitizeUnknown(html: string) {
  const unknownTags = ['information', 'stay', 'case', 'foreign', 'the', 'newly'];
  const openRe = new RegExp(`<\\s*(${unknownTags.join('|')})(\\s[^>]*)?>`, 'gi');
  const closeRe = new RegExp(`</\\s*(${unknownTags.join('|')})\\s*>`, 'gi');
  return html.replace(openRe, '<span$2>').replace(closeRe, '</span>');
}

/** 서버에서 넘어오는 깨진 HTML 보정 */
function fixBrokenHtml(html: string) {
  let fixed = html;

  // <p ...<img ...> → <p ...><img ...>
  fixed = fixed.replace(/(<p[^>]*)(<img)/gi, '$1>$2');

  // <img ...> → <img ... />
  fixed = fixed.replace(/<img([^>]*)>/gi, '<img$1 />');

  // 잘못된 <p<br< → <p><br>
  fixed = fixed.replace(/<p<br</gi, '<p><br');

  return fixed;
}

export default function HtmlContent({
  html,
  sanitizeUnknownTags = true,
  extraIgnoredTags = [],
}: HtmlContentProps) {
  const { width } = Dimensions.get('window');

  // 1) decode HTML entities
  let safeHtml = decode(html || '');

  // 2) 깨진 HTML 보정
  safeHtml = fixBrokenHtml(safeHtml);

  // 3) 비표준 태그 치환
  if (sanitizeUnknownTags) {
    safeHtml = sanitizeUnknown(safeHtml);
  }

  return (
    <RenderHTML
      contentWidth={width}
      source={{ html: safeHtml }}
      ignoredDomTags={['br', ...extraIgnoredTags]}
      baseStyle={{
        fontSize: 15,
        lineHeight: 22,
        color: '#333',
        textAlign: 'left',
      }}
      tagsStyles={{
        p: { marginVertical: 10, textAlign: 'left' },
        span: { textAlign: 'left' },
        a: { textDecorationLine: 'underline' },
      }}
      renderersProps={{
        a: {
          onPress: (_: any, href: string) => {
            Linking.openURL(href).catch((err) => console.error('링크 열기 실패:', err));
          },
        },
      }}
    />
  );
}
