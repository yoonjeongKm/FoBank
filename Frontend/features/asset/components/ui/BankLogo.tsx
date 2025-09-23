import React, { useEffect, useState } from 'react';
import { Image, Text } from 'react-native';
import { SvgXml } from 'react-native-svg';

interface BankLogoProps {
  url: string | null | undefined;
  size?: number;
}

export default function BankLogo({ url, size = 40 }: BankLogoProps) {
  const [svgXml, setSvgXml] = useState<string | null>(null);

  useEffect(() => {
    const loadSvg = async () => {
      if (url && url.endsWith('.svg')) {
        try {
          const res = await fetch(url);
          const text = await res.text();
          setSvgXml(text);
        } catch (err) {
          console.error('SVG 로드 실패:', err);
        }
      }
    };
    loadSvg();
  }, [url]);

  if (!url) return <Text>No Image</Text>;

  if (url.endsWith('.svg')) {
    return svgXml ? <SvgXml xml={svgXml} width={size} height={size} /> : <Text>Loading...</Text>;
  }

  return (
    <Image source={{ uri: url }} style={{ width: size, height: size, resizeMode: 'contain' }} />
  );
}
