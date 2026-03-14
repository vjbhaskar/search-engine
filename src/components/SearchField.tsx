import { useState, useEffect } from "react";
import { useQueryState, parseAsInteger } from "nuqs";
import { Input } from "@/components/ui/input";

const SearchField = () => {
  const [searchQuery, setSearchQuery] = useQueryState("q", {
    defaultValue: "",
    shallow: true,
  });

  const [inputValue, setInputValue] = useState(searchQuery);
  const [, setPage] = useQueryState("page", parseAsInteger);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (inputValue !== searchQuery) {
        setSearchQuery(inputValue);
        setPage(1);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [inputValue, searchQuery, setSearchQuery, setPage]);

  return (
    <div className="relative w-full max-w-md">
      <Input
        type="text"
        placeholder="Search for image ID, photographer, or keywords..."
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        className="pl-10"
      />
    </div>
  );
};

export default SearchField;
