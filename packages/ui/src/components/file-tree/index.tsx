import { cn } from "@/lib/utils";
import { ReviewFileDescriptor } from "@diff/core";

interface Props {
  files: ReviewFileDescriptor[];
  selected: string | null;
  handleSelect: (path: string) => void;
}

// const { model } = useFileTree({
//     paths: files.map((file) => file.path),
//     density: "default",
//     flattenEmptyDirectories: folderStructure === "flattened",
//     gitStatus: files.map((file) => ({
//       path: file.path,
//       status: file.status,
//     })),
//     initialExpansion: "open",
//     initialSelectedPaths: selectedPath ? [selectedPath] : [],
//     onSelectionChange: (paths) => {
//       onSelectedPathChange(paths[0] ?? null);
//     },
//     search: true,
//   });

//   return <FileTree model={model} className="h-full" />;

export const FileTree = ({ files, selected, handleSelect }: Props) => {
  console.log(files);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex flex-col h-full overflow-y-scroll pb-4">
        {files.map((file) => {
          return (
            <div
              key={file.path}
              onClick={() => handleSelect(file.path)}
              className={cn(
                "text-xs px-1 pt-1 cursor-pointer hover:bg-accent border border-transparent",
                selected === file.path && "bg-accent border-accent-foreground",
              )}
            >
              {file.path}
            </div>
          );
        })}
      </div>
    </div>
  );
};
