"use client";
 
import { PlaceholdersAndVanishInput } from "../ui/placeholders-and-vanish-input";
 
export function InputanUi() {
  const placeholders = [
    "Kos Contoh",
    "Patrang",
    "Sumbersari",
    "Politeknik Negeri Jember",
    "Universitas Jember",
  ];
 
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log(e.target.value);
  };
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("submitted");
  };
  return (
    <div className="mt-8 flex w-full max-w-xl flex-col items-center px-4">
      <PlaceholdersAndVanishInput placeholders={placeholders} onChange={handleChange}onSubmit={onSubmit}/>
    </div>
  );
}
