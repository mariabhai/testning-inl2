import "./editorial.css";

// One copy of the ticker: the words four times, wide enough for big screens.
const rounds = [1, 2, 3, 4];

function TickerCopy({ words }: { words: string[] }) {
  return (
    <ul>
      {rounds.map((round) =>
        words.map((word) => <li key={`${round}-${word}`}>{word}</li>),
      )}
    </ul>
  );
}

// The rolling lime banner from Vår historia, used on the homepage too.
// Two identical copies roll to the right. When the first copy has moved
// its own width, the animation starts over without a jump. Screen readers
// get the words once, from the hidden paragraph.
export default function Ticker({ words }: { words: string[] }) {
  return (
    <div className="editorial-ticker">
      <p className="sr-only">{words.join(", ")}</p>
      <div className="editorial-ticker-track" aria-hidden="true">
        <TickerCopy words={words} />
        <TickerCopy words={words} />
      </div>
    </div>
  );
}
