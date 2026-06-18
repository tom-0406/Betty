import { useState } from "react";
import { Label } from "~/components/ui/label";
import { Input } from "~/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "~/components/ui/button";
import { createClient } from "~/lib/supabase/client";

export default function CreateBetPage() {
  const [betTitle, setBetTitle] = useState("Beers to be drank");
  const [betType, setBetType] = useState("yes_no"); // yes_no || over_under || custom

  // 🚀 FIX: Initialize the line state as a string to allow clean backspacing
  const [line, setLine] = useState<string>("1");
  const [options, setOptions] = useState([
    { choice: "Yes", odds: "" },
    { choice: "No", odds: "" },
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTypeChange = (value: string) => {
    setBetType(value);

    if (value === "yes_no") {
      setOptions([
        { choice: "Yes", odds: "" },
        { choice: "No", odds: "" },
      ]);
    } else if (value === "over_under") {
      setOptions([
        { choice: "Over", odds: "" },
        { choice: "Under", odds: "" },
      ]);
    } else if (value === "custom") {
      setOptions([
        { choice: "", odds: "" },
        { choice: "", odds: "" },
      ]);
    }
  };

  const updateOption = (
    index: number,
    field: "choice" | "odds",
    value: string,
  ) => {
    const updatedOptions = [...options];
    updatedOptions[index] = {
      ...updatedOptions[index],
      [field]: value,
    };
    setOptions(updatedOptions);
  };

  const handleSubmit = async (e: React.SyntheticEvent): Promise<void> => {
    e.preventDefault();
    setIsSubmitting(true);

    const supabase = createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      console.error("User not found or unauthenticated:", authError);
      setIsSubmitting(false);
      return;
    }

    const { data: newBet, error: betError } = await supabase
      .from("bets")
      .insert({
        title: betTitle,
        type: betType,
        creator_id: user.id,
        // 🚀 FIX: Safely parse the line string into a valid float right before sending to Supabase
        line: betType === "over_under" ? Number(line || 0) : null,
      })
      .select("id")
      .single();

    if (betError || !newBet) {
      console.error("Error creating parent bet:", betError);
      setIsSubmitting(false);
      return;
    }

    const preparedOptions = options.map((option) => ({
      bet_id: newBet.id,
      label: option.choice,
      odds: Number(option.odds),
    }));

    const { error: optionsError } = await supabase
      .from("bet_options")
      .insert(preparedOptions);

    if (optionsError) {
      console.error("Error creating bet options:", optionsError);
      setIsSubmitting(false);
      return;
    }

    window.location.href = "/";
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 max-w-md pb-20">
      <Label htmlFor="bet_title">Bet Title</Label>
      <Input
        className="w-full"
        id="bet_title"
        name="bet_title"
        type="text"
        placeholder="Beers to be drank"
        value={betTitle}
        onChange={(e) => setBetTitle(e.target.value)}
        required
      />

      <Label>Bet Type</Label>
      <Select value={betType} onValueChange={handleTypeChange}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select a type" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Types</SelectLabel>
            <SelectItem value="yes_no">Yes / No</SelectItem>
            <SelectItem value="over_under">Over / Under</SelectItem>
            <SelectItem value="custom">Custom</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>

      {betType === "yes_no" && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="pb-2 text-center w-full block" htmlFor="yes_odds">
              Yes Odds
            </Label>
            <Input
              id="yes_odds"
              name="yes_odds"
              type="number"
              min="1.1"
              step="any"
              placeholder="2.0"
              value={options[0].odds}
              onChange={(e) => updateOption(0, "odds", e.target.value)}
              required
            />
          </div>

          <div>
            <Label className="pb-2 text-center block" htmlFor="no_odds">
              No Odds
            </Label>
            <Input
              id="no_odds"
              name="no_odds"
              type="number"
              min="1.1"
              step="any"
              placeholder="2.55"
              value={options[1].odds}
              onChange={(e) => updateOption(1, "odds", e.target.value)}
              required
            />
          </div>
        </div>
      )}

      {betType === "over_under" && (
        <div className="flex flex-col gap-4">
          <Label className="pb-2 w-full" htmlFor="bet_line">
            Betting Line
          </Label>
          <Input
            className="w-full"
            id="bet_line"
            name="bet_line"
            type="number"
            step="any"
            // Remove explicit min to let lines shift anywhere dynamically
            placeholder="1.5"
            value={line}
            // 🚀 FIX: Capture raw string changes natively to support total text erasure
            onChange={(e) => setLine(e.target.value)}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label
                className="pb-2 text-center w-full block"
                htmlFor="over_odds"
              >
                Over Odds
              </Label>
              <Input
                id="over_odds"
                name="over_odds"
                type="number"
                min="1.1"
                step="any"
                placeholder="2.0"
                value={options[0].odds}
                onChange={(e) => updateOption(0, "odds", e.target.value)}
                required
              />
            </div>

            <div>
              <Label className="pb-2 text-center block" htmlFor="under_odds">
                Under Odds
              </Label>
              <Input
                id="under_odds"
                name="under_odds"
                type="number"
                min="1.1"
                step="any"
                placeholder="2.55"
                value={options[1].odds}
                onChange={(e) => updateOption(1, "odds", e.target.value)}
                required
              />
            </div>
          </div>
        </div>
      )}

      {betType === "custom" && (
        <div className="flex flex-col gap-4">
          {options.map((option, index) => (
            <div className="grid grid-cols-2 gap-4" key={index}>
              <div>
                <Label
                  className="pb-2 text-center w-full block"
                  htmlFor={"choice_" + index}
                >
                  Selection Name
                </Label>
                <Input
                  id={"choice_" + index}
                  name={"choice_" + index}
                  type="text"
                  placeholder="Alfie"
                  value={option.choice}
                  onChange={(e) =>
                    updateOption(index, "choice", e.target.value)
                  }
                  required
                />
              </div>

              <div>
                <Label
                  className="pb-2 text-center block"
                  htmlFor={"odds_" + index}
                >
                  Odds
                </Label>
                <Input
                  id={"odds_" + index}
                  name={"odds_" + index}
                  type="number"
                  min="1.1"
                  step="any"
                  placeholder="2.55"
                  value={option.odds}
                  onChange={(e) => updateOption(index, "odds", e.target.value)}
                  required
                />
              </div>
            </div>
          ))}
          <Button
            variant="outline"
            type="button"
            onClick={() => setOptions([...options, { choice: "", odds: "" }])}
          >
            + Add Selection
          </Button>
        </div>
      )}

      <Button
        type="submit"
        disabled={isSubmitting}
        className="text-2xl h-14 font-black tracking-tight"
      >
        {isSubmitting ? "Creating Bet..." : "Create Bet"}
      </Button>
    </form>
  );
}
