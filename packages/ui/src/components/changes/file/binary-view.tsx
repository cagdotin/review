import { ReviewFileDescriptor } from "@diff/core";

interface Props {
  file: ReviewFileDescriptor;
}

export const BinaryFileView = ({ file }: Props) => {
  const version = file.newFile ?? file.oldFile;

  return (
    <div className="grid place-items-center gap-2.5 p-8 text-center">
      <h2 className="text-lg font-semibold">Binary preview unavailable</h2>
      <p className="text-sm text-muted-foreground">
        {version?.content ?? "This file could not be rendered as text."}
      </p>
    </div>
  );
};
