import { useState } from 'react';
import { Image, type ImageProps } from 'react-native';

const fallbackImage = require('../../../assets/images/man1.png');

interface WorkerImageProps extends Omit<ImageProps, 'source'> {
  uri: string;
}

export default function WorkerImage({ uri, ...imageProps }: WorkerImageProps) {
  return <WorkerImageForUri key={uri} uri={uri} {...imageProps} />;
}

function WorkerImageForUri({ uri, ...imageProps }: WorkerImageProps) {
  const [hasLoadError, setHasLoadError] = useState(false);
  const normalizedUri = uri.trim();
  const isValidUri = /^https?:\/\/\S+$/i.test(normalizedUri);

  return (
    <Image
      {...imageProps}
      source={
        isValidUri && !hasLoadError ? { uri: normalizedUri } : fallbackImage
      }
      onError={() => setHasLoadError(true)}
    />
  );
}
