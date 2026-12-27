"use client";

import { FormButton } from "./forms/controls";
import { useState } from "react";
import styles from "./RoleplayScene.module.css";

const choices = [
  {
    label: "Запитати про лист",
    move: "Міра підсунула лист ближче. «Хто його приніс?»",
    reply: "«Ти», — відповів книгар. «Тільки поки що ти цього не пам’ятаєш».",
  },
  {
    label: "Розпечатати лист",
    move: "Міра зламала печатку й розгорнула аркуш.",
    reply: "На аркуші проступили слова, написані її почерком: «Не озирайся».",
  },
];

export default function RoleplayScene() {
  const [selected, setSelected] = useState<number | null>(null);
  const turn = selected === null ? null : choices[selected];

  return (
    <div className={styles.scene}>
      <p className={styles.location}>Книгарня після опівночі</p>
      <p className={styles.opening}>
        Книгар поклав на стіл запечатаний лист. На конверті було ім’я Міри.
      </p>
      <fieldset className={styles.choices}>
        <legend>Що зробить Міра?</legend>
        {choices.map((choice, index) => (
          <FormButton
            key={choice.label}
            type="button"
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
          >
            {choice.label}
          </FormButton>
        ))}
      </fieldset>
      <div aria-live="polite" aria-atomic="true">
        {turn && (
          <div className={styles.turn} key={selected}>
            <p><strong>Твій хід</strong> {turn.move}</p>
            <p><strong>Хід співавтора</strong> {turn.reply}</p>
          </div>
        )}
      </div>
    </div>
  );
}
