import { useEffect, useState } from 'react';
import { Button } from '~/shared/components/controls/button';
import { PlayIcon, Trash2Icon } from 'lucide-react';
import { TextInput } from './text-input';
import {
  getEmbeddableYoutubeUrl,
  getRegularYoutubeLink,
} from '~/shared/helpers/get-embeddable-youtube-url';
import type { RefCallBack } from 'react-hook-form';
import { imagePaths } from '~/shared/configs/image-paths';
import { AppImage } from '~/shared/components/ui/app-image';
import clsx from 'clsx';

type Props = {
  error?: string | string[];
  externalWatchedValue?: string;
  onRemove?: VoidFunction;
  ref?: RefCallBack;
} & Omit<React.ComponentProps<typeof TextInput>, 'type' | 'label' | 'ref'>;

const previewWrapperClassNames = clsx(
  'relative block overflow-hidden rounded-lg w-full aspect-video shrink-0',
);

const VideoPreview = ({ imagePath, videoUrl }: { imagePath: string; videoUrl: string }) => {
  if (!videoUrl.length) {
    return (
      <div className={previewWrapperClassNames}>
        <AppImage src={imagePaths.placeholders.videoNotFound} />
      </div>
    );
  }

  return (
    <a
      className={previewWrapperClassNames}
      href={getRegularYoutubeLink(videoUrl)}
      target="_blank"
      rel="noopener noreferrer"
    >
      <AppImage src={imagePath} />
      <PlayIcon className="absolute top-1/2 left-1/2 text-white fill-white size-12.5 -translate-1/2" />
    </a>
  );
};

export const VideoInput = ({
  onBlur,
  externalWatchedValue,
  error,
  onRemove,
  ref,
  ...textInputProps
}: Props) => {
  const [videoData, setVideoData] = useState(getEmbeddableYoutubeUrl(externalWatchedValue ?? ''));
  const [internalError, setInternalError] = useState<string | null>(null);

  const handleBlur: React.FocusEventHandler<HTMLInputElement> = (event) => {
    setInternalError('');
    onBlur?.(event);

    const value = event.target.value.trim();

    if (!value.length) {
      return;
    }

    const embeddableUrl = getEmbeddableYoutubeUrl(value);

    if (embeddableUrl.message) {
      setInternalError(embeddableUrl.message);
      return;
    }

    setVideoData(embeddableUrl);
  };

  useEffect(() => {
    if (typeof externalWatchedValue !== 'string' && videoData.value.length) {
      setVideoData({
        preview: '',
        value: '',
      });
    }
  }, [externalWatchedValue, videoData]);

  return (
    <div className="flex flex-col gap-2.5 w-full">
      <div className="relative w-full">
        {onRemove && (
          <div className="absolute right-0 top-0 z-10">
            <Button icon={<Trash2Icon />} variant="light" onClick={onRemove} size="small" />
          </div>
        )}
        <VideoPreview imagePath={videoData.preview} videoUrl={videoData.value} />
      </div>
      <div className="flex flex-col items-start gap-2.5 grow">
        <TextInput
          ref={ref}
          onBlur={handleBlur}
          error={internalError ?? error}
          label="URL"
          {...textInputProps}
        />
      </div>
    </div>
  );
};
