import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormGroup from '@mui/material/FormGroup'

type CheckBoxProps = {
  selectedTypes: string[];
  onTypeChange: (type: string) => void;
};

const options = ["Putra", "Putri", "Campur"];

export default function ColorCheckboxes({ selectedTypes, onTypeChange }: CheckBoxProps) {
  return (
    <FormGroup sx={{ gap: 0.5 }}>
      {options.map((option) => (
        <FormControlLabel key={option} control={<Checkbox checked={selectedTypes.includes(option)} onChange={() => onTypeChange(option)} size="small" sx={{ p: 0.5, color: "#118b62", "&.Mui-checked": { color: "#00885D" } }} />} label={option} sx={{ "& .MuiFormControlLabel-label": { fontSize: "0.85rem", color: "#334155" } }}/>
      ))}
    </FormGroup>
  )
}
