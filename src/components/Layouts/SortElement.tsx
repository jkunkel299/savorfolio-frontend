import type { ReactNode } from "react";
import { useRef, useState } from "react";
import IconButton from "@mui/material/IconButton";
import { useSortable } from "@dnd-kit/react/sortable";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import Stack from "@mui/material/Stack";

export default function Sortable({
  id,
  index,
  children,
}: {
  id: string;
  index: number;
  children: ReactNode;
}) {
  const [element, setElement] = useState<Element | null>(null);
  const handleRef = useRef<HTMLButtonElement | null>(null);
  const { isDragging } = useSortable({ id, index, element, handle: handleRef });

  return (
    <Stack
      direction="row"
      spacing={2}
      ref={setElement}
      data-shadow={isDragging || undefined}
    >
      <IconButton
        aria-label="Drag to reorder"
        size="small"
        sx={{ cursor: "grab", "&:active": { cursor: "grabbing" } }}
        ref={handleRef}
        className="handle"
      >
        <DragIndicatorIcon fontSize="small" />
      </IconButton>
      {children}
    </Stack>
  );
}
