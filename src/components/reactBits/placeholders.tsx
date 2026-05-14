"use client";
 
import { PlaceholdersAndVanishInput } from "../ui/placeholders-and-vanish-input";
import { cn } from "@/lib/utils";
 
type InputanUiProps = {
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  inputLabel?: string;
};

export function InputanUi({ value, onValueChange, className, inputLabel = "Cari kos berdasarkan nama, jalan, kampus, atau kecamatan" }: InputanUiProps) {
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
    <div className={cn("flex w-full max-w-xl flex-col items-center px-4", className)}>
      <PlaceholdersAndVanishInput value={value} placeholders={placeholders} inputLabel={inputLabel} onChange={handleChange} onSubmit={onSubmit}/>
    </div>
  );
}
