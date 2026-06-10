import { Divide } from "lucide-react";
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
  const [line, setLine] = useState(0);
  const [options, setOptions] = useState([
    { choice: "Yes", odds: "" },
    { choice: "No", odds: "" },
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTypeChange = (value: string) => {
    // 1. Update the bet type state so the layout changes
    setBetType(value);

    // 2. Clear out or prep the option slots based on the selection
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
      // Starts with 2 blank rows so the user can type whatever they want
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
    // 1. Create the photocopy of the array
    const updatedOptions = [...options];

    // 2. Target the specific index, copy what's already there, and overwrite just the changed field
    updatedOptions[index] = {
      ...updatedOptions[index],
      [field]: value, // 💡 The brackets turn the variable string into the object key dynamically!
    };

    // 3. Replace the old state with our updated clone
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
      return;
    }

    const { data: newBet, error: betError } = await supabase
      .from("bets")
      .insert({
        title: betTitle,
        type: betType,
        creator_id: user.id,
        // Only include the line if it's an over/under bet, otherwise clear it to null
        line: betType === "over_under" ? line : null,
      })
      .select("id")
      .single(); // Tells Supabase to return the single object containing the new UUID id

    // Safety Gate: If parent insert fails, stop executing
    if (betError || !newBet) {
      console.error("Error creating parent bet:", betError);
      return;
    }

    const preparedOptions = options.map((option) => ({
      bet_id: newBet.id, // Connects child selection directly to parent UUID
      label: option.choice, // Maps your state 'choice' text to the table's 'label'
      odds: Number(option.odds), // Casts your state string text into a valid database decimal
    }));

    // 4. Bulk insert all selections into 'public.bet_options' at once
    const { error: optionsError } = await supabase
      .from("bet_options")
      .insert(preparedOptions);

    if (optionsError) {
      console.error("Error creating bet options:", optionsError);
      return;
    }

    window.location.href = "/";
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 max-w-md pb-20">
      <Label>Bet Title</Label>
      <Input
        className="w-full "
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
        <SelectTrigger className="w-full ">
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

      {betType == "yes_no" && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="pb-2 text-center w-full block"> Yes Odds</Label>
            <Input
              className=""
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
            <Label className="pb-2 text-center block"> No Odds</Label>
            <Input
              className=""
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

      {betType == "over_under" && (
        <div className="flex flex-col gap-4">
          <Label className="pb-2 w-full">Betting Line</Label>
          <Input
            className="w-full "
            id="bet_line"
            name="bet_line"
            type="number"
            step="any"
            min="1"
            placeholder="5"
            value={line}
            onChange={(e) => setLine(Number(e.target.value))}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="pb-2 text-center w-full block">
                {" "}
                Over Odds
              </Label>
              <Input
                className=""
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
              <Label className="pb-2 text-center block"> Under Odds</Label>
              <Input
                className=""
                id="under_odds"
                name="under_odds"
                type="number"
                min="1.1"
                placeholder="2.55"
                value={options[1].odds}
                onChange={(e) => updateOption(1, "odds", e.target.value)}
                required
              />
            </div>
          </div>
        </div>
      )}

      {betType == "custom" && (
        <div className="flex flex-col gap-4">
          {options.map((option, index) => (
            <div className="grid grid-cols-2 gap-4" key={index}>
              <div>
                <Label className="pb-2 text-center w-full block">
                  {" "}
                  Selection Name
                </Label>
                <Input
                  className=""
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
                <Label className="pb-2 text-center block"> Odds</Label>
                <Input
                  className=""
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

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Creating Bet..." : "Create Bet"}
      </Button>
    </form>
  );
}
