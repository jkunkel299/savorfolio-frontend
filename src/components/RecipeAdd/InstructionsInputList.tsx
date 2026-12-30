import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { useFieldArray, useWatch } from "react-hook-form";
import type { InstructionEntry } from "../../types";
import InstructionInputRow from "./InstructionInputRow";
import Sortable from "../Layouts/SortElement";
import { DragDropProvider } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";

export default function InstructionsInputList() {
  const { fields, append, remove, update, move } = useFieldArray({
    name: "instructions",
    rules: {
      validate: (value) =>
        value.length > 0 || "You must add at least one instruction",
    },
  });
  const recipeSections = useWatch({
    name: "recipeSections",
  });

  const handleRowChange = (
    index: number,
    updated: Partial<InstructionEntry>,
  ) => {
    update(index, { ...fields[index], ...updated });
  };

  const handleReorder = (fromIndex: number, toIndex: number) => {
    move(fromIndex, toIndex);
  };

  return (
    <Box>
      <Stack spacing={2}>
        <Typography variant="h4" gutterBottom>
          Instructions List
        </Typography>
        <Typography gutterBottom>
          Enter the recipe's instructions.
          {recipeSections && (
            <Typography gutterBottom>
              Recipe sections do not need to be selected if your recipe's
              instructions are not separated into sections.
            </Typography>
          )}
        </Typography>

        <DragDropProvider
          onDragEnd={(event) => {
            const { source } = event.operation;
            if (isSortable(source)) {
              handleReorder(source.initialIndex, source.index);
            }
          }}
        >
          {fields.map((entry, idx) => (
            <Sortable key={entry.id} id={entry.id} index={idx}>
              <InstructionInputRow
                index={idx}
                onChange={handleRowChange}
                onDelete={() => remove(idx)}
              />
            </Sortable>
          ))}
        </DragDropProvider>

        <Button
          variant="outlined"
          onClick={() =>
            append({
              stepNumber: fields.length + 1,
              instructionText: "",
              sectionName: "",
            })
          }
        >
          Add an Instruction
        </Button>
      </Stack>
    </Box>
  );
}
