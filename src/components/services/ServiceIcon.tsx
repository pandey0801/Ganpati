import { useState } from 'react';
import { Image, type ImageStyle, type StyleProp, type TextStyle } from 'react-native';

import AppText from '@/components/common/AppText';

interface ServiceIconProps {
  icon?: string | null;
  size?: number;
  textVariant?: 'title' | 'caption';
  textStyle?: StyleProp<TextStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  fallbackEmoji?: string;
}

function getHttpImageUrl(value: string): string | null {
  try {
    const url = new URL(value);
    if ((url.protocol === 'http:' || url.protocol === 'https:') && url.hostname) {
      return value;
    }
  } catch (error) {
    if (error instanceof TypeError) {
      return null;
    }

    throw error;
  }

  return null;
}

export default function ServiceIcon({
  icon,
  size = 22,
  textVariant = 'title',
  textStyle,
  imageStyle,
  fallbackEmoji = '🔧',
}: ServiceIconProps) {
  const normalizedIcon = icon?.trim() ?? '';
  const imageUrl = normalizedIcon ? getHttpImageUrl(normalizedIcon) : null;

  if (imageUrl) {
    return (
      <ServiceIconImage
        key={normalizedIcon}
        imageUrl={imageUrl}
        size={size}
        imageStyle={imageStyle}
        textVariant={textVariant}
        textStyle={textStyle}
        fallbackEmoji={fallbackEmoji}
      />
    );
  }

  return (
    <AppText variant={textVariant} style={textStyle}>
      {normalizedIcon || fallbackEmoji}
    </AppText>
  );
}

interface ServiceIconImageProps {
  imageUrl: string;
  size: number;
  imageStyle?: StyleProp<ImageStyle>;
  textVariant: 'title' | 'caption';
  textStyle?: StyleProp<TextStyle>;
  fallbackEmoji: string;
}

function ServiceIconImage({
  imageUrl,
  size,
  imageStyle,
  textVariant,
  textStyle,
  fallbackEmoji,
}: ServiceIconImageProps) {
  const [hasLoadError, setHasLoadError] = useState(false);

  if (hasLoadError) {
    return (
      <AppText variant={textVariant} style={textStyle}>
        {fallbackEmoji}
      </AppText>
    );
  }

  return (
    <Image
      source={{ uri: imageUrl }}
      style={[{ width: size, height: size }, imageStyle]}
      resizeMode="contain"
      onError={() => setHasLoadError(true)}
    />
  );
}
