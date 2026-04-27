import { ReviewFileDescriptor } from "@diff/core";

import { useState } from "react";
import { BinaryFileView } from "../file/binary-view";
import { FileDiffView } from "../file/diff-view";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { ChangedFileHeader } from "./header";

interface Props {
  file: ReviewFileDescriptor;
}

export const ChangedFile = ({ file }: Props) => {
  const [open, set_open] = useState(false);

  const binary = Boolean(file.oldFile?.isBinary || file.newFile?.isBinary);

  return (
    <Collapsible open={open} onOpenChange={set_open}>
      <ChangedFileHeader file={file} collapsed={!open} />

      <CollapsibleContent>
        {binary ? <BinaryFileView file={file} /> : <FileDiffView file={file} />}
      </CollapsibleContent>
    </Collapsible>
  );
};
