"use client";
 
import { PlaceholdersAndVanishInput } from "../ui/placeholders-and-vanish-input";
 
type InputanUiProps = {
  value?: string;
  onValueChange?: (value: string) => void;
};

export function InputanUi({ value, onValueChange }: InputanUiProps) {
  const placeholders = [
    "Jalan Jawa",
    "Patrang",
    "Kos Putra",
    "Universitas Jember",
  ];
 
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onValueChange?.(e.target.value);
  };
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
     setTimeout(() => {
      onValueChange?.("");
    }, 200); 
  };
  return (
    <div className=" flex w-full max-w-xl flex-col items-center px-4">
      <PlaceholdersAndVanishInput value={value} placeholders={placeholders} onChange={handleChange} onSubmit={onSubmit}/>
    </div>
  );
}
