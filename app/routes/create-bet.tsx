import { useState } from "react";

export default function CreateBetPage() {

  const [betTitle, setBetTitle] = useState("Beers to be drank");
  const [betType, setBetType] = useState("yes_no"); // yes_no || over_under || custom
  const [line, setLine] = useState(0);
  const [options, setOptions] = useState([{choice: "", odds: ""}, {choice: "", odds: ""}])
  
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-extrabold tracking-tight">Create Bet</h1>
      <p className="text-muted-foreground">Build a brand new custom wager slip interface here.</p>
    </div>
  )
}