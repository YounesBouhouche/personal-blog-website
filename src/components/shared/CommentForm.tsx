import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface CommentFormProps {
  onSubmit: (value: string) => Promise<void> | void;
  isLoading?: boolean;
}

export default function CommentForm({ onSubmit, isLoading }: CommentFormProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!value.trim()) {
      setError("Comment is required");
      return;
    }

    setError(null);
    await onSubmit(value.trim());
    setValue("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="comment">Add comment</Label>
        <Textarea id="comment" value={value} onChange={(e) => setValue(e.target.value)} rows={4} />
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
      <Button type="submit" disabled={isLoading}>{isLoading ? "Posting..." : "Post comment"}</Button>
    </form>
  );
}
