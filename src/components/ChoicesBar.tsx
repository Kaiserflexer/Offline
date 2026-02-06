import type { Choice } from '../engine/types';

type Props = {
  choices: Choice[];
  onChoose: (choiceId: string) => void;
};

export function ChoicesBar({ choices, onChoose }: Props) {
  return (
    <footer className="choices-bar glass">
      {choices.length === 0 ? <p>Waiting for the next message…</p> : null}
      {choices.map((choice) => (
        <button key={choice.id} type="button" onClick={() => onChoose(choice.id)}>
          {choice.label}
        </button>
      ))}
    </footer>
  );
}
