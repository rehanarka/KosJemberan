import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormGroup from "@mui/material/FormGroup";

type CheckBoxProps = {
  options: string[];
  selectedItems: string[];
  onItemChange: (item: string) => void;
};

export default function ColorCheckboxes({ options, selectedItems, onItemChange }: CheckBoxProps) {
  return (
    <FormGroup sx={{ gap: 0.75 }}>
      {options.map((option) => (
        <FormControlLabel
          key={option}
          control={<Checkbox checked={selectedItems.includes(option)} onChange={() => onItemChange(option)} size="small" sx={{ p: 0.5, color: "#118b62", "&.Mui-checked": { color: "#00885D" } }} />}
          label={option}
          sx={{ m: 0, alignItems: "center", borderRadius: "12px", px: 1, py: 0.4, transition: "background-color 0.2s ease", cursor: "pointer", "&:hover": { backgroundColor: "#f8fafc" }, "& .MuiFormControlLabel-label": { fontSize: "0.85rem", color: "#334155" } }}
        />
      ))}
    </FormGroup>
  );
}
